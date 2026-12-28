#!/usr/bin/env python3
"""Lot « Le tapis et la ceinture » (style des écrans) + défauts 11, 12, 14 du rapport d'ergonomie. Page de l'appli, hors ligne, vrais clics.

  (1) polices intégrées : aucune adresse Internet, aucune requête, 4 graisses chargées, licence dans la page et dans Profil ;
  (2) une seule carte forte par écran ; aucune étiquette en capitales ; rien sous 12 px ;
  (3) parcours : état écrit et icône, bande large jusqu'à l'étape en cours, qui avance avec les critères ;
  (4) contrastes AA et zones de 44 px des écrans qu'ergotest ne voit pas (fin, niveau, coffre, carte, récompenses, bilan, mise à jour, thèmes) ;
  (5) jour de club ajouté : message et « Annuler » (défaut 11) ; club un jour non prévu, retour, validation annulée (défaut 12) ;
      ancienne sauvegarde sans les nouvelles données ; aperçu de l'avatar visible pendant le réglage (défaut 14) ;
  (6) « moins d'animations » : rien ne bouge, tout est affiché.
Usage : python3 dev/build.py && python3 dev/tests/styletest.py"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets/index.html"
ergo = open(f"{R}/dev/tests/ergotest.py", encoding="utf-8").read()
CONTRAST, SMALL = (re.search(rf'^{n} = """(.*?)"""', ergo, re.S | re.M)[1] for n in ("CONTRAST", "SMALL"))   # mêmes mesures qu'ergotest
bad = []
def ok(c, t):
    print("OK   " if c else "ÉCHEC", t)
    if not c: bad.append(t)
SETUP = """() => { const T = __tkd, P = T.P; P.onboarded = true; P.tkd.belt = '4k'; P.tkd.leg = 'R'; P.tkd.floor = ['mat', 'carpet']; P.tkd.club = [2, 4]; P.days = [1, 3, 6]; P.body.age = 25; P.path.step = 2; P.path.done = [0]; T.S.tour = null; T.save(); T.render(); }"""
async def main():
    html = open(F, encoding="utf-8").read()
    css = html[html.index("<style>"):html.index("</style>")]
    ok("fonts.googleapis" not in html and "fonts.gstatic" not in html and css.count("data:font/woff2") == 4, "(1) 4 polices dans le fichier, aucun lien Google Fonts")
    ok(css.count("SIL OPEN FONT LICENSE Version 1.1") == 2, "(1) texte de la licence OFL des deux polices dans la page")
    src = open(f"{R}/dev/app.html", encoding="utf-8").read(); tiny = re.findall(r"font-size:(?:[1-9]|1[01])(?:\.\d+)?px", src)
    ok("text-transform:uppercase" not in src and not tiny, f"(2) aucune étiquette en capitales, aucun texte sous 12 px dans l'interface {tiny[:4]} (le visualiseur 3D a ses propres styles, dans dev/3d)")
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs, reqs = [], []
        async def page(**kw):
            c = await b.new_context(viewport={"width": 360, "height": 760}, offline=True, **kw); g = await c.new_page(); g.set_default_timeout(15000)
            await g.clock.set_fixed_time("2026-12-23T18:00:00"); g.on("pageerror", lambda e: errs.append(str(e))); g.on("request", lambda q: q.url.startswith("http") and reqs.append(q.url))
            await g.goto(f"file://{F}#app"); await g.wait_for_function("window.__tkd && window.Kick3D"); await g.evaluate("Kick3D.ready"); await g.evaluate(SETUP); return g
        g = await page(); act = lambda a: g.click(f'[data-act="{a}"]'); tab = lambda k: g.click(f'[data-tab="{k}"]')
        await g.evaluate("document.fonts.ready")
        ok(await g.evaluate("[...document.fonts].filter(f => f.status === 'loaded').length") == 4, "(1) hors ligne : les 4 graisses sont chargées")
        # (2)
        STRONG = "() => [...document.querySelectorAll('#content *')].filter(e => { const s = getComputedStyle(e); return s.boxShadow.includes('44, 73, 102') && e.checkVisibility(); }).length"
        for k, n in ((0, "Aujourd'hui"), (1, "Parcours"), (4, "Exercices"), (2, "Planning"), (3, "Profil")):
            await tab(k); c = await g.evaluate(STRONG); ok(c == (0 if k == 4 else 1), f"(2) {n} : {c} carte forte")
        # (3)
        await tab(1); st = await g.eval_on_selector_all(".stp", "l => l.map(e => [e.querySelector('.ststate').textContent, !!e.querySelector('.stnum svg'), +getComputedStyle(e).getPropertyValue('--p'), getComputedStyle(e).getPropertyValue('--bc').trim()])")
        ok([x[0] for x in st] == ["validée", "à vérifier", "en cours"] + ["fermée"] * 4 and [x[1] for x in st] == [True, False, False] + [True] * 4, f"(3) états écrits, coche et cadenas : {[x[0] for x in st]}")
        ok([x[2] for x in st[:2]] == [1, 1] and st[2][2] == 0 and len({x[3] for x in st[:6]}) == 6, "(3) bande large jusqu'à l'étape en cours, une couleur par étape")
        await g.evaluate("() => { const P = __tkd.P, c = __tkd.PATH[2].crit[0]; P.path.checks[c.id] = c.sides ? { g: 3, d: 3 } : { o: 3 }; __tkd.render(); }")
        ok(0 < await g.evaluate("+getComputedStyle(document.querySelector('.stp.cur')).getPropertyValue('--p')") < 1, "(3) un critère acquis : la bande de l'étape en cours avance")
        # (4)
        ev = g.evaluate; aa, small = [], []
        async def audit(n, sel): await g.wait_for_timeout(1300); aa.extend(f"{n} : {x}" for x in await ev(CONTRAST, sel)); small.extend(f"{n} : {x}" for x in await ev(SMALL, sel))
        for lv in ("false", "true"):
            await ev("() => { __tkd.S.finish = { lines: [['Séance complète', 50], ['Record battu', 10]], gained: 60, animated: false, records: [{ name: 'Squats', v: 14, old: 12 }], upgrades: [{ from: 'Squats', to: 'Fente bulgare' }], unlocks: ['E'], changes: [{ name: 'Gainage', from: 30, to: 35, sec: true }], level: 7, leveledUp: %s, levels: [] }; __tkd.render(); }" % lv); await g.wait_for_timeout(1500); await audit("fin", ".finish")
            r = await ev("(() => { const f = document.querySelector('.finish'), c = f.querySelector('.cta').getBoundingClientRect(); return [f.scrollHeight - f.clientHeight, c.bottom]; })()"); ok(r[0] <= 0 and r[1] <= 760, f"(4) fin de séance : tout tient, bouton visible {r}")
        await ev("() => { const S = __tkd.S; S.finish = null; S.lvl = { level: 9, levels: [{ level: 7, r: { item: 'headphones' } }, { level: 8, r: { theme: 'forest' } }, { level: 9, r: { joker: 1 } }], chest: 0 }; __tkd.render(); }"); await audit("niveau", ".finish")
        for o in ("false", "true"): await ev("() => { const S = __tkd.S; S.lvl = null; S.chest = { index: 0, opened: %s }; __tkd.render(); }" % o); await audit("coffre", ".finish")
        await ev("() => { const S = __tkd.S; S.chest = null; S.map = true; __tkd.P.profile.steps = 7; __tkd.render(); }"); await audit("carte", ".mapov")
        await ev("() => { const S = __tkd.S; S.map = false; S.levels = true; __tkd.render(); }"); await audit("récompenses", ".sheet")
        await ev("() => { const S = __tkd.S; S.levels = false; S.recap = __tkd.epochDay(S.now) - 2; __tkd.render(); }"); await audit("bilan", ".recap")
        ok(await ev("document.querySelector('.rch').getBoundingClientRect().top >= 0 && document.querySelector('.recap .cta').offsetHeight >= 50"), "(4) bilan de la semaine : titre visible, bouton entier")
        await ev("() => { const S = __tkd.S; S.recap = null; S.upd = { st: 'new', name: '1.5', size: 2e6, notes: ['x'] }; S.tab = 0; __tkd.render(); }"); await audit("mise à jour", ".screen")
        await ev("() => { const T = __tkd, P = T.P; T.S.upd = { st: 'idle' }; P.profile.history = [T.epochDay(T.S.now) - 2, T.epochDay(T.S.now) - 1]; P.profile.themes = ['night', 'legend']; P.profile.theme = 'legend'; T.render(); }"); await audit("thème clair", ".screen")
        await ev("() => { const T = __tkd; T.P.profile.theme = 'night'; T.P.profile.history = []; T.S.fold = { pdays: 1, pwhy: 1, pqual: 1, pgear: 1, dispo: 1 }; T.S.tab = 2; T.render(); }"); await audit("Planning ouvert", ".screen")
        ok(not aa, f"(4) contrastes AA {aa[:8]}"); ok(not small, f"(4) zones de 44 px {small[:8]}")
        # (5) défaut 11
        J = "() => JSON.stringify([__tkd.P.tkd.club, __tkd.P.days])"; j0 = await ev(J); await g.click('[data-club="6"]'); t = await g.inner_text(".toast")
        ok("Samedi passe en jour de club. Ta séance maison du samedi est retirée." in t and await ev(J) == "[[2,4,6],[1,3]]", f"(5) jour de club ajouté sur une séance : {t.splitlines()[0]}")
        await act("undoDays"); ok(await ev(J) == j0 and await g.query_selector(".toast") is None, "(5) « Annuler » remet les deux listes")
        await g.click('[data-tday="2"]'); t = await g.inner_text(".toast"); ok("Mardi passe en séance à la maison" in t, f"(5) et dans l'autre sens : {t.splitlines()[0]}"); await act("undoDays"); ok(await ev(J) == j0, "(5) annulé aussi")
        await g.click('[data-club="5"]'); ok(await g.query_selector(".toast") is None, "(5) aucun message quand rien n'est retiré"); await g.click('[data-club="5"]')
        # défaut 12
        await tab(0); e = "__tkd.epochDay(__tkd.S.now)"; n0 = await ev("JSON.stringify(__tkd.buildSchedule())"); await act("clubOn"); ok("Entraînement au club" in await g.inner_text(".sess") and await ev(f"__tkd.isClub({e}) && !__tkd.isHome({e}) && !__tkd.isClub({e} + 7)"), "(5) « Club aujourd'hui à la place » : ce jour-là seulement")
        ok(await ev(J) == j0 and await ev("JSON.stringify(__tkd.buildSchedule())") != n0, "(5) la semaine type ne change pas, les rappels du jour s'arrêtent")
        await act("clubOff"); txt = await g.inner_text(".sess"); ok(any(v in txt for v in ("Mobilité des hanches", "Équilibre & pivots", "Jambes & détente", "Gainage & vitesse")), "(5) « Finalement, pas de club » : la séance maison revient")
        await act("clubOn"); prof = await ev("JSON.stringify([__tkd.P.profile, __tkd.P.xpDays])"); await act("clubDone"); await g.click('.finish .cta'); xp = await ev("__tkd.P.profile.xp")
        if await g.query_selector(".finish .cta"): await g.click(".finish .cta")
        ok(xp > 0 and await g.query_selector('[data-act="clubUndo"]') is not None, f"(5) club validé un jour non prévu (+{xp} XP), annulable")
        await act("clubUndo"); ok(await ev("JSON.stringify([__tkd.P.profile, __tkd.P.xpDays])") == prof, "(5) « Annuler la validation » : XP, série, coffre et jour remis comme avant")
        await ev("() => { const T = __tkd; T.P.clubOnce = [T.epochDay(T.S.now) - 1]; T.Game.refresh(T.S.now); }"); ok(await ev("__tkd.P.clubOnce.length") == 0, "(5) club annoncé mais jamais validé : oublié le lendemain, la série n'en souffre pas")
        await ev("() => { const P = JSON.parse(localStorage.getItem(__tkd.STORE)); delete P.clubOnce; delete P.clubUndo; P.profile.xp = 777; localStorage.setItem(__tkd.STORE, JSON.stringify(P)); }"); await g.reload(); await g.wait_for_function("window.__tkd")
        ok(await ev("__tkd.P.profile.xp === 777 && Array.isArray(__tkd.P.clubOnce) && !!document.querySelector('.sess')"), "(5) sauvegarde d'avant ce lot : reprise telle quelle")
        # défaut 14
        await ev("Kick3D.ready"); await tab(3); await g.click('[data-fold="pav"]'); await g.wait_for_timeout(500); await ev("document.querySelector('[data-hair=\"6\"]').scrollIntoView({ block: 'end' })"); await g.wait_for_timeout(200)
        r = await ev("(() => { const a = document.querySelector('.avprev').getBoundingClientRect(), c = document.getElementById('content').getBoundingClientRect(); return [Math.round(a.top - c.top), Math.round(c.bottom - a.bottom)]; })()"); ok(r[0] >= 0 and r[1] > 0, f"(5) aperçu de l'avatar visible pendant le choix des cheveux {r}")
        # (6)
        g = await page(reduced_motion="reduce"); await g.evaluate("() => { __tkd.S.finish = { lines: [['Séance complète', 50]], gained: 50, animated: false, level: 2, leveledUp: true, levels: [] }; __tkd.render(); }"); await g.wait_for_timeout(120)
        ok(await g.evaluate("document.getElementById('xpCount').textContent === '+50 XP' && getComputedStyle(document.querySelector('.bl')).opacity === '1' && getComputedStyle(document.querySelector('.confw')).display === 'none' && !document.getAnimations().some(a => a.playState === 'running')"), "(6) moins d'animations : total et lignes affichés tout de suite, rien ne bouge")
        ok(not errs and not reqs, f"console sans erreur, aucune requête Internet {errs[:2]} {reqs[:2]}"); await b.close()
    print("TOUT EST BON" if not bad else f"{len(bad)} échec(s)"); sys.exit(bool(bad))
asyncio.run(main())
