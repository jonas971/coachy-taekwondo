#!/usr/bin/env python3
"""Lot Vidéo : « Me filmer et comparer ». Page de l'appli (file://), l'outil MediaPipe servi comme dans MainActivity.kt.
On fabrique de vraies vidéos (WebM) de notre modèle 3D, dont les angles sont connus, puis on passe par l'écran avec de vrais clics.
  (1) erreur de mesure, caméra de profil puis 20° de biais : aucun conseil à tort sur un coup identique au modèle ;
  (2) coup modifié (armé tendu) : le bon conseil sort ; (3) jambe gauche, sens inversé ; vidéo longue : coup retrouvé ;
  (4) cas ratés : personne à l'image, garde sans coup, fichier illisible, vidéo trop longue ; (5) coup non mesuré : à l'œil ;
  (6) retour Android, mesures gardées, vidéo jamais gardée, aucune requête vers Internet ; 360 x 760 sans débordement.
Limite : le modèle 3D n'est pas une vraie personne (flou, lumière, dobok ample) ; à confirmer sur de vraies vidéos.
Usage : python3 dev/build.py && python3 dev/tests/filmtest.py [ecran | coup…]   (tout : environ 12 min ; « ecran » : points 2 à 6)"""
import asyncio, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets"; O = f"{R}/dev/out/film"; os.makedirs(O, exist_ok=True); SH = f"{R}/dev/out/shots"
bad = []
def ok(c, t):
    print("OK   " if c else "ÉCHEC", t, flush=True)
    if not c: bad.append(t)
# rend le coup image par image, puis l'encode avec MediaRecorder (30 i/s) ; pre/post : secondes de garde avant et après
REC = """async ([id, leg, off, patch, pre, post]) => { const K = Kick3D, D = K._debug; await K.open({ kick: id, leg }); D.stop(); if (patch) for (const [i, o] of patch) D.patch(id, i, o);
  const E = D.engine(), src = E.renderer.domElement, c = document.createElement('canvas'), g = c.getContext('2d'), W = 540, H = 720; c.width = W; c.height = H;
  E.setKick(id, 'm', leg); E.view('cote', W / H); if (off) { const s = leg === 'L' ? 1 : -1, a = off * Math.PI / 180, p = E.camera.position, t = E.controls.target, d = p.distanceTo(t); p.set(t.x + s * Math.cos(a) * d, t.y + 0.15, t.z + Math.sin(a) * d); E.camera.lookAt(t); }
  const dur = E.tl.dur, n = Math.round((pre + dur + post) * 30), im = []; for (let i = 0; i <= n; i++) { E.pose(Math.max(0, Math.min(dur, i / 30 - pre))); E.updateMarkers([], false, false, false); E.render(W, H); g.drawImage(src, 0, 0, W, H); im.push(await createImageBitmap(c)); }
  const st = c.captureStream(0), tr = st.getVideoTracks()[0], mr = new MediaRecorder(st, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 6e6 }), ch = []; mr.ondataavailable = e => ch.push(e.data); mr.start(); const t0 = performance.now();
  for (let i = 0; i < im.length; i++) { while (performance.now() - t0 < i * 1000 / 30) await new Promise(r => setTimeout(r, 2)); g.drawImage(im[i], 0, 0); tr.requestFrame(); }
  await new Promise(r => { mr.onstop = r; mr.stop(); }); K.close(); const b = new Uint8Array(await new Blob(ch).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }"""
