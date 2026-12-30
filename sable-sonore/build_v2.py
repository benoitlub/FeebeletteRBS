"""Reproduce the original export, then assemble the branch's offline player."""
from pathlib import Path
import re
import hashlib
import json
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def inline_channels():
    """Inline only the branch's local, named JS imports for file:// playback."""
    def include(match):
        name, path = match.groups()
        source = read(path)
        exports = re.findall(r"^export (?:class|function|const) (\w+)", source, re.M)
        if name not in exports or re.search(r"^import ", source, re.M):
            raise ValueError(f"Check named export {name} in {path}")
        body = re.sub(r"^export (?=(?:class|const|function) )", "", source, flags=re.M)
        return f"const {name} = (()=>{{\n{body}\nreturn {name};\n}})();"

    source = re.sub(r"^import \{ (\w+) \} from '\./([\w-]+\.mjs)';$",
                    include, read("v2.mjs"), flags=re.M)
    if re.search(r"^import |^export (?!function mountV2\()", source, re.M):
        raise ValueError("Check imports and exports in v2.mjs")
    return source.replace("export function mountV2(", "function mountV2(")


def apply_web_overlay(page):
    # The live player was edited directly after the archived v3/v2 assembly.
    # Preserve the reviewed edits as a strict, auditable overlay. A change to
    # the assembly requires an explicit rebase; never silently drop live features.
    overlay = json.loads(read("web-player-overlay.json"))
    if overlay["version"] != 1 or hashlib.sha256(page).hexdigest() != overlay["base_sha256"]:
        raise ValueError("Rebase web-player-overlay.json on the reviewed assembled player")
    lines = page.decode("utf-8").splitlines(keepends=True)
    for change in reversed(overlay["changes"]):
        start = change["start"]
        end = start + len(change["old"])
        if lines[start:end] != change["old"]:
            raise ValueError(f"Web player overlay mismatch at line {start + 1}")
        lines[start:end] = change["new"]
    return "".join(lines).encode("utf-8")


def render():
    subprocess.run([sys.executable, "build.py"], cwd=HERE, check=True)
    page = read("dist/index.html")

    # Preserve the archived v3 reader, including its original help text.
    a=page.index("<h3>Lueur</h3>")
    b=page.index("<h3>Deux oreilles",a)
    page=page[:a]+"""<h3>Lueur et effets</h3>
<p>Ouvre Effets avant une séance ou touche les curseurs en haut à gauche pendant la lecture. Le pourtour suit la respiration guidée ou la vague propre à chaque son. Les vibrations sont actives sur les appareils compatibles. Tu peux les essayer et les couper dans Effets.</p>
<p>Le Phare de Rotas est facultatif. Seul ce mode demande la caméra arrière pour éclairer un mur. Ne dirige jamais la LED vers les yeux. Arrête la séance au moindre inconfort.</p>
"""+page[b:]
    # Fail loudly if the original player changes its initialization or frame loop.
    for marker, addition in [
        ("</style>", read("v2.css") + "\n" + read("effects.css") + "\n"),
        ('<dialog id="about"', read("effects.html") + "\n"),
        ("const coach=createCoach();", inline_channels() + "\nconst v2Frame = mountV2();\n"),
        ("if(second!==lastSecond){",
         "const lightLevel=v2Frame(ms,t,cfg.duration,key,tone.icon,b,state);\n "),
        ("r=Math.min(box.height*.453,box.width*.439);",
         "if(!box.width||!box.height)return;\n  "),
    ]:
        if page.count(marker) != 1:
            raise ValueError(f"Check the original player's insertion point: {marker}")
        page = page.replace(marker, addition + marker)
    # The original canvas now lives inside Lueur during playback. Keep drawing it.
    old = "if(aurora.open){paintLight(t,pattern,b);return}"
    if page.count(old) != 1:
        raise ValueError("Check the Lueur drawing hook")
    page = page.replace(old, "if(aurora.open)paintLight(t,true,{scale:lightLevel});")
    return apply_web_overlay(page.encode("utf-8"))


if __name__ == "__main__":
    target = (HERE / "dist" if sys.argv[1:] == ["--site"] else ROOT) / "index.html"
    page = render()
    if sys.argv[1:] == ["--check"]:
        if target.read_bytes() != page:
            sys.exit("Rebuild index.html with python3 sable-sonore/build_v2.py")
        print("OK · index.html")
    elif not sys.argv[1:] or sys.argv[1:] == ["--site"]:
        target.write_bytes(page)
        print(target)
    else:
        sys.exit("Usage: python3 sable-sonore/build_v2.py [--check | --site]")
