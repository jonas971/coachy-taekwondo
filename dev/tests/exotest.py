"""3D des 54 exercices (27/12/2026) : couverture, articulations, sol, équilibre, continuité, affichage. python3 dev/tests/exotest.py [id…]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f"{R}/app/src/main/assets/index.html"; bad = []
def ok(c, t):
    print(("OK   " if c else "NON  ") + t)
    if not c: bad.append(t)
# cheville : 46° au plus, en appui, talon au sol (35 à 50° en fente contre un mur chez l'adulte) ; ces positions sont lentes
CHK = """([id,sx])=>{const E=Kick3D._debug.engine();E.setKick(id,sx,'R');const d=E.tl.dur,n=Math.round(d*30),mesh=E.meshes[sx];let lo=1,lt=0,v=0,vt=0,vk='',p=null,hi=9,first=null,last=null;const lim={},L=Kick3D._debug.LIMITS;let out=0;
 for(let i=0;i<=n;i++){const t=d*i/n;const {F,out:o}=E.pose(t);const J=o.J,cur={};for(const k in J)if(J[k].isVector3&&k!=='gaze')cur[k]=J[k].clone();
  if(p)for(const k in cur){const s=cur[k].distanceTo(p[k])*n/d;if(s>v){v=s;vt=t;vk=k}} p=cur;if(!i)first=cur;last=cur;
  if(i%3===0){const b=Kick3D._debug.skin(mesh);for(let j=1;j<b.length;j+=3)if(b[j]<lo){lo=b[j];lt=t}}
  const r=Kick3D._debug.joint(o);for(const s of [1,-1])for(const [k,l] of [['hip',0],['knee',1],['ankle',2]]){const x=r[k+s];const T=k==='hip'?[[x[0],-40,138,'hanche'],[x[1],-38,108,'abd']]:k==='knee'?[[x,-1,150,'genou']]:[[x,-46,73,'cheville']];for(const [a,m,M,nm] of T)if(a<m||a>M)lim[nm+(s>0?'G':'D')]=Math.round(a)}
  const sup=[1,-1].filter(s=>F.plant[s]&&(F.ikBlend[s]??1)>.999);if(!E.tl.floor&&sup.length===1&&!F.plant[-sup[0]]){const c=o.com,b=J['ball'+sup[0]],h=J['heel'+sup[0]];const dx=h.x-b.x,dz=h.z-b.z,q=Math.max(0,Math.min(1,((c.x-b.x)*dx+(c.z-b.z)*dz)/(dx*dx+dz*dz)));out=Math.max(out,Math.hypot(c.x-b.x-q*dx,c.z-b.z-q*dz))}}
 let seam=0;for(const k in first)seam=Math.max(seam,first[k].distanceTo(last[k]));return {lo,lt,v,vt,vk,lim,out,seam}}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); errs = []
        g = await b.new_page(viewport={"width": 360, "height": 760}); g.set_default_timeout(120000); g.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await g.goto(f"file://{F}#app"); await g.evaluate("Kick3D.ready")
        await g.evaluate("()=>{const T=__tkd;T.P.onboarded=true;T.S.tour=null;T.save();T.render()}")
        all_ = await g.evaluate("[...__tkd.EXERCISES,...__tkd.WARMUP,...__tkd.STRETCHES].map(x=>x.id)"); miss = await g.evaluate("[...__tkd.EXERCISES,...__tkd.WARMUP,...__tkd.STRETCHES].filter(x=>!Kick3D.has('x_'+x.id)).map(x=>x.id)")
        ok(len(all_) == 54 and not miss, f"{len(all_)} exercices, tous avec leur 3D {miss}")
        ids = ["x_" + a for a in sys.argv[1:]] or [i for i in await g.evaluate("Kick3D._debug.exos()") if i not in ("x_pivot180", "x_kcore")]; E = {k: [] for k in ("sol", "vit", "lim", "com", "bou")}
        for i in ids:
            for sx in "mf":
                r = await g.evaluate(CHK, [i, sx]); n = f"{i}/{sx}"
                if r["lo"] < -0.035: E["sol"].append((n, round(r["lo"], 3), round(r["lt"], 1)))
                if r["v"] > 6: E["vit"].append((n, round(r["v"], 1), round(r["vt"], 2), r["vk"]))
                if r["lim"]: E["lim"].append((n, r["lim"]))
                if r["out"] > 0.06: E["com"].append((n, round(r["out"], 3)))
                if r["seam"] > 0.01: E["bou"].append((n, round(r["seam"], 3)))
        ok(not E["sol"], f"rien ne s'enfonce de plus de 3,5 cm dans le tapis {E['sol']}"); ok(not E["vit"], f"aucun saut brusque (6 m/s au plus) {E['vit']}")
        ok(not E["lim"], f"articulations dans leurs limites {E['lim']}"); ok(not E["com"], f"sur une jambe, le poids est au-dessus du pied {E['com']}"); ok(not E["bou"], f"la boucle se referme {E['bou']}")
        if len(sys.argv) < 2:
            await g.evaluate("()=>{__tkd.S.tab=__tkd.S.tab;}")
            ok(await g.evaluate("!window.Demo3D && Kick3D.kicks.every(k=>!k.id.startsWith('x_')) && Kick3D.idOf('x_squat')==='x_squat'"), "ancien moteur retiré, exercices absents de la liste des coups")
        ok(not errs, f"aucune erreur de page {errs[:3]}"); await b.close()
asyncio.run(main()); print("ÉCHECS :", len(bad)) if bad else print("TOUT EST BON"); sys.exit(bool(bad))
