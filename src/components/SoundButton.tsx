/**
 * The music-and-sound button for all three apps: opens a small panel with a music volume,
 * a sound effects volume and a switch to silence everything. Saved on the device.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Music2, VolumeX, Volume2, X } from "lucide-react";
import { getSoundSettings, play, setSoundSettings, subscribeSound, wireSound } from "@/lib/sound/engine";

function useSoundSettings() {
  return useSyncExternalStore(subscribeSound, getSoundSettings, () => ({ music: 0.35, effects: 0.8, muted: false }));
}

export function SoundButton({ className = "", label = true }: { className?: string; label?: boolean }) {
  const s = useSoundSettings();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<CSSProperties>({});
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const silent = s.muted || (s.music === 0 && s.effects === 0);

  useEffect(() => wireSound(), []);

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const r = btn.current?.getBoundingClientRect();
      if (!r) return;
      const width = Math.min(300, window.innerWidth - 24);
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, r.right - width));
      setPos({ top: r.bottom + 8, left, width });
    };
    place();
    const away = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={className}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={silent ? "Music and sound: off. Change" : "Music and sound volume"}
        data-sfx="off"
      >
        {silent ? <VolumeX className="size-5" aria-hidden /> : <Music2 className="size-5" aria-hidden />}
      </button>
      {open && (
        <div ref={panel} className="pv-snd" role="dialog" aria-label="Music and sound" style={pos}>
          <div className="pv-snd-head">
            <b>Music and sound</b>
            <button type="button" className="pv-snd-x" onClick={() => setOpen(false)} aria-label="Close" data-sfx="off">
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <label className="pv-snd-row">
            <span>
              <Music2 className="size-4" aria-hidden /> Music
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(s.music * 100)}
              disabled={s.muted}
              onChange={(e) => setSoundSettings({ music: Number(e.target.value) / 100 })}
              aria-valuetext={`${Math.round(s.music * 100)}%`}
            />
            <em>{Math.round(s.music * 100)}</em>
          </label>
          <label className="pv-snd-row">
            <span>
              <Volume2 className="size-4" aria-hidden /> Sounds
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(s.effects * 100)}
              disabled={s.muted}
              onChange={(e) => setSoundSettings({ effects: Number(e.target.value) / 100 })}
              onPointerUp={() => play("correct")}
              onKeyUp={() => play("correct")}
              aria-valuetext={`${Math.round(s.effects * 100)}%`}
            />
            <em>{Math.round(s.effects * 100)}</em>
          </label>
          <button
            type="button"
            className={"pv-snd-mute" + (s.muted ? " is-on" : "")}
            aria-pressed={s.muted}
            onClick={() => setSoundSettings({ muted: !s.muted })}
            data-sfx="off"
          >
            {s.muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
            {s.muted ? "All sound is off. Tap to turn on" : "Turn all sound off"}
          </button>
          {label && <p className="pv-snd-note">Saved on this device.</p>}
        </div>
      )}
    </>
  );
}
