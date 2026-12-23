#!/usr/bin/env python3
"""Lot « Inclusif » (23/12/2026) : critères (a) à (c) de PROJET.md, en mode appli (#app) à 360 × 760.

Demande de Jonas : « Dans la section "Moi et mon coach", j'aimerais bien que ce soit plus inclusif » ; choix : textes neutres,
profil pour les réglages, et l'apparence de l'avatar (« la couleur qu'on peut graduer ou autre sans casser le modèle »).
  (a) 3 choix de profil (féminin, masculin, « je préfère ne pas répondre ») dans la présentation et dans Profil ; valeurs
      intermédiaires appliquées par personal() (pause 30 s, répétitions ×1,05) ; phrase d'explication visible ; migration de P.sex ;
  (b) aucun accord masculin ou féminin imposé dans les textes affichés : recherche dans les sources (app.html, dev/3d/kick/*.js),
      dans les données exposées (exercices, éducatifs, parcours, conseils, visite guidée, notifications) hors citations de sources,
      et dans le texte affiché de tous les écrans (présentation, Aujourd'hui, Parcours, fiches d'étape et leurs onglets,
      Exercices et leurs fiches, Planning, Profil déplié, lecteur à chaque pas, fin de séance, niveaux, visite guidée) ; pas de point médian ;
  (c) « Mon avatar » : curseur de teinte continu (OKLab, clarté qui décroît régulièrement), réglage sauvegardé (fresh() + ??=,
      relu après rechargement), visible dans la 3D (aperçu qui change avec la teinte), contraste du dobok conservé (écart OKLab
      entre la veste et le ton le plus clair), silhouette et cheveux appliqués au visualiseur et à la petite vue du lecteur.
Captures : dev/out/shots/avatar_teintes.png (5 teintes × 2 silhouettes), incl_profil.png, incl_presentation.png, incl_seance.png.
Usage : python3 dev/build.py && python3 dev/tests/inclusiftest.py"""
import asyncio, io, json, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont, ImageStat

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = f"file://{D}/out/simulation.html#app"
OUT = f"{D}/out/shots"; os.makedirs(OUT, exist_ok=True)
CHROME = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
fails = []
def ok(cond, msg):
    print(("OK    " if cond else "ÉCHEC ") + msg)
    if not cond: fails.append(msg)

# ---------------------------------------------------------------- accords imposés (b)
# Formes qui s'accordent avec la personne (« tu ») : participes de position en tête de consigne, « tu es / tu seras … »,
# « reste … » en tête de phrase, « t'a vu », « (apprendre) seul », titres et adjectifs genrés. « Debout », « à genoux »,
# « sur le dos », « stable », « libre » sont épicènes. Les accords avec un nom (« jambe tendue », « dos droit ») sont permis.
END = r"(é|ée|és|ées|i|ie|is|ise|u|ue|us|ant|ante|eux|euse|er|ère|ain|aine|ent|ente|ûr|ûre|êt|ête|eul|eule|oit|oite|ier|ière|if|ive|ais|aise|ard|arde|aud|aude)"
PATS = [
    r"(?i)\b(prête?s?)\b",
    r"(?i)\b(allongée?s?|assise?s?|couchée?s?|accroupie?s?|agenouillée?s?)\b",
    r"(^|[«\"'`.!?:;,(\[]\s*)(Penchée?s?)\b",
    rf"(?i)\b(tu es|tu seras|tu restes|tu te sens|te sens|tu étais|es-tu|tiens-toi|sois|tu deviens|tu sembles)\s+(bien |plus |très |tout |toute |trop |assez |un peu )?([a-zà-ÿ]+{END})\b",
    rf"(^|[«\"'`.!?:;]\s*)(Restes?|Tiens-toi|Sois|Mets-toi)\s+([a-zà-ÿ]+{END}|bas|basse|haut|haute)\b",
    r"(?i)\bt'(a|ai|as|avoir|avait|aura)\s+(vue?|entendue?|aidée?|placée?|prévenue?|félicitée?|corrigée?|regardée?)\b",
    r"(?i)\b(apprendre|mal|travailler|t'entraîner|être|es|seras|te retrouves?)\s+seule?s?\b",
    r"(?i)(?<![-.\"#\w])\b(débutante?s?|motivée?s?|partante?s?|content|contente|fière?|champion(ne)?s?|fatiguée?s?|essoufflée?s?|courbaturée?s?|échauffée?s?|habituée?s?|inscrite?s?|décidée?s?|déçue?s?|blessée?s?)\b(?![:=\"\-(])",
    r"(?i)\b(tu restes|tu es) (léger|légère|droit|droite|gainé|gainée|tendu|tendue|grand|grande)\b",
    r"\w·(e|es|ne|nes|euse|rice)\b",                       # pas de point médian
]
RX = [re.compile(p, re.M) for p in PATS]
def hits(text):
    out = []
    for rx in RX:
        for m in rx.finditer(text):
            a = max(0, m.start() - 40); out.append(text[a:m.end() + 25].replace("\n", " "))
    return out

