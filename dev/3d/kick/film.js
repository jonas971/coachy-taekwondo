// « Me filmer » : une vidéo du téléphone, filmée de côté, comparée au modèle 3D au même moment du coup.
// La vidéo est lue ici, image par image ; rien n'est envoyé ni gardé (seules les mesures partent dans opts.save).
// Repérage du corps : MediaPipe Pose (Google, Apache 2.0), fichiers embarqués (dev/pose/). Sans lui, ou pour les coups que
// l'on ne sait pas mesurer, on compare à l'œil avec deux curseurs.
import { KICKS } from './kicks.js';
import { frameAt } from './anim.js';
import { analyse, fromRig, fromLandmarks } from './filmcore.js';

const RED = '#C8102E', INK = '#16181D', VOLT = '#E0B13A', BLUE = '#0B4DA2';
// Coups mesurés, avec l'écart à partir duquel on donne un conseil (degrés). Ces seuils dépassent l'erreur constatée de l'outil sur
// notre modèle 3D filmé de côté et 20° de biais (dev/tests/filmtest.py). null : trop incertain, on ne dit rien.
// arm du Tolyo : l'angle vu de côté dépend beaucoup de l'orientation du genou, d'où la large marge.
export const MEASURED = {
  ap: { arm: 28, imp: 28, re: 30, lean: 25 }, yop: { arm: 28, imp: 28, re: 32, lean: 28 }, bandal: { arm: 35, imp: 35, re: 35, lean: 28 }, tolyo: { arm: 65, imp: 30, re: 40, lean: 28 },
  mireu: { arm: 30, imp: 28, re: 35, lean: 28 }, nelyo: { arm: null, imp: 28, re: null, lean: 28 }, furyeu: { arm: 30, imp: 30, re: null, lean: 28 },
  tuit: { arm: 30, imp: 45, re: 32, lean: null }, momdolyo: { arm: 35, imp: 30, re: null, lean: 28 },
};
const PUSH = ['yop', 'tuit', 'mireu'];
const TIPS = {
  arm: id => ['Plie davantage le genou à l\'armé', PUSH.includes(id) ? 'Ramène le genou vers toi avant de pousser vers la cible.' : 'Ramène le talon plus près de la fesse avant de tendre la jambe.'],
  imp: () => ['Tends davantage la jambe à l\'impact', 'Va chercher la cible jusqu\'au bout, sans verrouiller le genou. Si tu es trop près, recule d\'un petit pas.'],
  re: () => ['Replie le genou avant de reposer', 'Ta jambe redescend presque tendue : ramène le pied, puis pose-le.'],
  lean: () => ['Garde le buste plus droit', 'Il part plus en arrière que sur le modèle au moment de l\'impact.'],
};
export function advice(id, m, ref) {
  const tol = MEASURED[id]; if (!tol) return [];
  const gap = { arm: ref.arm - m.arm, imp: m.imp - ref.imp, re: m.re == null || ref.re == null ? 0 : ref.re - m.re, lean: m.lean - ref.lean };
  return Object.keys(tol).filter(k => tol[k] != null && gap[k] > tol[k]).sort((a, b) => gap[b] / tol[b] - gap[a] / tol[a]).slice(0, 2).map(k => ({ k, you: Math.round(m[k]), ref: Math.round(ref[k]), txt: TIPS[k](id) }));
}
export function reference(engine, id, sex = 'm') {
  const tl = engine.timeline(id, sex), n = Math.round(tl.dur * 60), f = [];
  for (let i = 0; i <= n; i++) { const t = tl.dur * i / n; f.push(fromRig(t, frameAt(tl, t).out.J)); }
  return analyse(f);
}
// Peut-on se fier à cette vidéo ? Seuils mesurés sur notre modèle filmé de 0 à 70° de biais (25/12/2026) : jusqu'à 35°, « plane » reste
// au-dessus de 0,88 et l'écart sous les seuils de MEASURED ; à 50-70°, il tombe sous 0,8 pour la plupart des coups et les angles sont faux.
export function doubt(q) {
  if (q.plane < 0.88) return 'le téléphone n\'est pas assez de côté';
  if (q.vis < 0.75 || q.seen < 0.8) return 'ta jambe est mal visible par moments';
  if (q.n < 5) return 'le coup est trop rapide pour cette vidéo : filme au ralenti';
  return '';
}
const WHY = {
  personne: 'Je ne vois personne sur cette vidéo. Filme ton corps en entier, avec de la lumière devant toi.',
  court: 'Je ne te vois pas assez longtemps. Filme ton corps en entier, avec de la lumière devant toi.',
  bas: 'Je ne trouve pas de coup de pied : le pied reste trop bas, ou il sort de l\'image.',
  debut: 'La vidéo commence trop tard ou s\'arrête trop tôt. Garde une seconde avant et après le coup.',
  cache: 'Ta jambe qui frappe est mal visible. Pose le téléphone du côté de cette jambe, bien de profil.',
  lent: 'L\'analyse automatique n\'a pas pu démarrer ici. Tu peux quand même comparer à l\'œil.',
};
const HANG = 'https://appassets.androidplatform.net/pose/';   // dans l'appli, MainActivity.kt sert ces adresses depuis ses propres fichiers
const base = () => window.__poseBase || (location.protocol === 'file:' ? HANG : 'pose/');
let posing = null;
function loadPose() {
  if (posing) return posing;
  posing = (async () => {
    // fichiers bloqués (simulation ouverte par un lien public) : on le sait tout de suite, sans attendre le délai
    if (!(await fetch(base() + 'pose_web.binarypb')).ok) throw new Error('fichiers de l\'analyse indisponibles');
    if (!window.Pose) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = base() + 'pose.js'; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error('pose.js')); document.head.appendChild(s); });
    const p = new window.Pose({ locateFile: f => base() + f }); let last = null;
    p.setOptions({ modelComplexity: 1, smoothLandmarks: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    p.onResults(r => { last = r.poseLandmarks || null; });
    await p.initialize();
    return { reset: () => p.reset(), run: async c => { last = null; await p.send({ image: c }); return last; } };
  })();
  posing.catch(() => { posing = null; });
  return posing;
}
const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('délai')), ms))]);
const CSS = `
.k3f{background:var(--chalk,#E9EDF2)}
.k3f-b{flex:1;min-height:0;overflow:auto;padding:14px 14px calc(16px + var(--sab,0px));display:flex;flex-direction:column;gap:12px}
.k3f h3{margin:0;font-size:18px;line-height:1.25}.k3f p{margin:0;font-size:14.5px;line-height:1.45;color:#3A3E48}
.k3f ol{margin:0;padding:0;list-style:none;display:grid;gap:10px}
.k3f li{display:grid;grid-template-columns:26px 1fr;gap:10px;font-size:14.5px;line-height:1.4}
.k3f li i{font-style:normal;font-weight:800;width:26px;height:26px;border-radius:50%;background:${BLUE};color:#fff;display:grid;place-items:center;font-size:14px}
.k3f svg.plan{width:100%;height:auto;display:block;border-radius:14px;background:#fff}
.k3f .go{border:0;border-radius:14px;min-height:52px;padding:0 14px;background:${RED};color:#fff;font-weight:800;font-size:17px;width:100%;flex-shrink:0}
.k3f .go.alt{background:#fff;color:${INK};border:2px solid #C9CFD9}
.k3f .go:disabled{opacity:.5}
.k3f .btns{display:grid;gap:8px;margin-top:auto}.k3f .btns.two{grid-template-columns:1fr 1fr}
.k3f .priv{font-size:13px;color:#4C5361}
.k3f-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;height:min(38vh,320px);flex-shrink:0}
.k3f-two.wide{grid-template-columns:1fr;grid-template-rows:1fr 1fr;height:min(56vh,430px)}
.k3f-p{position:relative;border-radius:14px;overflow:hidden;background:#C9D0DA;min-width:0;min-height:0}.k3f-p.you{background:${INK}}
.k3f-p canvas,.k3f-p video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.k3f-p.flip canvas{transform:scaleX(-1)}
.k3f-p em{position:absolute;left:7px;top:7px;z-index:2;font-style:normal;font-size:12.5px;font-weight:800;border-radius:7px;padding:2px 8px;background:${INK};color:#fff}.k3f-p.you em{background:#fff;color:${INK}}
.k3f-ph{display:grid;grid-template-columns:repeat(3,1fr) 48px;gap:6px;flex-shrink:0}
.k3f-ph button{border:2px solid #C9CFD9;background:#fff;border-radius:12px;min-height:46px;font-weight:800;font-size:14.5px;padding:0 4px}
.k3f-ph button.on{background:${INK};border-color:${INK};color:#fff}.k3f-ph svg{width:20px;height:20px;vertical-align:middle}
.k3f input[type=range]{width:100%;height:44px;margin:-6px 0;accent-color:${RED};flex-shrink:0}
.k3f label{font-size:14px;font-weight:800}.k3f label span{font-weight:600;color:#4C5361}
.k3f-tip{background:#fff;border-radius:14px;padding:11px 13px;border-left:5px solid ${RED}}.k3f-tip.good{border-color:#1E7B45}
.k3f-tip b{display:block;font-size:16px;line-height:1.25}.k3f-tip p{margin-top:3px}.k3f-tip small{display:block;margin-top:5px;font-size:13px;color:#4C5361}
.k3f-no{border-color:#E0B13A}.k3f-tip .k3f-st{font-weight:700;color:#3A3E48}.k3f-tip .k3f-st.on{background:#FFF3D1;border-radius:8px;padding:6px 9px}.k3f-tip .k3f-st b{display:inline;font-size:13px}
.k3f-prog{height:10px;border-radius:5px;background:#CDD4DE;overflow:hidden}.k3f-prog i{display:block;height:100%;width:0;background:${RED}}
.k3f-prev{flex:1;min-height:180px;border-radius:14px;background:${INK};overflow:hidden;position:relative}.k3f-prev canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.k3f-club{background:${VOLT};color:${INK};font-weight:800;font-size:14px;border-radius:12px;padding:9px 12px;line-height:1.35}
`;
const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>';
// plan vu du dessus : la personne frappe vers la cible, le téléphone la voit de profil
const PLAN = `<svg class="plan" viewBox="0 0 330 118" role="img" aria-label="Vu du dessus : le téléphone est posé sur le côté, à 3 ou 4 mètres, face à ton profil"><path d="M165 98 84 34h162z" fill="#E1E9F1"/><circle cx="140" cy="30" r="11" fill="${INK}"/><path d="M151 30h62" stroke="${RED}" stroke-width="7" stroke-linecap="round"/><rect x="224" y="14" width="8" height="32" rx="3" fill="${BLUE}"/><rect x="153" y="94" width="24" height="12" rx="3" fill="${INK}"/><path d="M165 88V46" stroke="#4C5361" stroke-width="1.6" stroke-dasharray="4 4"/><g font-size="12.5" font-weight="700" fill="${INK}" font-family="inherit"><text x="240" y="34">la cible</text><text x="96" y="34" text-anchor="end">toi</text><text x="186" y="105">le téléphone</text><text x="171" y="74">3 à 4 m</text></g></svg>`;

