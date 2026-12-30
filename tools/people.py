"""Pack Microsoft Rocketbox avatars and motion capture (MIT, (c) 2020 Microsoft) into data/people/.
  pip install bpy pillow numpy
  python3 tools/people.py ROCKETBOX_FILES_DIR data/people
ROCKETBOX_FILES_DIR holds <Avatar>/model.fbx (the *_facial.fbx) with its Textures/*_color.tga and *_normal.tga,
and anim/<m|f>_<motion>.fbx. Get them from github.com/microsoft/Microsoft-Rocketbox (Assets/Avatars, Assets/Animations).
Writes people.json (layout + textures) and people.bin (meshes and motions)."""
import base64, glob, io, json, math, os, sys
import numpy as np
from PIL import Image
import bpy
from mathutils import Vector, Matrix, Quaternion

SRC, OUT = sys.argv[1], sys.argv[2]
CHARS = {  # id: (folder, gender)
    'mb': ('Sports_Male_01', 'm'), 'mc': ('Male_Adult_09', 'm'), 'mo': ('Male_Adult_03', 'm'), 'md': ('Male_Adult_12', 'm'),
    'mw': ('Construction_Male_03', 'm'), 'fb': ('Female_Adult_03', 'f'), 'fc': ('Female_Adult_01', 'f'),
}
MOTIONS = {  # name: (file, kind)
    'idle': ('idle_neutral_01', 'loop'), 'breathe': ('idle_breathe_01', 'loop'), 'look': ('idle_look_around_01', 'loop'),
    'walk': ('walk_neutral_01', 'travel'), 'run': ('run_neutral', 'travel'), 'talk': ('gestic_talk_relaxed_01', 'loop'),
    'talk2': ('gestic_talk_neutral_01', 'loop'), 'wave': ('wave_01', 'loop'), 'cheer': ('cheer_01', 'loop'), 'clap': ('claphands_01', 'loop'),
    'sit': ('sit_chair_idle_neutral_01', 'loop'), 'work': ('work_mid', 'loop'),
}
MORPHS = {'blinkL': 'AK_09_EyeBlinkLeft', 'blinkR': 'AK_10_EyeBlinkRight', 'aa': 'AA_VI_10_aa', 'oh': 'AA_VI_13_O', 'ee': 'AA_VI_11_E',
          'pp': 'AA_VI_01_PP', 'smileL': 'AK_44_MouthSmileLeft', 'smileR': 'AK_45_MouthSmileRight', 'brow': 'AK_03_BrowInnerUp'}
FACE = ('Jaw', 'Lip', 'Tongue', 'Mouth', 'Masseter', 'Caninus', 'Cheek', 'Brow', 'Nose', 'Nub', 'Teeth', 'Hair', 'Footsteps')
C = Matrix.Rotation(-math.pi / 2, 4, 'X')                 # Blender Z-up to Y-up, facing +Z
blob = bytearray()

def put(a):
    while len(blob) % 4: blob.append(0)
    at = len(blob); blob.extend(np.ascontiguousarray(a).tobytes()); return [at, int(a.size)]

def uri(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def load(folder):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=f'{SRC}/{folder}/model.fbx')
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    mw = arm.matrix_world.copy()
    mms = [o.matrix_world.copy() for o in meshes]
    arm.animation_data_clear()
    for pb in arm.pose.bones: pb.matrix_basis = Matrix()
    for o, m in zip(meshes, mms):
        o.parent = None; o.data.transform(m, shape_keys=True); o.matrix_world = Matrix()
    arm.data.transform(mw); arm.matrix_world = Matrix()
    return arm, meshes

