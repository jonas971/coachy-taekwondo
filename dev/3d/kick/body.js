// Corps MakeHuman (CC0) : décodage du paquet <script id="body3d"> (format de dev/3d/mhexport.py),
// maillage skinné, et skinning « double quaternion » mêlé au skinning linéaire pour garder le volume
// de la hanche et de l'épaule quand la jambe ou le bras montent haut.
import * as THREE from 'three';

export const COL = {
  skin: new THREE.Color('#D2B8A4'), cloth: new THREE.Color('#F4F5F7'), hair: new THREE.Color('#2E2A2B'),
  eye: new THREE.Color('#25272D'), belt: new THREE.Color('#16181D'),
};

/* ---------- décodage ---------- */
export async function loadBody(el = document.getElementById('body3d')) {
  const bin = Uint8Array.from(atob(el.textContent.trim()), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const jl = new DataView(buf).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl)));
  const base = 4 + jl;
  const T = { uint16: Uint16Array, uint32: Uint32Array, uint8: Uint8Array, float32: Float32Array };
  const arr = ([off, len, dt]) => new T[dt](buf.slice(base + off, base + off + len));
  return { meta, arr };
}

/* ---------- skinning DQS (patch des morceaux de shader de CETTE copie de three) ----------
   On mélange skinning linéaire (LBS) et double quaternion (DQS) : DQS évite l'effondrement de l'aine
   et du pli de fesse en flexion de hanche forte, le LBS limite le « gonflement » du DQS au pli. */
export const DQS_MIX = 0.85;
let patched = false;
export function patchDQS() {
  if (patched) return; patched = true;
  const C = THREE.ShaderChunk;
  C.skinning_pars_vertex += /* glsl */`
#ifdef USE_SKINNING
vec4 dqQ(mat4 m){
  float t=m[0][0]+m[1][1]+m[2][2]; vec4 q;
  if(t>0.0){ float s=sqrt(t+1.0)*2.0; q=vec4((m[1][2]-m[2][1])/s,(m[2][0]-m[0][2])/s,(m[0][1]-m[1][0])/s,0.25*s); }
  else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){ float s=sqrt(1.0+m[0][0]-m[1][1]-m[2][2])*2.0; q=vec4(0.25*s,(m[1][0]+m[0][1])/s,(m[2][0]+m[0][2])/s,(m[1][2]-m[2][1])/s); }
  else if(m[1][1]>m[2][2]){ float s=sqrt(1.0+m[1][1]-m[0][0]-m[2][2])*2.0; q=vec4((m[1][0]+m[0][1])/s,0.25*s,(m[2][1]+m[1][2])/s,(m[2][0]-m[0][2])/s); }
  else { float s=sqrt(1.0+m[2][2]-m[0][0]-m[1][1])*2.0; q=vec4((m[2][0]+m[0][2])/s,(m[2][1]+m[1][2])/s,0.25*s,(m[0][1]-m[1][0])/s); }
  return q;
}
vec4 dqMul(vec4 a, vec4 b){ return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz), a.w*b.w-dot(a.xyz,b.xyz)); }
#endif
`;
  C.skinbase_vertex += /* glsl */`
#ifdef USE_SKINNING
  vec4 dq0x=dqQ(boneMatX), dq0y=dqQ(boneMatY), dq0z=dqQ(boneMatZ), dq0w=dqQ(boneMatW);
  vec4 dqex=0.5*dqMul(vec4(boneMatX[3].xyz,0.0),dq0x), dqey=0.5*dqMul(vec4(boneMatY[3].xyz,0.0),dq0y);
  vec4 dqez=0.5*dqMul(vec4(boneMatZ[3].xyz,0.0),dq0z), dqew=0.5*dqMul(vec4(boneMatW[3].xyz,0.0),dq0w);
  float sgy=dot(dq0x,dq0y)<0.0?-1.0:1.0, sgz=dot(dq0x,dq0z)<0.0?-1.0:1.0, sgw=dot(dq0x,dq0w)<0.0?-1.0:1.0;
  vec4 dqb0=skinWeight.x*dq0x+skinWeight.y*sgy*dq0y+skinWeight.z*sgz*dq0z+skinWeight.w*sgw*dq0w;
  vec4 dqbe=skinWeight.x*dqex+skinWeight.y*sgy*dqey+skinWeight.z*sgz*dqez+skinWeight.w*sgw*dqew;
  float dqn=length(dqb0); dqb0/=dqn; dqbe/=dqn;
#endif
`;
  C.skinnormal_vertex = /* glsl */`
#ifdef USE_SKINNING
  mat4 skinMatrix = mat4( 0.0 );
  skinMatrix += skinWeight.x * boneMatX;
  skinMatrix += skinWeight.y * boneMatY;
  skinMatrix += skinWeight.z * boneMatZ;
  skinMatrix += skinWeight.w * boneMatW;
  vec3 nL = ( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
  vec3 nD = objectNormal + 2.0*cross(dqb0.xyz, cross(dqb0.xyz, objectNormal) + dqb0.w*objectNormal);
  objectNormal = mix(nL, nD, ${DQS_MIX.toFixed(3)});
#endif
`;
  C.skinning_vertex = /* glsl */`
#ifdef USE_SKINNING
  vec4 skinVertex = vec4( transformed, 1.0 );
  vec4 skinned = vec4( 0.0 );
  skinned += boneMatX * skinVertex * skinWeight.x;
  skinned += boneMatY * skinVertex * skinWeight.y;
  skinned += boneMatZ * skinVertex * skinWeight.z;
  skinned += boneMatW * skinVertex * skinWeight.w;
  vec3 pD = transformed + 2.0*cross(dqb0.xyz, cross(dqb0.xyz, transformed) + dqb0.w*transformed)
          + 2.0*(dqb0.w*dqbe.xyz - dqbe.w*dqb0.xyz + cross(dqb0.xyz, dqbe.xyz));
  transformed = mix(skinned.xyz, pD, ${DQS_MIX.toFixed(3)});
#endif
`;
}

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* ---------- dobok (corrections du 23/12/2026) ----------
   Peint en couleurs de sommets sur le maillage existant (aucun nouveau maillage, skinning inchangé) : veste croisée et pantalon
   blancs, peau aux mains, aux pieds (ourlet du pantalon au-dessus de la cheville), au cou et dans l'ouverture en V du col ;
   revers du col (bord croisé de la veste, du cou vers la hanche opposée, gris clair ; un peu plus foncé pour une ceinture
   noire : le vrai revers noir du dobok de dan ferait des marches visibles avec la résolution du maillage) ; ourlet de la veste ; ceinture de la couleur du profil (paintBody). Zones calculées dans la pose de repos
   (A-pose MakeHuman, face à +Z) à partir des poids de peau (os des mains, des pieds, de la tête) et des positions. */
