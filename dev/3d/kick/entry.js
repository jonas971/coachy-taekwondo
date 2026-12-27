// Démos 3D des coups de pied : point d'entrée (bundlé par dev/build.py après le moteur des exercices).
// API : window.Kick3D = { ready, ok, has(nom|id), open({ kick, leg, sex, list }), close(), kicks }
import './pre.js';
import { createEngine, KickUI, MiniView, KICKS, KICK_ORDER } from './viewer.js';
import { KICK_BY_NAME } from './kicks.js';
import { cpuSkin as cpuSkinRef, setBelt, setLook } from './body.js';
import { LOOK } from './dobok.js';
import { FilmUI, advice, reference, MEASURED, doubt } from './film.js';
import { ERRORS, phaseTime } from './errors.js';
import { jointReport } from './anim.js';
import { analyse, fromLandmarks } from './filmcore.js';

const K = { ok: null, kicks: KICK_ORDER.map(id => ({ id, name: KICKS[id].name, fr: KICKS[id].fr, strike: KICKS[id].strike, club: KICKS[id].club || null, ko: KICKS[id].ko || '', src: KICKS[id].src || '', est: KICKS[id].est || '' })) };
let engine = null, ui = null, mini = null, film = null;
function webglOk() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } }
// nom du parcours -> démo : table de kicks.js, sinon le nom du coup lui-même (un nouveau coup est ainsi trouvé tout seul)
K.idOf = x => (KICKS[x] && !x.includes('~') ? x : KICK_BY_NAME[x] || Object.keys(KICKS).find(id => !/^[dx]_/.test(id) && !id.includes('~') && KICKS[id].name === x) || null);
K.has = x => !!K.idOf(x);
K.ready = (async () => {
  if (!webglOk() || typeof DecompressionStream === 'undefined' || !document.getElementById('body3d')) { K.ok = false; return false; }
  engine = await createEngine(); ui = new KickUI(engine); mini = new MiniView(engine, ui); film = new FilmUI(engine); K.ok = true; return true;
})().catch(e => { K.ok = false; console.warn('Démos 3D des coups indisponibles', e); return false; });
// ceinture du dobok = ceinture du profil (beltOf de dev/app.html, exposé dans window.__tkd), noire sans profil ;
// o.belt (couleur) la remplace. Couleurs = uniformes : rien à recalculer, on relit donc le profil à chaque ouverture.
function applyBelt(o = {}) {
  let b = { hex: '#16181D', dan: true };
  const T = globalThis.__tkd, k = T && T.P && T.P.tkd && T.P.tkd.belt;
  if (k && T.beltOf) { const r = T.beltOf(k); b = { hex: r[3], dan: k === 'dan', bar: r[4] || null, bars: r[5] || 0 }; }
  if (o.belt) b = { hex: o.belt, dan: !!o.dan, bar: o.bar || null, bars: o.bars || 0 };
  if (o.look) setLook(o.look);   // apparence de l'avatar (teinte de peau, cheveux) : { skin, hair } en hex
  setBelt(b); K.beltNow = b;
}
// apparence de l'avatar : K.look({ skin: '#RRGGBB', hair: '#RRGGBB' }) ; redessine le visualiseur ouvert et la petite vue
const redraw = () => { if (ui && ui.el) ui.draw(true); else if (film && film.el) return; else if (mini && mini.el && mini.el.isConnected) mini.draw(); };
K.look = look => { applyBelt({ look }); redraw(); };
K.belt = (hex, dan, bar, bars) => { applyBelt({ belt: hex, dan, bar, bars }); redraw(); };
K.open = async (o = {}) => {
  if (!(await K.ready)) return false;
  applyBelt(o);
  if (mini) mini.stop();
  ui.open({ ...o, kick: K.idOf(o.kick) || 'tuit', list: (o.list || [o.kick]).map(K.idOf).filter(Boolean) });
  if (o.onClose) ui.onClose = o.onClose;
  ui.coach = o.coach || null; ui.blocDone = o.blocs && o.blocs.done; ui.onBloc = o.blocs && o.blocs.toggle;
  // « Me filmer » (lot Vidéo) : prend la place du visualiseur, qui revient à la fermeture sur le même coup
  ui.onFilm = st => {
    const F = o.film || {}, done = ui.onClose; ui.onClose = null; ui.close();
    film.open({ kick: st.id, leg: st.leg, sex: st.sex, last: F.last && F.last(st.id), save: m => F.save && F.save(st.id, m), onClose: () => K.open({ ...o, kick: st.id, leg: st.leg, onClose: done }) });
  };
  ui.uiKey = ''; ui.draw();
  return true;
};
K.close = () => film && film.el ? film.back() : ui && ui.close();   // retour Android : de la mesure au guide, puis au coup
// petite vue en boucle (lecteur de séance) : K.mini(emplacement, { kick, leg, sex, speed }) ; K.mini(null) l'arrête
K.mini = (slot, o) => { if (!K.ok || !mini) return false; if (slot) applyBelt(o || {}); mini.mount(slot, o); return true; };
// image fixe de l'avatar : K.poster('f_540', { w, h, leg, sex, look }) -> data:image/webp ; null si le visualiseur est ouvert
K.poster = (id, o = {}) => {
  id = K.idOf(id); if (!K.ok || !id || K.isOpen()) return null;
  applyBelt(o); const u = engine.poster({ ...o, id }); if (mini && mini.el && mini.el.isConnected) { mini.loaded = false; mini.draw(); } return u;
};
K.isOpen = () => !!((ui && ui.el) || (film && film.el));
// accès de test : boucle arrêtée, rendu à la demande, contrôles automatiques
K._debug = {
  engine: () => engine, ui: () => ui,
  stop: () => { if (ui) ui.stop(); if (mini) mini.stop(); },
  mini: () => mini,
  skin: m => cpuSkinRef(m),
  colors: () => Object.fromEntries(Object.entries(LOOK).map(([k, u]) => [k, u.value.isColor ? '#' + u.value.getHexString() : u.value])),
  set: o => { const st = ui.st; Object.assign(st, o); if (o.id || o.leg || o.sex) ui.load(); if (o.view) engine.view(o.view, ui.aspect()); ui.draw(); return st.t; },
  look: (dir, dist, target) => { const c = engine.camera, tg = target ? engine.world.localToWorld(new (c.position.constructor)(...target)) : engine.controls.target; c.position.copy(tg).add(new (c.position.constructor)(...dir).normalize().multiplyScalar(dist)); engine.controls.target.copy(tg); c.lookAt(tg); ui.draw(true); },
  exoInfo: id => { const E = engine; E.setKick(id, 'm', 'R'); const T = E.tl.T, L = E.R.side[1]; return T.map(t => { const o = E.pose(t).out, J = o.J, f = p => p.toArray().map(v => +v.toFixed(2)); return { t: +t.toFixed(1), sh: f(J.sh1), el: f(J.el1), wr: f(J.wr1), wrR: f(J['wr-1']), kn: f(J.knee1), hip: f(J.pelvisC), lean: +(L.A1).toFixed(2) }; }); },
  joint: o => jointReport(engine.R, o),
  exos: () => Object.keys(KICKS).filter(k => k.startsWith('x_')),
  checks: (id, sex = 'm') => engine.checks(id, sex),
  keyTimes: id => engine.timeline(id, ui ? ui.st.sex : 'm').T,
  info: id => { const k = KICKS[id], T = engine.timeline(id, 'm').T; return { turn: k.turn || 0, pre: k.pre || 0, land: k.land != null ? T[k.land] : null, impact: k.impact != null ? T[k.impact] : null, rot: k.rot || null, air: k.air ? [T[k.air[0]], T[k.air[1]]] : null, dur: T[T.length - 1] }; },
  errors: () => Object.fromEntries(Object.entries(ERRORS).map(([k, l]) => [k, l.map(e => ({ name: e.name, at: e.at, mark: e.mark, t: phaseTime(KICKS[k], engine.timeline(k, 'm').T, e.at) }))])),
  phases: id => KICKS[id].phases.map(p => ({ name: p.name, t0: engine.timeline(id, 'm').T[p.from], t1: engine.timeline(id, 'm').T[p.to] })),
  low: (id, t) => {
    const E = engine, tl = E.timeline(id, 'm'), mesh = E.meshes.m;
    const { F, out } = E.tl === tl ? E.pose(t) : (E.setKick(id, 'm', 'R'), E.pose(t));
    const buf = cpuSkinRef(mesh); let mn = 1e9, mi = 0; for (let j = 1; j < buf.length; j += 3) if (buf[j] < mn) { mn = buf[j]; mi = (j - 1) / 3; }
    const si = mesh.geometry.attributes.skinIndex.array, sw = mesh.geometry.attributes.skinWeight.array;
    return { mn, bones: [0, 1, 2, 3].map(k => E.R.bones[si[mi * 4 + k]] + ':' + sw[mi * 4 + k].toFixed(2)), reach: [out.eff.ik1, out.eff['ik-1']], ib: F.ikBlend, plant: [!!F.plant[1], !!F.plant[-1]], root: out.J.pelvisC.toArray() };
  },
  patch: (id, i, o) => { Object.assign(KICKS[id].keys[i], o); engine.tls.clear(); if (ui && ui.el) ui.load(); },
  at: (id, t) => { engine.setKick(id, 'm', 'R'); const { out } = engine.pose(t); const r = {}; for (const k of ['hip-1', 'knee-1', 'ankle-1', 'instep-1', 'heel-1', 'ball-1', 'hip1', 'head', 'pelvisC']) r[k] = out.J[k].toArray().map(v => +v.toFixed(2)); return r; },
  // angles articulaires mesurés à l'instant t (hanche [flex, abd, rot], genou, cheville, torsion de cheville), jambe 1 = gauche, -1 = droite
  rep: (id, t) => { engine.setKick(id, 'm', 'R'); const { out } = engine.pose(t); const r = jointReport(engine.R, out); for (const k in r) r[k] = Array.isArray(r[k]) ? r[k].map(v => +v.toFixed(1)) : +r[k].toFixed(1); return r; },
  film: { analyse, fromLandmarks, advice, doubt, MEASURED, ui: () => film, ref: id => reference(engine, id) },
  joints: () => { const J = engine.cur.out.J; const o = {}; for (const k in J) if (J[k].isVector3) o[k] = J[k].toArray().map(v => +v.toFixed(3)); o.com = engine.cur.out.com.toArray().map(v => +v.toFixed(3)); return o; },
};
window.Kick3D = K;
