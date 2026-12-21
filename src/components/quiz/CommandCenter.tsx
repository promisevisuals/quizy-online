import { useEffect, useState } from "react";
import { Activity, KeyRound, Mail, MessageSquare, Settings2, ShieldCheck, Users } from "lucide-react";
import { PassesPanel } from "@/components/school/PassesPanel";
import { Link } from "@tanstack/react-router";
import { commandCall, grantAdmin, listAdmins, listFeedback, revokeAdmin, type AdminList, loadEngagement, loadFeedbackReport, loadTraffic, type Engagement, type FeedbackReport, useQuizSession, type CommandSettings, type CommandSummary, type CommandUser, type Traffic } from "@/lib/quiz/cloud";
import { APP, APP_ID, IS_KINGS, IS_SCHOOL } from "@/lib/app";

const TEMPLATES: Record<string, [string, string]> = {
  praise: [
    "Outstanding Explorer",
    `I see the effort you are putting into ${APP.name}. Your consistency, progress and determination have not gone unnoticed. Keep exploring, keep learning and keep earning those badges.`,
  ],
  badge: ["Badge Hunter", "Congratulations on the badges you are earning. Keep exploring. More discoveries are waiting."],
  streak: ["Streak Champion", "Your consistency is impressive. Keep coming back, keep challenging yourself and protect that streak."],
  encourage: ["Keep Exploring", "Keep trying, keep improving and never be afraid of a difficult question. You are doing well."],
};

const SWITCHES: [keyof CommandSettings, string][] = [
  ["maintenance_mode", "Maintenance"],
  ["registrations_enabled", "New accounts"],
  ["feature_battle", "Online and Bluetooth battle"],
  ["feature_current_affairs", "Current affairs"],
  ["feature_sports", "Sports arena"],
  ["feature_daily_challenge", "Daily challenge"],
  ["music_enabled", "Background music flag"],
  ["force_update", "Force update"],
];

type CcTab = "overview" | "explorers" | "messages" | "switches" | "team" | "feedback" | "passes";
const CC_TABS: { id: CcTab; label: string; icon: typeof Users }[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "explorers", label: "Explorers", icon: Users },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "switches", label: "Switches", icon: Settings2 },
  { id: "team", label: "Team", icon: ShieldCheck },
  { id: "feedback", label: "Feedback", icon: MessageSquare },
  ...(IS_SCHOOL ? [{ id: "passes" as CcTab, label: "Learning passes", icon: KeyRound }] : []),
];

