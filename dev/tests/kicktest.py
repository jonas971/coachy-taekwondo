#!/usr/bin/env python3
"""Démos 3D des coups de pied (dev/3d/kick) : contrôles automatiques + planches d'images.

Contrôles, pour chaque coup (calcul image par image à 60 i/s, skinning recalculé comme dans le shader) :
  - pied d'appui immobile pendant le pivot : la plante ne glisse pas (< 1 mm) ;
  - aucun sommet du corps sous le sol (tolérance 5 mm, épaisseur de la peau de la plante) ;
  - angles dans les limites articulaires (hanches, genoux, chevilles, torsion de cheville) ;
  - centre de masse au-dessus du pied d'appui en appui simple (< 3 cm) ; jambe d'appui jamais tirée au-delà de sa longueur ;
  - intégration : bouton « Voir le coup en 3D » dans la fiche des étapes, page de démonstration du panneau, console sans erreur.
Planches (dev/out/shots/) : k3d_<coup>.png (une image par phase, vue de côté puis de face), k3d_hanche.png (gros plans
de la hanche jambe haute), k3d_ui.png (le visualiseur dans le téléphone, la fiche d'étape, jambe gauche en miroir).
Boucle de rendu arrêtée : chaque image est rendue à la demande.
Usage : python3 dev/tests/kicktest.py   (après python3 dev/build.py)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = f"file://{D}/out/simulation.html"
OUT = f"{D}/out/shots"; os.makedirs(OUT, exist_ok=True)
CHROME = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
KICKS = ["garde", "tuit", "tolyo"]
fails = []

def ok(cond, msg):
    print(("OK    " if cond else "ÉCHEC ") + msg)
    if not cond: fails.append(msg)

def sheet(paths, labels, out, cols):
    ims = [Image.open(p) for p in paths]; w, h = ims[0].size
    rows = (len(ims) + cols - 1) // cols
    S = Image.new("RGB", (cols * w, rows * (h + 26)), "white"); d = ImageDraw.Draw(S)
    f = ImageFont.truetype(FONT, 15)
    for i, (im, lb) in enumerate(zip(ims, labels)):
        x, y = (i % cols) * w, (i // cols) * (h + 26)
        S.paste(im, (x, y + 26)); d.text((x + 8, y + 4), lb, fill="#16181D", font=f)
    S.save(out)
    for p in paths: os.remove(p)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=CHROME)
        pg = await br.new_page(viewport={"width": 900, "height": 860})
        errors = []
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.on("pageerror", lambda e: errors.append(str(e)))
        await pg.goto(SIM)
        ready = await pg.evaluate("window.Kick3D ? Kick3D.ready : false")
        ok(ready is True, "Kick3D prêt (WebGL2, corps MakeHuman décodés)")
        if not ready: return
        # ---------- page de démonstration (panneau de la simulation) ----------
        await pg.click("[data-kickdemo]")
        await pg.wait_for_selector(".k3d")
        await pg.wait_for_timeout(1500)
        t_play = await pg.evaluate("Kick3D._debug.ui().st.t")
        ok(t_play > 0.2, f"lecture en temps réel (0,5×) : t = {t_play:.2f} s après 1,5 s")
        await pg.evaluate("Kick3D._debug.stop()")
        tabs = await pg.eval_on_selector_all(".k3d-tabs button", "b => b.map(x => x.textContent)")
        ok(tabs == ["Kyeurogui junbi", "Tuit tchagui", "Tolyo tchagui"], f"page de démonstration : onglets {tabs}")
        # ---------- contrôles automatiques ----------
        for k in KICKS:
            r = await pg.evaluate(f"Kick3D._debug.checks('{k}')")
            ok(r["slip"] < 0.001, f"{k} : plante d'appui immobile (glissement max {r['slip']*1000:.2f} mm)")
            ok(r["minY"] > -0.005, f"{k} : aucun sommet sous le sol (min {r['minY']*1000:.1f} mm à {r['minYT']:.2f} s)")
            ok(not r["limits"], f"{k} : angles dans les limites {r['limits'][:4]}")
            ok(r["comOut"] < 0.03, f"{k} : centre de masse au-dessus de l'appui ({r['comOut']*100:.1f} cm)")
            ok(r["reach"] < 0.999, f"{k} : jambe d'appui jamais étirée (portée {r['reach']:.3f})")
        # ---------- planches par phase : côté et face ----------
        await pg.evaluate("Kick3D._debug.set({speed:0.5,keys:true,trace:true,ghosts:false})")
        for k in KICKS:
            ph = await pg.evaluate(f"Kick3D._debug.phases('{k}')")
            await pg.evaluate(f"Kick3D._debug.set({{id:'{k}',t:0,leg:'R'}})")
            paths, labels = [], []
            for view, vname in [("cote", "côté"), ("face", "face")]:
                for i, x in enumerate(ph):
                    t = x["t1"] - 1e-3 if i < len(ph) - 1 or k == "garde" else x["t0"] + 1e-3
                    if k != "garde" and i == len(ph) - 1: t = (x["t0"] + x["t1"]) / 2
                    await pg.evaluate(f"Kick3D._debug.set({{t:{t},view:'{view}'}})")
                    path = f"{OUT}/_k{len(paths)}.png"
                    await (await pg.query_selector(".k3d-stage")).screenshot(path=path)
                    paths.append(path); labels.append(f"{i+1}. {x['name']} ({vname}, {t:.2f} s)")
            sheet(paths, labels, f"{OUT}/k3d_{k}.png", len(ph))
        # ---------- gros plans hanche (jambe haute), sans marqueurs ----------
        await pg.evaluate("Kick3D._debug.set({keys:false,trace:false})")
        shots = [("tolyo", 0.33, [0.3, 0.2, 1], [-0.12, 0.95, 0.3], "Tolyo : armé, aine"),
                 ("tolyo", 0.33, [-1, 0.4, 0.2], [-0.12, 0.95, 0.3], "Tolyo : armé, fesse"),
                 ("tolyo", 0.42, [-0.6, 0.1, -1], [-0.1, 0.95, 0.35], "Tolyo : impact, derrière"),
                 ("tuit", 0.756, [1, 0.2, 0.6], [0.1, 0.85, 0.4], "Tuit : armé (hanche 104°)")]
        paths, labels = [], []
        for k, t, d, tg, lb in shots:
            await pg.evaluate(f"Kick3D._debug.set({{id:'{k}',t:{t}}})")
            await pg.evaluate(f"Kick3D._debug.look({json.dumps(d)},1.1,{json.dumps(tg)})")
            path = f"{OUT}/_h{len(paths)}.png"
            await (await pg.query_selector(".k3d-stage")).screenshot(path=path); paths.append(path); labels.append(lb)
        sheet(paths, labels, f"{OUT}/k3d_hanche.png", 4)
        # ---------- interface : téléphone, jambe gauche en miroir, fiche d'étape ----------
        await pg.evaluate("Kick3D._debug.set({id:'tolyo',t:0.4,keys:true,trace:true,ghosts:true,leg:'L',view:'cote',phases:true})")
        phone = await pg.query_selector(".phone")
        await phone.screenshot(path=f"{OUT}/_u0.png")
        sub = await pg.text_content(".k3d-ttl span")
        ok("gauche" in sub, f"jambe gauche (miroir) : « {sub} »")
        await pg.click(".k3d-x")
        ok(await pg.query_selector(".k3d") is None, "le visualiseur se ferme")
        await pg.evaluate("""() => { const T = window.__tkd; T.P.onboarded = true; T.save(); T.render(); }""")
        await pg.click('[data-tab="1"]')
        await pg.click('[data-step="1"]')
        await pg.wait_for_timeout(700)
        btns = await pg.eval_on_selector_all('.stsheet [data-act="kick3d"]', "b => b.map(x => x.dataset.kick)")
        ok(btns == ["Tuit tchagui"], f"fiche de l'étape 1 : boutons 3D {btns} (Momdolyo et Furyeu : pas encore de démo)")
        await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_u1.png")
        await pg.click('.stsheet [data-act="kick3d"]')
        await pg.wait_for_selector(".k3d")
        await pg.evaluate("Kick3D._debug.stop()")
        name = await pg.text_content(".k3d-ttl b")
        ok(name == "Tuit tchagui", f"le bouton ouvre la démo : {name}")
        leg = await pg.evaluate("Kick3D._debug.ui().st.leg")
        prof = await pg.evaluate("window.__tkd.P.tkd.leg")
        ok(leg == ("L" if prof == "L" else "R"), f"jambe par défaut = jambe forte du profil ({prof} -> {leg})")
        await pg.evaluate("Kick3D._debug.set({t:0.87})")
        await (await pg.query_selector(".phone")).screenshot(path=f"{OUT}/_u2.png")
        sheet([f"{OUT}/_u0.png", f"{OUT}/_u1.png", f"{OUT}/_u2.png"],
              ["Tolyo, jambe gauche, mode phases", "Fiche de l'étape 1", "Tuit tchagui depuis la fiche"], f"{OUT}/k3d_ui.png", 3)
        ok(not errors, f"console sans erreur {errors[:3]}")
        await br.close()

asyncio.run(main())
print(f"\n{'Tout est bon' if not fails else str(len(fails)) + ' échec(s)'} · planches : {OUT}/k3d_garde.png, k3d_tuit.png, k3d_tolyo.png, k3d_hanche.png, k3d_ui.png")
sys.exit(1 if fails else 0)
