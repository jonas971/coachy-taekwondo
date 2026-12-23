#!/usr/bin/env python3
"""Icônes Android (premier plan, une par coach) et images de docs/, dessinées à partir des mascottes de l'appli.
Usage : python3 dev/build.py && python3 dev/icones.py"""
import asyncio, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
RES = f"{R}/app/src/main/res/mipmap-xxxhdpi"; os.makedirs(RES, exist_ok=True); os.makedirs(f"{D}/out/shots", exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 360, "height": 760})
        await pg.goto(f"file://{D}/out/simulation.html#app", wait_until="domcontentloaded"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(() => { const t = __tkd; t.P.onboarded = true; t.S.tab = 3; t.S.fold.pcoach = true; onAppResume(); })()")
        svgs = await pg.evaluate("Object.fromEntries([...document.querySelectorAll('[data-mascot]')].map(e => [e.dataset.mascot, e.querySelector('svg').outerHTML]))")
        print({k: v[:90] for k, v in svgs.items()})
        async def shot(html, size, path, transparent=True):
            q = await b.new_page(viewport={"width": size, "height": size})
            await q.set_content(f"<style>*{{margin:0}}body{{width:{size}px;height:{size}px;overflow:hidden;background:transparent}}</style>{html}")
            await q.screenshot(path=path, omit_background=transparent); await q.close()
        import re
        def head(svg, x, y, w): return re.sub(r'viewBox="[^"]+"', f'viewBox="{x} {y} {w} {w}"', re.sub(r'\s(width|height)="[^"]+"', '', svg, count=2), count=1).replace("<svg ", '<svg style="width:100%;height:100%;display:block" ', 1)
        for k, v in svgs.items():
            # toile de 108 dp : la tête tient dans la zone sûre (66 dp)
            await shot(head(v, 6, -8, 108), 432, f"{RES}/ic_fg_{k}.png")
        miso = svgs["redpanda"]
        await shot(f'<div style="width:512px;height:512px;background:#C8102E">{head(miso, 20, 4, 80)}</div>', 512, f"{R}/docs/icone.png", False)
        sheet = "".join(f'<div style="float:left;width:200px;height:200px;margin:10px;border-radius:50%;background:#C8102E;overflow:hidden">{head(v, 24, 10, 72)}</div>' for v in svgs.values())
        await shot(f'<div style="background:#fff;width:460px;height:460px">{sheet}</div>', 460, f"{D}/out/shots/icones.png", False)
        open(f"{R}/docs/miso.svg", "w").write(miso if "xmlns=" in miso else miso.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
        await b.close()
asyncio.run(main())
