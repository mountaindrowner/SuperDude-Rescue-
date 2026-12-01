# Rig + animate the Tripo scientist (Danny) for Main Street 3D.
# in: simplified GLB (T-pose, faces +X, Y-up)   out: rigged GLB with idle / walk / run
import bpy, sys, math, mathutils
from mathutils import Vector, Matrix, Quaternion
src, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
me_ob = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
for o in list(bpy.context.scene.objects):
    if o is not me_ob and o.type != 'MESH': bpy.data.objects.remove(o)
# face -Y, feet on z = 0, height 1.0
bpy.context.view_layer.objects.active = me_ob; me_ob.select_set(True)
# bake the object's transform into the vertices, then turn it to face -Y
me_ob.data.transform(me_ob.matrix_world); me_ob.parent = None; me_ob.matrix_world = Matrix.Identity(4)
me_ob.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'Z'))
me_ob.data.update()
_P = [v.co for v in me_ob.data.vertices]
print('after turn: x', round(min(p.x for p in _P), 3), round(max(p.x for p in _P), 3), 'y', round(min(p.y for p in _P), 3), round(max(p.y for p in _P), 3))
P = [v.co for v in me_ob.data.vertices]
zmin = min(p.z for p in P); H = max(p.z for p in P) - zmin
cy = sum(p.y for p in P if 0.4 * H < p.z - zmin < 0.6 * H) / max(1, len([1 for p in P if 0.4 * H < p.z - zmin < 0.6 * H]))
for v in me_ob.data.vertices: v.co = Vector(((v.co.x) / H, (v.co.y - cy) / H, (v.co.z - zmin) / H))
print('height was', H, 'centre y', cy)

# ---- the skeleton (normalised units, character faces -Y, his LEFT is +X) ----
J = {
  'hips': (0, 0, 0.42), 'spine': (0, 0, 0.50), 'chest': (0, 0, 0.60), 'neck': (0, 0, 0.735), 'head': (0, 0, 0.77), 'head_end': (0, 0, 1.0),
}
for s, sx in (('L', 1), ('R', -1)):
    J['thigh.' + s] = (sx * 0.065, 0, 0.40); J['shin.' + s] = (sx * 0.07, -0.005, 0.22); J['foot.' + s] = (sx * 0.075, 0.0, 0.055)
    J['toe.' + s] = (sx * 0.08, -0.13, 0.02)
    J['shoulder.' + s] = (sx * 0.06, 0, 0.665); J['upperarm.' + s] = (sx * 0.12, 0, 0.665); J['forearm.' + s] = (sx * 0.29, 0, 0.665)
    J['hand.' + s] = (sx * 0.42, 0, 0.665); J['hand_end.' + s] = (sx * 0.49, 0, 0.665)
# the side/depth positions above were measured on the 0.878-tall raw model: scale them to height 1
_k = 1 / H
for _n in J: J[_n] = (J[_n][0] * _k, J[_n][1] * _k, J[_n][2])
arm_data = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('DannyRig', arm_data)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones
def bone(name, a, b, parent=None, conn=False):
    x = eb.new(name); x.head = Vector(J[a]); x.tail = Vector(J[b])
    if parent: x.parent = eb[parent]; x.use_connect = conn
    return x
bone('hips', 'hips', 'spine'); bone('spine', 'spine', 'chest', 'hips', True); bone('chest', 'chest', 'neck', 'spine', True)
bone('neck', 'neck', 'head', 'chest', True); bone('head', 'head', 'head_end', 'neck', True)
for s in ('L', 'R'):
    bone('thigh.' + s, 'thigh.' + s, 'shin.' + s, 'hips'); bone('shin.' + s, 'shin.' + s, 'foot.' + s, 'thigh.' + s, True)
    bone('foot.' + s, 'foot.' + s, 'toe.' + s, 'shin.' + s, True)
    bone('shoulder.' + s, 'shoulder.' + s, 'upperarm.' + s, 'chest'); bone('upperarm.' + s, 'upperarm.' + s, 'forearm.' + s, 'shoulder.' + s, True)
    bone('forearm.' + s, 'forearm.' + s, 'hand.' + s, 'upperarm.' + s, True); bone('hand.' + s, 'hand.' + s, 'hand_end.' + s, 'forearm.' + s, True)
# roll: every bone's local Z points forward (-Y) so bends are predictable
for b in eb: b.align_roll(Vector((0, -1, 0)))
bpy.ops.object.mode_set(mode='OBJECT')

# ---- skin: automatic (bone heat) weights, envelope fallback ----
bpy.ops.object.select_all(action='DESELECT')
me_ob.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
try:
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
except Exception as e:
    print('AUTO failed', e); bpy.ops.object.parent_set(type='ARMATURE_ENVELOPE')
