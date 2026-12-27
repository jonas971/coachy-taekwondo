"""Erreurs en 3D, coup en morceaux, images du personnage (27/12/2026). python3 dev/tests/errtest.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets/index.html"; bad = []
def ok(c, t):
    print(("OK   " if c else "NON  ") + t); 
    if not c: bad.append(t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        g = await b.new_page(viewport={"width": 360, "height": 760}); g.set_default_timeout(60000); g.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await g.goto(f"file://{F}#app"); await g.evaluate("Kick3D.ready")
        await g.evaluate("()=>{const T=__tkd,P=T.P;P.onboarded=true;P.path.step=3;P.path.done=[0,1,2];P.tkd.belt='5k';P.tkd.floor=['mat'];T.S.tour=null;T.save();T.render()}")
        E = await g.evaluate("Kick3D._debug.errors()"); lim, sol, vis = [], [], []
        for k, l in E.items():
            for n, e in enumerate(l):
                v = f"{k}~{n}"; c, c0 = await g.evaluate("([a,b])=>[Kick3D._debug.checks(a),Kick3D._debug.checks(b)]", [v, k])
                if len(c["limits"]) > len(c0["limits"]) + 12: lim.append((v, len(c["limits"]), c["limits"][:2]))
                if c["minY"] < min(-0.004, c0["minY"] - 0.002): sol.append((v, c["minY"]))
                d = await g.evaluate("""([a,b,t,m])=>{const E=Kick3D._debug.engine(),J=i=>{E.setKick(i,'m','R');E.pose(t);const o={};for(const k in E.cur.out.J){const p=E.cur.out.J[k];if(p&&p.isVector3)o[k]=[p.x,p.y,p.z]}return [o,E.tl.dur,E.cur.F&&E.cur.F.q?1:0]};const [x,dx]=J(a),[y,dy]=J(b);let mx=0;for(const k in x)mx=Math.max(mx,Math.hypot(...x[k].map((v,i)=>v-y[k][i])));return [mx,Math.abs(dx-dy),m in x]}""", [k, v, e["t"], e["mark"]])
                if d[1] > 1e-6 or not d[2]: vis.append((v, "durée ou repère", d))
                if d[0] < 0.05: vis.append((v, e["name"], round(d[0], 3)))
        ok(not lim, f"{sum(map(len, E.values()))} erreurs sur {len(E)} coups : articulations dans leurs limites {lim}"); ok(not sol, f"aucun pied dans le sol {sol}")
        ok(not vis, f"chaque erreur se voit à l'instant montré (5 cm ou plus), même durée que le bon modèle {vis}")
        ok(await g.evaluate("Kick3D.kicks.every(k=>!k.id.includes('~')) && Kick3D.idOf('540')==='f_540' && !Kick3D.idOf('f_540~1')"), "les variantes ratées ne sont jamais listées ni ouvrables seules")
        over = "()=>[...document.querySelectorAll('.k3d *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.checkVisibility()&&!e.closest('.k3d-chips,.k3d-tabs,.k3d-stage')&&(r.right>innerWidth+1||r.bottom>innerHeight+1)}).map(e=>e.className||e.tagName).slice(0,4)"
        o2 = []
        for k in ("540", "Tolyo tchagui", "Tuyo momdolyo tchagui", "Tuyo yop tchagui", "360 crescent"):
            await g.evaluate("k=>__tkd.openKick3d(k)", k); await g.evaluate("Kick3D._debug.stop()")
            for m in ("err", "blocs"):
                if not await g.is_visible(f'[data-mode="{m}"]'): continue
                await g.click(f'[data-mode="{m}"]')
                for i in range(await g.locator(".k3d-chips button").count()):
                    await g.click(f'.k3d-chips [data-n="{i}"]'); await g.evaluate("Kick3D._debug.stop()"); x = await g.evaluate(over); x and o2.append((k, m, i, x))
            await g.evaluate("Kick3D.close()")
        ok(not o2, f"rien ne dépasse de l'écran de 360 px {o2[:3]}")
        await g.evaluate("__tkd.openKick3d('540')"); await g.click('[data-mode="blocs"]'); await g.click('[data-a="bloc"]'); await g.click('.k3d-chips [data-n="2"]'); await g.click('[data-a="bloc"]')
        ok(await g.evaluate("JSON.stringify(__tkd.P.blocs)") == '{"f_540":["depart","air"]}', "un morceau coché est gardé")
        await g.click('[data-a="blocex"]'); t = await g.inner_text(".k3d"); await g.click('[data-a="blocback"]')
        ok("Revenir au 540" in t and await g.evaluate("Kick3D._debug.ui().st.mode+Kick3D._debug.ui().st.n") == "blocs2", "exercice en 3D, puis retour au même morceau")
        await g.click('[data-a="bloc"]'); ok(await g.evaluate("__tkd.P.blocs.f_540.join()") == "depart", "un morceau se décoche")
        # boucles réelles
        await g.click('[data-mode="err"]'); q = []
        for _ in range(8): await g.wait_for_timeout(350); q.append(await g.evaluate("(u=>[u.st.t,u.te])(Kick3D._debug.ui())"))
        ok(all(a - 0.3 <= t <= a + 0.45 for t, a in q) and len({round(t, 2) for t, _ in q}) > 1, "la boucle reste autour de l'erreur")
        await g.click('[data-mode="coup"]'); ok(await g.evaluate("document.querySelector('.k3d-two').hidden && !document.querySelector('.k3d-opts').hidden"), "retour au coup entier"); await g.evaluate("Kick3D.close()")
        # images
        for tab in (0, 1, 4):
            await g.evaluate("i=>{__tkd.S.tab=i;__tkd.render()}", tab); await g.wait_for_function("![...document.querySelectorAll('img[data-fig]:not([src])')].some(e=>e.parentElement.getClientRects().length)")
            n = await g.evaluate("[...document.querySelectorAll('img.fig')].filter(e=>e.getClientRects().length).length"); ok(n == {0: 1, 1: 7, 4: 6}[tab], f"onglet {tab} : {n} images du personnage")
        z = await g.evaluate("localStorage.getItem('coachy_fig_1').length"); ok(z < 200000, f"place des images gardées : {z // 1024} Ko"); ok("coachy_fig" not in await g.evaluate("JSON.stringify(__tkd.P)"), "les images ne sont pas dans la sauvegarde")
        ok(not errs, f"aucune erreur de page {errs[:3]}"); await b.close()
asyncio.run(main()); print("ÉCHECS :", bad) if bad else print("TOUT EST BON"); sys.exit(bool(bad))
