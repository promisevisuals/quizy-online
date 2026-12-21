import { useEffect, useState } from "react";
import { supabase } from "@/lib/quiz/cloud";
import { LEVELS } from "@/lib/school/lessons";
import { minutes, whatsappLink } from "@/lib/school/plan";

type Pass = {
  id: string;
  code: string;
  child: string;
  phone: string | null;
  levels: string[];
  ends_on: string;
  revoked: boolean;
  note: string | null;
  devices: number;
  max_devices: number;
  used_day: number;
  used_week: number;
};
type Config = { whatsapp: string; price_naira: number; free_day_min: number; free_week_min: number; paid_day_min: number; paid_week_min: number };

const className = (id: string) => LEVELS.find((l) => l.id === id)?.name ?? id;
const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const today = () => new Date(Date.now() + 3600_000).toISOString().slice(0, 10);

async function call<T>(fn: string, args: Record<string, unknown> = {}) {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

/** Command Center: learning passes for School at Home (paid time per child, per class, per month). */
export function PassesPanel() {
  const [passes, setPasses] = useState<Pass[]>([]);
  const [cfg, setCfg] = useState<Config | null>(null);
  const [err, setErr] = useState("");
  const [flash, setFlash] = useState("");
  const [child, setChild] = useState("");
  const [phone, setPhone] = useState("");
  const [levels, setLevels] = useState<string[]>([]);
  const [months, setMonths] = useState(1);
  const [note, setNote] = useState("");
  const [made, setMade] = useState<Pass | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  const load = () =>
    call<{ config: Config; passes: Pass[] }>("school_pass_list")
      .then((r) => {
        setPasses(r.passes ?? []);
        setCfg(r.config);
        setErr("");
      })
      .catch((e: Error) => setErr(e.message));
  useEffect(() => {
    void load();
  }, []);

  const create = async () => {
    setBusy(true);
    setErr("");
    try {
      const p = await call<{ id: string; code: string; child_name: string; parent_phone: string | null; levels: string[]; ends_on: string }>("school_pass_create", {
        p_child: child,
        p_phone: phone,
        p_levels: levels,
        p_months: months,
        p_note: note || null,
      });
      setMade({ id: p.id, code: p.code, child: p.child_name, phone: p.parent_phone, levels: p.levels, ends_on: p.ends_on, revoked: false, note, devices: 0, max_devices: 2, used_day: 0, used_week: 0 });
      setChild("");
      setPhone("");
      setLevels([]);
      setNote("");
      setMonths(1);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const update = async (p: Pass, args: Record<string, unknown>, done: string) => {
    try {
      await call("school_pass_update", { p_id: p.id, ...args });
      setFlash(done);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const shareText = (p: Pass) =>
    `Hello! Here is ${p.child}'s School at Home learning pass.\n\nCode: ${p.code}\nClass: ${p.levels.map(className).join(", ")}\nValid until: ${fmtDate(p.ends_on)}\n\nOpen School at Home → Settings → Learning time → Get more learning time, and type the code. Thank you!\nhttps://school.promisevisuals.com`;
  const waTo = (p: Pass) => (p.phone ? whatsappLink(p.phone, shareText(p)) : `https://wa.me/?text=${encodeURIComponent(shareText(p))}`);

  const saveCfg = async (next: Config) => {
    try {
      await call("school_plan_config_set", {
        p_whatsapp: next.whatsapp,
        p_price: next.price_naira,
        p_free_day: next.free_day_min,
        p_free_week: next.free_week_min,
        p_paid_day: next.paid_day_min,
        p_paid_week: next.paid_week_min,
      });
      setFlash("Limits saved.");
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const shown = passes.filter((p) => !q || `${p.child} ${p.code} ${p.phone ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const active = passes.filter((p) => !p.revoked && p.ends_on >= today()).length;

  return (
    <div className="cc-passes">
      {(err || flash) && <p className={err ? "cc-flash is-bad" : "cc-flash"}>{err || flash}</p>}
      <div className="cc-card">
        <h3 className="font-extrabold">New learning pass</h3>
        <p className="text-sm text-muted">After the parent pays, make a pass here and send them the code on WhatsApp.</p>
        <input className="cc-input" placeholder="Child's name" value={child} onChange={(e) => setChild(e.target.value)} />
        <input className="cc-input" placeholder="Parent's WhatsApp number (optional), e.g. 0803…" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
        <p className="mt-3 text-sm font-bold">Classes ({cfg ? `₦${cfg.price_naira.toLocaleString("en-NG")}` : "₦1,000"} each per month)</p>
        <div className="cc-levels">
          {LEVELS.map((l) => (
            <label key={l.id} className={levels.includes(l.id) ? "is-on" : ""}>
              <input type="checkbox" checked={levels.includes(l.id)} onChange={(e) => setLevels((x) => (e.target.checked ? [...x, l.id] : x.filter((y) => y !== l.id)))} />
              {l.name}
            </label>
          ))}
        </div>
        <label className="mt-3 block text-sm font-bold" htmlFor="pass-months">
          How long
        </label>
        <select id="pass-months" className="cc-input" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
          {[1, 2, 3, 6, 12].map((m) => (
            <option key={m} value={m}>
              {m} month{m > 1 ? "s" : ""}
              {cfg && levels.length ? ` (₦${(cfg.price_naira * m * levels.length).toLocaleString("en-NG")})` : ""}
            </option>
          ))}
        </select>
        <input className="cc-input" placeholder="Note for yourself (optional), e.g. paid by transfer" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="button" className="cc-primary" disabled={busy || !child.trim() || !levels.length} onClick={create}>
          {busy ? "Making the pass…" : "Make pass"}
        </button>
        {made && (
          <div className="cc-made">
            <p>
              Pass for <b>{made.child}</b>: <code>{made.code}</code>
            </p>
            <p className="text-sm">
              {made.levels.map(className).join(", ")} · until {fmtDate(made.ends_on)}
            </p>
            <div className="cc-made-row">
              <a className="cc-wa" href={waTo(made)} target="_blank" rel="noreferrer">
                Send on WhatsApp
              </a>
              <button type="button" className="cc-btn is-good" onClick={() => void navigator.clipboard?.writeText(made.code).then(() => setFlash("Code copied."))}>
                Copy code
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="cc-card">
        <h3 className="font-extrabold">Passes ({active} active)</h3>
        <input className="cc-input" placeholder="Search by name, code or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        {!shown.length && <p className="mt-3 text-sm text-muted">No passes yet.</p>}
        <ul className="cc-passlist">
          {shown.map((p) => {
            const ended = p.ends_on < today();
            const status = p.revoked ? "Stopped" : ended ? "Ended" : "Active";
            return (
              <li key={p.id} className={p.revoked || ended ? "is-off" : ""}>
                <div className="cc-pass-top">
                  <b>{p.child}</b>
                  <code>{p.code}</code>
                  <em className={`cc-pass-st is-${status.toLowerCase()}`}>{status}</em>
                </div>
                <p className="text-sm">
                  {p.levels.map(className).join(", ")} · until {fmtDate(p.ends_on)} · {p.devices}/{p.max_devices} devices
                  {p.phone ? ` · ${p.phone}` : ""}
                </p>
                <p className="text-sm text-muted">
                  Used today {minutes(p.used_day)}, this week {minutes(p.used_week)}
                  {p.note ? ` · ${p.note}` : ""}
                </p>
                <div className="cc-pass-actions">
                  <button type="button" className="cc-btn is-good" onClick={() => update(p, { p_add_months: 1 }, `${p.child}: one more month added.`)}>
                    +1 month
                  </button>
                  <a className="cc-btn is-good cc-linkbtn" href={waTo(p)} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                  {p.devices > 0 && (
                    <button type="button" className="cc-btn" onClick={() => update(p, { p_reset_devices: true }, `${p.child}: devices cleared. The code can be typed on a new phone.`)}>
                      Clear devices
                    </button>
                  )}
                  <button type="button" className="cc-btn" onClick={() => update(p, { p_revoked: !p.revoked }, p.revoked ? `${p.child}: pass switched back on.` : `${p.child}: pass stopped.`)}>
                    {p.revoked ? "Switch on" : "Stop"}
                  </button>
                </div>
                <details className="cc-pass-more">
                  <summary>Change classes</summary>
                  <div className="cc-levels">
                    {LEVELS.map((l) => (
                      <label key={l.id} className={p.levels.includes(l.id) ? "is-on" : ""}>
                        <input
                          type="checkbox"
                          checked={p.levels.includes(l.id)}
                          onChange={(e) => {
                            const next = e.target.checked ? [...p.levels, l.id] : p.levels.filter((y) => y !== l.id);
                            if (next.length) void update(p, { p_levels: next }, `${p.child}: classes updated.`);
                          }}
                        />
                        {l.name}
                      </label>
                    ))}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </div>

      {cfg && <LimitsCard cfg={cfg} onSave={saveCfg} />}
    </div>
  );
}

function LimitsCard({ cfg, onSave }: { cfg: Config; onSave: (c: Config) => void }) {
  const [c, setC] = useState(cfg);
  useEffect(() => setC(cfg), [cfg]);
  const num = (k: keyof Config, label: string, unit: string) => (
    <label className="cc-limit">
      <span>{label}</span>
      <input type="number" min={0} value={c[k] as number} onChange={(e) => setC({ ...c, [k]: Number(e.target.value) })} />
      <small>{unit}</small>
    </label>
  );
  return (
    <div className="cc-card">
      <h3 className="font-extrabold">Learning time limits</h3>
      <p className="text-sm text-muted">Free time is per phone or tablet. Pass time is per child, shared across their devices. Days reset at midnight and weeks on Monday (Nigerian time).</p>
      <div className="cc-limits">
        {num("free_day_min", "Free: each day", "minutes")}
        {num("free_week_min", "Free: each week", "minutes")}
        {num("paid_day_min", "Pass: each day", "minutes")}
        {num("paid_week_min", "Pass: each week", "minutes")}
        {num("price_naira", "Pass price per class", "naira a month")}
      </div>
      <label className="mt-3 block text-sm font-bold" htmlFor="cc-wa-num">
        WhatsApp number parents message
      </label>
      <input id="cc-wa-num" className="cc-input" value={c.whatsapp} onChange={(e) => setC({ ...c, whatsapp: e.target.value })} inputMode="tel" />
      <button type="button" className="cc-primary" onClick={() => onSave(c)}>
        Save limits
      </button>
    </div>
  );
}