const SKIN_BONE = /^(head|neck0[23]|jaw|eye|special|levator|temporalis|oculi|orbicularis|oris|risorius|tongue|finger|metacarpal|toe)/;
function dobokMasks(meta, M, geo, baseC) {
  const nv = meta.nv, P = geo.attributes.position.array, SI = geo.attributes.skinIndex.array, SW = geo.attributes.skinWeight.array;
  const skinB = meta.bones.map(b => SKIN_BONE.test(b.n));
  const H = n => M.head[n];
  const hipY = H('upperleg01.L')[1], ankY = H('foot.L')[1], neckY = H('neck01')[1];
  const yV = neckY - 0.2, slope = 0.62;                       // fond du V du col, pente des revers (est.)
  const skin = new Float32Array(nv), lap = new Float32Array(nv), hem = new Float32Array(nv), belt = new Float32Array(nv), hair = new Float32Array(nv), eye = new Float32Array(nv);
  const arm = S => { const e = V3(H('lowerarm01.' + S)), w = V3(H('wrist.' + S)); return { e, d: w.clone().sub(e) }; };
  const AR = { L: arm('L'), R: arm('R') };
  const v = new THREE.Vector3();
  for (let i = 0; i < nv; i++) {
    hair[i] = baseC[i * 4 + 1] / 255; eye[i] = baseC[i * 4 + 2] / 255;   // zones cheveux/sourcils et yeux du maillage MakeHuman
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    let ws = 0; for (let j = 0; j < 4; j++) if (skinB[SI[i * 4 + j]]) ws += SW[i * 4 + j];
    let k = sm(0.35, 0.65, ws);                                // tête, mains, orteils
    k = Math.max(k, 1 - sm(ankY + 0.05, ankY + 0.075, y));     // pieds et chevilles : ourlet du pantalon
    k = Math.max(k, sm(neckY - 0.03, neckY - 0.005, y) * sm(0.12, 0.1, Math.abs(x))); // cou, au-dessus du col
    const S = x > 0 ? 'L' : 'R', A = AR[S];
    if (Math.abs(x) > 0.25) { const t = v.set(x, y, z).sub(A.e).dot(A.d) / A.d.lengthSq(); k = Math.max(k, sm(0.9, 0.96, t)); } // manches au poignet
    const front = sm(0.0, 0.03, z - 0.02) * sm(0.21, 0.17, Math.abs(x));
    // ouverture en V (au-dessus du fond du V, entre les deux revers)
    const open = y > yV ? sm(0.005, 0.025, slope * (y - yV) - Math.abs(x)) * (1 - sm(neckY + 0.01, neckY + 0.03, y)) : 0;
    k = Math.max(k, open * front);
    skin[i] = k;
    // revers : bord gauche du V prolongé vers la hanche opposée (veste croisée) ; bord droit jusqu'au fond du V
    const e1 = Math.abs(x + slope * (y - yV)), e2 = Math.abs(x - slope * (y - yV));
    const onL = (1 - sm(0.018, 0.04, e1)) * sm(hipY + 0.09, hipY + 0.11, y) * (1 - sm(neckY - 0.005, neckY + 0.02, y));
    const onR = (1 - sm(0.018, 0.04, e2)) * sm(yV - 0.01, yV + 0.01, y) * (1 - sm(neckY - 0.005, neckY + 0.02, y));
    lap[i] = Math.max(onL, onR) * front * (1 - k);
    // ourlet de la veste (sous la ceinture, autour du bassin)
    hem[i] = (1 - sm(0.004, 0.009, Math.abs(y - (hipY - 0.06)))) * sm(0.21, 0.18, Math.abs(x)) * (1 - k);
    belt[i] = sm(hipY + 0.035, hipY + 0.05, y) * (1 - sm(hipY + 0.078, hipY + 0.093, y)) * sm(0.2, 0.17, Math.abs(x)) * (1 - k);
  }
  return { skin, lap, hem, belt, hair, eye };
}
const V3 = a => new THREE.Vector3(...a);
// couleurs de sommets : dobok blanc, revers, ceinture (hex) ; dan = revers noir (dobok de ceinture noire)
const LAP_GREY = new THREE.Color('#B4B9C2'), LAP_DAN = new THREE.Color('#9AA0AA'), HEM = new THREE.Color('#D3D6DC');
// Apparence de l'avatar (lot Inclusif) : teinte de peau et couleur des cheveux/sourcils, en couleurs de sommets seulement
// (aucune déformation, skinning inchangé). setLook change les couleurs ; paintBody les applique au prochain appel.
export function setLook(o = {}) {
  if (o.skin) COL.skin.set(o.skin);
  if (o.hair) COL.hair.set(o.hair);
}
export function paintBody(geo, beltHex, dan) {
  const m = geo.userData.paint, col = geo.attributes.color.array, n = m.skin.length, c = new THREE.Color(), b = new THREE.Color(beltHex || '#16181D'), sk = new THREE.Color();
  // ceinture blanche sur dobok blanc : un peu plus grise pour rester visible
  if (b.r + b.g + b.b > 2.6) b.set('#D5D3C8');
  // revers gris pour tous : en noir (dobok de dan), la résolution du maillage fait des marches visibles sur la diagonale
  const lapC = dan ? LAP_DAN : LAP_GREY;
  for (let i = 0; i < n; i++) {
    c.copy(COL.cloth).lerp(HEM, m.hem[i]).lerp(lapC, m.lap[i]).lerp(b, m.belt[i]);
    sk.copy(COL.skin).lerp(COL.hair, m.hair[i]).lerp(COL.eye, m.eye[i]);
    c.lerp(sk, m.skin[i]);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.attributes.color.needsUpdate = true;
}

/* ---------- maillage ---------- */
// Os « nus » (pas dans la scène) : on écrit directement leur matrixWorld = transformation rigide du segment.
export function buildMesh(B, sex, material) {
  const { meta, arr } = B, M = meta[sex], nv = meta.nv;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr(M.pos), 3));
  geo.setIndex(new THREE.BufferAttribute(arr(meta.index), 1));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(arr(meta.skinIndex)), 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Float32Array.from(arr(meta.skinWeight), x => x / 255), 4));
  geo.computeVertexNormals();
  const baseC = arr(M.base);
  geo.userData.paint = dobokMasks(meta, M, geo, baseC);
  const color = new Float32Array(nv * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
  paintBody(geo, '#16181D', true);
  const bones = meta.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.position.fromArray(M.head[b.n]); o.updateMatrixWorld(true); return o; });
  const inv = bones.map(b => new THREE.Matrix4().makeTranslation(...M.head[b.name]).invert());
  const mesh = new THREE.SkinnedMesh(geo, material);
  mesh.bindMode = THREE.DetachedBindMode;
  mesh.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4());
  mesh.frustumCulled = false;
  return mesh;
}

