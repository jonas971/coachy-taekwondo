"""Exporte deux corps (homme/femme) depuis les assets MakeHuman (CC0) :
maillage morphé, squelette, poids de peau, zones musculaires, vêtements peints."""
import json, gzip, base64, numpy as np, os

MH = '/tmp/mh/makehuman/data/'
OUT = '/home/claude/proto3d/body.bin.b64'

# ---------- base mesh ----------
V0 = []; faces = []; grp = None
KEEP = {'body', 'helper-l-eye', 'helper-r-eye'}
for l in open(MH + '3dobjs/base.obj'):
    if l.startswith('v '): V0.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): grp = l.split()[1]
    elif l.startswith('f ') and grp in KEEP:
        idx = [int(t.split('/')[0]) - 1 for t in l.split()[1:]]
        for i in range(1, len(idx) - 1): faces.append((idx[0], idx[i], idx[i + 1], grp != 'body'))
V0 = np.array(V0)
F = np.array([f[:3] for f in faces]); FEYE = np.array([f[3] for f in faces])

def target(name, w, V):
    if w <= 0: return
    p = MH + 'targets/' + name
    for l in open(p):
        if l[0] in '#\n': continue
        a = l.split(); V[int(a[0])] += w * np.array([float(a[1]), float(a[2]), float(a[3])])

def lv(x):  # niveau 0..1 (0.5 = moyen) -> poids min/avg/max
    if x >= 0.5: return {'min': 0, 'average': 1 - (x - 0.5) * 2, 'max': (x - 0.5) * 2}
    return {'min': (0.5 - x) * 2, 'average': 1 - (0.5 - x) * 2, 'max': 0}

def body(sex, muscle, weight, prop=0.8, cup=None):
    V = V0.copy()
    g = 'male' if sex == 'm' else 'female'
    M, W = lv(muscle), lv(weight)
    for race in ['caucasian', 'african', 'asian']:
        target(f'macrodetails/{race}-{g}-young.target', 1 / 3, V)
    for mk, mw in M.items():
        for wk, ww in W.items():
            w = mw * ww
            target(f'macrodetails/universal-{g}-young-{mk}muscle-{wk}weight.target', w, V)
            target(f'macrodetails/proportions/{g}-young-{mk}muscle-{wk}weight-idealproportions.target', w * prop, V)
            if cup: target(f'breast/female-young-{mk}muscle-{wk}weight-{cup}.target', w * 0.35, V)
    return V * 0.1  # décimètres -> mètres

skel = json.load(open(MH + 'rigs/default.mhskel'))
wts = json.load(open(MH + 'rigs/default_weights.mhw'))['weights']
bnames = list(skel['bones'].keys())
# ordre parent avant enfant
order = []
def visit(n):
    if n in order: return
    p = skel['bones'][n]['parent']
    if p: visit(p)
    order.append(n)
for n in bnames: visit(n)
bidx = {n: i for i, n in enumerate(order)}

used = np.unique(F.flatten()); remap = -np.ones(len(V0), int); remap[used] = np.arange(len(used))
Fr = remap[F]
NV = len(used)

# poids de peau (4 max)
W4 = [[] for _ in range(len(V0))]
for b, lst in wts.items():
    for v, w in lst: W4[v].append((w, bidx[b]))
SI = np.zeros((NV, 4), np.uint8); SW = np.zeros((NV, 4), np.uint8)
boneW = {}
for k, v in enumerate(used):
    l = sorted(W4[v], reverse=True)[:4]
    s = sum(w for w, _ in l) or 1
    q = [round(255 * w / s) for w, _ in l]
    if q: q[0] += 255 - sum(q)
    for j, (w, bi) in enumerate(l): SI[k, j] = bi; SW[k, j] = q[j]
for b, lst in wts.items():
    a = np.zeros(NV)
    for v, w in lst:
        if remap[v] >= 0: a[remap[v]] = w
    boneW[b] = a
def bw(*names): return sum(boneW.get(n, 0) for n in names)