groups = {g.index: g.name for g in me_ob.vertex_groups}
unw = sum(1 for v in me_ob.data.vertices if not any(g.weight > 0.01 for g in v.groups))
print('vertex groups', len(groups), 'unweighted verts', unw, 'of', len(me_ob.data.vertices))
if unw > 0:
    # nearest-bone fallback for whatever heat missed
    bones = rig.data.bones
    for v in me_ob.data.vertices:
        if any(g.weight > 0.01 for g in v.groups): continue
        best, bd = None, 1e9
        for b in bones:
            a, c = b.head_local, b.tail_local; ab = c - a; t = max(0, min(1, (v.co - a).dot(ab) / max(1e-9, ab.length_squared)))
            d = (v.co - (a + ab * t)).length
            if d < bd: bd, best = d, b.name
        me_ob.vertex_groups[best].add([v.index], 1.0, 'REPLACE')
    print('filled by nearest bone')

# ---- animation helpers: rotations given in ARMATURE space about the bone head ----
pbs = rig.pose.bones
for pb in pbs: pb.rotation_mode = 'QUATERNION'
def rot_local(name, q_arm):
    M = rig.data.bones[name].matrix_local.to_3x3()
    return (M.inverted() @ q_arm.to_matrix() @ M).to_quaternion()
def RX(a): return Quaternion((1, 0, 0), math.radians(a))
def RY(a): return Quaternion((0, 1, 0), math.radians(a))
def RZ(a): return Quaternion((0, 0, 1), math.radians(a))
DOWN = 74          # T-pose arms -> by the sides
def key_pose(frame, pose, hips_z=0.0):
    for pb in pbs:
        q = pose.get(pb.name, Quaternion())
        pb.rotation_quaternion = rot_local(pb.name, q)
        pb.keyframe_insert('rotation_quaternion', frame=frame)
    pbs['hips'].location = Vector((0, hips_z, 0))    # local Y = up the hips bone
    pbs['hips'].keyframe_insert('location', frame=frame)
def arms(sw_l, sw_r, bend):
    # arms hang (Ry), swing fore/aft (Rx); forearms bend forward a little
    return {'upperarm.L': RX(sw_l) @ RY(DOWN), 'upperarm.R': RX(sw_r) @ RY(-DOWN),
            'forearm.L': RX(-bend), 'forearm.R': RX(-bend)}
def make_action(name, frames, fn):
    act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
    for f in range(frames + 1):
        pose, hz = fn(f / frames * 2 * math.pi)
        key_pose(f, pose, hz)
    act.use_fake_user = True
    trk = rig.animation_data.nla_tracks.new(); trk.name = name; trk.strips.new(name, 0, act)
    rig.animation_data.action = None
def walk(t, A=26, K=40, AS=18, bob=0.012, lean=3):
    s = math.sin(t); c = math.cos(t)
    pose = {'thigh.L': RX(-A * s), 'thigh.R': RX(A * s),
            'shin.L': RX(K * max(0, math.sin(t + 1.4))), 'shin.R': RX(K * max(0, math.sin(t + 1.4 + math.pi))),
            'foot.L': RX(-8 * s), 'foot.R': RX(8 * s),
            'spine': RX(lean) @ RZ(4 * s), 'chest': RZ(-6 * s), 'head': RZ(3 * s)}
    pose.update(arms(AS * s, -AS * s, 12))
    return pose, -bob * abs(c)
def run(t): return walk(t, A=40, K=75, AS=38, bob=0.03, lean=12)
def idle(t):
    pose = {'chest': RX(-1.5 * math.sin(t)), 'head': RX(1.5 * math.sin(t + 0.6)), 'spine': RZ(1 * math.sin(t))}
    pose.update(arms(2 * math.sin(t), -2 * math.sin(t), 8))
    return pose, 0.004 * math.sin(t)
make_action('idle', 48, idle)
make_action('walk', 24, walk)
make_action('run', 16, run)
bpy.context.scene.render.fps = 24

# keep only the base colour texture (small, and it matches our flat low-poly style)
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt = m.node_tree; bsdf = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']
    if not bsdf: continue
    b = bsdf[0]
    for inp in ('Normal', 'Metallic', 'Roughness'):
        for l in list(b.inputs[inp].links): nt.links.remove(l)
    b.inputs['Metallic'].default_value = 0.0; b.inputs['Roughness'].default_value = 0.9
for o in bpy.context.scene.objects: o.select_set(o in (me_ob, rig))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=True,
    export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_jpeg_quality=85, export_yup=True)
print('EXPORTED', out)
