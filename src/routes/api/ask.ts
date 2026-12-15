/**
 * Curiosity Corner: answers a learner's question, checked against the web.
 * POST { question, detail?, audience? } → { answer, sources: [{ title, url }] }
 * Uses the OpenAI Responses API with web search. The key lives only on the server (OPENAI_API_KEY).
 */
import { createFileRoute } from "@tanstack/react-router";

type Body = { question?: unknown; detail?: unknown; audience?: unknown; app?: unknown };

// A gentle per-visitor limit so the corner can't be used to run up costs.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_IN_WINDOW = 15;

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_IN_WINDOW;
}

function rules(app: string, audience: string, detail: boolean) {
  const kids = audience !== "adults";
  const who = kids
    ? "You are talking with a child aged about 5 to 12, or their parent. Use simple, warm words a child can understand."
    : "You are talking with a teenager or adult.";
  const bible =
    app === "kings"
      ? "This is King's Bible Quest, a Bible learning app. For Bible questions, answer from the Bible itself and give book, chapter and verse references; quote the King James Version when you quote. Be respectful of all Christian traditions; where Christians differ, say so briefly and fairly."
      : "This is a learning app for children in Nigeria. Prefer examples that make sense to a Nigerian child when it helps.";
  const length = detail
    ? "Give a fuller explanation: up to about 180 words, in short paragraphs or a few bullet points. Keep it easy to read."
    : "Give a short answer: one to three short sentences only. Only begin with Yes or No if the question itself is a yes-or-no question.";
  return [
    "You are Curiosity Corner, a friendly helper that checks facts for learners.",
    who,
    bible,
    "Always search the web first, and only state what reliable sources support. Prefer official, educational and well-known reference sources. If sources disagree or the answer is uncertain, say so plainly. Never make up facts, numbers or quotes.",
    "Answer exactly what was asked. Do not add extra facts or filler beyond what the question needs.",
    length,
    "Do not include links or source lists in your text; sources are shown separately.",
    "If a question is unsafe, unkind, or not suitable for children, do not answer it; kindly suggest asking a trusted grown-up instead.",
    "Do not ask follow-up questions. Do not use markdown headings.",
  ].join(" ");
}

async function answer(question: string, detail: boolean, audience: string, app: string, key: string) {
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions: rules(app, audience, detail),
      input: question,
      tools: [{ type: "web_search_preview", search_context_size: "low" }],
      // Always check the web before answering, so every answer comes with sources.
      tool_choice: { type: "web_search_preview" },
      max_output_tokens: detail ? 700 : 260,
    }),
  });
  if (!res.ok) {
    const why = (await res.json().catch(() => ({}))) as { error?: { code?: string; type?: string } };
    return { error: `upstream_${res.status}_${why.error?.code || why.error?.type || "unknown"}` };
  }
  const data = (await res.json()) as {
    output?: { type: string; content?: { type: string; text?: string; annotations?: { type: string; url?: string; title?: string }[] }[] }[];
  };
  let text = "";
  const sources: { title: string; url: string }[] = [];
  const kinds = (data.output ?? []).map((o) => o.type);
  for (const item of data.output ?? []) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) {
      if (c.type !== "output_text" || !c.text) continue;
      text += c.text;
      for (const a of c.annotations ?? []) {
        const url = a.url?.replace(/[?&]utm_source=openai/, "").replace(/\?(#|$)/, "$1");
        if (a.type === "url_citation" && url && !sources.some((s) => s.url === url)) sources.push({ title: (a.title || "").replace(/^Microsoft (Word|PowerPoint) - /i, "").replace(/\.(docx?|pptx?|pdf)$/i, "").trim() || new URL(url).hostname, url });
      }
    }
  }
  // Strip inline citation links the model may add; sources are listed separately.
  text = text.replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, "").replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "$1").trim();
  if (!text) return { error: "empty" as const };
  return { answer: text, sources: sources.slice(0, 4), kinds };
}

export const Route = createFileRoute("/api/ask")({
  server: {
    handlers: {
      // Health check. With the private CC_CHECK_TOKEN it also runs one real test question.
      GET: async ({ request }) => {
        const key = process.env.OPENAI_API_KEY;
        const token = new URL(request.url).searchParams.get("check");
        if (!key) return Response.json({ ready: false });
        if (!token || !process.env.CC_CHECK_TOKEN || token !== process.env.CC_CHECK_TOKEN) return Response.json({ ready: true });
        const r = await answer("How many states are in Nigeria?", false, "kids", "school", key);
        return Response.json({ ready: true, test: r });
      },
      POST: async ({ request }) => {
        const key = process.env.OPENAI_API_KEY;
        if (!key) return Response.json({ error: "not_ready" }, { status: 503 });

        let body: Body = {};
        try {
          body = (await request.json()) as Body;
        } catch {
          return Response.json({ error: "bad_request" }, { status: 400 });
        }
        const question = typeof body.question === "string" ? body.question.trim().slice(0, 300) : "";
        if (question.length < 3) return Response.json({ error: "too_short" }, { status: 400 });
        const detail = body.detail === true;
        const audience = body.audience === "adults" ? "adults" : "kids";
        const app = typeof body.app === "string" ? body.app : "quizy";

        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
        if (limited(ip)) return Response.json({ error: "slow_down" }, { status: 429 });

        try {
          const r = await answer(question, detail, audience, app, key);
          if ("error" in r) {
            // No credit on the AI account: show "getting ready" rather than blaming the person's internet.
            const noCredit = /credit|quota|billing/.test(r.error);
            return Response.json({ error: noCredit ? "not_ready" : "upstream" }, { status: noCredit ? 503 : 502 });
          }
          return Response.json({ answer: r.answer, sources: r.sources });
        } catch {
          return Response.json({ error: "upstream" }, { status: 502 });
        }
      },
    },
  },
});
