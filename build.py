"""Build dist/suzgec.xpi: upload it to Mozilla, or load it on your own PC from about:debugging.

Run: python build.py
"""
import pathlib, zipfile

FILES = ["manifest.json", "match.js", "content.js", "options.html", "options.js",
         "blocked.html", "blocked.js", "icon.svg", "temel-liste.csv"]
root = pathlib.Path(__file__).parent
dist = root / "dist"
dist.mkdir(exist_ok=True)

with zipfile.ZipFile(dist / "suzgec.xpi", "w", zipfile.ZIP_DEFLATED) as z:
    for f in FILES:
        z.write(root / f, f)
print("built", dist / "suzgec.xpi")
