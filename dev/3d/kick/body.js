// Corps MakeHuman (CC0) : décodage du paquet <script id="body3d"> (format de dev/3d/mhexport.py),
// maillage skinné, et skinning « double quaternion » mêlé au skinning linéaire pour garder le volume
// de la hanche et de l'épaule quand la jambe ou le bras montent haut.
import * as THREE from 'three';

export const COL = {
  skin: new THREE.Color('#D6CDC4'), cloth: new THREE.Color('#F4F5F7'), hair: new THREE.Color('#2E2A2B'),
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
  const color = new Float32Array(nv * 3), c = new THREE.Color();
  const pos = geo.attributes.position.array;
  // ceinture noire dessinée autour de la taille (bande au-dessus du short)
  const hipY = M.head['upperleg01.L'][1];
  for (let i = 0; i < nv; i++) {
    c.copy(COL.skin).lerp(COL.cloth, baseC[i * 4] / 255).lerp(COL.hair, baseC[i * 4 + 1] / 255).lerp(COL.eye, baseC[i * 4 + 2] / 255);
    const y = pos[i * 3 + 1];
    const band = sm(hipY + 0.035, hipY + 0.05, y) * (1 - sm(hipY + 0.078, hipY + 0.093, y)) * sm(0.3, 0.6, baseC[i * 4] / 255);
    if (band > 0) c.lerp(COL.belt, band);
    color[i * 3] = c.r; color[i * 3 + 1] = c.g; color[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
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