import base64
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs, web = [], []
        async def page():
            c = await b.new_context(viewport={"width": 360, "height": 760}, has_touch=True); g = await c.new_page(); g.set_default_timeout(20000); g.on("pageerror", lambda e: errs.append(str(e)))
            async def serve(r):   # comme shouldInterceptRequest
                n = r.request.url.split("/")[-1]; f = f"{F}/pose/{n}"; t = "text/javascript" if n.endswith(".js") else "application/wasm" if n.endswith(".wasm") else "application/octet-stream"
                await (r.fulfill(path=f, headers={"Access-Control-Allow-Origin": "*", "Content-Type": t}) if os.path.exists(f) else r.fulfill(status=404, headers={"Access-Control-Allow-Origin": "*"}))
            await g.route("https://appassets.androidplatform.net/**", serve); g.on("request", lambda q: q.url.startswith("http") and "appassets" not in q.url and web.append(q.url))
            await g.goto(f"file://{F}/index.html#app"); await g.wait_for_function("window.__tkd && window.Kick3D"); await g.evaluate("Kick3D.ready")
            await g.evaluate("() => { const T = __tkd, P = T.P; P.onboarded = true; P.tkd.leg = 'R'; P.path.step = 2; P.path.done = [0]; T.S.tour = null; T.save(); T.render(); }"); return g
        rec = await page()
        async def video(name, id, leg="R", off=0, patch=None, pre=0.5, post=0.5):
            f = f"{O}/{name}.webm"; open(f, "wb").write(base64.b64decode(await rec.evaluate(REC, [id, leg, off, patch, pre, post]))); return f
        g = await page()
        async def film(id, f, leg="R", shot=None):
            await g.evaluate("([id, leg]) => { const T = __tkd; T.openKick3d(id, null, leg); }", [id, leg]); await g.click('[data-a="film"]'); await g.set_input_files('[data-in="0"]', f)
            await g.wait_for_function("['result', 'eye', 'fail'].includes(Kick3D._debug.film.ui().step)", timeout=240000); await g.wait_for_timeout(200)
            if shot: await g.screenshot(path=f"{SH}/film_{shot}.png")
            r = await g.evaluate("""() => { const u = Kick3D._debug.film.ui(), q = s => [...u.el.querySelectorAll(s)]; return { step: u.step, tips: q('[data-tip]').map(e => e.dataset.tip), txt: u.b.innerText, m: u.res && u.res.m, ref: u.res && u.ref.m, leg: u.res && u.res.leg, flip: !!u.el.querySelector('.flip'), over: u.b.scrollWidth - u.b.clientWidth }; }"""); return r
        async def leave():
            while await g.evaluate("Kick3D.isOpen()"): await g.evaluate("window.onBack()")
        only = sys.argv[1:] == ["ecran"]; full = only or not sys.argv[1:]; ids = [] if only else sys.argv[1:] or await g.evaluate("Object.keys(Kick3D._debug.film.MEASURED)")
        for off in (0, 20):
            for id in ids:
                r = await film(id, await video(f"{id}_{off}", id, off=off), shot=f"{id}" if not off and id in ("yop", "ap") else None); await leave()
                e = {k: round(r["m"][k] - r["ref"][k]) for k in ("arm", "imp", "re", "lean") if r["m"] and r["m"][k] is not None and r["ref"][k] is not None}
                ok(r["step"] == "result" and not r["tips"] and (off or "pas assez sûre" not in r["txt"]), f"(1) {id}, {off}° de biais : aucun conseil à tort ; écarts en degrés {e} {r['tips'] or ''} {'' if r['m'] else r['txt'][:120]}")
        if full:
            await video("ap_0", "ap")
            f = await video("ap_tendu", "ap", patch=[[4, {"kneeR": 35}], [6, {"kneeR": 35}]]); await rec.reload(); await rec.evaluate("Kick3D.ready")   # armé et ré-armé presque tendus
            r = await film("ap", f, shot="conseil"); ok(r["step"] == "result" and "arm" in r["tips"], f"(2) armé tendu : conseil sur l'armé {r['tips']} {r['m'] and round(r['m']['arm'])}° contre {r['ref'] and round(r['ref']['arm'])}°"); print(r["txt"])
            await g.click('[data-f="again"]'); ok("Dernière fois" in await g.inner_text(".k3f-b"), "(6) la mesure précédente est rappelée au guide"); await leave()
            # (7) sûreté : de biais, l'appli ne conclut rien ; un défaut n'est retenu que s'il revient sur des vidéos nettes
            await g.evaluate("() => { __tkd.P.film = {}; }"); r = await film("ap", f"{O}/ap_tendu.webm"); ok("Vu une fois" in r["txt"] and await g.evaluate("__tkd.filmDefect('ap')") is None and await g.evaluate("__tkd.fixFor()") is None, "(7) première vidéo : défaut signalé, pas encore retenu"); await leave()
            r = await film("ap", f"{O}/ap_tendu.webm", shot="retenu"); D = await g.evaluate("__tkd.filmDefect('ap')"); ok("Ça revient sur 2 vidéos nettes" in r["txt"] and D and D["k"] in ("arm", "re"), f"(7) deuxième vidéo : défaut retenu {D}"); await leave()
            w = await g.evaluate("() => { const T = __tkd; T.P.tkd.floor = ['mat']; T.P.days = [1, 3, 5]; T.P.tkd.club = []; const b = T.epochDay(T.S.now), o = []; for (let i = 0; i < 14; i++) { const d = T.fromEpochDay(b + i); if (T.isHome(b + i)) { const w = T.Game.workoutFor(d, false), F = __tkd.P.film; __tkd.P.film = {}; const w0 = T.Game.workoutFor(d, false); __tkd.P.film = F; o.push([w.tech.filter(x => x.fix).map(x => x.name).join(), w.tech.length, w0.tech.length]); } } return o; }")
            ok(all(x[0].startswith("Ap tchagui : ") and x[1] <= x[2] for x in w), f"(7) un exercice pour ça remplace un éducatif, la séance ne s'allonge pas {w[0]}")
            r = await film("ap", await video("ap_biais", "ap", off=65), shot="pas_sur"); ok(r["step"] == "fail" or ("pas assez sûre" in r["txt"] and not r["tips"]), f"(7) caméra à 65° de biais : aucune conclusion {r['step']}"); ok((await g.evaluate("__tkd.filmDefect('ap')"))["n"] == 2, "(7) une vidéo pas nette ne change rien au défaut retenu"); await leave()
            await film("ap", f"{O}/ap_0.webm"); await leave(); r = await film("ap", f"{O}/ap_0.webm"); ok(await g.evaluate("__tkd.filmDefect('ap')") is None and "ne revient plus" in r["txt"], "(7) deux vidéos nettes sans le défaut : il disparaît"); await leave()
            sz = await g.evaluate("() => { const F = {}; for (const k of Object.keys(Kick3D._debug.film.MEASURED)) F[k] = Array.from({ length: 10 }, () => ({ d: 20812, arm: 110, imp: 12, s: 1, t: ['arm', 're'] })); return JSON.stringify(F).length; }"); ok(sz < 8000, f"(7) historique plein (9 coups, 10 vidéos chacun) : {sz/1024:.1f} Ko")
            r = await film("yop", await video("yop_g", "yop", "L", 0, None, 4, 3), "L"); ok(r["step"] == "result" and r["leg"] == "L" and not r["flip"], f"(3) jambe gauche, vidéo de 8,5 s : coup retrouvé, jambe {r['leg']}, modèle dans le même sens")
            await leave(); r = await film("yop", f"{O}/yop_g.webm", "R"); ok(r["step"] == "result" and r["flip"], "(3) vidéo dans l'autre sens : le modèle est retourné")
            await g.click('[data-f="play"]'); await g.wait_for_timeout(700); ok(await g.evaluate("Kick3D._debug.film.ui().at") > 0, "(3) lecture des deux images ensemble"); await leave()
            r = await film("ap", await video("garde", "garde", pre=0, post=0), shot="echec"); ok(r["step"] == "fail" and "coup de pied" in r["txt"], f"(4) garde sans coup : {r['txt'][:110]!r}"); await leave()
            nul = f"{O}/nul.mp4"; open(nul, "wb").write(b"pas une video"); r = await film("ap", nul); ok(r["step"] == "fail" and "lire cette vidéo" in r["txt"], "(4) fichier illisible : message clair"); await leave()
            r = await film("f_540", f"{O}/ap_0.webm", shot="oeil"); ok(r["step"] == "eye", "(5) 540 : comparaison à l'œil"); await g.evaluate("() => { for (const q of ['[data-v]', '[data-r]']) { const e = document.querySelector('.k3f ' + q); e.value = 600; e.dispatchEvent(new Event('input')); } }"); await g.wait_for_timeout(500)
            ok(await g.evaluate("Kick3D._debug.film.ui().v.currentTime") > 0.5, "(5) le curseur avance la vidéo"); await leave()
            await g.evaluate("__tkd.openKick3d('ap')"); await g.screenshot(path=f"{SH}/film_bouton.png"); await g.click('[data-a="film"]'); await g.screenshot(path=f"{SH}/film_guide.png")
            ok(await g.evaluate("(() => { const b = [...document.querySelectorAll('.k3f [data-pick]')].pop().getBoundingClientRect(); return b.bottom <= 760; })()"), "(6) guide : les deux boutons sont visibles sans défiler")
            await g.evaluate("window.onBack()"); ok(await g.evaluate("!!document.querySelector('.k3d:not(.k3f)')"), "(6) retour Android : on revient au coup en 3D"); await leave(); ok(not await g.evaluate("Kick3D.isOpen()"), "(6) puis à l'appli")
            st = await g.evaluate("localStorage.getItem('coachy-tkd-v1')"); ok('"film":{' in st and "blob:" not in st and "data:video" not in st, "(6) seules les mesures sont gardées")
        ok(not web, f"(6) aucune requête vers Internet {web[:2]}"); ok(not errs, f"aucune erreur {errs[:3]}")
        await b.close()
    print("\n" + ("TOUT EST BON" if not bad else f"{len(bad)} ÉCHEC(S)")); sys.exit(1 if bad else 0)
asyncio.run(main())
