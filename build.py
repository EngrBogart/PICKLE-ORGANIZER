"""Builds index.html, one file that works offline.

    python build.py

If private/starting-session.json exists (a backup from the earlier Tournament
Manager), it is built in as the first session, into private/ only, because it
holds players' names. The public index.html never includes it.
"""
import base64, hashlib, json, pathlib

root = pathlib.Path(__file__).parent
src = root / "src"
read = lambda name: (src / name).read_text(encoding="utf-8")

font = base64.b64encode((src / "archivo.woff2").read_bytes()).decode()
face = ("@font-face{font-family:'Archivo Variable';src:url(data:font/woff2;base64," + font +
        ") format('woff2');font-weight:100 900;font-stretch:62% 125%;font-display:swap}")


def build(target, data="null"):
    page = read("page.html").replace("/*FONTS*/", face)
    code = read("core.js").replace("/*DATA*/", data) + read("looks.js") + read("rally.js") + read("flair.js") + read("open.js") + read("cloud.js") + read("themes.js") + read("iso.js") + read("link.js") + read("points.js") + read("status.js") + read("court.js") + read("tv.js") + read("me.js") + read("poster.js") + read("stats.js") + read("offline.js") + read("views.js")
    mark = hashlib.sha256((page + code).encode()).hexdigest()[:10]  # open pages compare it to notice a new version
    target.write_text(page + code.replace("/*BUILD*/", mark), encoding="utf-8")
    print("built", target.relative_to(root))


build(root / "index.html")
private = root / "private" / "starting-session.json"
if private.exists():
    data = json.dumps(json.loads(private.read_text(encoding="utf-8")), ensure_ascii=False, separators=(",", ":"))
    build(root / "private" / "pickleball-tournaments.html", data.replace("</", "<\\/"))
