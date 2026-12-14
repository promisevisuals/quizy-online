import { createClient } from "npm:@supabase/supabase-js@2";
import { json, preflight } from "../_shared/http.ts";

const SETTING_KEYS = [
  "maintenance_mode",
  "registrations_enabled",
  "feature_battle",
  "feature_current_affairs",
  "feature_sports",
  "feature_daily_challenge",
  "music_enabled",
  "force_update",
  "min_app_version",
  "announcement",
] as const;

/** Quizy, King's Bible Quest and School at Home share this service. Each request says which app it is for. */
type AppId = "quizy" | "kings" | "school";
const BRAND: Record<AppId, { name: string; team: string; sender: string; color: string; bg: string; from: string }> = {
  quizy: { name: "Quizy", team: "the Quizy team", sender: "Quizy Expedition Commander", color: "#2f6f4f", bg: "#f6f1e6", from: "Quizy <no-reply@beaconhillacademy.com.ng>" },
  kings: { name: "King's Bible Quest", team: "the King's Bible Quest team", sender: "King's Bible Quest", color: "#4a1c8a", bg: "#f3ecfb", from: "King's Bible Quest <no-reply@beaconhillacademy.com.ng>" },
  school: { name: "School at Home", team: "the School at Home team", sender: "School at Home", color: "#3f42a8", bg: "#fff3d6", from: "School at Home <no-reply@beaconhillacademy.com.ng>" },
};

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!name || !domain) return "hidden";
  return `${name.slice(0, 1)}•••@${domain}`;
}

function escapeHtml(value: string) {
  const replacements: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => replacements[character] ?? character);
}

function startOfDay(offset = 0) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString();
}

