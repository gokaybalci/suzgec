"""Build dist/suzgec.xpi (upload to Mozilla) and dist/suzgec-test.xpi (load on your own PC).

Firefox refuses admin_install_only add-ons unless an enterprise policy installs them,
so the test build leaves that key out. Run: python build.py
"""
import json, pathlib, zipfile

FILES = ["match.js", "content.js", "options.html", "options.js", "blocked.html", "blocked.js", "icon.svg"]
root = pathlib.Path(__file__).parent
dist = root / "dist"
dist.mkdir(exist_ok=True)
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
assert manifest["browser_specific_settings"]["gecko"]["admin_install_only"] is True

test_manifest = json.loads(json.dumps(manifest))
del test_manifest["browser_specific_settings"]["gecko"]["admin_install_only"]

for name, m in [("suzgec.xpi", manifest), ("suzgec-test.xpi", test_manifest)]:
    with zipfile.ZipFile(dist / name, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", json.dumps(m, ensure_ascii=False, indent=2))
        for f in FILES:
            z.write(root / f, f)
    print("built", dist / name)
