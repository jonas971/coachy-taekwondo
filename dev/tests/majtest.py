#!/usr/bin/env python3
"""Mises à jour dans l'appli et page d'installation : pont Android simulé, vrais clics.  python3 dev/tests/majtest.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SH = f"{R}/dev/out/shots"; os.makedirs(SH, exist_ok=True)
bad = []
def ok(c, t):
    print("OK   " if c else "ÉCHEC", t)
    if not c: bad.append(t)
BRIDGE = """window.__c=[];window.Android=new Proxy({versionName:()=>'1.4',versionCode:()=>4,canExact:()=>true},{get:(t,k)=>t[k]||((...a)=>{window.__c.push([k,...a])}),has:()=>true});"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 360, "height": 760}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script(BRIDGE)
        await pg.goto(f"file://{R}/app/src/main/assets/index.html", wait_until="domcontentloaded"); await pg.wait_for_timeout(1200)
        n = lambda k: pg.evaluate("k => __c.filter(x => x[0] === k).length", k)
        ok(await n("checkUpdate") == 1, "vérification au démarrage")
        await pg.evaluate("__tkd.P.onboarded = true; onAppResume()")
        ok(await n("checkUpdate") == 1, "pas de nouvelle vérification avant 6 h")
        ok(await pg.locator(".updcard").count() == 0, "aucune carte sans nouvelle version")
        info = json.dumps({"ok": True, "newer": True, "name": "1.5", "size": 1900000, "notes": ["Coups sautés", "<b>x</b>"]})
        await pg.evaluate("t => onUpdateInfo(t)", info)
        t = await pg.locator(".updcard").inner_text()
        ok("Version 1.5" in t and "1,9 Mo" in t and "Coups sautés" in t and "<b>x</b>" in t, "carte : version, taille, nouveautés échappées")
        box = await pg.locator('[data-act="updGo"]').bounding_box(); ok(box["y"] + box["height"] < 690 and box["height"] >= 44, "bouton visible sans défiler")
        await pg.screenshot(path=f"{SH}/maj_carte.png")
        await pg.click('[data-act="updLater"]'); ok(await pg.locator(".updcard").count() == 0, "« Plus tard » cache la carte pour la journée")
        await pg.evaluate("() => { __tkd.P.updLater = null; onAppResume(); }")
        await pg.click('[data-act="updGo"]'); ok(await n("startUpdate") == 1, "« Mettre à jour » lance le téléchargement")
        await pg.evaluate("onUpdateState(JSON.stringify({step:'download',percent:42}))"); ok("42 %" in await pg.locator(".updcard").inner_text(), "avancement affiché")
        for st, w in (("permission", "Autoriser cette source"), ("install", "Mettre à jour")):
            await pg.evaluate("s => onUpdateState(JSON.stringify({step:s}))", st); ok(w in await pg.locator(".updcard").inner_text(), f"étape {st}")
        await pg.evaluate("onUpdateState(JSON.stringify({step:'error',message:'Vérifie ta connexion'}))"); ok(await pg.locator("text=Réessayer").count() == 1, "erreur : bouton Réessayer")
        await pg.evaluate("onUpdateState(JSON.stringify({step:'cancelled'}))"); ok(await pg.locator("text=Nouvelle version disponible").count() == 1, "annulé dans Android : la carte revient")
        await pg.click('[data-act="start"]'); await pg.wait_for_timeout(300); k = await pg.evaluate("JSON.stringify([!!__tkd.S.player, document.getElementById('screen').innerHTML.length > 0])")
        await pg.evaluate("t => onUpdateInfo(t)", info); ok(await pg.locator(".updcard").count() == 0 and "true" in k, "jamais pendant une séance")
        ok(not errs, f"console sans erreur {errs[:2]}"); await pg.close()
        # simulation
        pg = await b.new_page(viewport={"width": 1100, "height": 900}); await pg.goto(f"file://{R}/dev/out/simulation.html", wait_until="domcontentloaded"); await pg.wait_for_timeout(1000)
        await pg.evaluate("__tkd.P.onboarded = true; onAppResume()"); await pg.click('[data-sim="upd"]'); ok(await pg.locator(".updcard").count() == 1, "simulation : « Montrer une mise à jour »")
        await pg.click('[data-act="updGo"]'); await pg.wait_for_timeout(2800); ok(await pg.locator(".updcard").count() == 0, "simulation : déroulé jusqu'au bout"); await pg.close()
        # page d'installation
        A = "Mozilla/5.0 (Linux; Android 14; 2201117TY) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"
        for ua, nom in ((A, "android"), ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", "iphone")):
            c = await b.new_context(user_agent=ua, viewport={"width": 360, "height": 700}); q = await c.new_page()
            await q.goto(f"file://{R}/docs/index.html"); await q.screenshot(path=f"{SH}/page_{nom}.png")
            vis = await q.locator("#go").is_visible(); ok(vis == (nom == "android"), f"page {nom} : bouton {'visible' if vis else 'caché'}")
            if nom == "android":
                ok(await q.evaluate("document.documentElement.scrollHeight <= innerHeight"), "page : tout tient sans défiler")
                await q.evaluate("document.getElementById('go').addEventListener('click', e => e.preventDefault())"); await q.click("#go"); ok(await q.locator("#steps").is_visible(), "page : étapes affichées après le toucher"); await q.screenshot(path=f"{SH}/page_android_2.png", full_page=True)
            await c.close()
        await b.close()
    print("TOUT EST BON" if not bad else f"{len(bad)} échec(s)"); sys.exit(bool(bad))
asyncio.run(main())
