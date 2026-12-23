"""Builds public/i18n/<code>.json from the hand-written tables in scripts/i18n/*.txt and checks them."""
import glob, json, re, os, sys
CODES = ["ha", "yo", "ig", "pcm", "fr", "ar", "es", "pt", "zh"]
here = os.path.dirname(os.path.abspath(__file__))
out = {c: {"words": {}, "patterns": []} for c in CODES}
seen, errors = {}, []
for f in sorted(glob.glob(os.path.join(here, "*.txt"))):
    for n, line in enumerate(open(f, encoding="utf-8").read().split("\n"), 1):
        if not line.strip() or line.startswith("#"):
            continue
        cols = [c.strip() for c in line.split("|")]
        where = f"{os.path.basename(f)}:{n}"
        if len(cols) != 10:
            errors.append(f"{where}: {len(cols)} columns"); continue
        en, rest = cols[0], cols[1:]
        if en in seen:
            errors.append(f"{where}: duplicate of {seen[en]}: {en}"); continue
        seen[en] = where
        ph = sorted(re.findall(r"\{[0-9a-c]\}", en))
        for code, t in zip(CODES, rest):
            if not t:
                errors.append(f"{where}: empty {code}")
            if sorted(re.findall(r"\{[0-9a-c]\}", t)) != ph:
                errors.append(f"{where}: placeholders differ in {code}: {t}")
            if ph:
                out[code]["patterns"].append([en, t])
            else:
                out[code]["words"][en] = t
if errors:
    print("\n".join(errors)); sys.exit(1)
dest = os.path.join(here, "..", "..", "public", "i18n")
os.makedirs(dest, exist_ok=True)
for code, d in out.items():
    # longer patterns first so the most specific one wins
    d["patterns"].sort(key=lambda p: -len(p[0]))
    json.dump(d, open(os.path.join(dest, f"{code}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"{len(seen)} labels, {sum(len(d['patterns']) for d in out.values()) // len(CODES)} patterns, 9 languages")
