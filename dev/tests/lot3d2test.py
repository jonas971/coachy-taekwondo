#!/usr/bin/env python3
"""Lot 3D-2 « Éducatifs des figures en 3D » : critères (a) à (f) de PROJET.md + captures (dev/out/shots/l3d2_*).

Profil de test = celui de Jonas : ceinture bleue, sols tapis + moquette, moins de 2 m, jambe forte droite, 25 ans.
  (a) depuis Aujourd'hui, la 3D est à un toucher (carte « Coups en 3D » sous « Mon but », aussi en haut du Parcours) ;
  (b) chaque étape 0-5 a au moins 3 éducatifs dont au moins 2 avec 3D (sol qui amortit ET sol dur) ;
  (c) la séance du jour commence (après l'échauffement) par le bloc « Technique de ton étape » de 8 à 12 min, côté faible
      d'abord, et le lecteur montre la 3D de l'éducatif en cours (bon coup, bon côté) ; critères « à vérifier » à la fin du bloc ;
  (d) aucun saut si le sol n'amortit pas (carrelage, moquette seule, « je ne sais pas ») ni à 55 ans : variantes sans impact ;
      pivots : consigne « sur le tapis » avec la moquette ; aucun éducatif avec élan ;
  (e) contrôles 3D de toutes les animations (plante d'appui fixe, rien sous le sol, réception stable du saut 360°) —
      les planches viennent de dev/tests/kicktest.py ;
  (f) noms FFTDA, français sans emojis, console sans erreur ;
  (g) retour du vérificateur : variantes sans impact sans mot de saut ni de réception (fiches, lecteur, 3D) ; jambe gauche
      et droite : aucune consigne affichée ne contredit le côté montré (étiquette, lecteur, 3D, visualiseur) ; 1re consigne
      affichée ; éducatifs sur place (< 15 cm) ; genou dans l'axe du pied à l'amorti sur une jambe (< 3 cm).
Usage : python3 dev/build.py && python3 dev/tests/lot3d2test.py"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = f"file://{D}/out/simulation.html"
OUT = f"{D}/out/shots"; os.makedirs(OUT, exist_ok=True)
CHROME = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
fails = []
def ok(cond, msg):
    print(("OK    " if cond else "ÉCHEC ") + msg)
    if not cond: fails.append(msg)

EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\u2B55\uFE0F]")
# écritures non FFTDA à ne pas montrer (terminologie-fftda.md) ; « dwi » seul est accepté dans les sources citées
NOT_FFTDA = re.compile(r"\b(chagi|dollyo|dwit|twio|huryeo|naeryo|yeop|momdollyo|ap chagi)\b", re.I)

SETUP = """(o) => { const T = window.__tkd, P = T.P; P.onboarded = true; P.tkd.floor = o.floor; P.tkd.space = false; P.tkd.leg = 'R'; P.tkd.club = [];
  P.days = [1, 2, 3, 4, 5, 6, 7]; P.body.age = o.age; P.path.step = o.step; T.save(); T.render(); }"""

async def setup(pg, step=0, floor=("mat", "carpet"), age=25):
    await pg.evaluate(SETUP, {"step": step, "floor": list(floor), "age": age})
    await pg.wait_for_timeout(150)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=CHROME)
        pg = await br.new_page(viewport={"width": 900, "height": 900})
        errors = []
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.on("pageerror", lambda e: errors.append(str(e)))
        await pg.clock.set_system_time(__import__('datetime').datetime(2026, 12, 26, 12))   # samedi : pas de bloc « Vitesse et détente » (testé par powertest)
        await pg.goto(SIM)
        ok(await pg.evaluate("Kick3D.ready") is True, "Kick3D prêt")
        phone = await pg.query_selector(".phone")

        # ---------- (a) la 3D à un toucher depuis Aujourd'hui ----------
        await setup(pg, 0)
        await pg.click('[data-tab="0"]')
        order = await pg.evaluate("[...document.querySelectorAll('#content .goal, #content .k3dcard')].map(e => e.className.split(' ')[0])")
        ok(order[:2] == ["goal", "k3dcard"], f"(a) carte « Coups en 3D » juste sous « Mon but » : {order}")
        await phone.screenshot(path=f"{OUT}/l3d2_aujourdhui.png")
        await pg.click(".k3dcard")
        await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        name = await pg.text_content(".k3d-ttl b")
        tabs = await pg.eval_on_selector_all(".k3d-tabs button", "b => b.map(x => x.textContent)")
        ok(name == "Tolyo tchagui", f"(a) un toucher ouvre le visualiseur sur le coup de l'étape 0 : {name}")
        ok("Armé de Tuit tchagui tenu" in tabs and "Momdolyo tchagui" in tabs, f"(a) onglets : éducatifs de l'étape + coups ({len(tabs)} : {', '.join(tabs[:5])}…)")
        await pg.click(".k3d-x")
        await pg.click('[data-tab="1"]')
        first = await pg.evaluate("document.querySelector('#content .pad').children[2].className")
        ok("k3dcard" in first, f"(a) en haut de l'onglet Parcours : {first}")
        await pg.click(".k3dcard"); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        await pg.click(".k3d-x")

        # ---------- (b) éducatifs par étape ----------
        for floor, lbl in [(("mat", "carpet"), "tapis + moquette"), (("tile",), "carrelage")]:
            await setup(pg, 0, floor)
            rows = await pg.evaluate("""() => { const T = __tkd; return [0,1,2,3,4,5].map(k => { const l = T.EDU.filter(e => e.step === k).map(T.eduRes);
              return { k, n: l.length, n3: l.filter(x => T.has3d(x.k3d)).length, names: l.map(x => x.name) }; }); }""")
            for r in rows:
                ok(r["n"] >= 3 and r["n3"] >= 2, f"(b) {lbl}, étape {r['k']} : {r['n']} éducatifs dont {r['n3']} en 3D")
        bad = await pg.evaluate("""() => __tkd.EDU.filter(e => !(e.cues.length === 2 && e.err && e.success && e.src && e.sets >= 1 && e.reps >= 1 && (!e.jump || (e.land && e.noimpact)))).map(e => e.id)""")
        ok(not bad, f"(b) chaque éducatif : 2 consignes, erreur, critère de réussite, source, dosage ; chaque saut : réception + variante sans impact {bad}")
        crit = await pg.evaluate("""() => __tkd.EDU.filter(e => e.crit && !__tkd.PATH[e.step].crit.some(c => c.id === e.crit)).map(e => e.id)""")
        ok(not crit, f"(b) critère de réussite relié à un auto-test de la même étape {crit}")
        # fiche de l'étape 2 (tapis + moquette)
        await setup(pg, 2)
        await pg.click('[data-tab="1"]'); await pg.click('[data-step="2"]'); await pg.wait_for_timeout(500)
        eb = await pg.eval_on_selector_all('.stsheet [data-part="edu"] .pl.edu', "l => l.length")
        b3 = await pg.eval_on_selector_all('.stsheet .pl.edu [data-act="edu3d"]', "l => l.map(b => b.dataset.id)")
        ok(eb >= 3 and len(b3) >= 2, f"(b) fiche de l'étape 2 : {eb} éducatifs, boutons 3D {b3}")
        await pg.evaluate("const e = document.querySelector('[data-part=edu]'); document.getElementById('stepsc').scrollTop = e.offsetTop - 60")
        await pg.wait_for_timeout(200)
        await phone.screenshot(path=f"{OUT}/l3d2_fiche_etape2.png")
        await pg.click('.stsheet .pl.edu [data-act="edu3d"]'); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        ok(await pg.text_content(".k3d-ttl b") == "Genou d'élan sauté", "(b) le bouton 3D d'un éducatif ouvre son animation")
        await pg.click(".k3d-x"); await pg.click('[data-act="closeStep"]')
        # bibliothèque
        await pg.click('[data-tab="4"]'); await pg.click('[data-libg="T"]'); await pg.wait_for_timeout(200)
        nlib = await pg.eval_on_selector_all('#libres .pl.edu', "l => l.length")
        kl = await pg.eval_on_selector_all('#libres [data-act="kick3d"]', "l => l.map(b => b.dataset.kick)")
        ok(nlib >= 18 and "Momdolyo tchagui" in kl, f"(b) bibliothèque « Coups et éducatifs 3D » : {nlib} éducatifs, coups {kl}")
        await phone.screenshot(path=f"{OUT}/l3d2_bibliotheque.png")

        # ---------- (c) séance du jour : bloc technique et 3D dans le lecteur ----------
        for k in range(6):
            for floor in [("mat", "carpet"), ("tile",)]:
                await setup(pg, k, floor)
                w = await pg.evaluate("(() => { const w = __tkd.Game.workoutFor(new Date(__tkd.S.now), false); return { n: w.tech.length, min: w.techMin, three: w.tech.filter(x => __tkd.has3d(x.k3d)).length }; })()")
                ok(2 <= w["n"] <= 3 and 8 <= w["min"] <= 12 and w["three"] >= 2, f"(c) étape {k}, sol {'+'.join(floor)} : bloc technique {w['n']} éducatifs ({w['three']} en 3D), {w['min']} min")
        await setup(pg, 2)
        await pg.click('[data-tab="0"]')
        heads = await pg.eval_on_selector_all(".sess .exh", "l => l.map(e => e.textContent)")
        ok(len(heads) >= 2 and heads[0].startswith("1 · Échauffement") and heads[1].startswith("2 · Technique de ton étape 2"), f"(c) séance du jour : {heads[:3]}")
        await pg.evaluate("document.getElementById('content').scrollTop = document.querySelector('.exh.tech').offsetTop - 260")
        await pg.wait_for_timeout(150)
        await phone.screenshot(path=f"{OUT}/l3d2_seance.png")
        await pg.click('[data-act="start"]')
        st = await pg.evaluate("__tkd.S.player.steps.map(s => s.part + (s.sideLbl ? ':' + s.sideLbl : ''))")
        iw, it = max(i for i, s in enumerate(st) if s == "warm"), [i for i, s in enumerate(st) if s.startswith("tech")]
        ok(it and it[0] == iw + 1, f"(c) dans le lecteur, le bloc technique suit l'échauffement ({st[iw + 1:iw + 4]})")
        ok(st[it[0]].endswith("gauche"), f"(c) côté faible (gauche, jambe forte droite) d'abord : {st[it[0]]}")
        ok("check" in st and st.index("check") == it[-1] + 1, f"(c) critères à vérifier proposés à la fin du bloc ({'check' in st})")
        await pg.evaluate("(() => { const pl = __tkd.S.player; pl.k = pl.steps.findIndex(s => s.part === 'tech'); pl.left = null; __tkd.render(); })()")
        await pg.wait_for_timeout(700)
        cur = await pg.evaluate("(() => { const s = __tkd.S.player.steps[__tkd.S.player.k]; return { k3d: s.x.k3d, leg: s.leg }; })()")
        mini = await pg.evaluate("(() => { const m = Kick3D._debug.mini(); return { id: m.o.id, leg: m.o.leg, canvas: !!document.querySelector('.player .pk3d canvas'), running: m.running }; })()")
        ok(mini["canvas"] and mini["id"] == cur["k3d"] and mini["leg"] == cur["leg"], f"(c) le lecteur montre la 3D de l'éducatif en cours : {mini} / {cur}")
        t0 = await pg.evaluate("Kick3D._debug.mini().t"); await pg.wait_for_timeout(600); t1 = await pg.evaluate("Kick3D._debug.mini().t")
        ok(t1 != t0, f"(c) la 3D du lecteur tourne en boucle (t {t0:.2f} -> {t1:.2f})")
        await pg.evaluate("Kick3D._debug.stop(); Kick3D._debug.mini().setT(0.9)")
        await phone.screenshot(path=f"{OUT}/l3d2_lecteur.png")
        await pg.click('[data-act="doneStep"]'); await pg.wait_for_timeout(500)
        cur2 = await pg.evaluate("(() => { const s = __tkd.S.player.steps[__tkd.S.player.k]; return { k3d: s.x.k3d, leg: s.leg, lbl: s.sideLbl }; })()")
        await pg.evaluate("Kick3D._debug.stop()")
        mini2 = await pg.evaluate("(() => { const m = Kick3D._debug.mini(); return { id: m.o.id, leg: m.o.leg }; })()")
        ok(mini2["leg"] == cur2["leg"] == "R" and mini2["id"] == cur2["k3d"], f"(c) côté suivant : la 3D passe à droite ({cur2['lbl']})")
        legp = await pg.evaluate("__tkd.P.tkd.leg"); await pg.click(".player .pk3d"); await pg.wait_for_timeout(200)
        ok(await pg.evaluate("__tkd.P.tkd.leg") == legp and await pg.evaluate("!!__tkd.S.player"), "(c) toucher la 3D du lecteur ne change rien au profil")
        await pg.click('.player [data-act="edu3d"]'); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        ok(await pg.evaluate("Kick3D._debug.ui().st.leg") == "R", "(c) « Voir en grand » ouvre le visualiseur sur le même côté")
        await pg.click(".k3d-x"); await pg.wait_for_timeout(300); await pg.evaluate("Kick3D._debug.stop()")
        ok(await pg.evaluate("!!document.querySelector('.player .pk3d canvas')"), "(c) après le plein écran, la 3D revient dans le lecteur")
        await pg.evaluate("(() => { const pl = __tkd.S.player; pl.k = pl.steps.findIndex(s => s.part === 'check'); __tkd.render(); })()")
        await pg.wait_for_timeout(200)
        await phone.screenshot(path=f"{OUT}/l3d2_a_verifier.png")
        await pg.click('.player [data-act="openTest"]'); await pg.wait_for_timeout(300)
        top = await pg.evaluate("(() => { const r = document.querySelector('#testsc').getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + 40); return !!el.closest('#testsc'); })()")
        ok(top, "(c) l'auto-test s'ouvre par-dessus le lecteur")
        await pg.evaluate("__tkd.S.test = null; __tkd.S.player = null; __tkd.render()")

        # ---------- (d) règles du sol ----------
        for floor, age, lbl in [(("tile",), 25, "carrelage"), (("carpet",), 25, "moquette seule"), (("unk",), 25, "je ne sais pas"), (("wood",), 25, "parquet"), (("mat", "carpet"), 55, "tapis, 55 ans")]:
            jumps = []
            for k in range(6):
                await setup(pg, k, floor, age)
                jumps += await pg.evaluate("(() => { const w = __tkd.Game.workoutFor(new Date(__tkd.S.now), false); return __tkd.buildSteps(w).filter(s => s.part === 'tech' && s.x.jump).map(s => s.x.name); })()")
                jumps += await pg.evaluate("__tkd.EDU.map(__tkd.eduRes).filter(x => x.jump).map(x => x.name)")
            ok(not jumps, f"(d) {lbl} : aucun saut dans les séances ni les fiches {jumps[:2]}")
        await setup(pg, 2, ("mat", "carpet"))
        nj = await pg.evaluate("(() => __tkd.Game.workoutFor(new Date(__tkd.S.now), false).tech.filter(x => x.jump).length)()")
        ok(nj >= 1, f"(d) tapis + moquette, étape 2 : les sauts sur place sont proposés ({nj})")
        await setup(pg, 2, ("tile",))
        await pg.click('[data-tab="1"]'); await pg.click('[data-step="2"]'); await pg.wait_for_timeout(400)
        ni = await pg.eval_on_selector_all('.stsheet .pl.edu .nitag', "l => l.length")
        ok(ni >= 3, f"(d) carrelage : la fiche de l'étape 2 montre {ni} variantes « sans impact »")
        await pg.evaluate("const e = document.querySelector('[data-part=edu]'); document.getElementById('stepsc').scrollTop = e.offsetTop - 60")
        await phone.screenshot(path=f"{OUT}/l3d2_fiche_etape2_carrelage.png")
        await pg.click('[data-act="closeStep"]')
        await setup(pg, 1, ("mat", "carpet"))
        await pg.click('[data-tab="1"]'); await pg.click('[data-step="1"]'); await pg.wait_for_timeout(400)
        carp = await pg.eval_on_selector_all('.stsheet .pl.edu .ecarp', "l => l.map(e => e.textContent)")
        ok(any("sur le tapis" in c for c in carp), f"(d) moquette + tapis : pivots « sur le tapis » ({len(carp)} rappels)")
        await pg.click('[data-act="closeStep"]')
        await setup(pg, 2, ("carpet",))
        await pg.click('[data-tab="1"]'); await pg.click('[data-step="2"]'); await pg.wait_for_timeout(400)
        carp2 = await pg.eval_on_selector_all('.stsheet .pl.edu.noimp .ecarp', "l => l.length")
        ok(carp2 >= 2, f"(d) moquette seule, étape 2 : les variantes sans impact qui pivotent rappellent de ne pas pivoter sur la moquette ({carp2})")
        await pg.click('[data-act="closeStep"]')
        elan = await pg.evaluate("""() => __tkd.EDU.filter(e => /pas d'élan|avec élan|course|en courant|bond en longueur|\\bpas chassé/i.test([e.name, ...e.cues, e.note || ''].join(' '))).map(e => e.id)""")
        ok(not elan, f"(d) aucun éducatif avec élan ni déplacement {elan}")

        # ---------- (e) contrôles 3D des animations des éducatifs ----------
        ids = await pg.evaluate("[...new Set(__tkd.EDU.flatMap(e => [e.k3d, e.noimpact && e.noimpact.k3d]).filter(Boolean))]")
        for k in ids:
            r = await pg.evaluate(f"Kick3D._debug.checks('{k}')")
            ok(r["slip"] < 0.001 and r["minY"] > -0.005 and not r["limits"] and r["comOut"] < 0.03 and r["comOut2"] < 0.02,
               f"(e) {k} : appui fixe ({r['slip']*1000:.2f} mm), rien sous le sol ({r['minY']*1000:.1f} mm), limites {r['limits'][:2]}, équilibre ({r['comOut']*100:.1f} / {r['comOut2']*100:.1f} cm)")
        r = await pg.evaluate("Kick3D._debug.checks('d_saut360')"); A = r["airInfo"]
        ok(A["footMin"] > 0.05 and A["kneeLand"] >= 25 and r["comOut2"] < 0.02 and abs(A["yaw1"] - A["yaw0"]) + 22 >= 355,
           f"(e) saut 360° : décollage (pieds à {A['footMin']*100:.0f} cm en plein vol), tour complet, réception sur deux pieds genoux à {A['kneeLand']:.0f}°, centre de masse entre les pieds")

        # ---------- (g) variantes sans impact et côté affiché (retour du vérificateur) ----------
        JUMPW = re.compile(r"saut|retomb|récept|réception|décolle de|atterri", re.I)
        SIDEW = re.compile(r"\b(droit|droite|gauche)s?\b", re.I)
        NEUTRAL = re.compile(r"ligne droite|buste droit|tronc droit|tête droite|dos droit|à gauche et à droite", re.I)
        async def tech_screens(step, floor, leg):
            """Joue le bloc technique de la séance du jour : pour chaque pas, le texte du lecteur et toutes les consignes
            de phase de la 3D (petite vue, une image par phase)."""
            await pg.evaluate(SETUP, {"step": step, "floor": list(floor), "age": 25})
            await pg.evaluate(f"__tkd.P.tkd.leg = '{leg}'; __tkd.save(); __tkd.render()")
            await pg.click('[data-tab="0"]'); await pg.click('[data-act="start"]')
            idx = await pg.evaluate("__tkd.S.player.steps.map((s, i) => s.part === 'tech' ? i : -1).filter(i => i >= 0)")
            res = []
            for i in idx:
                await pg.evaluate(f"(() => {{ const pl = __tkd.S.player; pl.k = {i}; pl.left = null; __tkd.render(); }})()")
                await pg.wait_for_timeout(120); await pg.evaluate("Kick3D._debug.stop()")
                info = await pg.evaluate("""(() => { const s = __tkd.S.player.steps[__tkd.S.player.k], m = Kick3D._debug.mini(), q = x => document.querySelector(x);
                  const cues = [];
                  if (q('.player .pk3d') && m && m.o) for (const ph of Kick3D._debug.phases(m.o.id)) { m.setT((ph.t0 + ph.t1) / 2); cues.push(q('.k3m-cue').textContent); }
                  return { name: s.x.name, swap: s.x.swap, leg: s.leg, side: s.x.side, lbl: s.sideLbl, mleg: q('.player .pk3d') && m && m.o ? m.o.leg : null,
                    pcue: q('.player .pcue').textContent, body: q('.player .body').innerText, cues }; })()""")
                res.append(info)
            await pg.evaluate("__tkd.S.player = null; __tkd.render()")
            return res
        # g1 : sol dur -> les variantes sans impact n'ont aucun mot de saut ni de réception (fiches et lecteur)
        badj = []
        for k in range(6):
            await setup(pg, k, ("tile",))
            await pg.click('[data-tab="1"]'); await pg.click(f'[data-step="{k}"]'); await pg.wait_for_timeout(250)
            for t in await pg.eval_on_selector_all('.stsheet .pl.edu.noimp', "l => l.map(e => e.innerText)"):
                if JUMPW.search(t): badj.append(f"fiche {k} : {t[:90]}")
            await pg.click('[data-act="closeStep"]')
            for r in await tech_screens(k, ("tile",), "R"):
                if r["swap"] and JUMPW.search(r["body"] + " ".join(r["cues"])): badj.append(f"lecteur {k} : {r['name']} : {(r['body'] + ' '.join(r['cues']))[:120]}")
        ok(not badj, f"(g) variantes sans impact : aucun mot de saut ni de réception affiché {badj[:3]}")
        # g2 : jambe gauche (et droite) -> aucune consigne affichée ne contredit le côté montré par la 3D
        badS, nS, puis = [], 0, []
        for leg in ("L", "R"):
            for k in range(6):
                for floor in (("mat", "carpet"), ("tile",)):
                    for r in await tech_screens(k, floor, leg):
                        if not r["side"]: continue
                        nS += 1
                        want = "gauche" if r["leg"] == "L" else "droite"
                        if r["mleg"] and r["mleg"] != r["leg"]: badS.append(f"3D {r['mleg']} / pas {r['leg']} ({r['name']}, {r['lbl']}, étape {k}, {leg})")
                        if want not in r["lbl"]: badS.append(f"étiquette « {r['lbl']} » pour la 3D {r['leg']}")
                        txt = NEUTRAL.sub("", r["pcue"] + " " + " ".join(r["cues"]))
                        for m in SIDEW.finditer(txt):
                            if not m.group(1).lower().startswith(want[:4]): badS.append(f"{r['name']} ({r['lbl']}) : « …{txt[max(0, m.start() - 40):m.end() + 10]}… »")
                        if r["pcue"].lower().startswith("puis"): puis.append(r["name"])
        ok(nS > 20 and not badS, f"(g) {nS} pas latéralisés joués (jambe gauche et droite) : aucune consigne ne contredit le côté de la 3D {badS[:3]}")
        ok(not puis, f"(g) le lecteur affiche la 1re consigne de l'éducatif (aucune ne commence par « Puis ») {puis[:2]}")
        # g3 : visualiseur ouvert jambe forte gauche : sous-titre du côté montré, et quelle jambe arme pour le saut 180° + armé
        await setup(pg, 5); await pg.evaluate("__tkd.P.tkd.leg = 'L'; __tkd.save(); __tkd.render()")
        await pg.click('[data-tab="0"]'); await pg.click("#content .k3dcard"); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        subs = {}
        for kid in ["d_saut180_arme", "d_changement", "d_pivot180", "d_arme_tuit", "momdolyo", "tuit"]:
            await pg.evaluate(f"Kick3D._debug.set({{id: '{kid}', leg: 'L'}})")
            subs[kid] = (await pg.text_content(".k3d-ttl span")).strip()
            cues = []
            for ph in await pg.evaluate(f"Kick3D._debug.phases('{kid}')"):
                await pg.evaluate(f"Kick3D._debug.set({{t: {(ph['t0'] + ph['t1']) / 2}}})"); cues.append(await pg.text_content('[data-k="pcue"]'))
            bad = [c for c in cues if any(not m.group(1).lower().startswith("gauc") for m in SIDEW.finditer(NEUTRAL.sub("", c)))]
            if bad: badS.append(f"visualiseur {kid} : {bad[:1]}")
        ok("jambe gauche qui arme" in subs["d_saut180_arme"] and all("gauche" in v for v in subs.values()) and not any(b.startswith("visualiseur") for b in badS),
           f"(g) visualiseur jambe gauche : {subs['d_saut180_arme']} ; {subs['d_changement']} ; consignes de phase cohérentes")
        await phone.screenshot(path=f"{OUT}/l3d2_visualiseur_gauche.png")
        await pg.click(".k3d-x"); await pg.evaluate("__tkd.P.tkd.leg = 'R'; __tkd.save(); __tkd.render()")
        # g4 : éducatifs « sur place » : le bassin finit à moins de 15 cm de son point de départ
        dep = await pg.evaluate("""(() => { const E = Kick3D._debug.engine(), o = {};
          for (const id of ['d_changement', 'd_saut180', 'd_saut360', 'd_saut180_arme', 'd_elan_saut', 'd_pivot180', 'd_tour_genou']) {
            E.setKick(id, 'm', 'R'); const a = E.pose(0).out.J.pelvisC.clone(), b = E.pose(E.tl.dur).out.J.pelvisC.clone();
            o[id] = Math.round(Math.hypot(b.x - a.x, b.z - a.z) * 1000) / 10; } return o; })()""")
        ok(all(v < 15 for v in dep.values()), f"(g) éducatifs sur place : déplacement du bassin < 15 cm {dep}")
        # g5 : amorti sur une jambe : genou dans l'axe talon-orteils (écart < 3 cm, pied au sol, genou fléchi ≥ 20°)
        knee = await pg.evaluate("""(() => { const E = Kick3D._debug.engine(), o = {};
          for (const [id, d0, d1, s] of [['d_elan_saut', 0.03, 0.9, 1], ['d_changement', 0.02, 1.04, -1]]) {
            const land = Kick3D._debug.info(id).land, t0 = land - d0, t1 = land + d1;   // même fenêtre qu'avant, comptée depuis la réception (les durées ont changé)
            E.setKick(id, 'm', 'R'); const S = s == 1 ? '1' : '-1'; let mx = 0;
            for (let t = t0; t <= t1; t += 1 / 120) { const J = E.pose(t).out.J; if (J['ball' + S].y > 0.012) continue;
              const h = J['heel' + S], tt = J['toe' + S], k = J['knee' + S], fl = 180 - J['hip' + S].clone().sub(k).angleTo(J['ankle' + S].clone().sub(k)) * 180 / Math.PI;
              if (fl < 20) continue; const fx = tt.x - h.x, fz = tt.z - h.z, l = Math.hypot(fx, fz);
              mx = Math.max(mx, Math.abs((k.x - h.x) * -fz / l + (k.z - h.z) * fx / l)); }
            o[id] = Math.round(mx * 1000) / 10; } return o; })()""")
        ok(all(v < 3 for v in knee.values()), f"(g) amorti sur une jambe : genou dans l'axe du pied (écart max en cm) {knee}")

        # ---------- (f) noms FFTDA, français sans emojis, console ----------
        texts = await pg.evaluate("""() => JSON.stringify([__tkd.EDU.map(e => [e.name, e.cues, e.err, e.success, e.land, e.noimpact]), Kick3D.kicks.map(k => [k.name, k.fr])])""")
        phases = await pg.evaluate("JSON.stringify(Kick3D.kicks.map(k => Kick3D._debug.phases(k.id).map(p => p.name)))")
        ui = ""
        for k in range(6):
            await setup(pg, k)
            await pg.click('[data-tab="1"]'); await pg.click(f'[data-step="{k}"]'); await pg.wait_for_timeout(250)
            ui += await pg.inner_text(".stsheet"); await pg.click('[data-act="closeStep"]')
        await pg.click('[data-tab="0"]'); ui += await pg.inner_text("#content")
        allt = texts + phases + ui
        ok(not EMOJI.search(allt), "(f) aucun emoji (éducatifs, animations, fiches d'étape, Aujourd'hui)")
        bad = sorted(set(m.group(0) for m in NOT_FFTDA.finditer(texts + phases)))
        ok(not bad, f"(f) écriture FFTDA dans les éducatifs et les animations {bad}")
        ok(not errors, f"(f) console sans erreur {errors[:3]}")
        await br.close()

asyncio.run(main())
print(f"\n{'Tout est bon' if not fails else str(len(fails)) + ' échec(s)'} · captures : {OUT}/l3d2_*.png")
sys.exit(1 if fails else 0)
