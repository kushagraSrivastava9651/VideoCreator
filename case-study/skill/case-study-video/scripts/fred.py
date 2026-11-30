"""Real data for charts: a FRED series as a ready-to-paste JS array for DOCU.series().

    fred.py DGS10 --from 2026-01-01 [--to 2026-10-21] [--every 4] [--x months|days] [--name UST10]

Prints `const UST10 = [[x, value], …];` where x is months (default) or days since --from, keeping one point per
--every days plus the series' max and min and the last value, then a summary line (first, last, min, max with dates)
to quote in the source line. Common series: DGS10 (US 10-yr yield), DGS2, FEDFUNDS, CPIAUCSL, DCOILBRENTEU (Brent),
DEXINUS (₹ per US$), VIXCLS. No API key needed. Always say "Federal Reserve H.15 via FRED" (or the series' source).
"""
import argparse, csv, datetime as dt, io, sys, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument("series")
ap.add_argument("--from", dest="start", required=True)
ap.add_argument("--to", dest="end", default=dt.date.today().isoformat())
ap.add_argument("--every", type=int, default=4)
ap.add_argument("--x", choices=["months", "days"], default="months")
ap.add_argument("--name")
a = ap.parse_args()
url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={a.series}&cosd={a.start}&coed={a.end}"
raw = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read().decode()
rows = [(dt.date.fromisoformat(d), float(v)) for d, v in csv.reader(io.StringIO(raw)) if d[:1].isdigit() and v not in ("", ".")]
if not rows:
    sys.exit(f"no data for {a.series} {a.start}…{a.end}")
d0 = dt.date.fromisoformat(a.start)
hi, lo = max(rows, key=lambda r: r[1]), min(rows, key=lambda r: r[1])
keep, last = [], None
for d, v in rows:
    if last is None or (d - last).days >= a.every or (d, v) in (hi, lo, rows[-1]):
        keep.append((d, v)); last = d
X = (lambda d: round((d - d0).days / 30.44, 3)) if a.x == "months" else (lambda d: (d - d0).days)
print(f"const {a.name or a.series} = " + str([[X(d), v] for d, v in keep]).replace(" ", "") + ";")
print(f"// {a.series}: {rows[0][0]} {rows[0][1]} → {rows[-1][0]} {rows[-1][1]} · max {hi[1]} ({hi[0]}) · min {lo[1]} ({lo[0]}) · {len(keep)} of {len(rows)} points")