def character(cid, folder, gender):
    arm, meshes = load(folder)
    rest = {b.name: C @ b.matrix_local for b in arm.data.bones}
    par = {b.name: (b.parent.name if b.parent else None) for b in arm.data.bones}
    keep = [b.name for b in arm.data.bones if not any(k in b.name for k in FACE)]
    index = {n: i for i, n in enumerate(keep)}
    def kept(n):
        while n and n not in index: n = par.get(n)
        return index.get(n, index.get('Bip01 Head', 0))
    bones = []
    for n in keep:
        p = par[n]
        while p and p not in index: p = par[p]
        local = rest[p].inverted() @ rest[n] if p else rest[n]
        t, q, _ = local.decompose()
        bones.append([n.replace(' ', '_'), index[p] if p else -1, [round(v, 5) for v in t], [round(v, 6) for v in (q.x, q.y, q.z, q.w)]])
    verts, uvs, nrms, joints, weights, seen, tris, src = [], [], [], [], [], {}, {}, []
    deltas = {k: {} for k in MORPHS}
    for o in meshes:
        me = o.data
        me.calc_loop_triangles()
        groups = {g.index: g.name for g in o.vertex_groups}
        W = []
        for v in me.vertices:
            acc = {}
            for g in v.groups:
                if g.weight > 1e-4:
                    j = kept(groups[g.group]); acc[j] = acc.get(j, 0) + g.weight
            best = sorted(acc.items(), key=lambda kv: -kv[1])[:4] or [(index.get('Bip01 Head', 0), 1)]
            tot = sum(x for _, x in best)
            w = [int(round(x / tot * 255)) for _, x in best]; w[0] += 255 - sum(w)
            W.append(([j for j, _ in best] + [0] * 4)[:4] + (w + [0] * 4)[:4])
        uvl = me.uv_layers.active.data
        keys = me.shape_keys.key_blocks if me.shape_keys else None
        normals = me.corner_normals
        for t in me.loop_triangles:
            mat = me.materials[t.material_index].name.split('_', 1)[1] if me.materials else 'body'
            tri = []
            for li, vi in zip(t.loops, t.vertices):
                u = uvl[li].uv; n = Vector(normals[li].vector)
                key = (o.name, vi, round(u.x, 4), round(u.y, 4), round(n.x, 1), round(n.y, 1), round(n.z, 1), mat)
                i = seen.get(key)
                if i is None:
                    i = seen[key] = len(verts)
                    verts.append(C @ me.vertices[vi].co); nrms.append(C @ n); uvs.append((u.x, 1 - u.y))
                    joints.append(W[vi][:4]); weights.append(W[vi][4:])
                    if keys:
                        base = keys['Basis'] if 'Basis' in keys else keys[0]
                        for short, long in MORPHS.items():
                            k = next((k for k in keys if k.name == long or k.name.endswith(long)), None)
                            if k:
                                d = C @ (k.data[vi].co - base.data[vi].co)
                                if d.length > 2e-4: deltas[short][i] = d
                tri.append(i)
            tris.setdefault(mat, []).extend(tri)
    assert len(verts) < 65535
    V = np.array(verts, float); U = np.array(uvs, float)
    U -= np.floor(U.min(0) + 1e-4) if (U.min() < -.01 or U.max() > 1.01) else 0
    out = {
        'g': gender, 'bones': bones, 'n': len(verts), 'uvmax': float(np.abs(U).max()),
        'pos': put(np.round(V * 8000).astype('<i2')), 'nrm': put(np.round(np.array(nrms) * 127).astype('i1')),
        'uv': put(np.round(U * 8192).astype('<i2')), 'joints': put(np.array(joints, 'u1')), 'weights': put(np.array(weights, 'u1')),
        'groups': {m: put(np.array(t, '<u2')) for m, t in tris.items()},
        'morphs': {k: [put(np.array(sorted(d), '<u2')), put(np.round(np.array([d[i] for i in sorted(d)] or [(0, 0, 0)])[:len(d)] * 400000).clip(-32767, 32767).astype('<i2').reshape(-1, 3))] for k, d in deltas.items()},
        'hip': rest['Bip01 Pelvis'].to_translation().y, 'height': float(V[:, 1].max() - V[:, 1].min()), 'foot': float(V[:, 1].min()),
        'head': [round(v, 4) for v in rest['Bip01 Head'].to_translation()],
    }
    head = V[[i for i in range(len(V)) if joints[i][0] == index['Bip01 Head'] and weights[i][0] > 200]]
    out['skull'] = [round(float(v), 4) for v in (*head.min(0), *head.max(0))]
    tex = {}
    for mat in tris:
        def find(kind):
            f = glob.glob(f'{SRC}/{folder}/*_{mat}_{kind}.tga')
            return Image.open(f[0]) if f else None
        col = find('color') or (mat == 'opacity' and None)
        if col is None: continue
        size = {'head': 512, 'body': 1024, 'opacity': 512, 'helmet': 256, 'tools': 256}.get(mat, 512)
        col = col.convert('RGBA' if mat == 'opacity' and col.mode == 'RGBA' else 'RGB').resize((size, size), Image.LANCZOS)
        tex[mat] = uri(col, 86 if mat == 'head' else 80)
        nm = find('normal')
        if nm and mat in ('head', 'body'): tex[mat + 'N'] = uri(nm.convert('RGB').resize((512, 512), Image.LANCZOS), 82)
    out['tex'] = tex
    print(cid, folder, 'verts', len(verts), 'tris', sum(len(t) // 3 for t in tris.values()), list(tris), 'bones', len(keep), 'h %.2f' % out['height'], 'tex kB', sum(map(len, tex.values())) // 1024)
    return out

# ---------------------------------------------------------------- motions, as local rotations of the reference skeleton
def read_motion(path, scale_to):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    src = next(o for o in new if o.type == 'ARMATURE')
    act = src.animation_data.action
    f0, f1 = (int(round(x)) for x in act.frame_range)
    scale = scale_to / (src.matrix_world @ src.data.bones['Bip01 Pelvis'].head_local).z
    frames = []
    for f in range(f0, f1 + 1):
        bpy.context.scene.frame_set(f)
        W = src.matrix_world.copy()
        rot, pos = {}, {}
        for pb in src.pose.bones:
            M = W @ pb.matrix
            rot[pb.name] = M.to_quaternion().normalized(); pos[pb.name] = M.to_translation() * scale
        frames.append((rot, pos))
    for o in new: bpy.data.objects.remove(o)
    for a in list(bpy.data.actions): bpy.data.actions.remove(a)
    return frames

def heading(fr):
    lr = fr[1]['Bip01 L Thigh'] - fr[1]['Bip01 R Thigh']
    return math.atan2(Vector((lr.y, -lr.x)).x, -Vector((lr.y, -lr.x)).y)

def motions(gender, folder):
    arm, _ = load(folder)
    rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}
    par = {b.name: (b.parent.name if b.parent else None) for b in arm.data.bones}
    order = [b.name for b in arm.data.bones]
    bones = [n for n in order if not any(k in n for k in FACE + ('Eye',))]
    hip = rest['Bip01 Pelvis'].to_translation().z
    rest_min = min(rest['Bip01 L Toe0'].to_translation().z, rest['Bip01 R Toe0'].to_translation().z)
    clips = {}
    for name, (fname, kind) in MOTIONS.items():
        path = f'{SRC}/anim/{gender}_{fname}.fbx'
        if not os.path.exists(path): print('missing', path); continue
        fr = read_motion(path, hip)
        n = len(fr)
        p = [f[1]['Bip01 Pelvis'].copy() for f in fr]
        yaw0 = heading(fr[0]); vel = Vector((0, 0, 0))
        if kind == 'travel':
            d = p[-1] - p[0]; d.z = 0
            yaw0 = math.atan2(d.x, -d.y); vel = d / (n - 1)
        Q = Quaternion((0, 0, 1), -yaw0)
        origin = Vector((p[0].x, p[0].y, 0))
        mean = sum(((q - origin - vel * m) for m, q in enumerate(p[:-1])), Vector()) / (n - 1); mean.z = 0
        out_rot, out_pos, feet = {b: [] for b in bones}, [], []
        for k, (rot, pos) in enumerate(fr):
            pp = pos['Bip01 Pelvis'] - origin - vel * k
            if name != 'sit': pp -= mean if kind == 'travel' else Vector(((p[0] - origin).x, (p[0] - origin).y, 0))
            pp = Q @ pp
            if name == 'sit': pp = Vector((pp.x - (Q @ mean).x, pp.y - (Q @ mean).y, pp.z))
            pose = {}
            for b in order:
                pb = par[b]
                pre = (pose[pb] @ (rest[pb].inverted() @ rest[b])) if pb else rest[b]
                if b in out_rot and b in rot:
                    loc = pp if b == 'Bip01 Pelvis' else pre.to_translation()
                    M = Matrix.LocRotScale(loc, Q @ rot[b], None)
                else:
                    M = pre
                pose[b] = M
            feet.append(min(pose[t].translation.z for t in ('Bip01 L Toe0', 'Bip01 R Toe0', 'Bip01 L Foot', 'Bip01 R Foot')))
            for b in bones:
                pb = par[b]
                local = (pose[pb].inverted() @ pose[b]) if pb else (C @ pose[b])
                q = local.to_quaternion().normalized()
                if out_rot[b] and q.dot(out_rot[b][-1]) < 0: q.negate()
                out_rot[b].append(q)
            out_pos.append(C @ pose['Bip01 Pelvis'].translation)
        if name != 'sit':
            lift = rest_min - float(np.percentile(feet, 15))
            for q in out_pos: q.y += lift
        step = 1 if name in ('walk', 'run') else 3
        if n > 260 and step > 1: n = 241                   # long idles: 8 seconds is enough
        idx = list(range(0, n, step))
        if idx[-1] != n - 1: idx.append(n - 1)
        meta = {'fps': 30, 'n': n, 'step': step, 'frames': len(idx), 'speed': vel.length * 30 / hip, 'rot': {}}
        meta['pos'] = put((np.array([[*out_pos[k]] for k in idx]) / hip).astype('<f4'))
        for b in bones:
            a = np.array([[out_rot[b][k].x, out_rot[b][k].y, out_rot[b][k].z, out_rot[b][k].w] for k in idx])
            if np.abs(a - a[0]).max() < .004: a = a[:1]
            meta['rot'][b.replace(' ', '_')] = put(np.round(a * 32767).astype('<i2'))
        clips[name] = meta
        print(gender, name, n, 'speed %.2f m/s' % (vel.length * 30), 'pelvis y', round(out_pos[0].y, 2))
    return clips

os.makedirs(OUT, exist_ok=True)
data = {'licence': 'Microsoft Rocketbox avatars and animations, MIT License, (c) 2020 Microsoft', 'chars': {}, 'clips': {}}
for cid, (folder, g) in CHARS.items(): data['chars'][cid] = character(cid, folder, g)
data['clips']['m'] = motions('m', 'Sports_Male_01')
data['clips']['f'] = motions('f', 'Female_Adult_01')
open(f'{OUT}/people.bin', 'wb').write(blob)
json.dump(data, open(f'{OUT}/people.json', 'w'), separators=(',', ':'))
print('bin MB %.2f json MB %.2f' % (len(blob) / 1e6, os.path.getsize(f'{OUT}/people.json') / 1e6))