# voisinage pour lissage
nb = [set() for _ in range(NV)]
for a, b, c in Fr: nb[a].update((b, c)); nb[b].update((a, c)); nb[c].update((a, b))
nb = [np.array(list(s)) for s in nb]
def smooth(m, it=6):
    for _ in range(it): m = 0.5 * m + 0.5 * np.array([m[n].mean() if len(n) else m[i] for i, n in enumerate(nb)])
    return m

def normals(P):
    N = np.zeros_like(P); t = P[Fr]
    fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    for j in range(3): np.add.at(N, Fr[:, j], fn)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)

def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def seg_t(P, A, B):
    d = B - A; t = ((P - A) @ d) / (d @ d); return t

def make(sex):
    if sex == 'm': V = body('m', 0.86, 0.42)
    else: V = body('f', 0.68, 0.42, cup='averagemuscle-averageweight-maxcup-averagefirmness'.split('-', 2)[2] if False else None)
    P = V[used].copy()
    ground = P[:, 1].min(); V[:, 1] -= ground; P[:, 1] -= ground
    J = {n: V[ix].mean(0) for n, ix in skel['joints'].items()}
    head = {n: J[skel['bones'][n]['head']] for n in order}
    tail = {n: J[skel['bones'][n]['tail']] for n in order}
    N = normals(P)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    FR = N[:, 2]; BK = -N[:, 2]
    masks = {}
    torso = bw('spine01', 'spine02', 'spine03', 'spine04', 'spine05', 'breast.L', 'breast.R', 'clavicle.L', 'clavicle.R', 'root', 'pelvis.L', 'pelvis.R')
    for s, S in [(1, 'L'), (-1, 'R')]:
        side = sstep(-0.005, 0.02, s * x)
        SH, EL, WR = head['upperarm01.' + S], head['lowerarm01.' + S], head['wrist.' + S]
        HIP, KN, AN = head['upperleg01.' + S], head['lowerleg01.' + S], head['foot.' + S]
        BR = head['breast.' + S]; CL = head['clavicle.' + S]
        legw = bw('upperleg01.' + S, 'upperleg02.' + S)
        shinw = bw('lowerleg01.' + S, 'lowerleg02.' + S)
        uaw = bw('upperarm01.' + S, 'upperarm02.' + S, 'shoulder01.' + S)
        faw = bw('lowerarm01.' + S, 'lowerarm02.' + S)
        def add(k, m): masks[k] = np.maximum(masks.get(k, np.zeros(NV)), m)
        t = seg_t(P, HIP, KN)
        add('quads', sstep(0.35, 0.6, legw) * sstep(0.05, 0.2, t) * sstep(1.0, 0.85, t) * sstep(-0.25, 0.25, FR))
        add('hamstrings', sstep(0.35, 0.6, legw) * sstep(0.12, 0.28, t) * sstep(0.98, 0.82, t) * sstep(0.0, 0.4, BK))
        t = seg_t(P, KN, AN)
        add('calves', sstep(0.35, 0.6, shinw) * sstep(0.02, 0.12, t) * sstep(0.7, 0.5, t) * sstep(-0.3, 0.2, BK))
        add('glutes', side * sstep(0.2, 0.45, bw('pelvis.' + S, 'upperleg01.' + S, 'root', 'spine05')) * sstep(HIP[1] - 0.13, HIP[1] - 0.07, y) * sstep(HIP[1] + 0.16, HIP[1] + 0.09, y) * sstep(0.25, 0.55, BK))
        t = seg_t(P, SH, EL)
        add('biceps', sstep(0.4, 0.65, uaw) * sstep(0.18, 0.35, t) * sstep(1.0, 0.82, t) * sstep(0.0, 0.45, FR))
        add('triceps', sstep(0.4, 0.65, uaw) * sstep(0.12, 0.3, t) * sstep(1.0, 0.85, t) * sstep(0.0, 0.4, BK))
        dsh = np.linalg.norm(P - (SH + np.array([s * 0.012, 0.0, 0.0])), axis=1)
        add('shoulders', sstep(0.105, 0.07, dsh) * sstep(abs(SH[0]) - 0.055, abs(SH[0]) - 0.025, s * x) * sstep(SH[1] - 0.16, SH[1] - 0.09, y))
        t = seg_t(P, EL, WR)
        add('forearms', sstep(0.4, 0.65, faw) * sstep(0.02, 0.12, t) * sstep(0.85, 0.62, t))
        chestTop = CL[1] - 0.012
        add('chest', side * sstep(0.35, 0.6, torso) * sstep(BR[1] - 0.075, BR[1] - 0.04, y) * sstep(chestTop + 0.005, chestTop - 0.025, y) * sstep(abs(SH[0]) - 0.01, abs(SH[0]) - 0.05, s * x) * sstep(0.2, 0.5, FR))
        abTop = BR[1] - 0.075 - (0.035 if sex == 'f' else 0)
        add('obliques', side * sstep(0.5, 0.7, torso) * sstep(HIP[1] + 0.05, HIP[1] + 0.09, y) * sstep(abTop + 0.03, abTop - 0.0, y) * sstep(0.065, 0.085, s * x) * sstep(-0.35, 0.1, FR))
        add('lats', side * sstep(0.4, 0.6, torso) * sstep(HIP[1] + 0.13, HIP[1] + 0.2, y) * sstep(SH[1] - 0.05, SH[1] - 0.1, y) * sstep(0.045, 0.07, s * x) * sstep(-0.1, 0.3, BK))
    # muscles centraux
    BRy = head['breast.L'][1]; HIPy = head['upperleg01.L'][1]; SHy = head['upperarm01.L'][1]; SHx = abs(head['upperarm01.L'][0])
    NKy = head['neck01'][1]
    abTop = BRy - 0.075 - (0.035 if sex == 'f' else 0)
    masks['abs'] = sstep(0.5, 0.7, torso) * sstep(HIPy + 0.03, HIPy + 0.07, y) * sstep(abTop + 0.01, abTop - 0.02, y) * sstep(0.08, 0.06, abs(x)) * sstep(0.35, 0.6, FR)
    masks['lowerback'] = sstep(0.5, 0.7, torso) * sstep(HIPy + 0.03, HIPy + 0.07, y) * sstep(HIPy + 0.24, HIPy + 0.18, y) * sstep(0.075, 0.055, abs(x)) * sstep(0.3, 0.6, BK)
    wid = 0.035 + 0.11 * sstep(SHy - 0.22, SHy - 0.02, y) * sstep(NKy + 0.08, SHy + 0.0, y)
    masks['traps'] = sstep(0.3, 0.5, torso + bw('neck01', 'neck02')) * sstep(SHy - 0.22, SHy - 0.16, y) * sstep(NKy + 0.07, NKy + 0.03, y) * sstep(wid, wid - 0.02, abs(x)) * sstep(0.0, 0.35, BK)
    order_m = ['chest', 'shoulders', 'biceps', 'forearms', 'abs', 'obliques', 'quads', 'calves', 'traps', 'lats', 'lowerback', 'triceps', 'glutes', 'hamstrings']
    for k in order_m: masks[k] = np.clip(smooth(masks[k], 5) * 1.25, 0, 1)
    # ---- vêtements & couleurs ----
    eye = np.zeros(NV); eye[np.unique(Fr[FEYE])] = 1
    hd = boneW['head']; HD = head['head']
    hair = sstep(0.5, 0.8, hd) * np.maximum(sstep(HD[1] + 0.105, HD[1] + 0.125, y) * 1.0, sstep(HD[2] - 0.0, HD[2] - 0.03, z) * sstep(HD[1] + 0.0, HD[1] + 0.03, y))
    if sex == 'f': hair = np.maximum(hair, sstep(0.5, 0.8, hd) * sstep(HD[2] + 0.02, HD[2] - 0.01, z) * sstep(HD[1] - 0.02, HD[1] + 0.01, y))
    hair = np.clip(smooth(hair, 2) * 1.4, 0, 1) * (1 - eye)
    legs = bw('upperleg01.L', 'upperleg01.R', 'upperleg02.L', 'upperleg02.R')
    lowT = np.minimum(seg_t(P, head['upperleg01.L'], head['lowerleg01.L']), 9)
    lowT = np.where(x > 0, seg_t(P, head['upperleg01.L'], head['lowerleg01.L']), seg_t(P, head['upperleg01.R'], head['lowerleg01.R']))
    shortsLen = 0.36 if sex == 'm' else 0.24
    shorts = sstep(HIPy + 0.11, HIPy + 0.09, y) * np.maximum(sstep(0.4, 0.2, legs + bw('lowerleg01.L', 'lowerleg01.R')) * sstep(HIPy - 0.25, HIPy - 0.15, y), sstep(shortsLen + 0.02, shortsLen, lowT))
    shorts *= 1 - sstep(0.3, 0.5, bw('lowerleg01.L', 'lowerleg01.R', 'lowerleg02.L', 'lowerleg02.R'))
    cloth = shorts
    if sex == 'f':
        bra = sstep(0.4, 0.6, torso) * sstep(BRy - 0.085, BRy - 0.07, y) * sstep(BRy + 0.075, BRy + 0.06, y) * sstep(SHx - 0.01, SHx - 0.04, abs(x))
        cloth = np.maximum(cloth, bra)
    cloth = np.clip(smooth(cloth, 1) * 1.6 - 0.3, 0, 1)
    P = P + N * (cloth * (0.0045 if True else 0))[:, None]
    # couleur de base: 0 peau, 1 tissu, 2 cheveux, 3 yeux  -> encodé en 4 canaux uint8
    BASE = np.stack([cloth, hair, eye, np.zeros(NV)], 1)
    # repères
    foot = bw('foot.L', 'toe1-1.L', 'toe2-1.L', 'toe3-1.L', 'toe4-1.L', 'toe5-1.L') > 0.3
    toe = P[foot][P[foot][:, 2].argmax()]
    LM = {'toe': (toe - head['foot.L']).tolist()}
    return P, BASE, masks, order_m, head, tail, LM

