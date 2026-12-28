#!/usr/bin/env python3
"""Lot « Ergonomie » (23/12/2026) : les 9 points de dev/critiques/ergonomie.md, joués avec de vrais clics, mode appli (#app), 360 × 760.

  (1) « Je n'aime pas » pendant la séance garde l'étape et le reste de la séance ; une séance incomplète n'est jamais « complète » ;
  (2) reprise après avoir quitté, un rechargement, une coupure ; plus de 30 min : échauffement d'abord ; le lendemain : effacée ;
      sol changé : la séance repart du début ;
  (3) retour Android : la 3D, puis la fiche, puis la séance ;
  (4) écran allumé : pont natif (simulé), Wake Lock (simulé), et le code Kotlin présent (non compilé ici) ;
  (5) pause, retour, passer (48 px) ; ouvrir une fiche met en pause ; passer ne compte pas ;
  (6) compte à rebours de 5 s, enchaînement réglable, tailles pour lire à 2 m, aucun défilement ; consignes de sécurité ;
      une séance entière jouée au toucher : nombre de touchers (--touchers pour le détail) ;
  (7) recherche commune (« 540 », « tornado », hangeul, anciennes écritures) ;
  (8) texte à 130 % : aucun chevauchement, bouton principal à l'écran ; zones d'au moins 44 px ; contrastes AA ;
  (9) première ouverture : 6 écrans, touchers, mots ; âge, sol et sécurité gardés ; visite en 3 bulles ; bilan après la 1re séance.
Le temps est celui de l'horloge de Playwright (clock), avancé seconde par seconde. Les chronos ne sont pas écourtés.
Captures : dev/out/shots/ergo_*.png.   Usage : python3 dev/build.py && python3 dev/tests/ergotest.py"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIMF = f"{D}/out/simulation.html"; SIM = f"file://{SIMF}#app"
OUT = f"{D}/out/shots"; os.makedirs(OUT, exist_ok=True)
CHROME = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
T0 = "2026-12-23T18:00:00"    # mercredi, jour de séance maison du profil de test
fails, counts = [], {}
def ok(cond, msg):
    print(("OK    " if cond else "ÉCHEC ") + msg, flush=True)
    if not cond: fails.append(msg)

# texte à 130 % : toutes les tailles de police de la page (styles et code), comme le réglage « taille de police » d'Android (textZoom)
def big_page(k=1.3):
    s = open(SIMF, encoding="utf-8").read()
    s = re.sub(r"(font-size:\s*)(\d+(?:\.\d+)?)px", lambda m: f"{m[1]}{float(m[2]) * k:.2f}px", s)
    s = s.replace("<style>", f"<style>html{{font-size:{16 * k}px}}body{{font-size:{16 * k}px}}button,input{{font-size:{13.33 * k:.2f}px}}", 1)
    f = f"{D}/out/simulation130.html"; open(f, "w", encoding="utf-8").write(s); return f"file://{f}#app"

SETUP = """() => { const T = __tkd, P = T.P; P.onboarded = true; P.tkd.belt = '4k'; P.tkd.leg = 'R'; P.tkd.floor = ['mat', 'carpet'];
  P.tkd.space = false; P.tkd.club = [2, 4]; P.days = [1, 3, 6]; P.body.age = 25; P.path.step = 1; P.sex = 'm'; T.S.tour = null; T.S.tab = 0; T.save(); T.render(); }"""
ST = """() => { const S = __tkd.S, pl = S.player; if (!pl) return null; const s = pl.steps[pl.k];
  return { k: pl.k, n: pl.steps.length, part: s.part, name: s.x.name, phase: pl.phase, running: pl.running, paused: pl.paused, left: pl.left, did: Object.keys(pl.did).length, parts: [...new Set(pl.steps.map(s => s.part))], names: pl.steps.map(s => s.x.name) }; }"""
BRIDGE = """() => { window.__awake = []; window.__wl = []; window.Android = new Proxy({}, { get: (_, k) => k === 'keepScreen' ? v => window.__awake.push(v) : k === 'then' ? undefined : () => true });
  Object.defineProperty(navigator, 'wakeLock', { value: { request: async t => { window.__wl.push('request ' + t); return { release: async () => window.__wl.push('release'), addEventListener() {} }; } } }); }"""

# chevauchements : textes et boutons d'un écran dont les boîtes se coupent, hors parent/enfant ; et textes coupés
OVER = """(sel) => { const root = document.querySelector(sel); if (!root) return ['absent ' + sel]; const out = [], box = [];
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  for (const e of root.querySelectorAll('*')) { if (e.closest('svg,canvas,.stage,.k3m,.d3,[hidden],.skinrange')) continue;
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own && e.tagName !== 'BUTTON' || !vis(e)) continue;
    const rg = document.createRange(); rg.selectNodeContents(e); let r = e.getBoundingClientRect();
    // texte : sa ligne (pas la hauteur de police, plus grande que l'encre quand l'interligne est serré), et seulement ce qui n'est pas masqué
    if (own) { const g = rg.getBoundingClientRect(), blk = getComputedStyle(e).display !== 'inline'; r = blk ? new DOMRect(Math.max(g.left, r.left), Math.max(g.top, r.top), Math.min(g.right, r.right) - Math.max(g.left, r.left), Math.min(g.bottom, r.bottom) - Math.max(g.top, r.top)) : g; }
    box.push([e, r]);
    if (own && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.libchips,.k3dbtns,.stabs,.k3d-tabs')) out.push('hors écran : ' + e.textContent.trim().slice(0, 40)); }
  for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) { const [a, r] = box[i], [b, q] = box[j]; if (a.contains(b) || b.contains(a)) continue;
    const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
    if (w > 3 && h > 5 && !!a.closest('.nav,.foot,.ph') === !!b.closest('.nav,.foot,.ph') && getComputedStyle(a).display !== 'inline' ) out.push(a.textContent.trim().slice(0, 30) + ' / ' + b.textContent.trim().slice(0, 30)); }
  return out; }"""
SMALL = """(sel) => { const root = document.querySelector(sel), out = []; for (const e of root.querySelectorAll('button,summary,[role=button],input:not([type=range])')) { if (e.closest('#tour') && !root.matches('#tour')) continue;
  if (!e.checkVisibility({ visibilityProperty: true })) continue; let r = e.getBoundingClientRect(); if (!r.width) continue; const p = e.closest('.search,.bfin'); if (p) r = p.getBoundingClientRect();
  const strip = e.closest('.daybtns');   // 7 jours sur une ligne : 44 px de haut, largeur partagée
  if (r.height < 43.5 || (r.width < 43.5 && !strip) || (strip && r.width < 38)) out.push(`${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`); } return [...new Set(out)]; }"""
CONTRAST = """(sel) => { const root = document.querySelector(sel), out = []; const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgb = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const mix = (f, b) => f.slice(0, 3).map((v, i) => v * f[3] + b[i] * (1 - f[3])), L = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  for (const e of root.querySelectorAll('*')) { if (e.closest('svg,canvas,:disabled,.k3m') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility({ visibilityProperty: true })) continue;
    const layers = []; let op = 1, skip = false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== 'none') { skip = true; break; } op *= +s.opacity; const c = rgb(s.backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] > .99) break; } }
    if (skip) continue; let bg = [255, 255, 255]; for (const c of layers.reverse()) bg = mix(c, bg); const f = rgb(getComputedStyle(e).color); f[3] *= op; const fg = mix(f, bg);
    const a = L(fg), b = L(bg), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), s = getComputedStyle(e), px = parseFloat(s.fontSize), large = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if (k < (large ? 3 : 4.5) - .01) out.push(`${e.textContent.trim().slice(0, 28)} ${k.toFixed(2)} (${px.toFixed(1)} px)`); } return [...new Set(out)]; }"""

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=CHROME)
        errors = []
        async def page(url=SIM, bridge=False, setup=True):
            ctx = await br.new_context(viewport={"width": 360, "height": 760}, device_scale_factor=2)
            pg = await ctx.new_page(); await pg.add_init_script("window.__noWarn = true");   # la bulle du coach passe volontairement au-dessus : contrôlée par eviertest.py
            await pg.clock.install(time=T0)
            pg.on("console", lambda m: m.type == "error" and not m.text.startswith("Failed to load") and errors.append(m.text)); pg.on("pageerror", lambda e: errors.append(str(e)))
            if bridge: await pg.add_init_script(f"({BRIDGE})()")
            # la 3D dessine 2 images par seconde virtuelle au lieu de 60 : une séance de 25 min se joue en quelques secondes
            await pg.add_init_script("window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 500); window.cancelAnimationFrame = clearTimeout;")
            await pg.goto(url); await pg.wait_for_function("window.__tkd && window.Kick3D && Kick3D.ok !== null")
            if setup: await pg.evaluate(SETUP)
            return pg
        st = lambda pg: pg.evaluate(ST)
        act = lambda pg, a: pg.click(f'[data-act="{a}"]')
        shot = lambda pg, n: pg.screenshot(path=f"{OUT}/ergo_{n}.png")
        async def sec(pg, n): await pg.clock.run_for(int(n * 1000))
        # avance par de vrais clics jusqu'à ce que la condition soit vraie ; rend le nombre de touchers
        async def play(pg, until, fb="good", limit=400, skip=()):
            n = 0
            for _ in range(limit):
                s = await st(pg)
                if s is None or until(s) or await pg.query_selector(".dlg"): return n
                if s["part"] in skip and s["phase"] != "rest": await act(pg, "skipStep"); n += 1; continue
                if s["phase"] in ("rest", "ready") or s["running"]: await sec(pg, max(1, s["left"])); continue
                b = await pg.query_selector('.player .foot .fb3 [data-fb="%s"]' % fb) or await pg.query_selector(".player .foot .cta")
                await b.click(); n += 1
                if await pg.query_selector(".dlg"): return n
            raise RuntimeError("séance sans fin")

        # ================= (1)
        pg = await page(); await act(pg, "start")
        await play(pg, lambda s: s["part"] == "main" and s["name"] != s["names"][[*map(str, s["names"])].index(s["name"])] or (s["part"] == "main" and s["k"] > 15))
        a = await st(pg); await act(pg, "dislikeP"); b = await st(pg)
        ok(b["k"] == a["k"] and b["n"] == a["n"] and b["parts"] == a["parts"] and b["name"] != a["name"], f"(1) « Je n'aime pas » : étape {a['k'] + 1}/{a['n']} -> {b['k'] + 1}/{b['n']}, « {a['name']} » -> « {b['name']} », parties {b['parts']}")
        ok(b["names"][:a["k"]] == a["names"][:a["k"]] and a["name"] not in b["names"][b["k"]:], "(1) ce qui est fait ne change pas ; l'exercice écarté ne revient pas dans la suite")
        ok("undefined" not in await pg.inner_text(".player"), "(1) aucun « undefined » à l'écran")
        await pg.click('[data-act="undoDislike"]'); c = await st(pg)
        ok(c["name"] == a["name"] and c["k"] == a["k"] and c["names"] == a["names"], "(1) « Annuler » remet l'exercice à la même étape")
        await act(pg, "dislikeP"); await play(pg, lambda s: False)
        t = await pg.inner_text(".finish")
        ok("Séance complète" in t, "(1) séance jouée jusqu'au bout après le remplacement : « Séance complète »")
        # tout passer sauf l'échauffement : jamais complète, journée non validée
        pg = await page(); await act(pg, "start"); await play(pg, lambda s: False, skip=("tech", "check", "main", "cool"))
        t = await pg.inner_text(".dlg"); await shot(pg, "passees")
        ok("passées" in t and await pg.query_selector('[data-act="endPartial"]') is None, f"(1) exercices passés : la séance ne se valide pas ({t.splitlines()[0]})")
        await pg.click('.dlg [data-act="quit"]'); d = await pg.evaluate("[__tkd.P.profile.xp, __tkd.P.profile.history.length, !!__tkd.resumable()]")
        ok(d == [0, 0, True], f"(1) aucun XP, journée non validée, séance à reprendre {d}")
        # partie des étapes passée : « partielle », XP au prorata ; puis « Faire ce qui manque »
        pg = await page(); await act(pg, "start"); await play(pg, lambda s: False, skip=("cool",))
        await pg.click('[data-act="catchUp"]'); s = await st(pg)
        ok(s["part"] == "cool", "(1) « Faire ce qui manque » va à la première étape passée")
        await act(pg, "skipStep"); await play(pg, lambda s: False, skip=("cool",)); await act(pg, "endPartial"); t = await pg.inner_text(".finish")
        xp = await pg.evaluate("__tkd.S.finish.lines[0]")
        ok("Séance partielle" in t and "Séance complète" not in t and xp[1] < 50, f"(1) étirements passés : « {xp[0]} », +{xp[1]} XP (complète : 50)")
        await sec(pg, 4); await act(pg, "closeFinish") if await pg.query_selector('[data-act="closeFinish"]') else None

        # ================= (2)
        pg = await page(); await act(pg, "start"); await play(pg, lambda s: s["part"] == "main" and s["k"] >= 16)
        a = await st(pg); await act(pg, "quit"); await shot(pg, "reprendre")
        t = await pg.inner_text('[data-act="resume"]')
        ok(f"étape {a['k'] + 1} sur {a['n']}" in t and "Recommencer" in await pg.inner_text('[data-act="start"]'), f"(2) après avoir quitté : « {t.strip()} » et « Recommencer du début »")
        await act(pg, "resume"); b = await st(pg)
        ok((b["k"], b["n"], b["did"], b["names"]) == (a["k"], a["n"], a["did"], a["names"]), f"(2) « Reprendre » : même étape ({b['k'] + 1}/{b['n']}), mêmes étapes faites ({b['did']})")
        await play(pg, lambda s: s["k"] == a["k"] + 1); await pg.reload(); await pg.wait_for_function("window.__tkd"); await act(pg, "resume"); b = await st(pg)
        ok(b["k"] == a["k"] + 1 and b["did"] >= a["did"] + 1, f"(2) rechargement en pleine séance : reprise à l'étape {b['k'] + 1}")
        await play(pg, lambda s: False); ok("Séance complète" in await pg.inner_text(".finish"), "(2) séance reprise puis finie : complète")
        await act(pg, "closeFinish"); ok(await pg.query_selector('[data-act="resume"]') is None, "(2) plus de bouton « Reprendre » une fois la séance finie")
        async def interrupted():
            q = await page(); await act(q, "start"); await play(q, lambda s: s["part"] == "tech"); r = await st(q); await act(q, "quit"); return q, r
        pg, a = await interrupted(); await pg.clock.fast_forward(31 * 60000); await pg.reload(); await pg.wait_for_function("window.__tkd")
        ok("échauffement" in await pg.inner_text(".resnote"), "(2) plus de 30 min : l'accueil annonce l'échauffement d'abord"); await act(pg, "resume"); b = await st(pg)
        ok(b["k"] == 0 and "reprends à l'étape" in await pg.inner_text(".player"), "(2) la reprise recommence par l'échauffement")
        await play(pg, lambda s: s["part"] != "warm"); b = await st(pg); ok(b["k"] == a["k"], f"(2) puis va à l'étape gardée ({b['k'] + 1})")
        pg, a = await interrupted(); await pg.clock.fast_forward(8 * 3600000); await pg.reload(); await pg.wait_for_function("window.__tkd")
        ok(await pg.query_selector('[data-act="resume"]') is None, "(2) le lendemain : la séance gardée n'est plus proposée")
        pg, a = await interrupted(); await pg.click('[data-tab="3"]'); await pg.click('[data-fold="pfloor"]'); await pg.click('[data-floor="mat"]'); await pg.click('[data-tab="0"]')
        ok(await pg.query_selector('[data-act="resume"]') is None and "a changé" in await pg.inner_text(".resnote"), "(2) tapis retiré : la séance repart du début, avec un message (consignes de sol à jour)")

        # ================= (3)
        back = lambda q: q.evaluate("window.onBack()")
        pg = await page(); await act(pg, "open3d"); await pg.wait_for_selector(".k3d"); r = await back(pg)
        ok(r is True and await pg.query_selector(".k3d") is None, "(3) 3D ouverte depuis l'accueil : le retour la ferme, sans sortir de l'appli")
        await act(pg, "start"); await play(pg, lambda s: s["part"] == "tech"); await pg.click('.player [data-act="edu3d"]'); await pg.wait_for_selector(".k3d"); r = await back(pg)
        ok(r and await pg.query_selector(".k3d") is None and await st(pg), "(3) 3D pendant la séance : elle se ferme, la séance reste")
        await play(pg, lambda s: s["part"] == "main"); await pg.click("[data-pdemo]"); r = await back(pg)
        ok(r and await pg.query_selector(".sheet") is None and await st(pg), "(3) fiche ouverte pendant la séance : elle se ferme, la séance reste")
        r = await back(pg); ok(r and await st(pg) is None and await pg.query_selector('[data-act="resume"]'), "(3) retour suivant : sortie de la séance, qui reste à reprendre")
        ok(await back(pg) is False, "(3) à l'accueil, sans rien d'ouvert : le retour sort de l'appli")

        # ================= (4)
        pg = await page(bridge=True); await act(pg, "start"); await sec(pg, 1)
        ok(await pg.evaluate("__awake") == [True] and await pg.evaluate("__wl[0]") == "request screen", "(4) séance lancée : keepScreen(true) et Wake Lock demandé")
        await act(pg, "startTimer"); await act(pg, "pause"); await pg.clock.fast_forward(598000); a = await pg.evaluate("__awake"); await sec(pg, 5)
        ok(a == [True] and await pg.evaluate("__awake") == [True, False] and "release" in await pg.evaluate("__wl"), "(4) rendu au système après 10 min de pause")
        await pg.click(".foot [data-act=unpause]"); await sec(pg, 1); await act(pg, "quit")
        ok(await pg.evaluate("__awake") == [True, False, True, False], "(4) rallumé à la reprise, rendu à la sortie")
        kt = open(f"{D}/../app/src/main/java/com/coachy/taekwondo/MainActivity.kt", encoding="utf-8").read()
        ok("fun keepScreen(on: Boolean)" in kt and "import android.view.WindowManager" in kt and "clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)" in kt, "(4) MainActivity.kt : pont keepScreen présent (non compilé ici)")

        # ================= (5)
        pg = await page(); await act(pg, "start")
        sz = await pg.eval_on_selector_all(".pctl button", "l => l.map(b => { const r = b.getBoundingClientRect(); return [b.dataset.act, Math.round(r.width), Math.round(r.height)]; })")
        ok(len(sz) == 4 and all(w >= 48 and h >= 48 for _, w, h in sz), f"(5) commandes de 48 px au moins {sz}")
        await act(pg, "startTimer"); await sec(pg, 5); await sec(pg, 4); a = await st(pg); await act(pg, "pause"); await sec(pg, 20); b = await st(pg)
        ok(a["running"] and b["paused"] and a["left"] == b["left"] == 56, f"(5) pause : le chrono reste à {b['left']} s"); await shot(pg, "pause")
        await pg.click(".foot [data-act=unpause]"); c = await st(pg); await sec(pg, 5); d = await st(pg)
        ok(c["phase"] == "ready" and c["left"] == 5 and d["running"] and d["left"] == 56, "(5) reprendre : 5 s pour se replacer, puis le chrono repart où il était")
        await pg.click("[data-pdemo]"); a = await st(pg); await sec(pg, 10); b = await st(pg); ok(b["paused"] and a["left"] == b["left"] and await pg.query_selector(".sheet"), "(5) ouvrir la fiche met en pause"); await act(pg, "closeSheet")
        a = await st(pg); await act(pg, "skipStep"); b = await st(pg); ok(b["k"] == 1 and b["did"] == a["did"] == 0 and b["phase"] == "ready", "(5) passer : étape suivante, rien de compté comme fait")
        await act(pg, "prevStep"); b = await st(pg); ok(b["k"] == 0 and not b["running"], "(5) retour : étape précédente, sans lancer le chrono")
        await play(pg, lambda s: s["part"] == "main" and s["phase"] == "work"); q0 = await pg.evaluate("JSON.stringify(__tkd.P.qsets)"); a = await st(pg); await act(pg, "skipStep"); b = await st(pg)
        ok(b["did"] == a["did"] and b["phase"] != "rest" and await pg.evaluate("JSON.stringify(__tkd.P.qsets)") == q0, "(5) exercice passé : ni fait, ni série, ni repos")

        # ================= (6)
        async def sizes(q): return await q.evaluate("""() => Object.fromEntries([['chrono', '.amt'], ['cote', '.pside'], ['nom', '.player h2'], ['consigne', '.pcue']].map(([k, s]) => { const e = document.querySelector('.player ' + s.replace('.player ', '')); return [k, e ? parseFloat(getComputedStyle(e).fontSize) : null]; }))""")
        BODY = "() => { const b = document.querySelector('.player .body'), f = document.querySelector('.player .foot').getBoundingClientRect(); return [b.scrollHeight - b.clientHeight, Math.round(f.bottom), (document.querySelector('.player').className.match(/t\\d/g) || []).length]; }"
        pg = await page(); await act(pg, "start")
        t = await pg.inner_text(".player"); ok("Douleur au genou" in t and (await st(pg))["phase"] == "work", "(6) consigne de sécurité lue avant de lancer : la première étape attend un toucher"); await shot(pg, "premiere")
        await act(pg, "startTimer"); a = await st(pg); await sec(pg, 4); b = await st(pg); await sec(pg, 1); c = await st(pg)
        ok(a["phase"] == "ready" and a["left"] == 5 and b["left"] == 1 and c["running"] and c["left"] == 60, "(6) compte à rebours de 5 s, puis le chrono")
        await sec(pg, 60); b = await st(pg); ok(b["k"] == 1 and b["phase"] == "ready" and b["left"] == 10 and "Ensuite" in await pg.inner_text(".player"), "(6) fin du chrono : « Ensuite », puis l'étape suivante part seule")
        await sec(pg, 10); b = await st(pg); ok(b["running"] and b["k"] == 1, "(6) enchaînement sans toucher")
        # séance entière : débordement et tailles à chaque écran, touchers comptés
        worst, small, touches, shots, sidesz, seenp = [], [], 2, set(), [], set()
        for _ in range(400):
            s = await st(pg)
            if s is None or await pg.query_selector(".dlg"): break
            o, foot, tight = await pg.evaluate(BODY); z = await sizes(pg); key = (s["part"], s["phase"], s["running"]); tag = f"{s['k'] + 1} {s['name'][:22]} {s['phase']}{' chrono' if s['running'] else ''}"
            if o > 1 or foot > 760: worst.append(f"{tag} ({o} px)")
            if s["part"] != "check":
                lim = {"chrono": 96 if s["running"] else 44, "cote": 24, "nom": 25, "consigne": 19 if s["running"] else 16}
                small += [f"{tag} : {k} {z[k]}" for k in lim if z[k] and z[k] < lim[k]]
            if key not in shots: shots.add(key); await shot(pg, f"lec_{s['part']}_{'chrono' if s['running'] else s['phase']}")
            seenp.add(s["part"])
            if s["phase"] in ("rest", "ready") or s["running"]: await sec(pg, s["left"]); continue
            b = await pg.query_selector('.player .foot .fb3 [data-fb="good"]') or await pg.query_selector(".player .foot .cta"); await b.click(); touches += 1
        ok(not worst, f"(6) aucun écran du lecteur ne défile {worst[:4]}")
        ok(not small, f"(6) tailles : chrono ≥ 96 px en marche, côté ≥ 24, nom ≥ 25, consigne ≥ 19 pendant l'effort et 16 à la lecture {small[:4]}")
        ok("Séance complète" in await pg.inner_text(".finish"), f"(6) séance entière ({len(seenp)} parties) : {touches} touchers, dont « Commencer »"); counts["seance"] = touches
        # ressenti d'un exercice chronométré : « Juste bien » par défaut, modifiable pendant le repos
        pg = await page(); await pg.evaluate("""() => { const T = __tkd; T.P.days = [1, 3, 6]; T.P.liked = ['Équilibre sur une jambe', 'Gainage (planche)', 'Position creuse (hollow)', 'Armé tenu sur la plante']; T.save(); T.render(); }""")
        has = await pg.evaluate("__tkd.Game.workoutFor(__tkd.S.now, false).exercises.filter(x => x.sec).map(x => x.name)")
        if has:
            await act(pg, "start"); await play(pg, lambda s: s["phase"] == "rest" and s["name"] in has, skip=("tech", "check"))
            f0 = await pg.inner_text(".fb3 .main"); await pg.click('.fb3 [data-fb="easy"]'); s = await st(pg); v = await pg.evaluate("(() => { const pl = __tkd.S.player; return pl.did[__tkd.stepKey(pl.steps[pl.k])]; })()")
            ok("Juste bien" in f0 and v == "easy" and s["phase"] == "rest", f"(6) ressenti de « {has[0]} » pendant le repos : « Juste bien » par défaut, changé en « Facile »"); await shot(pg, "repos_ressenti")
        else: ok(False, "(6) aucun exercice chronométré dans la séance de test")
        # réglage
        pg = await page(); await pg.click('[data-tab="3"]'); await pg.click('[data-fold="pauto"]'); await act(pg, "auto"); await pg.click('[data-tab="0"]'); await act(pg, "start"); await act(pg, "startTimer"); await sec(pg, 65); s = await st(pg)
        ok(s["k"] == 0 and not s["running"], "(6) enchaînement désactivé dans Profil : la fin du chrono attend un toucher"); await act(pg, "doneStep"); s = await st(pg); ok(s["k"] == 1 and s["phase"] == "work" and s["left"] is None, "(6) et l'étape suivante attend « Lancer le chrono »")

        # ================= (7)
        pg = await page(); await pg.click('[data-tab="4"]')
        async def search(q, grp="all"):
            await pg.click(f'[data-libg="{grp}"]'); await pg.fill("#libq", q)
            return await pg.eval_on_selector_all("#libres .skick b", "l => l.map(e => e.textContent)"), len(await pg.query_selector_all("#libres .pl.edu")), len(await pg.query_selector_all("#libres .libr"))
        for q, want in [("540", "540"), ("tornado", "360 tolyo tchagui"), ("돌개차기", "540"), ("뒤차기", "Tuit tchagui"), ("dwit", "Tuit tchagui"), ("circulaire", "Tolyo tchagui"), ("yop", "Yop tchagui"), ("crescent", "360 crescent")]:
            k, e, x = await search(q); ok(any(want in n for n in k), f"(7) « {q} » : coups {k[:5]}, {e} éducatifs, {x} exercices")
        k, e, x = await search("tuit"); ok(k and e and x, f"(7) « tuit » : les trois familles ensemble ({len(k)} coups, {e} éducatifs, {x} exercices)"); await shot(pg, "recherche")
        k, e, x = await search("planche", "T"); ok(x >= 2, f"(7) « planche » dans le filtre « Coups » : {x} exercices trouvés quand même")
        k, e, x = await search("zzz"); ok("Rien ne correspond" in await pg.inner_text("#libres"), "(7) rien trouvé : message clair")
        ok(await pg.is_visible("#libx"), "(7) la croix d'effacement apparaît pendant la saisie"); await pg.click("#libx"); ok(await pg.input_value("#libq") == "" and not await pg.is_visible("#libx"), "(7) la croix efface")
        await search("540"); await shot(pg, "recherche_540"); await pg.click('.skick[data-kick="540"]'); await pg.wait_for_selector(".k3d"); ok("540" in await pg.inner_text(".k3d-ttl b"), "(7) toucher « 540 » ouvre sa 3D")
        await back(pg)

        # ================= (8)
        async def screens(q, f):
            """f(nom, sélecteur) sur chaque écran, ouverts au toucher"""
            await f("Aujourd'hui", ".screen"); await pg_click(q, '[data-tab="1"]'); await f("Parcours", ".screen")
            for k in (1, 6):
                await q.evaluate("()=>{__tkd.S.fold.pdone=true;__tkd.render()}"); await pg_click(q, f'[data-step="{k}"]')
                for t in await q.eval_on_selector_all("#stepsc [data-stab]", "l => l.map(b => b.dataset.stab)"): await pg_click(q, f'[data-stab="{t}"]'); await f(f"étape {k} {t}", "#stepsc")
                await pg_click(q, '[data-act="closeStep"]')
            await pg_click(q, '[data-tab="4"]'); await f("Exercices", ".screen"); await q.fill("#libq", "tuit"); await f("recherche", "#content"); await q.fill("#libq", "")
            await pg_click(q, '[data-tab="2"]'); await f("Planning", ".screen"); await pg_click(q, '[data-tab="3"]')
            for k in ["pbelt", "pleg", "pfloor", "pspace", "pclub", "phome", "pme", "pav", "pcoach", "prem", "pauto", "psound", "pmore"]: await pg_click(q, f'[data-fold="{k}"]')
            await f("Profil", ".screen"); await pg_click(q, '[data-tab="0"]'); await pg_click(q, '[data-act="start"]')
            n = await q.evaluate("__tkd.S.player.steps.length"); seen = set()
            for i in range(n):
                s = await st(q)
                if s is None: break
                await f(f"lecteur {i + 1} {s['part']}", ".player")
                if s["phase"] == "ready": await pg_click(q, '[data-act="startNow"]'); await f(f"chrono {i + 1}", ".player"); await pg_click(q, '[data-act="stopEarly"]')
                elif await q.query_selector('[data-act="startTimer"]'): await pg_click(q, '[data-act="startTimer"]'); await f(f"rebours {i + 1}", ".player"); await pg_click(q, '[data-act="startNow"]'); await pg_click(q, '[data-act="stopEarly"]')
                else: b = await q.query_selector('.player .foot .fb3 [data-fb="good"]') or await q.query_selector(".player .foot .cta"); await b.click()
                s = await st(q)
                if s and s["phase"] == "rest": await f(f"repos {i + 1}", ".player"); await q.click('.foot [data-act="skipRest"]')
            await sec(q, 6)
        async def pg_click(q, s): await q.click(s)
        res = {"44": [], "aa": []}
        async def audit(name, sel):
            res["44"] += [f"{name} : {x}" for x in await pg.evaluate(SMALL, sel)]; res["aa"] += [f"{name} : {x}" for x in await pg.evaluate(CONTRAST, sel)]
        pg = await page(); await screens(pg, audit)
        await act(pg, "closeFinish") if await pg.query_selector('[data-act="closeFinish"]') else None
        await act(pg, "open3d"); await pg.wait_for_selector(".k3d"); res["44"] += [f"3D : {x}" for x in await pg.evaluate(SMALL, ".k3d")]; await sec(pg, 1); await shot(pg, "3d"); await back(pg)
        ok(not res["44"], f"(8) zones tactiles d'au moins 44 px ({len(res['44'])} trop petites) {res['44'][:12]}")
        ok(not res["aa"], f"(8) contrastes AA ({len(res['aa'])} défauts, fonds en dégradé non mesurés) {res['aa'][:12]}")
        pg = await page(big_page()); over, cut = [], []
        ok(await pg.evaluate("document.body.classList.contains('big')"), "(8) texte à 130 % détecté")
        r = await pg.evaluate("(() => { const b = document.querySelector('[data-act=start]').getBoundingClientRect(), n = document.querySelector('.nav').getBoundingClientRect(); return [b.top, b.bottom, n.top]; })()")
        ok(r[0] > 0 and r[1] <= r[2], f"(8) 130 % : « Commencer la séance » à l'écran (bas à {r[1]:.0f} px, onglets à {r[2]:.0f})"); await shot(pg, "130_accueil")
        got = set()
        async def audit130(name, sel):
            over.extend(f"{name} : {x}" for x in await pg.evaluate(OVER, sel))
            if sel == ".player":
                f = await pg.evaluate("Math.round(document.querySelector('.player .foot').getBoundingClientRect().bottom)"); cut.extend([name] if f > 760 else [])
                g = re.sub(r"\d+ ?", "", name)
                if g not in got: got.add(g); await shot(pg, "130_" + g.strip().replace(" ", "_"))
        await screens(pg, audit130)
        ok(not over, f"(8) 130 % : aucun chevauchement ni texte coupé ({len(over)}) {over[:60]}"); ok(not cut, f"(8) 130 % : boutons du lecteur toujours à l'écran {cut[:4]}")

        # ================= (9)
        pg = await page(setup=False); n, words, steps, scroll = 0, 0, 0, 0
        async def tap(s):
            nonlocal n; await pg.click(s); n += 1
        async def scr():
            nonlocal words, steps, scroll; steps += 1; words += len((await pg.inner_text("#content")).split()); scroll += await pg.evaluate("(() => { const c = document.getElementById('content'); return c.scrollHeight - c.clientHeight; })()")
            await shot(pg, f"ouv_{steps}"); return await pg.inner_text("#content")
        await scr(); await tap('[data-act="obNext"]'); t = await scr(); ok("sûres" in t and "récupération entre les séries" in t and await pg.is_disabled("#obBodyNext"), "(9) âge obligatoire, avec la raison des questions")
        await tap("#obAge"); await pg.keyboard.type("25"); n += 2; await tap('[data-act="obNext"]'); await scr()
        await tap('[data-leg="R"]'); await tap('[data-belt="4k"]'); await tap('[data-act="obNext"]'); t = await scr(); ok(await pg.is_disabled('[data-act="obNext"]') and "amortit" in t, "(9) sol obligatoire, avec la raison")
        await tap('[data-floor="mat"]'); await tap('[data-floor="carpet"]'); await tap('[data-act="obNext"]'); t = await scr(); ok("Pas de sauts" in t and "Douleur" in t, "(9) consignes de sécurité gardées")
        await tap('[data-club="2"]'); await tap('[data-club="4"]'); await tap('[data-act="obNext"]'); await scr(); await tap('[data-act="onboardDone"]')
        d = await pg.evaluate("(() => { const P = __tkd.P; return { age: P.body.age, floor: P.tkd.floor, club: P.tkd.club, belt: P.tkd.belt, leg: P.tkd.leg, days: P.days, on: P.onboarded }; })()")
        ok(d["on"] and d["age"] == 25 and d["floor"] == ["mat", "carpet"] and d["club"] == [2, 4] and d["belt"] == "4k" and d["leg"] == "R" and d["days"], f"(9) tout est enregistré {d}")
        tour = await pg.evaluate("__tkd.TOUR.length"); n0 = n; await pg.wait_for_timeout(100)
        for _ in range(tour): await tap('[data-tour="next"]')
        ok(tour == 3 and await pg.evaluate("document.getElementById('content').scrollTop") == 0 and await pg.is_hidden("#tour"), "(9) visite en 3 bulles, puis l'accueil est en haut")
        await tap('[data-act="start"]'); ok(await st(pg) is not None, "(9) la séance s'ouvre")
        counts["ouverture"] = n; counts["mots"] = words; ok(steps == 6 and n <= 22 and words <= 480, f"(9) première ouverture : {steps} écrans, {words} mots, {n} touchers visite entière comprise ({n - 2} en la passant), {scroll} px de défilement possible")
        await play(pg, lambda s: False); await sec(pg, 5); await act(pg, "closeFinish"); ok(await pg.query_selector(".bilask") is not None, "(9) bilan « Ce que tu sais déjà faire » proposé après la première séance"); await pg.click('.bilask [data-act="openBilan"]'); await pg.click('[data-act="closeBilan"]')
        ok(await pg.query_selector(".bilask") is None, "(9) il n'est proposé qu'une fois")
        # ancienne présentation commencée avant ce lot : elle repart du début, pour ne sauter ni l'âge ni le sol
        await pg.evaluate("(() => { const o = JSON.parse(localStorage.getItem(__tkd.STORE)); o.onboarded = false; o.obStep = 9; delete o.obV; delete o.resume; delete o.partial; delete o.settings.auto; localStorage.setItem(__tkd.STORE, JSON.stringify(o)); })()")
        await pg.reload(); await pg.wait_for_function("window.__tkd"); d = await pg.evaluate("[__tkd.P.obStep, __tkd.P.resume, __tkd.P.settings.auto]"); ok(d == [0, None, True], f"(9) migration d'un ancien profil {d}")
        ok(not errors, f"console sans erreur {errors[:3]}")
        await br.close()
    print(f"\nTouchers : {counts}\n" + ("TOUT EST BON" if not fails else f"{len(fails)} échec(s)"))
    sys.exit(1 if fails else 0)

asyncio.run(main())
