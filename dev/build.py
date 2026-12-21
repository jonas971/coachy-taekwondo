#!/usr/bin/env python3
"""Construit la simulation (artifact) et l'appli (APK) à partir de dev/app.html.
Reconstruit le 21/12/2026 depuis la simulation publiée (version 1797425753-4b32) après la perte de l'atelier.
- /*BODY3D*/ : corps 3D MakeHuman compressés (dev/3d/body.bin.b64)
- /*D3*/     : moteur 3D des exercices (dev/3d/legacy_d3.js, bundle minifié récupéré)
              + démos des coups de pied (dev/3d/kick/, bundlé ici s'il existe)
- <!--PANEL--> … <!--/PANEL--> : panneau de test, retiré dans l'appli."""
import os, re, subprocess, sys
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
out = src.replace("/*BODY3D*/", body, 1)
i = out.find("/*D3*/"); out = out[:i] + d3 + out[i + 6:]
sim = out.replace("<!--PANEL-->\n", "", 1).replace("\n<!--/PANEL-->\n\n", "\n\n", 1)
app = re.sub(r"<!--PANEL-->.*?<!--/PANEL-->\n", "", out, flags=re.S)
open(f"{D}/out/simulation.html", "w", encoding="utf-8").write(sim)
os.makedirs(f"{R}/app/src/main/assets", exist_ok=True)
open(f"{R}/app/src/main/assets/index.html", "w", encoding="utf-8").write(app)
for k, js in enumerate([m.group(1) for m in re.finditer(r"<script>(.*?)</script>", sim, re.S)]):
    open(f"{D}/out/_s{k}.js", "w", encoding="utf-8").write(js)
    r = subprocess.run(["node", "--check", f"{D}/out/_s{k}.js"], capture_output=True, text=True)
    if r.returncode: print(r.stderr[:2000]); sys.exit(1)
print(f"OK · simulation {len(sim)//1024} Ko · appli {len(app)//1024} Ko · panneau retiré : {'class=\"panel\"' not in app}")
