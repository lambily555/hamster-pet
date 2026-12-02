"""Bind the CC0 Mint hamster and export conservative, reusable GLB animation clips.
Run from the project root. The original downloaded model is kept untouched.
"""
import json, math, struct, sys
from pathlib import Path

profile = sys.argv[1] if len(sys.argv) > 1 else 'mint'
if profile not in ('mint', 'sketchfab'):
    raise SystemExit('Expected mint or sketchfab')
sketch = profile == 'sketchfab'
source = Path('模型源文件/sketchfab-hamster/hamster-optimized.glb' if sketch else 'assets/models/mint-hamster/hamster.glb')
data = source.read_bytes()
json_size = struct.unpack_from('<I', data, 12)[0]
g = json.loads(data[20:20 + json_size])
bin_start = 20 + json_size
blob = bytearray(data[bin_start + 8:bin_start + 8 + struct.unpack_from('<I', data, bin_start)[0]])

def accessor(values, kind, component=5126, bounds=False):
    width = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[kind]
    while len(blob) % 4:
        blob.append(0)
    offset = len(blob)
    flat = [v for row in values for v in row] if width > 1 else values
    blob.extend(struct.pack('<' + ('f' if component == 5126 else 'H') * len(flat), *flat))
    view = len(g['bufferViews'])
    g['bufferViews'].append({'buffer': 0, 'byteOffset': offset, 'byteLength': len(blob) - offset})
    a = {'bufferView': view, 'componentType': component, 'count': len(values), 'type': kind}
    if bounds:
        a['min'], a['max'] = [min(values)], [max(values)]
    g['accessors'].append(a)
    return len(g['accessors']) - 1

