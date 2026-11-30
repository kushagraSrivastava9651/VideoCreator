"""Copy the channel's branding from the workspace into a project, so the storyboard can use it.

    brand.py <workspace> <project>

Reads <workspace>/brand/brand.json (channel name and colours) and the logo beside it (logo.png, .jpg, .jpeg,
.webp or .svg), and writes <project>/src/brand.js plus <project>/src/assets/channel-logo.<ext>. `cs` runs this
before every check, preview and build, so a logo uploaded later is picked up by the next build of any video.
Both files are optional: with no logo the videos simply carry none.
"""
import json, os, shutil, sys

root, proj = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
bdir, src = os.path.join(root, "brand"), os.path.join(proj, "src")
cfg = {}
path = os.path.join(bdir, "brand.json")
if os.path.isfile(path):
    try:
        cfg = json.load(open(path))
    except ValueError as e:
        sys.exit(f"brand/brand.json is not valid JSON: {e}")
brand = {"name": str(cfg.get("name") or "").strip(), "highlight": str(cfg.get("highlight") or "").strip(),
         "handle": str(cfg.get("handle") or "").strip(), "cta": str(cfg.get("cta") or "").strip(), "logo": None}

assets = os.path.join(src, "assets")
os.makedirs(assets, exist_ok=True)
for old in os.listdir(assets):                 # a replaced logo must not leave the previous one behind
    if old.startswith("channel-logo."):
        os.remove(os.path.join(assets, old))
for ext in ("png", "jpg", "jpeg", "webp", "svg"):
    logo = os.path.join(bdir, "logo." + ext)
    if os.path.isfile(logo):
        shutil.copy(logo, os.path.join(assets, "channel-logo." + ext))
        brand["logo"] = "assets/channel-logo." + ext
        break
with open(os.path.join(src, "brand.js"), "w") as f:
    f.write("window.BRAND = " + json.dumps(brand, ensure_ascii=False) + ";\n")
print(f"brand     name: {brand['name'] or '(not set)'}   handle: {brand['handle'] or '(not set)'}   logo: {brand['logo'] or 'none yet (put it at brand/logo.png)'}")
