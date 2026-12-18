"""Reproduce the original export, then assemble the branch's offline player."""
from pathlib import Path
import re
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


def render():
    subprocess.run([sys.executable, "build.py"], cwd=HERE, check=True)
    page = read("dist/index.html")

    # Fail loudly if the original player changes its initialization or frame loop.
    for marker, addition in [
        ("</style>", read("v2.css") + "\n"),
        ("const coach=createCoach();", inline_channels() + "\nconst v2Frame = mountV2();\n"),
        ("if(second!==lastSecond){",
         "v2Frame(ms,t,cfg.duration,key,tone.icon,b,state);\n "),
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
    page = page.replace(old, "if(aurora.open)paintLight(t,pattern,b);")
    return page.encode("utf-8")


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
