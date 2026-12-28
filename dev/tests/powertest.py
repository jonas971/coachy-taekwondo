#!/usr/bin/env python3
"""Bloc « Vitesse et détente » : jours, nombre de sauts, versions sans impact, durée, lecteur. Usage : python3 dev/build.py && python3 dev/tests/powertest.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SH = f"{R}/dev/out/shots"; bad = []
def ok(c, t):
    print("OK   " if c else "ÉCHEC", t, flush=True)
    if not c: bad.append(t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        g = await b.new_page(viewport={"width": 360, "height": 760}); g.set_default_timeout(45000); g.on("pageerror", lambda e: errs.append(str(e)))
        await g.goto(f"file://{R}/app/src/main/assets/index.html#app"); await g.evaluate("Kick3D.ready")
        r = await g.evaluate("""() => { const T = __tkd, P = T.P, out = []; P.onboarded = true; T.S.tour = null; P.days = [1, 3, 5]; P.tkd.club = [2, 4]; P.body.age = 30;
          const base = Date.UTC(2027, 0, 4) / 864e5; // un lundi
          for (const [nm, floor, age] of [['tapis', ['mat'], 30], ['carrelage', ['tile'], 30], ['tapis, 55 ans', ['mat'], 55], ['tapis, 15 ans', ['mat'], 15]]) for (let st = 0; st <= 6; st++) for (let i = 0; i < 28; i++) { P.tkd.floor = floor; P.body.age = age; P.path.step = st;
            const d = T.fromEpochDay(base + i), e = T.epochDay(d); if (!T.isHome(e)) continue; const w = T.Game.workoutFor(d, false), pw = w.tech.filter(x => x.pow), m = T.Game.workoutFor(d, true);
            out.push({ nm, st, e, f: T.forceDays().includes(T.dowE(e)), n: pw.length, kinds: pw.map(x => x.kind).join(), ids: pw.map(x => x.id), j: T.jumpsIn(w.tech), jp: pw.some(x => x.jump), d3: pw.every(x => T.has3d(x.k3d)), min: w.minutes, tm: w.techMin, pm: w.powMin, nt: w.tech.length - pw.length, first: !pw.length || w.tech[0].pow, mini: m.tech.filter(x => x.pow).length, dup: new Set(w.tech.map(x => x.name)).size !== w.tech.length }); }
          return out; }""")
        F = [x for x in r if x["f"]]; N = [x for x in r if not x["f"]]
        ok(F and all(x["n"] == 1 and x["kinds"] in ("det", "vit") and x["first"] for x in F) and {x["kinds"] for x in F} == {"det", "vit"}, f"jours de force : un exercice de détente un jour, de vitesse l'autre, juste après l'échauffement ({len(F)} séances)")
        ok(N and all(x["n"] == 0 for x in N) and all(x["mini"] == 0 for x in r), "rien les autres jours, ni en séance courte")
        g2 = sorted({x["e"] for x in F}); ok(all(b2 - a2 >= 2 for a2, b2 in zip(g2, g2[1:])), "au moins 48 h entre deux blocs")
        ok(all(x["j"] <= 40 for x in F), f"40 sauts au plus par séance, éducatifs compris (max {max(x['j'] for x in F)})")
        ok(not any(x["jp"] for x in r if x["nm"] in ("carrelage", "tapis, 55 ans")), "sol dur ou 50 ans et plus : aucune version sautée"); ok(any(x["jp"] for x in r if x["nm"] == "tapis"), "sur tapis : versions sautées")
        ok(all(x["d3"] for x in F), "chaque exercice a sa démonstration 3D"); ok(not any(x["dup"] for x in r), "pas deux exercices du même nom (reprise de séance)")
        ok({i for x in F for i in x["ids"]} == set(await g.evaluate("__tkd.POWER.map(x => x.id)")), "les 6 exercices tournent")
        ok(max(x["tm"] for x in F) <= 20, f"bloc entier : {min(x['tm'] for x in F)} à {max(x['tm'] for x in F)} min (vitesse et détente {min(x['pm'] for x in F)} à {max(x['pm'] for x in F)}) ; séance {min(x['min'] for x in F)} à {max(x['min'] for x in F)} min, autres jours {min(x['min'] for x in N)} à {max(x['min'] for x in N)}")
        # lecteur
        await g.evaluate("() => { const T = __tkd, P = T.P; P.tkd.floor = ['mat']; P.body.age = 30; P.path.step = 3; P.days = [1, 3, 5]; const d = T.dowE(T.epochDay(T.S.now)); P.days = [d, (d + 1) % 7 + 1, (d + 3) % 7 + 1]; P.tkd.club = []; T.save(); T.S.fold.sess = true; T.S.tab = 0; T.render(); }")
        t = await g.inner_text("#content"); has = "itesse et détente" in t; ok(has, "accueil : le bloc est annoncé dans la séance")
        await g.evaluate("[...document.querySelectorAll('.exh')].find(e => /itesse/.test(e.textContent))?.scrollIntoView({ block: 'start' })"); await g.screenshot(path=f"{SH}/power_seance.png")
        await g.click('[data-act="start"]'); 
        for i in range(30):
            if await g.evaluate("(() => { const p = __tkd.S.player; return p && p.steps[p.k].part === 'tech'; })()"): break
            await g.evaluate("() => { const T = __tkd, p = T.S.player, k = p.steps.findIndex(s => s.part === 'tech'); p.k = k; p.phase = 'work'; p.left = null; p.running = false; T.render(); }")
        await g.wait_for_timeout(1500); t = await g.inner_text(".player"); ok("Détente" in t and "repos" in t, f"lecteur : {t[:160]!r}"); await g.screenshot(path=f"{SH}/power_lecteur.png")
        for _ in range(4):
            await g.click('[data-act="doneStep"]'); await g.wait_for_timeout(250)
        ok(await g.evaluate("!!__tkd.S.player && !__tkd.P.resume === false"), "les étapes s'enchaînent et la séance est gardée"); ok(await g.evaluate("(() => { const e = document.querySelector('.player .body'); return !e || e.scrollWidth <= e.clientWidth; })()"), "pas de débordement à 360 px")
        ok(not errs, f"aucune erreur {errs[:3]}"); await b.close()
    print("TOUT EST BON" if not bad else f"{len(bad)} ÉCHEC(S)"); sys.exit(bool(bad))
asyncio.run(main())
