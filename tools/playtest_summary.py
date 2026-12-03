"""Summarise Snabits playtest logs (playtest skill, 29 Nov 2026). Put each tester's .jsonl files in one folder, then run: python playtest_summary.py <folder>"""
import json, sys, pathlib, collections

folder = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
totals = collections.defaultdict(collections.Counter)
for path in sorted(folder.glob("*.jsonl")):
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if not rows:
        continue
    play = [r for r in rows if r["event"] not in ("session_start", "quit")]
    last = play[-1] if play else rows[-1]
    print(f"\n{path.name}: {rows[-1]['t'] / 60:.1f} min, {len(play)} events")
    firsts = {}
    for r in play:
        firsts.setdefault(r["event"], r["t"])
    print("  first time each event happened:", ", ".join(f"{e} {t:.0f}s" for e, t in firsts.items()))
    print(f"  last thing before stopping: {last['event']} {({k: v for k, v in last.items() if k not in ('t', 'event')})} at {last['t']:.0f}s")
    for r in play:
        for key, value in r.items():
            if key not in ("t", "event") and isinstance(value, (str, int, bool)):
                totals[f"{r['event']}.{key}"][value] += 1
print("\nAcross all sessions:")
for key, counter in totals.items():
    print(f"  {key}: " + ", ".join(f"{v} x{n}" for v, n in counter.most_common(8)))