out = {'bones': [{'n': n, 'p': bidx[skel['bones'][n]['parent']] if skel['bones'][n]['parent'] else -1} for n in order]}
blobs = []
def push(arr):
    b = np.ascontiguousarray(arr).tobytes(); off = sum(len(x) for x in blobs)
    pad = (-off) % 4
    if pad: blobs.append(b'\0' * pad); off += pad
    blobs.append(b); return [off, len(b), str(arr.dtype), list(arr.shape)]
out['index'] = push(Fr.astype(np.uint16).flatten() if NV < 65536 else Fr.astype(np.uint32).flatten())
out['skinIndex'] = push(SI); out['skinWeight'] = push(SW)
for sx in ['m', 'f']:
    P, BASE, masks, mo, head, tail, LM = make(sx)
    out[sx] = {
        'pos': push(P.astype(np.float32)),
        'base': push((BASE * 255).round().astype(np.uint8)),
        'masks': {k: push((masks[k] * 255).round().astype(np.uint8)) for k in mo},
        'head': {n: [round(c, 5) for c in head[n]] for n in order},
        'tail': {n: [round(c, 5) for c in tail[n]] for n in order},
        'lm': LM,
    }
out['nv'] = int(NV)
js = json.dumps(out, separators=(',', ':')).encode()
binary = b''.join(blobs)
pack = len(js).to_bytes(4, 'little') + js + binary
gz = gzip.compress(pack, 9)
open(OUT, 'w').write(base64.b64encode(gz).decode())
print('verts', NV, 'tris', len(Fr), 'bones', len(order), 'raw', len(pack) // 1024, 'KB gz', len(gz) // 1024, 'KB')
print('L shoulder x', out['m']['head']['upperarm01.L'][0], 'nose z?', )
