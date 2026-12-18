from pathlib import Path
from base64 import b64encode
import os
os.chdir(Path(__file__).parent)
def read(f): return (Path("src")/f).read_text()
css=read("style.css")
for font in ("cormorant","dm"):
 css=css.replace("@"+font+"@",b64encode(Path("src/"+font+".woff").read_bytes()).decode())
licenses="\n".join(read(name+"-LICENSE.txt") for name in ("DMSans","Cormorant"))
page=read("layout.html").replace("<!--moments-->",read("moments.html")).replace("<!--style-->","<style>"+css+"</style>\n<!--\n"+licenses+"\n-->")
js="\n".join(read(f+".js") for f in ("engine","sessions","synthesis","harmony","sand","app","library","moments"))
html=page.replace("<!--scripts-->",'<script>\n(()=>{\n"use strict";\n'+js+"\n})();\n</script>")
assert "@dm@" not in html and "@cormorant@" not in html
Path("dist").mkdir(exist_ok=True)
Path("dist/index.html").write_text(html)
