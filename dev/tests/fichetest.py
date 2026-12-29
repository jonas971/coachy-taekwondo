"""Fiche « Conseils et démo » pendant la séance (29/12/2026) : la 3D est dans la fiche, pas derrière, puis revient au lecteur. python3 dev/tests/fichetest.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = f"{R}/dev/out/shots"; os.makedirs(O, exist_ok=True); bad = []
def ok(c, t):
    print(("OK   " if c else "NON  ") + t)
    if not c: bad.append(t)
SET = "d=>{const T=__tkd,P=T.P;P.onboarded=true;P.path.step=3;P.path.done=[0,1,2];P.tkd.belt='5k';P.tkd.floor=['mat'];P.tkd.club=[];P.days=[1,2,3,4,5,6,7];P.resume=null;T.S.player=null;T.S.tour=null;T.S.tab=0;T.S.now=new Date(+T.S.now+d*864e5);T.save();T.render()}"
# image vraiment dessinée : plusieurs couleurs dans le canevas, pas un aplat gris
INK = "q=>{const K=Kick3D._debug,m=K.mini(),c=document.querySelector(q+' .k3m canvas');if(!c)return 0;m.draw();const t=document.createElement('canvas');t.width=60;t.height=40;const x=t.getContext('2d');x.drawImage(c,0,0,60,40);const d=x.getImageData(0,0,60,40).data,s=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3]>200)s.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return s.size}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        for nom, f in (("appli", f"{R}/app/src/main/assets/index.html#app"), ("simulation", f"{R}/dev/out/simulation.html")):
            g = await b.new_page(viewport={"width": 393 if nom == "appli" else 1100, "height": 851}); g.set_default_timeout(120000); g.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await g.goto(f"file://{f}"); await g.evaluate("Kick3D.ready"); vide, perdu, faux, n = [], [], [], 0
            for d in range(3 if nom == "appli" else 1):
                await g.evaluate(SET, 1 if d else 0); await g.get_by_text("Commencer la séance").first.click()
                for i in range(await g.evaluate("__tkd.S.player.steps.length")):
                    x = await g.evaluate("i=>{const pl=__tkd.S.player;Object.assign(pl,{k:i,phase:'work',running:false,left:null,paused:false});__tkd.render();const b=document.querySelector('.player [data-pdemo]');if(!b)return null;b.click();return pl.steps[i].x.id}", i)
                    if not x: continue
                    n += 1; await g.wait_for_timeout(30)
                    if await g.locator(".sheet .pk3d").count() == 0 or await g.evaluate(INK, ".sheet") < 8: vide.append((d, i, x))
                    if await g.evaluate("Kick3D._debug.mini().o.suite") != "x_" + x: faux.append((d, i, x))
                    if nom == "appli" and d == 0 and i in (0, 12): await g.wait_for_timeout(400); await g.screenshot(path=f"{O}/fiche_{i}.png")
                    await g.evaluate("document.querySelector('.sheet [data-act=\"closeSheet\"]').click()")
                    if await g.locator(".player .pk3d").count() and await g.evaluate(INK, ".player") < 8: perdu.append((d, i, x))
            ok(n > 15 and not vide, f"{nom} : 3D dessinée dans la fiche, {n} fiches ouvertes {vide[:5]}"); ok(not faux, f"{nom} : c'est bien l'exercice demandé {faux[:5]}"); ok(not perdu, f"{nom} : fiche fermée, la 3D revient dans la séance {perdu[:5]}"); await g.close()
        ok(not errs, f"aucune erreur de page {errs[:3]}"); await b.close()
asyncio.run(main()); print("ÉCHECS :", len(bad)) if bad else print("TOUT EST BON"); sys.exit(bool(bad))
