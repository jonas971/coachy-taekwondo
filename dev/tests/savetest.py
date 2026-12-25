#!/usr/bin/env python3
"""Sauvegarde par fichier : aller-retour, taille, fichiers abîmés ou piégés, boutons. Usage : python3 dev/build.py && python3 dev/tests/savetest.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); U = f"file://{R}/app/src/main/assets/index.html#app"; O = f"{R}/dev/out"
bad = []
def ok(c, t):
    print("OK   " if c else "ÉCHEC", t, flush=True)
    if not c: bad.append(t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        async def page():
            c = await b.new_context(viewport={"width": 360, "height": 760}); g = await c.new_page(); g.set_default_timeout(45000); g.on("pageerror", lambda e: errs.append(str(e)))
            await g.add_init_script("window.__s = []; window.Android = { saveFile: (n, t) => __s.push([n, t]) };"); await g.goto(U); await g.wait_for_function("window.__tkd"); return g
        async def restart(g):   # « Recharger » relance la page
            await g.evaluate("window.__old = 1"); await g.evaluate("setTimeout(() => document.querySelector('[data-act=restore]').click(), 0)"); await g.wait_for_timeout(1500); await g.wait_for_function("!window.__old && window.__tkd", timeout=40000)
        prof = "() => { const T = __tkd; T.P.onboarded = true; T.S.tour = null; T.S.tab = 3; T.S.fold.psave = true; T.save(); T.render(); }"
        async def load(g, f): await g.evaluate(prof); await g.set_input_files("#saveFile", f); await g.wait_for_timeout(250)
        same = lambda g: g.evaluate("() => { const P = __tkd.P; return JSON.stringify([P.profile, P.path, P.tkd, P.goals, P.liked, P.body, P.avatar, P.film, P.xpDays]); }")
        A = await page()
        await A.evaluate("""() => { const P = __tkd.P; P.profile.xp = 5230; P.profile.totalSessions = 41; P.profile.bestStreak = 12; P.path.step = 3; P.path.done = [0, 1, 2]; P.path.checks = { s3_low: { g: 1, d: 2 } }; P.tkd.belt = '5k'; P.tkd.floor = ['mat']; P.goals = ['540']; P.liked = ["Planche d'essai"]; P.body.age = 30; P.avatar.skin = .7;
          P.film = { ap: Array.from({ length: 10 }, (_, i) => ({ d: 20000 + i, arm: 100 + i, imp: 12 })) }; for (let i = 0; i < 400; i++) { P.xpDays[20000 + i] = 120; P.profile.trainDays.push(20000 + i); } }""")
        await A.evaluate(prof); await A.evaluate("document.querySelector('[data-act=saveOut]').scrollIntoView({block:'center'})"); await A.screenshot(path=f"{O}/shots/sauvegarde.png"); await A.click('[data-act="saveOut"]'); n, txt = await A.evaluate("__s[0]")
        ok(n.startswith("coachy-tkd-") and n.endswith(".json") and json.loads(txt)["app"] == "coachy-tkd", f"fichier {n}"); ok(len(txt) < 60000, f"400 jours d'entraînement : {len(txt)/1024:.1f} Ko")
        await A.evaluate("onFileSaved(true)"); ok("Progression sauvegardée" in await A.inner_text("#screen"), "message après l'enregistrement")
        f = f"{O}/s.json"; open(f, "w").write(txt); A3 = json.loads(await same(A)); await A.context.close(); B = await page(); await load(B, f); t = await B.inner_text(".dlg"); ok("41 séances" in t and "remplace" in t, "autre téléphone : confirmation avec le contenu du fichier"); await B.screenshot(path=f"{O}/shots/sauvegarde_recharger.png")
        ok(await B.evaluate("__tkd.P.profile.xp") == 0, "rien n'est remplacé avant la confirmation"); await restart(B)
        a, c = A3, json.loads(await same(B)); a[0]["lastEval"] = c[0]["lastEval"] = 0; df = [(i, k, str(x.get(k))[:60], str(y.get(k))[:60]) for i, (x, y) in enumerate(zip(a, c)) if isinstance(x, dict) for k in {*x, *y} if x.get(k) != y.get(k)]; ok(a == c, f"aller-retour {df} : niveau, parcours, ceinture, sols, buts, favoris, avatar, mesures identiques")
        for nm, x in [("vide", ""), ("autre fichier", '{"a":1}'), ("texte", "bonjour"), ("sans profil", '{"app":"coachy-tkd","v":1,"data":{}}')]:
            open(f, "w").write(x); await load(B, f); ok(await B.locator(".dlg").count() == 0 and await B.evaluate("__tkd.P.profile.xp") == 5230, f"refusé sans rien changer : {nm}")
        # fichier piégé : balises partout, mauvais types ; l'appli doit s'afficher et rien ne doit s'exécuter
        x = json.loads(txt); evil = "<img src=x onerror=window.__pwn=1>\"'"
        d = x["data"]; d["liked"] = [evil]; d["disliked"] = [evil]; d["mascot"] = evil; d["settings"] = "x"; d["tkd"]["belt"] = evil; d["tkd"]["floor"] = evil; d["profile"]["theme"] = evil; d["profile"]["themes"] = [evil]; d["profile"]["items"] = [evil]; d["profile"]["equipped"] = [evil]
        d["recurring"] = [{"id": evil, "days": [1], "startMin": 480, "endMin": 600, "label": evil}]; d["records"] = [evil]; d["avatar"] = {"body": evil, "skin": evil, "hair": evil}; d["film"] = {"ap": [{"d": 1, "arm": evil, "imp": evil}]}; d["prog"] = {evil: evil}; d["profile"]["xp"] = 1e300; d["path"]["step"] = 99; x["date"] = evil
        open(f, "w").write(json.dumps(x)); await load(B, f); await restart(B)
        for tab in range(5): await B.evaluate("i => { __tkd.S.tour = null; __tkd.S.tab = i; __tkd.render(); }", tab); await B.wait_for_timeout(150); ok(len(await B.inner_text("#content")) > 80, f"fichier piégé : l'onglet {tab} s'affiche")
        ok(not await B.evaluate("!!window.__pwn") and "<img src=x" not in await B.inner_html("#content"), "fichier piégé : rien ne s'exécute")
        ok(not errs, f"aucune erreur {errs[:3]}"); await b.close()
    print("TOUT EST BON" if not bad else f"{len(bad)} ÉCHEC(S)"); sys.exit(bool(bad))
asyncio.run(main())
