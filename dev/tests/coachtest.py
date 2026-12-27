"""Coach plus présent (28/12/2026) : séance, 3D, parcours, caractères, jours de repos. python3 dev/tests/coachtest.py"""
import asyncio, os, sys
from datetime import datetime
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets/index.html"; O = f"{R}/dev/out/shots"; os.makedirs(O, exist_ok=True); bad = []
def ok(c, t):
    print(("OK   " if c else "NON  ") + t)
    if not c: bad.append(t)
SET = "([d,m,t])=>{const T=__tkd,P=T.P;P.onboarded=true;P.path.step=3;P.path.done=[0,1,2];P.tkd.belt='5k';P.tkd.floor=['mat'];P.tkd.club=[];P.days=d;P.mascot=m;T.S.tour=null;T.save();T.S.tab=t;T.render()}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        g = await b.new_page(viewport={"width": 360, "height": 760}); g.set_default_timeout(60000); g.on("pageerror", lambda e: errs.append(str(e)[:300])); await g.goto(f"file://{F}#app"); await g.evaluate("Kick3D.ready")
        V = await g.evaluate("__tkd.VOICE"); K = {k: sorted(v) for k, v in V.items()}
        flat = lambda v: [y for x in v.values() for y in (x if isinstance(x, list) else x.values() if isinstance(x, dict) else [x])]
        al = [t for v in V.values() for t in flat(v)]
        ok(len(V) == 4 and len({str(k) for k in K.values()}) == 1, f"4 coachs, mêmes moments, {len(al)} phrases"); dup = {t for t in al if al.count(t) > 1 and len(t) > 12}; ok(not dup, f"aucune phrase partagée entre deux coachs {dup}")
        ok(max(map(len, al)) <= 80, f"phrases courtes ({max(map(len, al))} caractères au plus)")
        over = "()=>{const b=document.querySelector('.player .body');return b?[b.scrollHeight-b.clientHeight,b.scrollWidth-b.clientWidth]:null}"; ov, no = [], []
        for m in V:
            await g.evaluate(SET, [[1, 2, 3, 4, 5, 6, 7], m, 0]); await g.get_by_text("Commencer la séance").first.click()
            n = await g.evaluate("__tkd.S.player.steps.length")
            for i in range(n):
                pt = await g.evaluate("i=>{const pl=__tkd.S.player;Object.assign(pl,{k:i,phase:'work',running:false,left:null,paused:false});__tkd.render();return pl.steps[i].part}", i)
                r = await g.evaluate(over); vis = await g.evaluate("(e=>!!e&&e.getClientRects().length>0)(document.querySelector('.pco'))")
                if r and (r[0] > 1 or r[1] > 1): ov.append((m, i, pt, r))
                if not vis and pt != "check" and not (pt == "tech" and await g.evaluate("document.querySelector('.player').classList.contains('t3')")): no.append((m, i, pt))
            await g.evaluate("()=>{const T=__tkd,pl=T.S.player;Object.assign(pl,{k:0,phase:'work',running:true,left:pl.steps[0].x.sec})}")
            says = await g.evaluate("()=>{const pl=__tkd.S.player,s=pl.steps[0].x.sec,o=[];for(let l=s;l>0;l--){pl.left=l;o.push(__tkd.coachIn(pl)[0])}return o}")
            half = len(says) // 2; ok(V[m]["mid"] in says[half - 2:half + 3] and says[-4:] == [f"Encore {k} !" for k in (4, 3, 2, 1)] and says[0] == V[m]["start"], f"{m} : départ, moitié, dernières secondes comptées")
            br = await g.evaluate("()=>{const pl=__tkd.S.player;Object.assign(pl,{phase:'rest',nx:1,restTotal:30});const o=[];for(let l=30;l>0;l--){pl.left=l;o.push(__tkd.coachIn(pl)[0])}return o}")
            ok(br[:4] == [V[m]["rest"][0]] * 4 and br[4:8] == [V[m]["rest"][1]] * 4 and br[-1] == V[m]["back"], f"{m} : au repos, 4 s pour inspirer, 4 s pour souffler")
            ok(await g.evaluate("()=>{const pl=__tkd.S.player,i=pl.steps.findIndex(s=>s.part==='cool');if(i<0)return true;Object.assign(pl,{k:i,phase:'work',running:true});for(let l=pl.steps[i].x.sec;l>0;l--){pl.left=l;const t=__tkd.coachIn(pl)[0];if(!__tkd.VOICE[__tkd.P.mascot].calm.includes(t)&&!t.startsWith('Encore'))return false}return true}"), f"{m} : phrases calmes pendant les étirements")
            await g.evaluate("()=>{__tkd.S.player=null;__tkd.P.resume=null;__tkd.render()}")
        ok(not ov, f"la séance tient toujours sans défiler {ov[:4]}"); ok(not no, f"le coach est là à chaque étape (sauf un écran technique déjà plein : les consignes passent avant) {no[:6]} ({len(no)})")
        await g.evaluate(SET, [[1], "leopardcat", 1]); ok(await g.locator(".stp.cur .stco svg").count() == 1 and await g.locator(".stco").count() == 1, "sur le Parcours, à l'étape en cours seulement")
        await g.evaluate("__tkd.openKick3d('f_540')"); await g.click('[data-mode="err"]'); ok("Sora : " in await g.inner_text(".k3d-card") and await g.locator(".k3d-face svg").count() == 1, "dans les erreurs, c'est le coach qui explique")
        await g.click('[data-mode="blocs"]'); n = await g.locator(".k3d-chips button").count()
        for i in range(n): await g.click(f'.k3d-chips [data-n="{i}"]'); await g.click('[data-a="bloc"]'); t = await g.inner_text('[data-k="coach"]'); ok(t.strip() == V["leopardcat"]["all" if i == n - 1 else "ok"], f"morceau {i + 1} coché : « {t.strip()} »") if i in (0, n - 1) else None
        await g.click('[data-a="bloc"]'); ok(not await g.is_visible('[data-k="coach"]'), "décocher : pas de félicitations"); await g.evaluate("Kick3D.close()"); await g.close()
        acts = []
        for d in (29, 30, 31):
            c = await b.new_context(viewport={"width": 360, "height": 760}); g = await c.new_page(); await g.clock.install(time=datetime(2026, 12, d, 12, 0)); g.on("pageerror", lambda e: errs.append(str(e)[:300])); await g.goto(f"file://{F}#app"); await g.evaluate(SET, [[5], ["redpanda", "tanuki", "otter"][d - 29], 0]); await g.evaluate("P=>0", 0)
            a = await g.evaluate("__tkd.offAct()"); acts.append(a); t = await g.inner_text(".coach.off .bub"); m = ["redpanda", "tanuki", "otter"][d - 29]; ok(t.strip() == V[m]["off"][a], f"repos du {d}/12 : {a}, « {t.strip()} »"); await g.screenshot(path=f"{O}/coach_{a}.png"); await c.close()
        ok(len(set(acts)) == 3, f"trois jours de repos, trois activités {acts}"); ok(not errs, f"aucune erreur de page {errs[:3]}"); await b.close()
asyncio.run(main()); print("ÉCHECS :", len(bad)) if bad else print("TOUT EST BON"); sys.exit(bool(bad))
