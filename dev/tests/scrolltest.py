#!/usr/bin/env python3
"""Interface simplifiée (23/12/2026) : hauteur de défilement de chaque écran, en mode appli (#app) à 360 × 760.

Retour de Jonas : « il faut beaucoup scroller dans l'application, faudrait plus simple ».
Profil de Jonas : ceinture bleue, jambe forte droite, tapis + moquette, moins de 2 m, 3 jours maison (lun, mer, sam),
club mardi et jeudi, étape 1, 25 ans ; horloge fixée au mercredi 23/12/2026 18:00 (jour de séance maison).

Pour chaque écran : hauteur totale du contenu (sh), hauteur visible (ch) et défilement = sh - ch (pixels à faire défiler).
  Aujourd'hui, Parcours, fiches d'étape 0 à 6 (onglet ouvert par défaut, et le plus long des onglets), Exercices,
  Planning, Profil, lecteur (échauffement, technique avec 3D, exercice, étirement), visualiseur 3D, fin de séance.
Critères (mode normal) : défilement −40 % au moins sur Aujourd'hui, chaque fiche d'étape (onglet par défaut) et Profil ;
  « Commencer la séance » visible sans défiler sur Aujourd'hui ; lecteur : bouton du bas visible, rien à faire défiler ;
  toutes les fonctions encore là (blocs repliés comptés) ; console sans erreur.
Usage : python3 dev/build.py && python3 dev/tests/scrolltest.py [--avant]
  --avant : enregistre les mesures de référence (dev/out/scroll.json, clé « avant ») et les captures ui_*_avant.png.
Captures : dev/out/shots/ui_{aujourdhui,etape1,profil,lecteur}_{avant,apres}.png"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = f"file://{D}/out/simulation.html#app"
OUT = f"{D}/out/shots"; os.makedirs(OUT, exist_ok=True)
JS = f"{D}/out/scroll.json"
CHROME = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
AVANT = "--avant" in sys.argv
TAG = "avant" if AVANT else "apres"
fails = []
def ok(cond, msg):
    print(("OK    " if cond else "ÉCHEC ") + msg)
    if not cond: fails.append(msg)

SETUP = """() => { const T = window.__tkd, P = T.P; P.onboarded = true; P.tkd.belt = '4k'; P.tkd.leg = 'R'; P.tkd.floor = ['mat', 'carpet'];
  P.tkd.space = false; P.tkd.club = [2, 4]; P.days = [1, 3, 6]; P.body.age = 25; P.path.step = 1; P.sex = 'm';
  P.settings.remindersOn = true; T.S.tour = null; T.S.tab = 0; T.save(); T.render(); }"""
# défilement d'un élément : hauteur totale, hauteur visible
MEASURE = """(sel) => { const el = document.querySelector(sel); if (!el) return null;
  return { sh: el.scrollHeight, ch: el.clientHeight, scroll: Math.max(0, el.scrollHeight - el.clientHeight) }; }"""
# le bouton est-il entièrement visible dans la zone qui défile, sans défiler ?
VISIBLE = """([btn, box]) => { const b = document.querySelector(btn), c = document.querySelector(box); if (!b || !c) return false;
  c.scrollTop = 0; const r = b.getBoundingClientRect(), z = c.getBoundingClientRect(), nav = document.querySelector('.nav');
  const bottom = Math.min(z.bottom, nav ? nav.getBoundingClientRect().top : z.bottom, innerHeight);
  return r.top >= z.top - 1 && r.bottom <= bottom + 1; }"""
# lecteur : le plus grand débordement dans .player, bouton du bas visible
PLAYER = """() => { const p = document.querySelector('.player'); if (!p) return null; const b = p.querySelector('.body'), f = p.querySelector('.foot .cta, .foot .fb3');
  const over = Math.max(0, p.scrollHeight - p.clientHeight, b.scrollHeight - b.clientHeight); const pr = p.getBoundingClientRect();
  const r = f ? f.getBoundingClientRect() : null;
  return { sh: Math.max(p.scrollHeight, b.scrollHeight + (p.clientHeight - b.clientHeight)), ch: p.clientHeight, scroll: over,
    foot: !!r && r.bottom <= Math.min(pr.bottom, innerHeight) + 1 && r.top >= pr.top }; }"""
# plus grand défilement possible dans un calque (visualiseur 3D, fin de séance)
DEEP = """(sel) => { const root = document.querySelector(sel); if (!root) return null; let best = { sh: root.scrollHeight, ch: root.clientHeight, scroll: Math.max(0, root.scrollHeight - root.clientHeight) };
  for (const el of root.querySelectorAll('*')) { const o = getComputedStyle(el).overflowY; if ((o === 'auto' || o === 'scroll') && el.scrollHeight - el.clientHeight > best.scroll)
    best = { sh: el.scrollHeight, ch: el.clientHeight, scroll: el.scrollHeight - el.clientHeight }; }
  const rr = root.getBoundingClientRect(); if (rr.bottom > innerHeight + 1) best.scroll = Math.max(best.scroll, Math.round(rr.bottom - innerHeight));
  return best; }"""

async def main():
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=CHROME)
        ctx = await br.new_context(viewport={"width": 360, "height": 760}, device_scale_factor=2)
        pg = await ctx.new_page()
        await pg.clock.set_fixed_time("2026-12-23T18:00:00")
        errors = []
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.on("pageerror", lambda e: errors.append(str(e)))
        await pg.goto(SIM)
        await pg.wait_for_function("window.__tkd && window.Kick3D")
        await pg.evaluate("Kick3D.ready")
        await pg.evaluate(SETUP); await pg.wait_for_timeout(300)
        shot = lambda name: pg.screenshot(path=f"{OUT}/ui_{name}_{TAG}.png")
        async def tab(k):
            await pg.click(f'[data-tab="{k}"]'); await pg.wait_for_timeout(250)
            await pg.evaluate("document.getElementById('content').scrollTop = 0")

        # ---------- Aujourd'hui ----------
        await tab(0)
        m = await pg.evaluate(MEASURE, "#content"); m["start_visible"] = await pg.evaluate(VISIBLE, ['[data-act="start"]', "#content"])
        res["aujourdhui"] = m; await shot("aujourdhui")
        # ---------- Parcours ----------
        await tab(1); res["parcours"] = await pg.evaluate(MEASURE, "#content")
        # ---------- fiches d'étape ----------
        for k in range(7):
            await tab(1); await pg.evaluate("()=>{__tkd.S.fold.pdone=true;__tkd.render()}"); await pg.click(f'[data-step="{k}"]'); await pg.wait_for_timeout(450)
            m = await pg.evaluate(MEASURE, "#stepsc")
            tabs = await pg.eval_on_selector_all("#stepsc [data-stab]", "l => l.map(b => b.dataset.stab)")
            m["tabs"] = tabs; worst = m["scroll"]
            for t in tabs:
                await pg.click(f'#stepsc [data-stab="{t}"]'); await pg.wait_for_timeout(120)
                worst = max(worst, (await pg.evaluate(MEASURE, "#stepsc"))["scroll"])
            m["max_tab"] = worst
            if tabs: await pg.click(f'#stepsc [data-stab="{tabs[0]}"]'); await pg.wait_for_timeout(120)
            if k == 1:
                await pg.evaluate("document.getElementById('stepsc').scrollTop = 0"); await pg.wait_for_timeout(100); await shot("etape1")
            res[f"etape{k}"] = m
            await pg.click('[data-act="closeStep"]'); await pg.wait_for_timeout(150)
        # ---------- Exercices, Planning, Profil ----------
        await tab(4); res["exercices"] = await pg.evaluate(MEASURE, "#content")
        await tab(2); res["planning"] = await pg.evaluate(MEASURE, "#content")
        await tab(3); res["profil"] = await pg.evaluate(MEASURE, "#content"); await shot("profil")
        # ---------- lecteur ----------
        await tab(0); await pg.click('[data-act="start"]'); await pg.wait_for_timeout(300)
        parts = await pg.evaluate("__tkd.S.player.steps.map(s => s.part)")
        for part in ["warm", "tech", "main", "cool"]:
            if part not in parts: continue
            await pg.evaluate("(p) => { const pl = __tkd.S.player; pl.k = pl.steps.findIndex(s => s.part === p); pl.phase = 'work'; pl.left = null; pl.running = false; __tkd.render(); }", part)
            await pg.wait_for_timeout(700 if part == "tech" else 250)
            res[f"lecteur_{part}"] = await pg.evaluate(PLAYER)
            if part == "tech":
                await pg.evaluate("Kick3D._debug.stop(); Kick3D._debug.mini().setT(0.9)"); await pg.wait_for_timeout(100); await shot("lecteur")
        await pg.evaluate("__tkd.S.player = null; __tkd.render()")
        # ---------- visualiseur 3D ----------
        await tab(0); await pg.click('[data-act="open3d"]'); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        res["visualiseur3d"] = await pg.evaluate(DEEP, ".k3d"); await pg.click(".k3d-x"); await pg.wait_for_timeout(200)
        # ---------- fin de séance ----------
        await pg.evaluate("""() => { const S = __tkd.S; S.finish = { lines: [['Séance faite', 50], ['Série de 3 jours', 10], ['Bonus du mercredi', 5]], gained: 65, animated: true,
          records: [{ name: 'Squats', v: 14, old: 12 }], upgrades: [], unlocks: [], changes: [{ name: 'Gainage (planche)', from: 30, to: 35, sec: true }], level: 3, leveledUp: false }; __tkd.render(); }""")
        await pg.wait_for_timeout(300)
        res["fin_seance"] = await pg.evaluate(DEEP, ".finish")
        await pg.evaluate("__tkd.S.finish = null; __tkd.render()")

        # ---------- fonctions toujours accessibles (seulement après) ----------
        if not AVANT:
            await tab(0)
            for sel, what in [('[data-act="openPath"]', "Mon but -> parcours"), ('[data-act="open3d"]', "Coups en 3D"), ('[data-act="openLevels"]', "niveaux"),
                              ('[data-act="openMap"]', "chemin des coffres"), ('[data-mini="1"]', "séance courte"), ('[data-group="warm"]', "liste de l'échauffement")]:
                ok(await pg.query_selector(sel) is not None, f"Aujourd'hui : {what} toujours là ({sel})")
            await tab(1); await pg.click('[data-step="1"]'); await pg.wait_for_timeout(400)
            for t, sel in [("edu", '.pl.edu [data-act="edu3d"]'), ("home", ".pl"), ("club", ".pl.club"), ("crit", '[data-act="openTest"]'), ("src", ".settled, .askprof, .stsrc")]:
                await pg.click(f'#stepsc [data-stab="{t}"]'); await pg.wait_for_timeout(120)
                ok(await pg.query_selector(f"#stepsc {sel}") is not None, f"fiche de l'étape 1, onglet {t} : contenu présent ({sel})")
            ok(await pg.query_selector('#stepsc [data-act="kick3d"]') is not None, "fiche de l'étape 1 : boutons 3D des coups en haut")
            await pg.click('[data-act="closeStep"]'); await pg.wait_for_timeout(150)
            await tab(3)
            for sel, what in [("[data-belt]", "ceinture"), ("[data-leg]", "jambe forte"), ("[data-floor]", "sol"), ("[data-club]", "jours de club"), ("[data-tday]", "jours maison"),
                              ("[data-mascot]", "coach"), ("[data-sex]", "homme/femme"), ("#pfAge", "âge"), ('[data-act="reminders"]', "rappels"), ("#ws", "plage horaire"),
                              ('[data-act="sound"]', "sons"), ('[data-act="tips"]', "conseils"), ('[data-act="openShare"]', "partager"), ('[data-act="replayTour"]', "visite guidée"), ('[data-act="resetAll"]', "recommencer")]:
                ok(await pg.query_selector(f"#content {sel}") is not None, f"Profil : {what} toujours là")
            await tab(2)
            for sel, what in [('[data-act="vacation"]', "mode vacances"), ("[data-addday]", "ajouter un créneau"), ('[data-act="addone"]', "indisponibilité ponctuelle")]:
                ok(await pg.query_selector(f"#content {sel}") is not None, f"Planning : {what} toujours là")
            await tab(4)
            ok(await pg.query_selector("#libq") is not None and await pg.query_selector('[data-libg="T"]') is not None, "Exercices : recherche et groupes toujours là")
        await br.close()

    data = json.load(open(JS)) if os.path.exists(JS) else {}
    data[TAG] = res
    json.dump(data, open(JS, "w"), ensure_ascii=False, indent=1)
    av, ap = data.get("avant"), data.get("apres")
    print(f"\n{'écran':16} {'avant':>16} {'après':>16} {'défil.':>8}")
    for k in res:
        a, b = (av or {}).get(k), (ap or {}).get(k)
        fa = f"{a['sh']}/{a['scroll']}" if a else "-"; fb = f"{b['sh']}/{b['scroll']}" if b else "-"
        d = f"{round(100 * (b['scroll'] - a['scroll']) / a['scroll'])} %" if a and b and a["scroll"] else ""
        print(f"{k:16} {fa:>16} {fb:>16} {d:>8}")
    print("(hauteur totale / pixels à faire défiler)")
    ok(not errors, f"console sans erreur {errors[:3]}")
    if not AVANT and av:
        ok(ap["aujourdhui"]["start_visible"], "Aujourd'hui : « Commencer la séance » visible sans défiler")
        for k in ["aujourdhui", "profil"] + [f"etape{i}" for i in range(7)]:
            a, b = av[k]["scroll"], ap[k]["scroll"]
            ok(b <= 0.6 * a, f"{k} : défilement {a} -> {b} px ({round(100 * (b - a) / a) if a else 0} %, objectif −40 %)")
        for k in [x for x in ap if x.startswith("lecteur_")]:
            ok(ap[k]["foot"] and ap[k]["scroll"] <= 4, f"{k} : tient sans défiler ({ap[k]['scroll']} px), bouton du bas visible")
    print("\n" + ("TOUT EST BON" if not fails else f"{len(fails)} échec(s)"))
    sys.exit(1 if fails else 0)

asyncio.run(main())