// Même calcul que le shader, sur le processeur (contrôles : aucun sommet sous le sol).
export function cpuSkin(mesh, out) {
  const g = mesh.geometry, P = g.attributes.position.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array;
  const bm = mesh.skeleton.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, mesh.skeleton.boneInverses[i]));
  const bq = bm.map(m => new THREE.Quaternion().setFromRotationMatrix(m));
  const bt = bm.map(m => new THREE.Vector3().setFromMatrixPosition(m));
  const n = P.length / 3; out = out || new Float32Array(n * 3);
  const v = new THREE.Vector3(), l = new THREE.Vector3(), tmp = new THREE.Vector3();
  const q0 = new THREE.Quaternion(), qe = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    v.fromArray(P, i * 3); l.set(0, 0, 0);
    let b0 = [0, 0, 0, 0], be = [0, 0, 0, 0], ref = null;
    for (let j = 0; j < 4; j++) {
      const w = SW[i * 4 + j]; if (!w) continue; const k = SI[i * 4 + j];
      l.addScaledVector(tmp.copy(v).applyMatrix4(bm[k]), w);
      const q = bq[k], t = bt[k];
      if (!ref) ref = q;
      const sg = (q.x * ref.x + q.y * ref.y + q.z * ref.z + q.w * ref.w) < 0 ? -1 : 1;
      // dual = 0.5 * (t,0) * q
      const dx = 0.5 * (t.x * q.w + t.y * q.z - t.z * q.y), dy = 0.5 * (-t.x * q.z + t.y * q.w + t.z * q.x),
        dz = 0.5 * (t.x * q.y - t.y * q.x + t.z * q.w), dw = -0.5 * (t.x * q.x + t.y * q.y + t.z * q.z);
      const ws = w * sg;
      b0[0] += ws * q.x; b0[1] += ws * q.y; b0[2] += ws * q.z; b0[3] += ws * q.w;
      be[0] += ws * dx; be[1] += ws * dy; be[2] += ws * dz; be[3] += ws * dw;
    }
    const nn = Math.hypot(...b0) || 1; b0 = b0.map(x => x / nn); be = be.map(x => x / nn);
    q0.set(...b0);
    const d = v.clone().applyQuaternion(q0);
    // translation = 2 * (be * conj(b0)).xyz
    const tx = 2 * (-be[3] * b0[0] + be[0] * b0[3] - be[1] * b0[2] + be[2] * b0[1]);
    const ty = 2 * (-be[3] * b0[1] + be[0] * b0[2] + be[1] * b0[3] - be[2] * b0[0]);
    const tz = 2 * (-be[3] * b0[2] - be[0] * b0[1] + be[1] * b0[0] + be[2] * b0[3]);
    d.x += tx; d.y += ty; d.z += tz;
    out[i * 3] = l.x + (d.x - l.x) * DQS_MIX; out[i * 3 + 1] = l.y + (d.y - l.y) * DQS_MIX; out[i * 3 + 2] = l.z + (d.z - l.z) * DQS_MIX;
  }
  return out;
}