export function CommandCenter() {
  const { user, pending } = useQuizSession();
  const [summary, setSummary] = useState<CommandSummary | null>(null);
  const [explorers, setExplorers] = useState<CommandUser[]>([]);
  const [settings, setSettings] = useState<CommandSettings | null>(null);
  const [notes, setNotes] = useState<{ id: string; comment: string | null }[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [subject, setSubject] = useState("Keep exploring");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("Command Center action");
  const [tab, setTab] = useState<CcTab>("overview");
  const [search, setSearch] = useState("");

  function refresh() {
    setError("");
    Promise.all([
      commandCall<CommandSummary>("summary"),
      commandCall<{ users: CommandUser[] }>("users"),
      commandCall<{ settings: CommandSettings }>("settings"),
      listFeedback(),
    ])
      .then(([nextSummary, nextUsers, nextSettings, nextNotes]) => {
        setSummary(nextSummary);
        setExplorers(nextUsers.users ?? []);
        setSettings(nextSettings.settings);
        setNotes(nextNotes);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Command Center is closed"));
  }

  useEffect(() => {
    if (user) refresh();
  }, [user?.id]);

  if (pending) return <p className="text-muted">Checking the owner session…</p>;
  if (!user) {
    return (
      <section className="mx-auto max-w-xl">
        <h2 className="font-display text-3xl font-semibold">Command Center</h2>
        <p className="mt-2 text-muted">Sign in with the {APP.name} owner account. This stays inside that account.</p>
        <Link to="/login" className="mt-4 inline-flex min-h-12 items-center rounded-2xl bg-primary px-5 font-extrabold text-primary-fg">
          Sign in
        </Link>
      </section>
    );
  }
  if (error && !summary) return <p className="text-bad">{error}</p>;
  if (!summary || !settings) return <p className="text-muted">Opening the Command Center…</p>;

  function save(next: CommandSettings) {
    setSettings(next);
    commandCall("save_settings", { settings: next })
      .then(() => setNote("Switches saved."))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not save"));
  }

  return (
    <section className="cc">
      <header className="cc-hero">
        <span className="cc-hero-icon" aria-hidden>
          <ShieldCheck />
        </span>
        <div className="min-w-0">
          <p className="cc-kicker">Owner · {APP.name}</p>
          <h2>Command Center</h2>
          <p>{summary.registered_users ?? 0} explorers · {summary.daily_active ?? 0} active today · {settings.maintenance_mode ? "in maintenance" : "all systems open"}</p>
        </div>
        <button type="button" className="cc-refresh" onClick={refresh}>
          Refresh
        </button>
      </header>
      <nav className="cc-tabs" aria-label="Command Center sections">
        {CC_TABS.map((item) => (
          <button key={item.id} type="button" aria-current={tab === item.id ? "page" : undefined} className={tab === item.id ? "is-on" : ""} onClick={() => setTab(item.id)}>
            <item.icon aria-hidden />
            {item.label}
          </button>
        ))}
      </nav>
      {(note || error) && <p className={error ? "cc-flash is-bad" : "cc-flash"}>{error || note}</p>}
      {tab === "overview" && (
      <>
      <div className="cc-stats">
        {(
          [
            ["Explorers", summary.registered_users],
            ["Installs", summary.detected_installations],
            ["Active today", summary.daily_active],
            ["Played today", summary.daily_players],
            ["Answers today", summary.questions_answered],
            ["Badges held", summary.badges_earned],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="cc-stat">
            <p>{label}</p>
            <b>{value ?? 0}</b>
          </div>
        ))}
      </div>
      <UsagePanels />
      </>
      )}
      {tab === "team" && <AdminsPanel />}
      {tab === "passes" && <PassesPanel />}
      {tab === "switches" && (
      <div className="cc-card">
        <h3 className="font-extrabold">Switches</h3>
        <p className="text-sm text-muted">Changes save as soon as you flip them.</p>
        {SWITCHES.map(([key, label]) => (
          <label key={key} className="cc-switch">
            <span>{label}</span>
            <input
              type="checkbox"
              role="switch"
              checked={Boolean(settings[key])}
              onChange={(event) => save({ ...settings, [key]: event.target.checked })}
            />
          </label>
        ))}
        <label className="mt-3 block text-sm text-muted" htmlFor="version">
          Minimum app version
        </label>
        <input
          id="version"
          defaultValue={settings.min_app_version || "2.2.1"}
          className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-surface-2 px-3 font-bold text-fg"
          onBlur={(event) => {
            if (event.target.value === settings.min_app_version) return;
            save({ ...settings, min_app_version: event.target.value });
          }}
        />
        <label className="mt-3 block text-sm text-muted" htmlFor="announce">
          Announcement
        </label>
        <textarea
          id="announce"
          defaultValue={settings.announcement ?? ""}
          rows={3}
          className="mt-1 w-full rounded-2xl border border-line bg-surface-2 px-3 py-2 text-fg"
          onBlur={(event) => {
            const next = event.target.value.trim() || null;
            if (next === settings.announcement) return;
            save({ ...settings, announcement: next });
          }}
        />
      </div>
      )}
      {tab === "messages" && (
      <form
        className="cc-card"
        onSubmit={(event) => {
          event.preventDefault();
          commandCall<{ sent_count?: number; email_status?: string }>("send_message", {
            user_ids: picked,
            subject,
            message: body,
            email_requested: true,
            sender_name: IS_KINGS ? "King's Bible Quest" : IS_SCHOOL ? "School at Home" : "Quizy Expedition Commander",
          })
            .then((result) => {
              setBody("");
              setNote(`Delivered inside ${APP.name} to ${result.sent_count ?? picked.length} explorer(s). ${result.email_status ?? ""}`);
            })
            .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Message failed"));
        }}
      >
        <h3 className="font-extrabold">Message explorers</h3>
        <p className="text-sm text-muted">Pick a template or write your own, tick who should get it, then send. It arrives inside {APP.name}.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(TEMPLATES).map(([id, [title, message]]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSubject(title);
                setBody(message);
              }}
              className="min-h-11 rounded-2xl border border-line px-3 text-sm font-extrabold"
            >
              {title}
            </button>
          ))}
        </div>
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className="mt-3 min-h-11 w-full rounded-2xl border border-line bg-surface-2 px-3 font-bold text-fg"
        />
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={5}
          className="mt-2 w-full rounded-2xl border border-line bg-surface-2 px-3 py-2 text-fg"
        />
        <div className="cc-pickbar">
          <span>{picked.length} picked</span>
          <button type="button" onClick={() => setPicked(explorers.filter((e) => !e.suspended).map((e) => e.user_id))}>
            Pick all active
          </button>
          <button type="button" onClick={() => setPicked([])}>
            Clear
          </button>
        </div>
        <ul className="cc-picklist">
          {explorers.map((explorer) => (
            <li key={explorer.user_id}>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={picked.includes(explorer.user_id)}
                  onChange={(event) =>
                    setPicked((current) =>
                      event.target.checked ? [...current, explorer.user_id] : current.filter((id) => id !== explorer.user_id),
                    )
                  }
                />
                <span className="font-extrabold">{explorer.display_name}</span>
                <span className="text-sm text-muted">
                  {explorer.email_masked} · {explorer.total_stars} stars · {explorer.suspended ? "suspended" : "active"}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <button type="submit" className="cc-primary" disabled={!picked.length || !body.trim()}>
          Send to {picked.length} explorer{picked.length === 1 ? "" : "s"}
        </button>
      </form>
      )}
      {tab === "explorers" && (
      <div className="cc-card">
        <h3 className="font-extrabold">Explorers</h3>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name"
          aria-label="Search explorers by name"
          className="cc-input"
        />
        <label className="mt-2 block text-sm text-muted" htmlFor="reason">
          Reason for a suspension
        </label>
        <input
          id="reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-surface-2 px-3 text-fg"
        />
        <ul className="cc-people">
          {explorers
            .filter((explorer) => !search.trim() || (explorer.display_name ?? "").toLowerCase().includes(search.trim().toLowerCase()))
            .map((explorer) => (
            <li key={explorer.user_id} className={explorer.suspended ? "is-off" : ""}>
              <span className="cc-avatar" aria-hidden>
                {(explorer.display_name || "?").slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <b>{explorer.display_name}</b>
                <small>
                  {explorer.total_stars} stars · {explorer.email_masked} · last active{" "}
                  {explorer.last_active ? new Date(explorer.last_active).toLocaleDateString() : "—"}
                </small>
              </span>
              <button
                type="button"
                onClick={() =>
                  commandCall("user_action", {
                    user_id: explorer.user_id,
                    action: explorer.suspended ? "restore" : "suspend",
                    reason,
                  })
                    .then(() => refresh())
                    .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not update the explorer"))
                }
                className={explorer.suspended ? "cc-btn is-good" : "cc-btn"}
              >
                {explorer.suspended ? "Restore" : "Suspend"}
              </button>
            </li>
          ))}
        </ul>
      </div>
      )}
      {tab === "feedback" && (
      <>
      <FeedbackPanel />
      <div className="cc-card">
        <h3 className="font-extrabold">Notes from explorers</h3>
        {notes.length === 0 && <p className="mt-2 text-muted">No notes yet.</p>}
        <ul className="mt-2 space-y-3">
          {notes.map((item) => (
            <li key={item.id} className="cc-quote">
              {item.comment}
            </li>
          ))}
        </ul>
      </div>
      </>
      )}
    </section>
  );
}

const USAGE_APPS = [
  { id: "quizy", name: "Quizy" },
  { id: "kings", name: "King's Bible Quest" },
  { id: "school", name: "School at Home" },
] as const;

/** Visitors and real use for any of the three apps, switchable from one Command Center. */
function UsagePanels() {
  const [app, setApp] = useState<string>(APP_ID);
  return (
    <>
      <div className="cc-card">
        <h3 className="font-extrabold">Which app?</h3>
        <div className="mt-2 flex flex-wrap gap-2" role="tablist">
          {USAGE_APPS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={app === a.id}
              onClick={() => setApp(a.id)}
              className={`min-h-10 rounded-2xl border px-3 text-sm font-extrabold ${app === a.id ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2"}`}
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>
      <TrafficPanel key={`t-${app}`} app={app} />
      <EngagementPanel key={`e-${app}`} app={app} />
    </>
  );
}

function EngagementPanel({ app }: { app: string }) {
  const [e, setE] = useState<Engagement | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    loadEngagement(app)
      .then(setE)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Time-spent counts are unavailable"));
  }, [app]);
  const series = e?.series ?? [];
  const max = Math.max(1, ...series.map((d) => d.visitors));
  const justLooked = e ? Math.max(0, e.visitors_7d - e.active_7d) : 0;
  const lessonWord = app === "school" ? "Lessons finished" : "Rounds and games";
  return (
    <div className="cc-card">
      <h3 className="font-extrabold">Real use: who actually played</h3>
      <p className="mt-1 text-sm text-muted">
        “Really used it” means at least 2 minutes of tapping in a day, or finishing at least one {app === "school" ? "lesson" : "round or game"}. Counting started 14 December 2026.
      </p>
      {error ? (
        <p className="mt-2 text-sm text-muted">{error}</p>
      ) : !e ? (
        <p className="mt-2 text-sm text-muted">Counting…</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ["Really used it today", e.active_today],
                ["Really used it, 7 days", e.active_7d],
                ["Only looked, 7 days", justLooked],
                ["Came back on 2+ days", e.returning_7d],
                ["Minutes today", e.minutes_today],
                ["Minutes, 7 days", e.minutes_7d],
                ["Average minutes a day", e.avg_minutes_7d],
                [`${lessonWord}, 7 days`, e.plays_7d],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line bg-surface-2 p-3">
                <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
                <p className="font-display text-2xl font-semibold">{value ?? 0}</p>
              </div>
            ))}
          </div>
          <h4 className="mt-4 text-sm font-extrabold">Time spent per device, last 7 days</h4>
          <ul className="mt-2 grid gap-1 text-sm">
            {(
              [
                ["Under 1 minute", e.bands_7d.under_1],
                ["1 to 5 minutes", e.bands_7d.m1_5],
                ["5 to 15 minutes", e.bands_7d.m5_15],
                ["15 to 60 minutes", e.bands_7d.m15_60],
                ["Over an hour", e.bands_7d.over_60],
              ] as const
            ).map(([label, n]) => (
              <li key={label} className="flex justify-between rounded-xl bg-surface-2 px-3 py-1.5">
                <span>{label}</span>
                <b>{n}</b>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex h-32 items-end gap-1" role="img" aria-label="Visitors and real users per day for the last 14 days">
            {series.map((d) => (
              <div key={d.day} className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end" title={`${d.day}: ${d.visitors} visitors, ${d.active} really used it, ${d.minutes} minutes`}>
                <span className="text-[10px] font-bold text-muted">{d.active || ""}</span>
                <span className="relative w-full max-w-7 rounded-t-md bg-line" style={{ height: `${Math.max(3, (d.visitors / max) * 100)}%` }}>
                  <span className="absolute inset-x-0 bottom-0 rounded-t-md bg-good" style={{ height: `${d.visitors ? (Math.min(d.active, d.visitors) / d.visitors) * 100 : 0}%` }} />
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Grey bars are all visitors per day; the green part is those who really used it.</p>
        </>
      )}
    </div>
  );
}

function TrafficPanel({ app = APP_ID }: { app?: string }) {
  const [t, setT] = useState<Traffic | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    loadTraffic(app)
      .then(setT)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Visitor counts are unavailable"));
  }, [app]);
  const series = t?.series ?? [];
  const max = Math.max(1, ...series.map((d) => d.visitors));
  return (
    <div className="cc-card">
      <h3 className="font-extrabold">Visitors and sign-ups</h3>
      {error ? (
        <p className="mt-2 text-sm text-muted">{error}</p>
      ) : !t ? (
        <p className="mt-2 text-sm text-muted">Counting…</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ["Visitors today", t.visitors_today],
                ["Visitors, 7 days", t.visitors_7d],
                ["Visitors, 30 days", t.visitors_30d],
                ["Page views, 7 days", t.views_7d],
                ["Sign-ups today", t.signups_today],
                ["Sign-ups, 7 days", t.signups_7d],
                ["Sign-ups, 30 days", t.signups_30d],
                ["Weekly players, 7 days", t.weekly_players_7d],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line bg-surface-2 p-3">
                <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
                <p className="font-display text-2xl font-semibold">{value ?? 0}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex h-32 items-end gap-1" role="img" aria-label="Visitors per day for the last 14 days">
            {series.map((d) => (
              <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${d.day}: ${d.visitors} visitors, ${d.signups} sign-ups`}>
                <span className="text-[10px] font-bold text-muted">{d.visitors || ""}</span>
                <span className="w-full max-w-7 rounded-t-md bg-primary" style={{ height: `${Math.max(3, (d.visitors / max) * 100)}%` }} />
                <span className="text-[10px] font-bold text-good">{d.signups ? `+${d.signups}` : "\u00a0"}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            Visitors count once per browser per day (Lagos time). Bars cover the last 14 days; “+N” is new explorer accounts. {t.signups_total} explorer accounts in all.
          </p>
        </>
      )}
    </div>
  );
}

const SOURCE_NAMES: Record<string, string> = {
  direct: "Typed the link / bookmark",
  share: `A shared ${APP.name} link`,
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X (Twitter)",
  google: "Google",
  search: "Other search",
  promisevisuals: "promisevisuals.com",
  "installed-app": "Installed app",
  unknown: "Before tracking started",
};

function FeedbackPanel() {
  const [r, setR] = useState<FeedbackReport | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    loadFeedbackReport()
      .then(setR)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Feedback is unavailable"));
  }, []);
  const sources = r?.sources_30d ?? [];
  const total = Math.max(1, sources.reduce((n, s) => n + s.visitors, 0));
  return (
    <div className="cc-card">
      <h3 className="font-extrabold">Where visitors come from, and what they say</h3>
      {error ? (
        <p className="mt-2 text-sm text-muted">{error}</p>
      ) : !r ? (
        <p className="mt-2 text-sm text-muted">Loading…</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                ["👍 30 days", r.up_30d],
                ["👎 30 days", r.down_30d],
                ["Came back, 7 days", r.returning_7d],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line bg-surface-2 p-3">
                <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
                <p className="font-display text-2xl font-semibold">{value ?? 0}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs font-extrabold uppercase tracking-wide text-muted">Visitors by source, 30 days</p>
          <ul className="mt-2 grid gap-1.5">
            {sources.length === 0 ? <li className="text-sm text-muted">No visitors yet.</li> : null}
            {sources.map((s) => (
              <li key={s.source} className="grid grid-cols-[9rem_1fr_2rem] items-center gap-2 text-sm">
                <span className="truncate font-bold">{SOURCE_NAMES[s.source] ?? s.source}</span>
                <span className="h-2.5 rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${(s.visitors / total) * 100}%` }} />
                </span>
                <span className="text-right font-extrabold">{s.visitors}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs font-extrabold uppercase tracking-wide text-muted">Latest feedback</p>
          <ul className="mt-2 grid gap-2">
            {(r.items ?? []).length === 0 ? <li className="text-sm text-muted">No feedback yet. It appears here as soon as a child or parent taps 👍 or 👎.</li> : null}
            {(r.items ?? []).slice(0, 25).map((f, i) => (
              <li key={`${f.at}-${i}`} className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm">
                <span className="font-extrabold">
                  {f.rating === 1 ? "👍" : f.rating === -1 ? "👎" : f.kind === "problem" ? "⚠️ Problem" : "💡 Idea"}
                </span>{" "}
                {f.comment ? <span>{f.comment}</span> : <span className="text-muted">(no comment)</span>}
                <span className="block text-xs text-muted">
                  {new Date(f.at).toLocaleString()} · {f.context ?? "app"}
                  {f.name ? ` · ${f.name}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function AdminsPanel() {
  const [list, setList] = useState<AdminList | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "owner">("admin");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);

  const load = () =>
    listAdmins()
      .then(setList)
      .catch((caught: unknown) => setNote({ text: caught instanceof Error ? caught.message : "Could not load admins", good: false }));
  useEffect(() => {
    void load();
  }, []);

  const add = () => {
    if (!email.trim() || busy) return;
    setBusy(true);
    setNote(null);
    grantAdmin(email.trim(), role)
      .then((result) => {
        setNote({ text: `${result.name} is now ${result.role === "owner" ? "an owner" : "an admin"}. They'll see the Command Center next time they open ${APP.name} signed in.`, good: true });
        setEmail("");
        return load();
      })
      .catch((caught: unknown) => setNote({ text: caught instanceof Error ? caught.message : "Could not add that email", good: false }))
      .finally(() => setBusy(false));
  };

  const remove = (userId: string, name: string) => {
    if (!window.confirm(`Remove Command Center access for ${name}?`)) return;
    setBusy(true);
    revokeAdmin(userId)
      .then(() => {
        setNote({ text: `${name} no longer has Command Center access.`, good: true });
        return load();
      })
      .catch((caught: unknown) => setNote({ text: caught instanceof Error ? caught.message : "Could not remove access", good: false }))
      .finally(() => setBusy(false));
  };

  return (
    <div className="cc-card">
      <h3 className="font-extrabold">Who can use the Command Center</h3>
      {list?.can_manage ? (
        <>
          <p className="mt-1 text-sm text-muted">
            Type the email of someone who already has an account. <b>Admins</b> can use the Command Center; <b>owners</b> can also add and remove people.
          </p>
          <form
            className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              add();
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              autoComplete="off"
              className="min-h-11 rounded-xl border border-line bg-surface-2 px-3 text-fg"
              aria-label="Email to give access"
            />
            <select value={role} onChange={(event) => setRole(event.target.value as "admin" | "owner")} className="min-h-11 rounded-xl border border-line bg-surface-2 px-3 font-bold" aria-label="Access level">
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
            </select>
            <button type="submit" disabled={busy || !email.trim()} className="min-h-11 rounded-xl bg-primary px-4 font-extrabold text-primary-fg disabled:opacity-50">
              Give access
            </button>
          </form>
        </>
      ) : list ? (
        <p className="mt-1 text-sm text-muted">Only owners can add or remove people.</p>
      ) : null}
      {note ? <p className={`mt-2 text-sm font-bold ${note.good ? "text-good" : "text-bad"}`}>{note.text}</p> : null}
      <ul className="mt-3 grid gap-2">
        {(list?.admins ?? []).map((admin) => (
          <li key={admin.user_id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm">
            <span className="min-w-0">
              <b className="block truncate">
                {admin.name}
                {admin.user_id === list?.me ? " (you)" : ""}
              </b>
              <span className="text-xs text-muted">
                {admin.email} · {admin.role === "owner" ? "Owner" : "Admin"}
              </span>
            </span>
            {list?.can_manage && admin.user_id !== list.me ? (
              <button type="button" onClick={() => remove(admin.user_id, admin.name)} disabled={busy} className="min-h-9 shrink-0 rounded-xl border border-line px-3 text-xs font-extrabold">
                Remove
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

