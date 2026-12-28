"""Coach qui prévient, séances courtes et variées, 3D économe (28/12/2026). python3 dev/tests/eviertest.py [ancienne page]"""
import asyncio, os, sys
from datetime import datetime
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets/index.html"; O = f"{R}/dev/out/shots"; os.makedirs(O, exist_ok=True); bad = []
def ok(c, t):
    print(("OK   " if c else "NON  ") + t)
    if not c: bad.append(t)
SET = "([m,k])=>{const T=__tkd,P=T.P;P.onboarded=true;P.path.step=k;P.path.done=[...Array(k).keys()];P.tkd.floor=['mat'];P.tkd.club=[];P.days=[1,2,3,4,5,6,7];P.mascot=m;P.resume=null;P.warnN={};T.S.tour=null;T.S.player=null;T.S.tab=0;T.render()}"
GO = "([i,o])=>{const pl=__tkd.S.player;Object.assign(pl,{k:i,paused:false,warn:null,phase:'work',running:false,left:null},o);__tkd.render()}"
BOX = "()=>{const r=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom].map(Math.round)},s=document.querySelector('.screen').getBoundingClientRect();return {b:r('.cowb'),m:r('.cowm'),f:r('.player .foot'),a:r('.player .amt'),h:r('.player h2'),fig:r('.player .bigfig'),L:s.left,R:s.right,t:(document.querySelector('.cowb')||{}).innerText}}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        g = await b.new_page(viewport={"width": 360, "height": 760}); g.set_default_timeout(60000); g.on("pageerror", lambda e: errs.append(str(e)[:300])); await g.clock.set_system_time(datetime(2027, 1, 4, 12)); await g.goto(f"file://{F}#app"); await g.evaluate("Kick3D.ready")
        # séances : durée et variété
        r = await g.evaluate("""() => { const T = __tkd, P = T.P, o = { long: [], dup: [], same: [], n: 0, f: [99, 0], m: [99, 0] }; P.onboarded = true; P.tkd.floor = ['mat']; T.S.tour = null;
          for (const xp of [0, 4000]) for (const [D, C] of [[[1, 3, 5], [2, 4]], [[1, 2, 3, 4, 5, 6, 7], []], [[1, 2], [4]], [[2], []], [[2, 4, 6], [1, 5]]]) for (let k = 0; k < 7; k++) { P.profile.xp = xp; P.days = D; P.tkd.club = C; P.path.step = k; P.path.done = [...Array(k).keys()];
            for (let wk = 0; wk < 4; wk++) { const seen = {}, sig = new Set(); for (let i = 0; i < 7; i++) { const d = new Date(Date.now() + (wk * 7 + i) * 86400000), dw = d.getDay() || 7; if (!D.includes(dw)) continue; const w = T.Game.workoutFor(d, false), tag = [xp, D.join(''), k, wk, dw, w.minutes].join('/'); o.n++;
              const c = w.type === 'force' ? 'f' : 'm'; o[c] = [Math.min(o[c][0], w.minutes), Math.max(o[c][1], w.minutes)]; if (w.minutes > T.SESSIONS[w.type].max) o.long.push(tag);
              const s = w.exercises.map(x => x.id).sort().join(); if (sig.has(s)) o.same.push(tag); sig.add(s); if (D.length <= 3) for (const x of w.exercises) { if (seen[x.id]) o.dup.push(tag + ' ' + x.id); seen[x.id] = 1; } } } } P.profile.xp = 0; return o; }""")
        ok(not r["long"], f"{r['n']} séances : force {r['f']} min, mobilité {r['m']} min, jamais plus que le maximum {r['long'][:3]}"); ok(not r["same"], f"jamais deux renforcements identiques dans la semaine {r['same'][:3]}"); ok(not r["dup"], f"jusqu'à 3 séances : aucun exercice de renforcement répété {r['dup'][:4]}")
        # le coach prévient : chaque exercice, chaque coach ; bulle dans l'écran, au-dessus des boutons, sans cacher le chrono ni le nom
        out, hid, n = [], [], 0
        for m, k in (("redpanda", 0), ("tanuki", 2), ("leopardcat", 4), ("otter", 6)):
            await g.evaluate(SET, [m, k]); await g.get_by_text("Commencer la séance").first.click(); N = await g.evaluate("__tkd.S.player.steps.length")
            seen = set()
            for i in range(N):
                part, nm, sec = await g.evaluate("i=>{const s=__tkd.S.player.steps[i];return [s.part,s.x.name,s.x.sec||0]}", i)
                if part == "check" or nm in seen: continue
                seen.add(nm); await g.evaluate("()=>{__tkd.S.player.warned={};__tkd.P.warnN={}}"); await g.evaluate(GO, [i, {"phase": "ready", "left": 9} if sec and part != "tech" else {}])
                await g.evaluate("()=>document.querySelector('.cow')?.getAnimations({subtree:true}).forEach(a=>{a.currentTime=1600;a.pause()})"); q = await g.evaluate(BOX); n += 1; tag = (m, i, nm)
                if not q["b"] or "Attention, erreur fréquente" not in q["t"] or q["b"][3] > q["f"][1] or q["b"][0] < q["L"] or q["b"][2] > q["R"] or not (q["m"][0] < q["L"] or q["m"][2] > q["R"]): out.append((tag, q))
                elif q["h"] and q["b"][1] < q["h"][3] - 2 or (sec and part != "tech" and q["a"] and q["b"][1] < q["a"][3] - 22): hid.append((tag, q["b"], q["h"], q["a"]))
                if (m, i) in (("redpanda", 2), ("otter", 3)) or part == "tech" and len(seen) in (8, 9): await g.screenshot(path=f"{O}/warn_{m}_{i}.png")
        ok(not out, f"{n} exercices : le coach sort du bord, la bulle tient dans l'écran et au-dessus des boutons {out[:3]}"); ok(not hid, f"la bulle ne cache ni le nom ni le chrono {hid[:5]} ({len(hid)})")
        # une seule fois par séance, puis une fois sur trois ; rappel et fermeture au toucher
        await g.evaluate(SET, ["redpanda", 0]); await g.get_by_text("Commencer la séance").first.click(); ok(await g.locator(".cow").count() == 1, "première lecture : il prévient"); await g.wait_for_timeout(1300); await g.click(".cowb"); ok(await g.locator(".cow").count() == 0, "un toucher ferme la bulle")
        await g.evaluate("__tkd.render()"); ok(await g.locator(".cow").count() == 0, "pas deux fois dans la séance"); await g.click(".pco"); ok(await g.locator(".cow").count() == 1, "toucher le coach : la bulle revient"); await g.wait_for_timeout(10500); ok(await g.locator(".cow").count() == 0 and await g.locator(".pco").is_visible(), "elle repart seule, le coach du bas revient")
        c = await g.evaluate("()=>{const T=__tkd,o=[];T.P.warnN={};for(let i=0;i<10;i++){const pl={k:0,phase:'work',steps:[{part:'warm',x:{id:'z',name:'z',err:'e'}}]};T.armWarn(pl);o.push(pl.warn?1:0)}return o.join('')}"); ok(c == "1111001001", f"séances suivantes : {c}")
        await g.evaluate("()=>{__tkd.S.player=null;__tkd.S.sheet=null;__tkd.P.resume=null;__tkd.render()}")
        # 3D : deux passages puis image fixe, « Revoir » relance, l'effort la relance aussi
        await g.evaluate(SET, ["redpanda", 0]); await g.get_by_text("Commencer la séance").first.click()
        await g.wait_for_function("document.querySelector('.k3m.still')", timeout=90000); ok(not await g.evaluate("Kick3D._debug.mini().running"), "la 3D s'arrête après le mouvement montré"); await g.screenshot(path=f"{O}/still.png")
        await g.click(".k3m-re"); ok(await g.evaluate("Kick3D._debug.mini().running") and await g.locator(".k3m.still").count() == 0, "« Revoir » relance"); await g.wait_for_function("document.querySelector('.k3m.still')", timeout=90000)
        await g.click('[data-act="startTimer"]'); await g.click('[data-act="startNow"]'); ok(await g.evaluate("Kick3D._debug.mini().running"), "au début de l'effort, la 3D repart")
        ok(not errs, f"aucune erreur de page {errs[:3]}"); await b.close()
if len(sys.argv) > 1: F = os.path.abspath(sys.argv[1])
asyncio.run(main()); print("ÉCHECS :", len(bad)) if bad else print("TOUT EST BON"); sys.exit(bool(bad))