def source_lines(f):
    """Lignes de code sans les commentaires (// et /* */) : les commentaires ne sont jamais affichés."""
    inblk = False
    for n, l in enumerate(open(f, encoding="utf8"), 1):
        s = l
        if inblk:
            if "*/" not in s: continue
            s = s.split("*/", 1)[1]; inblk = False
        while "/*" in s:
            a, b = s.split("/*", 1)
            if "*/" in b: s = a + " " + b.split("*/", 1)[1]
            else: s, inblk = a, True
        if s.lstrip().startswith("//"): continue
        yield n, re.sub(r"(?<![:\"'`])//\s.*$", "", s)

# citations de sources : jamais modifiées, donc pas cherchées
CITE_KEYS = {"src", "source", "sources", "ref", "refs", "est", "cite"}
def strings(o, key=""):
    if key in CITE_KEYS: return
    if isinstance(o, str): yield o
    elif isinstance(o, list):
        for v in o: yield from strings(v, key)
    elif isinstance(o, dict):
        for k, v in o.items(): yield from strings(v, k)

SETUP = """() => { const T = window.__tkd, P = T.P; P.onboarded = true; P.tkd.belt = '4k'; P.tkd.leg = 'R'; P.tkd.floor = ['mat', 'carpet'];
  P.tkd.space = false; P.tkd.club = [2, 4]; P.days = [1, 3, 6]; P.body.age = 30; P.path.step = 1; P.sex = 'm';
  P.avatar = { body: 'm', skin: 0.3, hair: 0 }; P.settings.remindersOn = true; T.S.tour = null; T.S.tab = 0; T.save(); T.render(); }"""
TEXT = "() => document.getElementById('screen').innerText"
OKLAB = """(hex) => { const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; }"""

