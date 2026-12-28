"""Sauts, chevilles, club, 3D pendant l'effort (28/12/2026). python3 dev/tests/sautstest.py"""
import asyncio, os, sys
from datetime import datetime
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets/index.html"; bad = []
def ok(c, t):
    print(("OK   " if c else "NON  ") + t)
    if not c: bad.append(t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        g = await b.new_page(viewport={"width": 360, "height": 760}); g.set_default_timeout(60000); g.on("pageerror", lambda e: errs.append(str(e)[:300])); await g.clock.set_system_time(datetime(2027, 1, 4, 12)); await g.goto(f"file://{F}#app"); await g.evaluate("Kick3D.ready")
        r = await g.evaluate("""() => { const T = __tkd, P = T.P, day = 86400000, o = { over: [], zero: [], gap: [], early: [], late: 0, ank: [], min: [], n: 0, max: 0, six: 0 }; P.onboarded = true; P.tkd.floor = ['mat']; T.S.tour = null;
          for (const [D, C] of [[[1, 3, 5], [2, 4]], [[1, 2, 3, 4, 5, 6, 7], []], [[1, 2], [4]], [[6, 7, 1], [3]], [[2, 4, 6], [1, 5]]]) for (let k = 0; k < 7; k++) for (const done of [0, 4]) for (const mini of [false, true]) {
            P.days = D; P.tkd.club = C; P.path.step = k; P.path.done = [...Array(k).keys()]; P.eduN = { e2_saut180: done }; P.path.checks = {}; let last = -9;
            for (let i = 0; i < 28; i++) { const d = new Date(Date.now() + i * day), dow = d.getDay() || 7; if (!D.includes(dow)) continue; const w = (T.Game || window.Game).workoutFor(d, mini), j = T.jumpsIn(w.tech || []), tag = [D.join(''), k, done, mini, i, j].join('/'); o.n++; o.max = Math.max(o.max, j);
              if (j > 40) o.over.push(tag); if (k === 0 && j) o.zero.push(tag); if (j) { if (i - last < 2) o.gap.push(tag); last = i; }
              const s360 = (w.tech || []).some(x => x.id === 'e2_saut360' && x.jump); if (s360 && k === 2) { if (!done) o.early.push(tag); else o.late++; }
              if (!mini && !w.exercises.some(x => x.fam === 'C')) o.ank.push(tag); if (!w.warmup.some(x => x.id === 'w_balance')) o.ank.push('bal ' + tag); if (!mini) o.min.push(w.minutes); if (k === 6 && (w.tech || []).some(x => x.id === 'e6_marche')) o.six++; } }
          o.min = [Math.min(...o.min), Math.max(...o.min)]; for (const k of ['over', 'zero', 'gap', 'early', 'ank']) o[k] = [o[k].length, ...o[k].slice(0, 3)]; return o; }""")
        ok(r["over"][0] == 0, f"{r['n']} séances simulées : 40 sauts au plus, chaque jour (maximum {r['max']}) {r['over']}"); ok(r["zero"][0] == 0, f"aucun saut à l'étape 0 {r['zero']}"); ok(r["gap"][0] == 0, f"jamais deux jours de suite avec des sauts {r['gap']}")
        ok(r["early"][0] == 0 and r["late"] > 0, f"le 360° sauté attend 4 séances avec le 180° {r['early']}"); ok(r["ank"][0] == 0, f"chevilles : un exercice par séance complète, équilibre à chaque échauffement {r['ank']}"); ok(r["six"] > 0, "étape 6 : le 540 marché est dans les séances"); print("     durée des séances complètes :", r["min"], "min")
        # club
        t = await g.evaluate("()=>{const T=__tkd,P=T.P,o=[];for(let k=0;k<7;k++){P.path.step=k;P.path.done=[...Array(k).keys()];P.days=[];P.tkd.club=[1,2,3,4,5,6,7];T.S.tab=0;T.render();o.push((document.querySelector('.clubtry span')||{}).innerText||'')}return o}")
        ok(all(t) and len(set(t)) == 7, "jour de club : une phrase différente à chaque étape")
        # effort : la 3D reste et n'est pas relancée chaque seconde
        await g.evaluate("()=>{const T=__tkd,P=T.P;P.days=[1,2,3,4,5,6,7];P.tkd.club=[];P.resume=null;T.S.tab=0;T.render()}"); await g.get_by_text("Commencer la séance").first.click(); await g.click('[data-act="startTimer"]'); await g.click('[data-act="startNow"]')
        await g.evaluate("()=>{const e=document.querySelector('.player.effort .pk3d');e.dataset.mark='1'}"); a = int(await g.evaluate("__tkd.S.player.left")); await g.wait_for_timeout(3600)
        q = await g.evaluate("()=>[!!document.querySelector('.effort .pk3d[data-mark] canvas'),__tkd.S.player.left,parseInt(document.querySelector('.amt').textContent)]"); ok(q[0] and q[1] < a and q[1] == q[2], f"pendant l'effort : 3D gardée, chiffre à jour {a} -> {q}")
        ov, title = [], []
        for i in range(await g.evaluate("__tkd.S.player.steps.length")):
            for st in ("{phase:'work',running:true,left:9}", "{phase:'ready',running:false,left:8}", "{phase:'work',running:false,left:null}"):
                r = await g.evaluate("([i,o])=>{const pl=__tkd.S.player;clearInterval(0);Object.assign(pl,{k:i,paused:false},eval('('+o+')'));if(!pl.steps[i].x.sec&&(pl.running||pl.phase==='ready'))return null;__tkd.render();const b=document.querySelector('.player .body'),f=b.querySelector('.bigfig'),h=b.querySelector('h2');return [b.scrollHeight-b.clientHeight,f&&h?Math.round(h.getBoundingClientRect().top-Math.max(f.getBoundingClientRect().bottom,...[...f.querySelectorAll('*')].map(e=>e.getBoundingClientRect().bottom))):0,pl.steps[i].x.name]}", [i, st])
                if r and r[0] > 1: ov.append((i, r))
                if r and r[1] < 0: title.append((i, r))
        ok(not ov, f"tout tient sans défiler {ov[:4]}"); ok(not title, f"la 3D ne cache jamais le titre {title[:4]}")
        ok(not errs, f"aucune erreur de page {errs[:3]}"); await b.close()
asyncio.run(main()); print("ÉCHECS :", len(bad)) if bad else print("TOUT EST BON"); sys.exit(bool(bad))