export class FilmUI {
  constructor(engine) { this.E = engine; this.el = null; }
  open(o) {
    this.close(true); this.o = o; this.id = o.kick; this.k = KICKS[this.id]; this.dead = false; this.job = 0; this.fr = []; this.shots = [];
    if (!document.getElementById('k3f-css')) { const s = document.createElement('style'); s.id = 'k3f-css'; s.textContent = CSS; document.head.appendChild(s); }
    const host = document.querySelector('.phone') || document.body, el = this.el = document.createElement('div');
    el.className = 'k3d k3f' + (host.classList.contains('phone') ? ' k3d-phone' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Me filmer');
    el.innerHTML = `<div class="k3d-hd"><div class="k3d-ttl"><b>Me filmer</b><span>${this.k.name}</span></div><button class="k3d-x" data-f="close" aria-label="Fermer">${X}</button></div><div class="k3f-b"></div>`;
    host.appendChild(el); this.b = el.querySelector('.k3f-b');
    el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-f]'); if (b) this.act(b.dataset.f, b.dataset); });
    for (const ev of ['pointerdown', 'touchstart', 'keydown']) el.addEventListener(ev, e => { e.stopPropagation(); if (e.key === 'Escape') this.close(); });
    this.guide();
  }
  free() { this.job++; clearInterval(this.playing); this.playing = null; for (const s of this.shots || []) s.close && s.close(); this.shots = []; this.fr = []; if (this.v) { this.v.removeAttribute('src'); this.v.load(); this.v = null; } if (this.url) { URL.revokeObjectURL(this.url); this.url = null; } }
  close(quiet) { if (!this.el) return; this.free(); this.el.remove(); this.el = null; const f = this.o.onClose; if (!quiet && f) f(); }
  back() { if (this.step === 'guide') this.close(); else this.guide(); }
  act(f, d) {
    if (f === 'close') return this.close();
    if (f === 'again') return this.guide();
    if (f === 'eye') return this.eye();
    if (f === 'play') return this.play();
    if (f === 'ph') { this.stopPlay(); return this.show(this.res.t[d.k]); }
  }
  guide() {
    this.free(); this.step = 'guide'; const auto = !!MEASURED[this.id], last = this.o.last;
    this.b.innerHTML = `${this.k.club ? `<div class="k3f-club">Au club seulement, avec ton prof et sur un sol adapté.</div>` : this.k.home ? `<div class="k3f-club">${this.k.home}</div>` : ''}${PLAN}
      <ol><li><i>1</i><span><b>De côté</b>, téléphone calé à hauteur de hanche, du côté de la jambe qui frappe.</span></li>
      <li><i>2</i><span><b>Corps entier</b>, même quand le pied est en haut.</span></li>
      <li><i>3</i><span><b>Un seul coup</b>, avec une seconde avant et après. Au ralenti, c'est encore plus précis : filme avec ton appli photo, puis choisis la vidéo ici.</span></li></ol>
      ${auto ? '' : `<p>Ce coup tourne ou cache trop la jambe pour être mesuré : tu le compareras à l'œil, image par image.</p>`}
      ${last ? `<p><b>Dernière fois :</b> genou plié à ${last.arm}° à l'armé, ${last.imp}° à l'impact.</p>` : ''}
      <div class="btns"><button class="go" data-pick="1">Filmer</button><button class="go alt" data-pick="0">Choisir une vidéo</button>
      <p class="priv">La vidéo n'est envoyée nulle part. Coachy ne garde que les mesures.</p></div>
      <input type="file" accept="video/*" capture="environment" data-in="1" hidden><input type="file" accept="video/*" data-in="0" hidden>`;
    this.b.scrollTop = 0;
    for (const n of ['0', '1']) { const i = this.b.querySelector(`[data-in="${n}"]`); this.b.querySelector(`[data-pick="${n}"]`).onclick = () => { i.value = ''; i.click(); }; i.onchange = () => i.files[0] && this.load(i.files[0]); }
  }
  fail(txt, eye = true) { this.step = 'fail'; this.b.innerHTML = `<div class="k3f-tip"><b>Je n'ai pas pu mesurer ton coup</b><p>${txt}</p></div><div class="btns"><button class="go" data-f="again">Recommencer</button>${eye && this.v ? `<button class="go alt" data-f="eye">Comparer à l'œil</button>` : ''}</div>`; }
  async load(file) {
    this.free(); const job = this.job; this.step = 'work';
    this.b.innerHTML = `<h3 data-w>J'ouvre la vidéo</h3><div class="k3f-prog"><i></i></div><div class="k3f-prev"></div><div class="btns"><button class="go alt" data-f="again">Annuler</button></div>`;
    const v = this.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; this.url = URL.createObjectURL(file); v.src = this.url;
    try { await limit(new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('format')); v.load(); }), 15000);
      if (!isFinite(v.duration)) { v.currentTime = 1e7; await limit(new Promise(ok => { v.ondurationchange = () => isFinite(v.duration) && ok(); }), 5000); }
    } catch (e) { if (job === this.job) { this.v = null; this.fail('Ce téléphone ne sait pas lire cette vidéo. Essaie avec une autre.', false); } return; }
    if (job !== this.job) return;
    if (!MEASURED[this.id]) return this.eye();
    if (v.duration > 40) return this.fail('Cette vidéo est trop longue. Raccourcis-la dans ta galerie : 40 secondes au plus, avec un seul coup.');
    try { await this.measure(job); } catch (e) { if (job === this.job) { console.warn('Analyse vidéo', e); this.fail(WHY.lent); } }
  }
  async seek(t) { const v = this.v; if (Math.abs(v.currentTime - t) < 1e-4 && v.readyState >= 2) return; await limit(new Promise(ok => { v.onseeked = ok; v.currentTime = t; }), 6000); }
  async measure(job) {
    const say = t => { const w = this.b.querySelector('[data-w]'); if (w) w.textContent = t; }, bar = x => { const i = this.b.querySelector('.k3f-prog i'); if (i) i.style.width = (x * 100).toFixed(0) + '%'; };
    say('Je prépare l\'analyse'); const pose = await limit(loadPose(), 60000); if (job !== this.job) return;
    const v = this.v, r = Math.min(1, 560 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.round(v.videoWidth * r); c.height = Math.round(v.videoHeight * r); this.size = [c.width, c.height]; this.b.querySelector('.k3f-prev').append(c);
    const pass = async (t0, t1, n, from, to, keep) => {
      const out = [], shots = []; pose.reset();
      for (let i = 0; i < n; i++) {
        const t = Math.min(v.duration - 0.001, t0 + (t1 - t0) * i / Math.max(1, n - 1)); await this.seek(Math.max(0, t)); if (job !== this.job) return null;
        g.drawImage(v, 0, 0, c.width, c.height); const lm = await limit(pose.run(c), 20000); if (job !== this.job) return null;
        if (lm) { out.push(fromLandmarks(t, lm, c.width, c.height)); if (keep) shots.push(await createImageBitmap(c)); }
        bar(from + (to - from) * (i + 1) / n);
      }
      return { out, shots };
    };
    // vidéo longue : on cherche d'abord où est le coup, puis on regarde ce passage de près
    let a = 0, z = v.duration; const long = v.duration > 3.2;
    if (long) {
      say('Je cherche ton coup'); const p = await pass(0, v.duration, Math.min(120, Math.round(v.duration * 8)), 0, 0.5); if (!p) return;
      const q = analyse(p.out); if (!q.t) return this.fail(p.out.length ? WHY[q.why] : WHY.personne);
      const w = Math.max(0.3, q.t.b - q.t.a); a = Math.max(0, q.t.a - 0.4 * w - 0.25); z = Math.min(v.duration, q.t.b + 0.4 * w + 0.25);
    }
    say('Je mesure ton coup'); const p = await pass(a, z, Math.max(24, Math.min(75, Math.round((z - a) * 30))), long ? 0.5 : 0, 1, true); if (!p) return;
    this.shots = p.shots; const res = analyse(p.out);
    if (!res.ok) return this.fail(p.out.length ? WHY[res.why] : WHY.personne);
    this.res = res; this.ref = reference(this.E, this.id, this.o.sex); this.result();
  }
  model(slot) { // le modèle 3D, de côté, sans repères
    const E = this.E; E.setKick(this.id, this.o.sex === 'f' ? 'f' : 'm', this.o.leg === 'L' ? 'L' : 'R'); slot.append(E.renderer.domElement); this.slot = slot; this.slotW = 0;
    // sens du coup dans l'image : cible à droite pour la jambe droite, à gauche pour la jambe gauche ; retourné si la vidéo va dans l'autre sens
    slot.classList.toggle('flip', !!this.res && this.res.dir !== (this.o.leg === 'L' ? -1 : 1));
  }
  drawModel(t) {
    const E = this.E, w = this.slot.clientWidth || 160, h = this.slot.clientHeight || 300;
    if (w !== this.slotW) { this.slotW = w; E.view('cote', w / h); }
    E.pose(Math.max(0, Math.min(E.tl.dur, t))); E.updateMarkers([], false, false, false); E.render(w, h);
  }
  panes(you) { const wide = this.v.videoWidth > this.v.videoHeight; return `<div class="k3f-two${wide ? ' wide' : ''}"><div class="k3f-p you"><em>Toi</em>${you}</div><div class="k3f-p" data-m><em>Modèle</em></div></div>`; }
  result() {
    this.step = 'result'; const r = this.res, tips = advice(this.id, r.m, this.ref.m), last = this.o.last;
    const no = doubt(r.q), now = { arm: Math.round(r.m.arm), imp: Math.round(r.m.imp), s: no ? 0 : 1, t: no ? [] : tips.map(t => t.k) }, seen = (this.o.save && this.o.save(now)) || {};
    // un défaut n'est « retenu » que s'il revient sur 2 des 3 dernières vidéos sûres du même coup (filmDefect, app.html)
    const state = k => seen.k === k ? `<small class="k3f-st on"><b>Ça revient sur ${seen.n} vidéos nettes.</b> Un exercice pour ça s'ajoute à tes séances.</small>` : '<small class="k3f-st">Vu une fois : refais une vidéo pour confirmer.</small>';
    this.b.innerHTML = `${this.panes('<canvas data-y></canvas>')}
      <div class="k3f-ph"><button data-f="ph" data-k="arm">Armé</button><button data-f="ph" data-k="imp">Impact</button>${MEASURED[this.id].re == null || r.m.re == null ? '<button data-f="ph" data-k="b">Retour</button>' : '<button data-f="ph" data-k="re">Ré-armé</button>'}<button data-f="play" aria-label="Lecture">${PLAY}</button></div>
      <input type="range" min="0" max="${r.frames.length - 1}" step="1" aria-label="Avancer image par image">
      ${no ? `<div class="k3f-tip k3f-no"><b>Mesure pas assez sûre</b><p>Je préfère ne rien conclure : ${no}. Compare à l'œil avec le modèle, ou refais une vidéo.</p></div>`
        : tips.length ? tips.map(t => `<div class="k3f-tip" data-tip="${t.k}"><b>${t.txt[0]}</b><p>${t.txt[1]}</p><small>${t.k === 'lean' ? 'Inclinaison' : 'Genou plié'}, vu de côté : environ ${t.you}° pour toi, ${t.ref}° sur le modèle.</small>${state(t.k)}</div>`).join('')
        : `<div class="k3f-tip good"><b>Pas d'écart net avec le modèle</b><p>${seen.fixed ? 'Le défaut retenu ne revient plus : bien joué. ' : ''}Je regarde seulement ${['le genou', MEASURED[this.id].lean == null ? '' : 'le buste'].filter(Boolean).join(' et ')}. Pour le pivot, la hanche et la garde, demande à ton prof.</p></div>`}
      ${last && !no && MEASURED[this.id].arm != null ? `<p><b>Genou à l'armé :</b> ${last.arm}° la dernière fois, ${now.arm}° aujourd'hui.</p>` : ''}
      <p class="priv">Mesures approximatives, surtout si la vidéo est floue ou prise de biais.</p>
      <div class="btns two"><button class="go alt" data-f="close">Fermer</button><button class="go" data-f="again">Refaire</button></div>`;
    this.b.scrollTop = 0; const y = this.b.querySelector('[data-y]'); [y.width, y.height] = this.size; this.y = y; this.model(this.b.querySelector('[data-m]'));
    this.rg = this.b.querySelector('input[type=range]'); this.rg.oninput = () => { this.stopPlay(); this.frame(+this.rg.value); };
    if (now.s) this.o.last = now;
    this.show(r.t[tips[0] ? ({ lean: 'imp' })[tips[0].k] || tips[0].k : 'arm']);
  }
  map(t) { // temps de la vidéo -> temps du modèle, calé sur le départ, l'armé, l'impact, le ré-armé et le retour
    const A = this.res.t, B = this.ref.t, ks = ['a', 'arm', 'imp', 're', 'b'].filter((k, i, l) => !i || (A[k] > A[l[i - 1]] + 1e-3 && B[k] > B[l[i - 1]] + 1e-3));
    if (t <= A.a) return B.a - (A.a - t); let i = 0; while (i < ks.length - 2 && t > A[ks[i + 1]]) i++;
    const p = ks[i], q = ks[i + 1]; return B[p] + (B[q] - B[p]) * (t - A[p]) / (A[q] - A[p]);
  }
  show(t) { const f = this.res.frames; let i = 0; f.forEach((x, j) => { if (Math.abs(x.t - t) < Math.abs(f[i].t - t)) i = j; }); this.frame(i); }
  frame(i) {
    const f = this.res.frames[i], g = this.y.getContext('2d'), s = this.res.leg, P = f.p, w = Math.max(3, this.size[1] / 110); this.at = i; this.rg.value = i;
    g.drawImage(this.shots[i], 0, 0, ...this.size);
    const line = (pts, c) => { g.lineCap = g.lineJoin = 'round'; for (const [lw, col] of [[w * 2, '#fff'], [w, c]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } };
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; line([m(P.sh.L, P.sh.R), m(P.hip.L, P.hip.R)], BLUE); line([P.hip[s], P.knee[s], P.ankle[s]], RED);
    this.drawModel(this.map(f.t));
    this.b.querySelectorAll('[data-f="ph"]').forEach(b => { const on = f.t === this.res.t[b.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  stopPlay() { if (!this.playing) return; clearInterval(this.playing); this.playing = null; const b = this.b.querySelector('[data-f="play"]'); if (b) { b.innerHTML = PLAY; b.setAttribute('aria-label', 'Lecture'); } }
  play() {
    if (this.playing) return this.stopPlay(); const n = this.res.frames.length, b = this.b.querySelector('[data-f="play"]'); b.innerHTML = PAUSE; b.setAttribute('aria-label', 'Pause');
    if (this.at >= n - 1) this.at = -1; this.playing = setInterval(() => { if (!this.el) return this.stopPlay(); if (this.at >= n - 1) return this.stopPlay(); this.frame(this.at + 1); }, Math.max(60, 3200 / n));
  }
  eye() { // à l'œil : deux curseurs, un pour la vidéo, un pour le modèle
    this.step = 'eye'; const v = this.v; this.res = null;
    this.b.innerHTML = `${this.panes('')}<label>Ta vidéo <span>glisse jusqu'au moment à regarder</span><input type="range" data-v min="0" max="1000" value="0"></label><label>Le modèle <span>cale-le sur le même moment</span><input type="range" data-r min="0" max="1000" value="0"></label>
      <p>${this.k.phases.length ? 'Compare le genou à l\'armé, la jambe à l\'impact, puis la réception ou le retour.' : ''}</p><div class="btns two"><button class="go alt" data-f="close">Fermer</button><button class="go" data-f="again">Autre vidéo</button></div>`;
    this.b.scrollTop = 0; v.controls = false; this.b.querySelector('.you').append(v); this.model(this.b.querySelector('[data-m]')); this.drawModel(0);
    let want = null, busy = false; const run = async () => { if (busy) return; busy = true; while (want != null && this.v === v) { const t = want; want = null; try { await this.seek(t); } catch (e) {} } busy = false; };
    this.b.querySelector('[data-v]').oninput = e => { want = Math.min(v.duration - 0.001, e.target.value / 1000 * v.duration); run(); };
    this.b.querySelector('[data-r]').oninput = e => this.drawModel(e.target.value / 1000 * this.E.tl.dur);
  }
}
