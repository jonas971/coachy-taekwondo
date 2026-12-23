#!/usr/bin/env python3
"""Construit la simulation (artifact) et l'appli (APK) à partir de dev/app.html.
Reconstruit le 21/12/2026 depuis la simulation publiée (version 1797425753-4b32) après la perte de l'atelier.
- /*BODY3D*/ : corps 3D MakeHuman compressés (dev/3d/body.bin.b64)
- /*D3*/     : moteur 3D des exercices (dev/3d/legacy_d3.js, bundle minifié récupéré)
              + démos des coups de pied (dev/3d/kick/, bundlé ici s'il existe)
- /*FONTS*/  : polices intégrées (dev/fonts/, licence SIL OFL 1.1, textes de licence recopiés dans la page)
- <!--PANEL--> … <!--/PANEL--> : panneau de test, retiré dans l'appli."""
import base64, os, re, shutil, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
os.makedirs(f"{D}/out", exist_ok=True)
src = open(f"{D}/app.html", encoding="utf-8").read()
body = open(f"{D}/3d/body.bin.b64").read()
d3 = open(f"{D}/3d/legacy_d3.js", encoding="utf-8").read()
if os.path.exists(f"{D}/3d/kick/entry.js"):
    if not os.path.isdir(f"{D}/3d/node_modules"):
        subprocess.run(["npm", "install", "--silent"], cwd=f"{D}/3d", check=True)
    r = subprocess.run(["npx", "esbuild", "kick/entry.js", "--bundle", "--minify", "--format=iife",
                        f"--outfile={D}/out/kick3d.js"], cwd=f"{D}/3d", capture_output=True, text=True)
    if r.returncode: print(r.stderr); sys.exit(1)
    d3 += "\n" + open(f"{D}/out/kick3d.js", encoding="utf-8").read()
FONTS = [("Barlow Condensed", 800, "barlow-condensed-latin-800-normal"), *[("Nunito", w, f"nunito-latin-{w}-normal") for w in (600, 700, 800)]]
b64 = lambda f: base64.b64encode(open(f"{D}/fonts/{f}.woff2", "rb").read()).decode()
fonts = "".join("/*\n" + open(f"{D}/fonts/OFL-{n}.txt", encoding="utf-8").read().replace("*/", "* /").strip() + "\n*/\n" for n in ("BarlowCondensed", "Nunito"))
fonts += "\n".join(f'@font-face{{font-family:"{n}";font-style:normal;font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(f)}) format("woff2")}}' for n, w, f in FONTS)
out = src.replace("/*FONTS*/", fonts, 1).replace("/*BODY3D*/", body, 1)
i = out.find("/*D3*/"); out = out[:i] + d3 + out[i + 6:]
sim = out.replace("<!--PANEL-->\n", "", 1).replace("\n<!--/PANEL-->\n\n", "\n\n", 1)
app = re.sub(r"<!--PANEL-->.*?<!--/PANEL-->\n", "", out, flags=re.S)
open(f"{D}/out/simulation.html", "w", encoding="utf-8").write(sim)
os.makedirs(f"{R}/app/src/main/assets", exist_ok=True)
open(f"{R}/app/src/main/assets/index.html", "w", encoding="utf-8").write(app)
for dst in (f"{R}/app/src/main/assets/pose", f"{D}/out/pose"):   # analyse vidéo (lot Vidéo) : servie par MainActivity.kt dans l'appli, à côté de la page dans la simulation
    shutil.copytree(f"{D}/pose", dst, dirs_exist_ok=True)
for k, js in enumerate([m.group(1) for m in re.finditer(r"<script>(.*?)</script>", sim, re.S)]):
    open(f"{D}/out/_s{k}.js", "w", encoding="utf-8").write(js)
    r = subprocess.run(["node", "--check", f"{D}/out/_s{k}.js"], capture_output=True, text=True)
    if r.returncode: print(r.stderr[:2000]); sys.exit(1)
print(f"OK · simulation {len(sim)//1024} Ko · appli {len(app)//1024} Ko · panneau retiré : {'class=\"panel\"' not in app}")