def smooth(a, b, v):
    t = max(0, min(1, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)

# Bone positions are in the source model's coordinate system (front is +Z).
bones = [('Root', None, (0, -.86, 0)),
         ('Torso', 0, (0, -.45, 0)), ('Head', 1, (0, .12, 0)),
         ('LeftArm', 1, (.46, -.02, .20)), ('RightArm', 1, (-.46, -.02, .20)),
         ('LeftFoot', 0, (.35, -.80, .10)), ('RightFoot', 0, (-.35, -.80, .10)),
         ('Tail', 0, (0, -.68, -.40))]
if sketch:
    bones[2] = ('Head', 1, (0, .16, .08))
    bones[3] = ('LeftArm', 1, (.30, .02, .20))
    bones[4] = ('RightArm', 1, (-.30, .02, .20))
    bones[5] = ('LeftFoot', 0, (.30, -.80, .08))
    bones[6] = ('RightFoot', 0, (-.30, -.80, .08))
# Each foot now sits under independent hip and shin joints.
for foot, hip, shin in [(5, 8, 9), (6, 10, 11)]:
    name, _, (x, y, z) = bones[foot]
    side = name[:-4]
    bones[foot] = (name, shin, (x, y, z))
    bones.extend([(side + 'Hip', 0, (x * .81, y + .22, z - .06)),
                  (side + 'Shin', hip, (x * .94, y + .10, z - .025))])
bone_offset = len(g['nodes'])
for i, (name, parent, pos) in enumerate(bones):
    origin = bones[parent][2] if parent is not None else (0, 0, 0)
    g['nodes'].append({'name': name, 'translation': [pos[k] - origin[k] for k in range(3)]})
for i, (_, parent, _) in enumerate(bones):
    if parent is not None:
        g['nodes'][parent + bone_offset].setdefault('children', []).append(i + bone_offset)
g['scenes'][g.get('scene', 0)]['nodes'].append(bone_offset)
matrices = []
for _, _, (x, y, z) in bones:
    matrices.append([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1])
g['skins'] = [{'name': profile + 'HamsterRig', 'joints': list(range(bone_offset, len(bones) + bone_offset)),
               'skeleton': bone_offset, 'inverseBindMatrices': accessor(matrices, 'MAT4')}]
g['nodes'][0]['skin'] = 0
p = g['meshes'][0]['primitives'][0]
a = g['accessors'][p['attributes']['POSITION']]
v = g['bufferViews'][a['bufferView']]
offset = v.get('byteOffset', 0) + a.get('byteOffset', 0)
weights, joints = [], []
for i in range(a['count']):
    x, y, z = struct.unpack_from('<fff', blob, offset + i * v.get('byteStride', 12))
    head = smooth(-.04, .23, y)
    foot = (1 - smooth(-.84, -.70, y)) * smooth(.16, .28, abs(x)) * smooth(-.18, .08, z)
    tail = (1 - smooth(-.57, -.32, z)) * (1 - smooth(-.55, -.40, y))
    arm = smooth(.035, .16, abs(x)) * smooth(.18, .37, z) * smooth(-.64, -.48, y) * (1 - smooth(-.06, .10, y))
    leg = (1 - smooth(-.72, -.55, y)) * smooth(.12, .26, abs(x)) * smooth(-.26, -.04, z)
    shin = 1 - smooth(-.77, -.66, y)
    leg *= 1 - foot
    parts = [(2, head), (5 if x > 0 else 6, foot),
             (9 if x > 0 else 11, leg * shin), (8 if x > 0 else 10, leg * (1-shin)), (7, tail), (3 if x > 0 else 4, arm)]
    # Keep four influences per vertex and a smooth connection to the body.
    parts = [(j, w) for j, w in parts if w > 0]
    parts.append((1, max(.0, 1 - sum(w for _, w in parts))))
    parts = sorted(parts, key=lambda item: item[1], reverse=True)[:4]
    total = sum(w for _, w in parts)
    joints.append([j for j, _ in parts] + [0] * (4 - len(parts)))
    weights.append([w / total for _, w in parts] + [0] * (4 - len(parts)))
p['attributes']['JOINTS_0'] = accessor(joints, 'VEC4', 5123)
p['attributes']['WEIGHTS_0'] = accessor(weights, 'VEC4')

def quat(x=0, y=0, z=0):
    # XYZ intrinsic Euler rotation.
    a, b, c = x/2, y/2, z/2
    sx,cx,sy,cy,sz,cz = math.sin(a),math.cos(a),math.sin(b),math.cos(b),math.sin(c),math.cos(c)
    return [sx*cy*cz+cx*sy*sz, cx*sy*cz-sx*cy*sz, cx*cy*sz+sx*sy*cz, cx*cy*cz-sx*sy*sz]

def clip(name, seconds, tracks):
    times = [seconds*i/40 for i in range(41)]
    inp = accessor(times, 'SCALAR', bounds=True)
    animation = {'name': name, 'samplers': [], 'channels': []}
    for bone, path, fn in tracks:
        output = accessor([fn(t / seconds) for t in times], 'VEC4' if path == 'rotation' else 'VEC3')
        animation['channels'].append({'sampler': len(animation['samplers']), 'target': {'node': bone + bone_offset, 'path': path}})
        animation['samplers'].append({'input': inp, 'output': output, 'interpolation': 'LINEAR'})
    g.setdefault('animations', []).append(animation)

wave = lambda t: math.sin(t * math.tau)
clip('Idle', 3, [(1, 'rotation', lambda t: quat(x=.012*wave(t))), (2, 'rotation', lambda t: quat(y=.035*wave(t))), (3, 'rotation', lambda t: quat(z=.018*wave(t))), (4, 'rotation', lambda t: quat(z=-.018*wave(t)))])
def stride(hip, sign, t):
    phase = t * math.tau * sign
    if sign < 0:
        phase = t * math.tau + math.pi
    rest = [bones[hip][2][i] - bones[0][2][i] for i in range(3)]
    rest[2] += .122 * math.sin(phase)
    rest[1] += .075 * max(0, math.cos(phase))
    return rest

clip('Walk', .68, [
    (8, 'translation', lambda t: stride(8, 1, t)),
    (10, 'translation', lambda t: stride(10, -1, t)),
    (9, 'rotation', lambda t: quat(x=-.29*max(0, math.cos(t*math.tau)))),
    (11, 'rotation', lambda t: quat(x=-.29*max(0, -math.cos(t*math.tau)))),
    (5, 'rotation', lambda t: quat(x=.19*wave(t))),
    (6, 'rotation', lambda t: quat(x=-.19*wave(t))),
    (3, 'rotation', lambda t: quat(x=-.16*wave(t))),
    (4, 'rotation', lambda t: quat(x=.16*wave(t))),
    (1, 'rotation', lambda t: quat(z=.012*wave(t))),
])
clip('Sit', 2.8, [(1, 'rotation', lambda t: quat(x=-.06)), (5, 'rotation', lambda t: quat(x=-.24)), (6, 'rotation', lambda t: quat(x=-.24)), (2, 'rotation', lambda t: quat(x=.04+.01*wave(t)))])
clip('Sleep', 3.5, [(0, 'rotation', lambda t: quat(z=math.pi/2)), (0, 'translation', lambda t: [.86, -.44 if sketch else -.31, 0]), (1, 'rotation', lambda t: quat(x=.012*wave(t))), (2, 'rotation', lambda t: quat(x=.12))])
clip('Wave', 1.6, [(3, 'rotation', lambda t: quat(x=-.18-.06*wave(t), z=.025)), (2, 'rotation', lambda t: quat(z=-.04))])
g['asset'].setdefault('extras', {}).update({'source': 'https://sketchfab.com/3d-models/hamster-e9b90769611e41cdb28476d9f0284ff5' if sketch else 'https://mint.gg/free-3d-models/pet-hamster', 'license': 'CC-BY-4.0' if sketch else 'CC0-1.0', 'rig': 'Project-added twelve-bone skin and five basic animation clips; no facial animation.'})
g['buffers'][0]['byteLength'] = len(blob)
encoded = json.dumps(g, separators=(',', ':')).encode()
encoded += b' ' * ((-len(encoded)) % 4)
blob.extend(b'\0' * ((-len(blob)) % 4))
result = struct.pack('<III', 0x46546c67, 2, 28 + len(encoded) + len(blob)) + struct.pack('<II', len(encoded), 0x4e4f534a) + encoded + struct.pack('<II', len(blob), 0x004e4942) + blob
out = Path('assets/models/sketchfab-hamster/hamster-rigged.glb') if sketch else source.with_name('hamster-rigged.glb')
out.write_bytes(result)
print(f'{out}: {len(bones)} bones, {len(g["animations"])} animation clips, {len(weights)} weighted vertices')