Deno.serve(async (req) => {
  const early = preflight(req);
  if (early) return early;
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const header = req.headers.get("Authorization") ?? "";
  const jwt = header.toLowerCase().startsWith("bearer ") ? header.slice(7) : "";
  const { data: userData, error: userError } = await db.auth.getUser(jwt);
  if (userError || !userData.user) return json({ error: "Invalid session" }, 403);
  const user = userData.user;
  const { data: admin, error: adminError } = await db.from("quizy_admins")
    .select("user_id,role,display_name,active").eq("user_id", user.id).maybeSingle();
  const isAdmin = !adminError && admin?.active === true;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");
    const app: AppId = body.app === "kings" || body.app === "school" ? body.app : "quizy";
    const brand = BRAND[app];
    // Quizy keeps the original setting keys; the other apps store theirs as "<app>.<key>".
    const settingKey = (key: string) => (app === "quizy" ? key : `${app}.${key}`);
    if (action === "whoami") return json({ admin: isAdmin, role: admin?.role ?? null, display_name: admin?.display_name ?? null, user_id: user.id, app });
    if (!isAdmin) return json({ error: "Command Center access denied for this account." }, 403);

    if (action === "settings") {
      const { data, error } = await db.from("quizy_settings").select("key,value");
      if (error) throw new Error(error.message);
      const all = new Map((data ?? []).map((row) => [String(row.key), row.value]));
      const map = new Map(SETTING_KEYS.filter((key) => all.has(settingKey(key))).map((key) => [key, all.get(settingKey(key))]));
      const settings = {
        maintenance_mode: map.get("maintenance_mode") === true,
        registrations_enabled: map.get("registrations_enabled") !== false,
        feature_battle: map.get("feature_battle") !== false,
        feature_current_affairs: map.get("feature_current_affairs") !== false,
        feature_sports: map.get("feature_sports") !== false,
        feature_daily_challenge: map.get("feature_daily_challenge") !== false,
        music_enabled: map.get("music_enabled") !== false,
        force_update: map.get("force_update") === true,
        min_app_version: typeof map.get("min_app_version") === "string" ? map.get("min_app_version") : "2.2.1",
        announcement: typeof map.get("announcement") === "string" ? map.get("announcement") : null,
      };
      return json({ settings, app });
    }

    if (action === "save_settings") {
      const incoming = (body.settings ?? {}) as Record<string, unknown>;
      const rows = SETTING_KEYS.map((key) => ({
        key: settingKey(key),
        value: incoming[key] ?? null,
        updated_at: new Date().toISOString(),
      }));
      const { error } = await db.from("quizy_settings").upsert(rows, { onConflict: "key" });
      if (error) throw new Error(error.message);
      return json({ ok: true });
    }

    if (action === "users" || action === "summary") {
      const allAccounts = [];
      for (let page = 1; page <= 10; page += 1) {
        const listed = await db.auth.admin.listUsers({ page, perPage: 200 });
        if (listed.error) throw new Error(listed.error.message);
        allAccounts.push(...listed.data.users);
        if (listed.data.users.length < 200) break;
      }
      const [{ data: profiles }, { data: controls }, { data: activity }, { data: installs }, { data: attempts }, appIds] =
        await Promise.all([
          db.from("quizy_profiles").select("user_id,display_name,total_stars,badges,updated_at").eq("app", app),
          db.from("quizy_user_controls").select("user_id,suspended,reason,updated_at"),
          db.from("quizy_activity").select("user_id,event_type,created_at").eq("app", app).gte("created_at", startOfDay(-13)),
          db.from("quizy_installations").select("user_id,install_key,last_seen_at").eq("app", app),
          db.from("quizy_attempts").select("user_id,total_questions,played_at").eq("app", app).gte("played_at", startOfDay(-13)),
          db.rpc("quizy_app_ids", { p_app: app }),
        ]);
      // This login system is shared with other apps (school portal, King Codes…).
      // Only count accounts that signed up through this app or have used it.
      const ids = new Set<string>();
      if (!appIds.error && Array.isArray(appIds.data)) {
        for (const row of appIds.data as unknown[]) {
          const id = typeof row === "string" ? row : String((row as Record<string, unknown>)?.quizy_app_ids ?? "");
          if (id) ids.add(id);
        }
      } else {
        for (const row of [...(profiles ?? []), ...(activity ?? []), ...(installs ?? []), ...(attempts ?? [])]) ids.add(String(row.user_id));
        for (const account of allAccounts) if (account.user_metadata?.signup_app === app) ids.add(account.id);
      }
      const users = allAccounts.filter((account) => ids.has(account.id));

      const profileByUser = new Map<string, { display_name: string; total_stars: number; badges: number; updated_at: string }>();
      for (const row of profiles ?? []) {
        const current = profileByUser.get(String(row.user_id));
        const stars = Number(row.total_stars ?? 0);
        if (current && current.total_stars >= stars) continue;
        profileByUser.set(String(row.user_id), {
          display_name: String(row.display_name || "Explorer"),
          total_stars: stars,
          badges: Array.isArray(row.badges) ? row.badges.length : 0,
          updated_at: String(row.updated_at || ""),
        });
      }
      const controlByUser = new Map((controls ?? []).map((row) => [String(row.user_id), row]));
      const lastActive = new Map<string, string>();
      for (const row of activity ?? []) {
        const id = String(row.user_id);
        const at = String(row.created_at);
        if (!lastActive.get(id) || at > (lastActive.get(id) ?? "")) lastActive.set(id, at);
      }
      for (const row of installs ?? []) {
        const id = String(row.user_id);
        const at = String(row.last_seen_at || "");
        if (at && (!lastActive.get(id) || at > (lastActive.get(id) ?? ""))) lastActive.set(id, at);
      }
      const roster = users.map((account) => {
        const profile = profileByUser.get(account.id);
        const control = controlByUser.get(account.id);
        return {
          user_id: account.id,
          display_name: profile?.display_name || String(account.user_metadata?.display_name || account.email?.split("@")[0] || "Explorer"),
          email_masked: maskEmail(account.email || ""),
          suspended: control?.suspended === true,
          last_active: lastActive.get(account.id) || profile?.updated_at || account.last_sign_in_at || null,
          badges: profile?.badges ?? 0,
          total_stars: profile?.total_stars ?? 0,
        };
      });
      if (action === "users") return json({ users: roster, app });

      const today = startOfDay(0);
      const activeToday = new Set((activity ?? []).filter((row) => String(row.created_at) >= today).map((row) => String(row.user_id)));
      const playedToday = new Set((attempts ?? []).filter((row) => String(row.played_at) >= today).map((row) => String(row.user_id)));
      const questionsToday = (attempts ?? [])
        .filter((row) => String(row.played_at) >= today)
        .reduce((sum, row) => sum + Number(row.total_questions ?? 0), 0);
      const badges = roster.reduce((sum, row) => sum + row.badges, 0);
      const daily = [];
      for (let offset = -13; offset <= 0; offset += 1) {
        const from = startOfDay(offset);
        const to = startOfDay(offset + 1);
        const count = new Set(
          (activity ?? [])
            .filter((row) => String(row.created_at) >= from && String(row.created_at) < to)
            .map((row) => String(row.user_id)),
        ).size;
        daily.push({ label: from.slice(5, 10), count });
      }
      return json({
        app,
        registered_users: users.length,
        all_accounts: allAccounts.length,
        detected_installations: (installs ?? []).length,
        daily_active: activeToday.size,
        daily_players: playedToday.size,
        questions_answered: questionsToday,
        badges_earned: badges,
        daily,
      });
    }

    if (action === "send_message") {
      const ids = [...new Set(Array.isArray(body.user_ids) ? body.user_ids.map(String) : [])];
      const subject = String(body.subject ?? "").trim();
      const message = String(body.message ?? "").trim();
      if (!ids.length || !subject || !message) return json({ error: "Choose players and write the message." }, 400);
      if (subject.length > 200 || message.length > 10000) {
        return json({ error: "Keep the subject under 200 characters and the message under 10,000 characters." }, 400);
      }

      const senderName = String(body.sender_name ?? brand.sender).slice(0, 120);
      const rows = ids.map((id) => ({
        id: crypto.randomUUID(),
        recipient_user_id: id,
        subject,
        message,
        sender_name: senderName,
        app,
      }));
      const { error } = await db.from("quizy_messages").insert(rows);
      if (error) throw new Error(error.message);

      if (body.email_requested !== true) return json({ sent_count: ids.length, email_sent_count: 0, email_failed_count: 0 });

      const apiKey = Deno.env.get("RESEND_API_KEY")?.trim();
      if (!apiKey) {
        return json({
          sent_count: ids.length,
          email_sent_count: 0,
          email_failed_count: ids.length,
          email_status: "Email was not sent because the Resend sending key is not configured in Supabase.",
        });
      }

      const recipientsToFind = new Set(ids);
      const recipients = new Map<string, { email: string; name: string }>();
      for (let page = 1; page <= 10 && recipientsToFind.size > 0; page += 1) {
        const listed = await db.auth.admin.listUsers({ page, perPage: 200 });
        if (listed.error) {
          return json({
            sent_count: ids.length,
            email_sent_count: 0,
            email_failed_count: ids.length,
            email_status: "The in-app message was saved, but email addresses could not be checked.",
          });
        }
        for (const recipient of listed.data.users) {
          if (!recipientsToFind.has(recipient.id) || !recipient.email) continue;
          recipients.set(recipient.id, {
            email: recipient.email,
            name: String(recipient.user_metadata?.display_name ?? recipient.email.split("@")[0] ?? "Explorer"),
          });
          recipientsToFind.delete(recipient.id);
        }
        if (listed.data.users.length < 200) break;
      }

      const emailResults: boolean[] = [];
      const rowsByUser = new Map(rows.map((row) => [row.recipient_user_id, row]));
      const pending = ids.map((userId) => ({
        userId,
        recipient: recipients.get(userId),
        row: rowsByUser.get(userId)!,
      }));
      let nextIndex = 0;
      const sendWorker = async () => {
        while (nextIndex < pending.length) {
          const current = pending[nextIndex++];
          if (!current.recipient) {
            emailResults.push(false);
            continue;
          }

          const greeting = current.recipient.name ? `Hello, ${current.recipient.name},\n\n` : "";
          const textBody = `${greeting}${message}\n\nSent by ${brand.team}.`;
          const safeName = escapeHtml(current.recipient.name);
          const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
          const safeBrand = escapeHtml(brand.name);
          const htmlBody = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Message from ${safeBrand}</title></head><body style="margin:0;background:${brand.bg};font-family:Arial,Helvetica,sans-serif;color:#302b23;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${brand.bg};padding:24px 12px;"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:16px;"><tr><td style="padding:28px 24px;font-size:16px;line-height:24px;color:#302b23;"><h1 style="margin:0 0 16px;font-size:24px;line-height:32px;color:${brand.color};">A message from ${safeBrand}</h1><p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#302b23;">Hello ${safeName},</p><p style="margin:0 0 20px;font-size:16px;line-height:24px;color:#302b23;">${safeMessage}</p><p style="margin:24px 0 0;font-size:13px;line-height:20px;color:#6b665e;">Sent by ${escapeHtml(brand.team)}.</p></td></tr></table></td></tr></table></body></html>`;

          let accepted = false;
          for (let attempt = 0; attempt < 2 && !accepted; attempt += 1) {
            try {
              const response = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${apiKey}`,
                  "Content-Type": "application/json",
                  "Idempotency-Key": `quizy-message-${current.row.id}`,
                },
                body: JSON.stringify({
                  from: brand.from,
                  to: [current.recipient.email],
                  subject,
                  text: textBody,
                  html: htmlBody,
                }),
                signal: AbortSignal.timeout(15000),
              });
              if (response.ok) {
                accepted = true;
                break;
              }
              if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
                await new Promise((resolve) => setTimeout(resolve, 750));
                continue;
              }
              break;
            } catch {
              if (attempt === 0) {
                await new Promise((resolve) => setTimeout(resolve, 750));
                continue;
              }
            }
          }
          emailResults.push(accepted);
        }
      };

      await Promise.all(Array.from({ length: Math.min(5, pending.length) }, () => sendWorker()));
      const emailSentCount = emailResults.filter(Boolean).length;
      const emailFailedCount = ids.length - emailSentCount;
      const emailStatus = emailFailedCount === 0
        ? `Resend accepted email for ${emailSentCount} player(s).`
        : `Resend accepted ${emailSentCount} email(s); ${emailFailedCount} could not be sent.`;
      return json({
        sent_count: ids.length,
        email_sent_count: emailSentCount,
        email_failed_count: emailFailedCount,
        email_status: emailStatus,
      });
    }

    if (action === "reset_progress") {
      const userId = String(body.user_id ?? "");
      if (!userId) return json({ error: "Player is required." }, 400);
      const { error } = await db.from("quizy_profiles").update({
        total_stars: 0, land_stars: {}, land_correct: {}, land_done: {}, coins: 0,
        best_streak: 0, badges: [], unlocked: [], question_history: {},
        updated_at: new Date().toISOString(),
      }).eq("user_id", userId).eq("app", app);
      if (error) throw new Error(error.message);
      return json({ ok: true });
    }

    if (action === "award_coins") {
      const userId = String(body.user_id ?? "");
      if (!userId) return json({ error: "Player is required." }, 400);
      const amount = Math.max(1, Math.min(1000, Number(body.amount || 25)));
      const { data: profiles, error } = await db.from("quizy_profiles").select("id,coins").eq("user_id", userId).eq("app", app);
      if (error) throw new Error(error.message);
      for (const profile of profiles ?? []) {
        const { error: updateError } = await db.from("quizy_profiles")
          .update({ coins: Number(profile.coins || 0) + amount, updated_at: new Date().toISOString() })
          .eq("id", profile.id);
        if (updateError) throw new Error(updateError.message);
      }
      return json({ ok: true });
    }

    if (action === "user_detail") {
      const userId = String(body.user_id ?? "");
      const { data, error } = await db.auth.admin.getUserById(userId);
      if (error || !data.user) return json({ error: "Player not found." }, 404);
      const [{ data: profileRows }, { data: control }] = await Promise.all([
        db.from("quizy_profiles").select("display_name,total_stars,badges,coins,best_streak").eq("user_id", userId).eq("app", app)
          .order("total_stars", { ascending: false }).limit(1),
        db.from("quizy_user_controls").select("suspended,reason").eq("user_id", userId).maybeSingle(),
      ]);
      const profile = profileRows?.[0];
      return json({ user: {
        user_id: userId,
        display_name: profile?.display_name || data.user.user_metadata?.display_name || "Explorer",
        email_masked: maskEmail(data.user.email || ""),
        suspended: control?.suspended === true,
        total_stars: Number(profile?.total_stars ?? 0),
        badges: Array.isArray(profile?.badges) ? profile.badges.length : 0,
        coins: Number(profile?.coins ?? 0),
        best_streak: Number(profile?.best_streak ?? 0),
      } });
    }

    if (action === "user_action") {
      const userId = String(body.user_id ?? "");
      const next = String(body.operation ?? body.subaction ?? "");
      if (!userId || (next !== "suspend" && next !== "restore")) return json({ error: "Unknown player action." }, 400);
      const { error } = await db.from("quizy_user_controls").upsert(
        {
          user_id: userId,
          suspended: next === "suspend",
          reason: String(body.reason ?? "Command Center action"),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      if (error) throw new Error(error.message);
      return json({ ok: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Command failed" }, 400);
  }
});