async def main():
    # ---------- (b) sources ----------
    files = [f"{D}/app.html"] + sorted(f"{D}/3d/kick/{f}" for f in os.listdir(f"{D}/3d/kick") if f.endswith(".js"))
    src_hits = []
    for f in files:
        for n, s in source_lines(f):
            # citations dans le code (champs src / est / source) : retirées avant la recherche
            s = re.sub(r"\b(src|est|source)\s*:\s*(['\"`]).*?(?<!\\)\2", "", s)
            s = re.sub(r"\"(src|source)\"\s*:\s*\"(?:[^\"\\]|\\.)*\"", "", s)
            src_hits += [f"{os.path.relpath(f, D)}:{n}: {h}" for h in hits(s)]
    ok(not src_hits, f"(b) sources (app.html et dev/3d/kick) : aucun accord imposé ({len(src_hits)}) {src_hits[:6]}")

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
        seen = {}
        async def grab(where):
            t = await pg.evaluate(TEXT); seen[where] = t
        async def fold(key, want=True):
            el = await pg.query_selector(f'[data-fold="{key}"]')
            if el and ((await el.get_attribute("aria-expanded")) == "true") != want: await el.click(); await pg.wait_for_timeout(150)
        async def tab(k):
            await pg.click(f'[data-tab="{k}"]'); await pg.wait_for_timeout(200)
            await pg.evaluate("document.getElementById('content').scrollTop = 0")

        # ---------- (a) personal() : 3 profils ----------
        per = await pg.evaluate("""() => { const T = __tkd, P = T.P, o = P.sex, r = {};
          for (const s of ['f', 'm', 'x']) { P.sex = s; const q = T.personal(); r[s] = { rest: q.rest, repF: +q.repF.toFixed(3) }; } P.sex = o; return r; }""")
        ok(per["f"]["rest"] == 25 and per["m"]["rest"] == 35 and per["x"]["rest"] == 30, f"(a) pauses 25 / 35 / 30 s (féminin, masculin, sans réponse) : {per}")
        ok(per["f"]["repF"] == 1.1 and per["m"]["repF"] == 1.0 and per["x"]["repF"] == 1.05, "(a) répétitions ×1,1 / ×1 / ×1,05 (valeurs intermédiaires sans réponse)")

        # ---------- (a) présentation ----------
        await pg.evaluate("() => { const P = __tkd.P; P.onboarded = false; P.obStep = 2; P.sex = 'm'; P.avatar.body = 'f'; __tkd.render(); }")
        await pg.wait_for_timeout(200)
        btns = await pg.eval_on_selector_all("[data-sex]", "l => l.map(b => b.dataset.sex + ':' + b.innerText.trim())")
        ok(sorted(b.split(":")[0] for b in btns) == ["f", "m", "x"] and any("ne pas répondre" in b for b in btns), f"(a) présentation : 3 choix {btns}")
        txt = await pg.evaluate(TEXT)
        ok("récupération entre les séries" in txt and "pauses" in txt, "(a) présentation : phrase d'explication visible")
        await pg.click('[data-sex="x"]'); await pg.wait_for_timeout(150)
        st = await pg.evaluate("() => [__tkd.P.sex, __tkd.P.avatar.body]")
        ok(st == ["x", "f"], f"(a) « je préfère ne pas répondre » enregistré, l'avatar ne change pas ({st})")
        await pg.screenshot(path=f"{OUT}/incl_presentation.png")
        # tous les écrans de la présentation
        for k in range(0, 11):
            await pg.evaluate("(k) => { const P = __tkd.P; P.onboarded = false; P.obStep = k; P.obIntro = 0; __tkd.render(); }", k)
            await pg.wait_for_timeout(80); await grab(f"présentation {k}")
            if k == 1:
                for i in range(1, await pg.evaluate("__tkd.INTRO.length")):
                    await pg.evaluate("(i) => { __tkd.P.obIntro = i; __tkd.render(); }", i); await pg.wait_for_timeout(50); await grab(f"présentation 1.{i}")
        await pg.evaluate(SETUP); await pg.wait_for_timeout(200)

        # ---------- écrans de l'appli ----------
        await tab(0); await grab("Aujourd'hui")
        await tab(1); await grab("Parcours")
        for k in range(7):
            await tab(1); await pg.click(f'[data-step="{k}"]'); await pg.wait_for_timeout(300)
            for t in await pg.eval_on_selector_all("#stepsc [data-stab]", "l => l.map(b => b.dataset.stab)"):
                await pg.click(f'#stepsc [data-stab="{t}"]'); await pg.wait_for_timeout(60); await grab(f"étape {k} / {t}")
            await pg.click('[data-act="closeStep"]'); await pg.wait_for_timeout(100)
        await tab(4); await grab("Exercices")
        n_sheets = await pg.evaluate("() => [...__tkd.EXERCISES, ...__tkd.WARMUP, ...__tkd.STRETCHES].length")
        for i in range(n_sheets):
            await pg.evaluate("(i) => { const all = [...__tkd.EXERCISES, ...__tkd.WARMUP, ...__tkd.STRETCHES]; __tkd.S.sheet = { ...all[i], amount: '', side: '' }; __tkd.render(); }", i)
            await pg.wait_for_timeout(30); await grab(f"fiche {i}")
        await pg.evaluate("() => { __tkd.S.sheet = null; __tkd.render(); }")
        await tab(2); await grab("Planning")
        await tab(3)
        for key in ["pbelt", "pleg", "pfloor", "pspace", "pclub", "phome", "pme", "pav", "pcoach", "prem", "psound", "pmore"]:
            el = await pg.query_selector(f'[data-fold="{key}"]')
            if el and (await el.get_attribute("aria-expanded")) != "true": await el.click(); await pg.wait_for_timeout(60)
        await grab("Profil déplié")
        # lecteur : chaque pas de la séance
        await tab(0); await pg.click('[data-act="start"]'); await pg.wait_for_timeout(300)
        nsteps = await pg.evaluate("__tkd.S.player.steps.length")
        for i in range(nsteps):
            await pg.evaluate("(i) => { const pl = __tkd.S.player; pl.k = i; pl.phase = 'work'; pl.left = null; pl.running = false; __tkd.render(); }", i)
            await pg.wait_for_timeout(40); await grab(f"lecteur {i}")
        await pg.evaluate("() => { const pl = __tkd.S.player; pl.k = pl.steps.findIndex(s => s.part === 'tech'); pl.phase = 'work'; pl.left = null; pl.running = false; __tkd.render(); }")
        await pg.wait_for_timeout(600); await pg.evaluate("Kick3D._debug.stop(); Kick3D._debug.mini().setT(0.9)"); await pg.wait_for_timeout(100)
        await pg.screenshot(path=f"{OUT}/incl_seance.png")
        await pg.evaluate("__tkd.S.player = null; __tkd.render()")
        await pg.evaluate("""() => { const S = __tkd.S; S.finish = { lines: [['Séance faite', 50]], gained: 50, animated: true, records: [], upgrades: [], unlocks: [], changes: [], level: 3, leveledUp: false }; __tkd.render(); }""")
        await pg.wait_for_timeout(150); await grab("fin de séance")
        await pg.evaluate("__tkd.S.finish = null; __tkd.render()")
        await tab(3); await pg.click('[data-act="openLevels"]'); await pg.wait_for_timeout(200); await grab("niveaux")
        await pg.evaluate("() => { __tkd.S.lvl = null; __tkd.S.levels = null; __tkd.render(); }")
        ntour = await pg.evaluate("__tkd.TOUR.length")
        for i in range(ntour):
            await pg.evaluate("(i) => { __tkd.S.tour = i; __tkd.render(); }", i); await pg.wait_for_timeout(50); await grab(f"visite {i}")
        await pg.evaluate("() => { __tkd.S.tour = null; __tkd.render(); }")
        # données affichées ailleurs (notifications, conseils, fiches) hors citations
        data = await pg.evaluate("""() => { const T = __tkd, w = { name: 'Force & gainage', minutes: 15 }, msgs = [];
          for (let c = 0; c < 4; c++) msgs.push(T.message(c, w));
          return { EXERCISES: T.EXERCISES, WARMUP: T.WARMUP, STRETCHES: T.STRETCHES, EDU: T.EDU, PATH: T.PATH, GOALS: T.GOALS, TIPS: T.TIPS,
            TOUR: T.TOUR, INTRO: T.INTRO, CUES: T.CUES, PATH_PROF: T.PATH_PROF, ITEMS: T.ITEMS, msgs,
            levels: Array.from({ length: 30 }, (_, l) => T.Game.levelTitle(l + 1)), kicks: Kick3D.kicks }; }""")
        dhits = [h for s in strings(data) for h in hits(s)]
        ok(not dhits, f"(b) données affichées (exercices, éducatifs, parcours, conseils, visite, notifications, niveaux) : aucun accord imposé {dhits[:6]}")
        shits = [f"{w} : {h}" for w, t in seen.items() for h in hits(t)]
        ok(not shits, f"(b) texte affiché de {len(seen)} écrans : aucun accord imposé {shits[:6]}")
        ok(len(seen) > 80, f"(b) {len(seen)} écrans lus")

        # ---------- (a) Profil ----------
        await pg.evaluate(SETUP); await tab(3)
        await fold("pme")
        btns = await pg.eval_on_selector_all("#content [data-sex]", "l => l.map(b => b.dataset.sex)")
        ok(sorted(btns) == ["f", "m", "x"], f"(a) Profil : 3 choix {btns}")
        ok("récupération entre les séries" in await pg.evaluate(TEXT), "(a) Profil : phrase d'explication visible")
        await pg.click('#content [data-sex="x"]'); await pg.wait_for_timeout(150)
        ok(await pg.evaluate("__tkd.P.sex") == "x" and await pg.evaluate("__tkd.personal().rest") == 30, "(a) Profil : « sans réponse » appliqué (pause 30 s)")
        await fold("pme", False)

        # ---------- (c) Mon avatar ----------
        for k in ["pbelt", "pleg", "pfloor", "pspace", "pclub", "phome", "pcoach", "prem", "psound", "pmore"]: await fold(k, False)
        await fold("pav"); await pg.wait_for_timeout(600)
        rng = await pg.evaluate("() => { const r = document.getElementById('avSkin'); return r && { type: r.type, min: +r.min, max: +r.max, step: +r.step }; }")
        ok(bool(rng) and rng["type"] == "range" and (rng["max"] - rng["min"]) / rng["step"] >= 500, f"(c) curseur de teinte continu {rng}")
        Ls = await pg.evaluate(f"() => {{ const ok = {OKLAB}; return Array.from({{ length: 101 }}, (_, i) => ok(__tkd.skinHex(i / 100))[0]); }}")
        steps = [Ls[i] - Ls[i + 1] for i in range(100)]
        ok(all(s > 0 for s in steps) and max(steps) < 4 * (sum(steps) / 100), f"(c) clarté qui décroît régulièrement du plus clair ({Ls[0]:.2f}) au plus foncé ({Ls[-1]:.2f})")
        hexes = await pg.evaluate("() => [0, 0.25, 0.4, 0.55, 0.75, 1].map(__tkd.skinHex)")
        cloth = await pg.evaluate(f"() => {{ const ok = {OKLAB}; const a = ok('#F4F5F7'), b = ok(__tkd.skinHex(0)); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }}")
        ok(cloth >= 0.1, f"(c) dobok lisible sur le ton le plus clair : écart OKLab veste/peau {cloth:.3f} (≥ 0,10)")
        ok(await pg.query_selector(".avprev .k3m canvas") is not None, "(c) aperçu 3D en direct dans « Mon avatar »")
        ok(await pg.query_selector("[data-hair]") is not None and await pg.query_selector('[data-avbody="f"]') is not None, "(c) silhouette et cheveux/sourcils réglables")
        await pg.evaluate("() => { const c = document.getElementById('content'), f = document.querySelector('[data-fold=\"pme\"]'); c.scrollTop = f.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - 8; }")
        await pg.evaluate("Kick3D._debug.stop(); Kick3D._debug.mini().setT(0.25)"); await pg.wait_for_timeout(150)
        await pg.screenshot(path=f"{OUT}/incl_profil.png")

        # planche 5 teintes × 2 silhouettes
        TONES = [0, 0.25, 0.5, 0.75, 1]
        tiles, means = {}, {}
        for body in ["f", "m"]:
            await pg.click(f'[data-avbody="{body}"]'); await pg.wait_for_timeout(500)
            for t in TONES:
                await pg.evaluate("(v) => { const r = document.getElementById('avSkin'); r.value = Math.round(v * 1000); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }", t)
                await pg.evaluate("Kick3D._debug.stop(); Kick3D._debug.mini().setT(0.25)"); await pg.wait_for_timeout(120)
                el = await pg.query_selector(".avprev")
                png = await el.screenshot(); im = Image.open(io.BytesIO(png)).convert("RGB"); tiles[(body, t)] = im
                w, h = im.size; means[(body, t)] = sum(ImageStat.Stat(im.crop((int(w * .3), int(h * .1), int(w * .7), int(h * .9)))).mean) / 3
        for body in ["f", "m"]:
            ok(means[(body, 0)] - means[(body, 1)] > 4, f"(c) silhouette {body} : la 3D change avec la teinte (luminosité {means[(body, 0)]:.1f} -> {means[(body, 1)]:.1f})")
        tw, th = tiles[("f", 0)].size
        sheet = Image.new("RGB", (tw * 5 + 60, th * 2 + 90), "#FFFFFF"); dr = ImageDraw.Draw(sheet)
        try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        except Exception: font = ImageFont.load_default()
        for j, t in enumerate(TONES):
            hx = await pg.evaluate("(v) => __tkd.skinHex(v)", t)
            dr.rectangle([60 + j * tw + 10, 10, 60 + j * tw + 50, 50], fill=hx, outline="#16181D"); dr.text((60 + j * tw + 60, 18), f"{t:.2f}  {hx}", fill="#16181D", font=font)
        for i, body in enumerate(["f", "m"]):
            dr.text((8, 70 + i * th + th // 2), "F" if body == "f" else "M", fill="#16181D", font=font)
            for j, t in enumerate(TONES): sheet.paste(tiles[(body, t)], (60 + j * tw, 70 + i * th))
        sheet.save(f"{OUT}/avatar_teintes.png")
        print(f"      planche : {OUT}/avatar_teintes.png ; teintes {hexes}")

        # cheveux
        await pg.click('[data-avbody="f"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-hair="4"]'); await pg.wait_for_timeout(200)
        ok(await pg.evaluate("__tkd.avLook().hair") == await pg.evaluate("__tkd.HAIRS[4][0]"), "(c) cheveux et sourcils : couleur choisie appliquée")
        # appliqué au visualiseur et à la petite vue
        await pg.evaluate("(v) => { const r = document.getElementById('avSkin'); r.value = 820; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }", 0)
        await pg.wait_for_timeout(100)
        await tab(0); await pg.click('[data-act="open3d"]'); await pg.wait_for_selector(".k3d"); await pg.evaluate("Kick3D._debug.stop()")
        vs = await pg.evaluate("() => Kick3D._debug.ui().st.sex")
        col = await pg.evaluate("""() => { const E = Kick3D._debug.engine(), m = E.meshes.f, g = m.geometry, sk = g.userData.paint.skin, c = g.attributes.color.array;
          let best = 0, bi = 0; for (let i = 0; i < sk.length; i++) if (sk[i] > best && g.userData.paint.hair[i] < 0.01 && g.userData.paint.eye[i] < 0.01) { best = sk[i]; bi = i; } return [c[bi * 3], c[bi * 3 + 1], c[bi * 3 + 2]]; }""")
        want = await pg.evaluate("""() => { const c = new (Kick3D._debug.engine().camera.position.constructor)(); const h = __tkd.skinHex(0.82); const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16))); }""")
        ok(vs == "f" and all(abs(a - b) < 0.01 for a, b in zip(col, want)), f"(c) visualiseur des coups : silhouette {vs}, peau {[round(x, 3) for x in col]} = teinte choisie {[round(x, 3) for x in want]}")
        await pg.click(".k3d-x"); await pg.wait_for_timeout(200)
        # sauvegarde et migration
        await pg.reload(); await pg.wait_for_function("window.__tkd && window.Kick3D")
        av = await pg.evaluate("() => __tkd.P.avatar")
        ok(av["body"] == "f" and abs(av["skin"] - 0.82) < 0.002 and av["hair"] == 4, f"(c) réglage sauvegardé et relu après rechargement {av}")
        await pg.evaluate("""(k) => { const o = JSON.parse(localStorage.getItem(k)); delete o.avatar; o.sex = 'f'; localStorage.setItem(k, JSON.stringify(o)); }""", await pg.evaluate("__tkd.STORE"))
        await pg.reload(); await pg.wait_for_function("window.__tkd && window.Kick3D")
        av = await pg.evaluate("() => [__tkd.P.sex, __tkd.P.avatar]")
        ok(av[0] == "f" and av[1]["body"] == "f" and av[1]["skin"] == 0.3, f"(a)(c) migration d'un ancien profil (femme, sans avatar) : {av}")
        await pg.evaluate("""(k) => { const o = JSON.parse(localStorage.getItem(k)); o.sex = 'autre'; localStorage.setItem(k, JSON.stringify(o)); }""", await pg.evaluate("__tkd.STORE"))
        await pg.reload(); await pg.wait_for_function("window.__tkd && window.Kick3D")
        ok(await pg.evaluate("__tkd.P.sex") == "m", "(a) migration : valeur inconnue de P.sex ramenée à « m »")
        ok(not errors, f"console sans erreur {errors[:3]}")
        await br.close()
    print("\n" + ("TOUT EST BON" if not fails else f"{len(fails)} échec(s)"))
    sys.exit(1 if fails else 0)

asyncio.run(main())
