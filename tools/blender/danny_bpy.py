"""Super Dude Danny, low-poly, built in Blender (bpy) and exported as jointed
parts for the 3D build (assets/art3d/danny_sculpt.js).
Blender: Z up, Danny faces -Y. Export maps (x, y, z) -> (x, z, -y) so he faces
+Z in Babylon, flips winding (handedness) and stores each part relative to
its joint (hip centre, neck, shoulders, hips).
  python danny_bpy.py OUT.js [decimate_ratio]
"""
import sys, math, json
import bpy, bmesh
from mathutils import Vector, Matrix

OUT = sys.argv[1] if len(sys.argv) > 1 else 'danny_sculpt.js'
DEC = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5

bpy.ops.wm.read_factory_settings(use_empty=True)
C = {'coat': '#eef3f6', 'coatS': '#b9c6d0', 'shirt': '#1b1f2b', 'jeans': '#385277', 'cap': '#24365a',
     'skin': '#f0b078', 'hair': '#4a2a14', 'shoe': '#3f2512', 'frame': '#111318', 'lens': '#bfe9ff',
     'gun': '#6d6a8e', 'glow': '#35d0ff', 'mouth': '#7a3b2a', 'eye': '#1b1f2b'}
L, T = 0.5, 0.5                      # leg length, torso height (same skeleton as the code kit)
HIP_Z = L
NECK = (0, 0, HIP_Z + T + 0.02)
SH_X, SH_Z = 0.25, HIP_Z + T - 0.06
HIPS = [(-0.09, 0, HIP_Z), (0.09, 0, HIP_Z)]
parts = {'torso': [], 'head': [], 'armL': [], 'armR': [], 'leg': []}

def tag(obj, part, col, facet=False):
    obj['part'] = part; obj['col'] = col; obj['facet'] = facet
    parts[part].append(obj)
    return obj

def active():
    return bpy.context.view_layer.objects.active

def sphere(r, loc, segs=8, rings=6, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc)
    o = active(); o.scale = scale; return o

def cube(size, loc, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = active(); o.scale = size
    if bevel:
        m = o.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 1
    return o

def cyl(r, depth, loc, rot=(0, 0, 0), verts=8, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    return active()

def torus(R, r, loc, rot):
    bpy.ops.mesh.primitive_torus_add(major_segments=8, minor_segments=4, major_radius=R, minor_radius=r, location=loc, rotation=rot)
    return active()

def skin(points, radii, name):
    """a skin-modifier limb: a chain of verts with (rx, ry) radii"""
    me = bpy.data.meshes.new(name)
    edges = [(i, i + 1) for i in range(len(points) - 1)]
    me.from_pydata(points, edges, [])
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('skin', 'SKIN')
    sv = me.skin_vertices[0].data
    for i, r in enumerate(radii):
        sv[i].radius = r
    sv[0].use_root = True
    return o

def cut(o, keep):
    """delete faces whose centre fails keep(center) - for open coats, hair shells"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    dead = [f for f in bm.faces if not keep(o.matrix_world @ f.calc_center_median())]
    bmesh.ops.delete(bm, geom=dead, context='FACES')
    bm.to_mesh(o.data); bm.free()

# ---------------- legs (built once at the left hip, exported for both) -------
hx, hy, hz = HIPS[0]
tag(skin([(hx, 0, hz), (hx, -0.015, hz - 0.23), (hx, 0, 0.08)], [(0.08, 0.075), (0.065, 0.065), (0.056, 0.056)], 'leg'), 'leg', 'jeans', True)
tag(cube((0.12, 0.2, 0.08), (hx, -0.035, 0.04), bevel=0.02), 'leg', 'shoe')
tag(cube((0.125, 0.04, 0.03), (hx, -0.14, 0.065)), 'leg', 'coatS')

# ---------------- torso: shirt + open flaring lab coat ------------------------
tag(skin([(0, 0, HIP_Z - 0.02), (0, 0, HIP_Z + 0.24), (0, 0, HIP_Z + T - 0.02)],
         [(0.15, 0.1), (0.155, 0.1), (0.17, 0.105)], 'chest'), 'torso', 'shirt', True)
coat = cyl(0.25, T + 0.2, (0, 0, HIP_Z + T / 2 - 0.08), verts=10, r2=0.195)
coat.scale = (1, 0.68, 1)
bpy.context.view_layer.update()
cut(coat, lambda c: not (c.y < -0.05 and abs(c.x) < 0.09 and c.z > HIP_Z - 0.2))   # open front
cut(coat, lambda c: abs(c.z - (HIP_Z + T / 2 - 0.08)) < (T + 0.2) / 2 - 0.001)      # no caps
m = coat.modifiers.new('sol', 'SOLIDIFY'); m.thickness = 0.02
tag(coat, 'torso', 'coat')
for sd in (-1, 1):
    tag(cube((0.07, 0.03, 0.17), (sd * 0.08, -0.135, HIP_Z + T - 0.08), rot=(0, sd * 0.35, 0)), 'torso', 'coatS')  # lapels
    tag(cube((0.07, 0.02, 0.06), (sd * 0.15, -0.135, HIP_Z + T * 0.4)), 'torso', 'coatS')                       # pockets
tag(cube((0.06, 0.02, 0.05), (0.14, -0.15, HIP_Z + T * 0.72)), 'torso', 'glow')                                  # badge

# ---------------- head ---------------------------------------------------------
nx, ny, nz = NECK
HC = (0, 0, nz + 0.2)
tag(cyl(0.05, 0.1, (0, 0, nz + 0.04), verts=6), 'head', 'skin')
tag(sphere(0.16, HC, 10, 7, (1, 0.96, 1.06)), 'head', 'skin', True)
tag(cyl(0.025, 0.05, (0, -0.165, HC[2] - 0.01), rot=(math.pi / 2, 0, 0), verts=5, r2=0.0), 'head', 'skin')   # nose
for sd in (-1, 1):
    tag(sphere(0.035, (sd * 0.16, 0, HC[2]), 6, 4, (0.6, 1, 1.2)), 'head', 'skin')                             # ears
    tag(torus(0.045, 0.011, (sd * 0.065, -0.152, HC[2] + 0.02), (math.pi / 2, 0, 0)), 'head', 'frame')         # glasses
    tag(cyl(0.04, 0.008, (sd * 0.065, -0.15, HC[2] + 0.02), rot=(math.pi / 2, 0, 0), verts=8), 'head', 'lens')
    tag(cube((0.025, 0.01, 0.03), (sd * 0.062, -0.157, HC[2] + 0.017)), 'head', 'eye')
tag(cube((0.04, 0.012, 0.012), (0, -0.16, HC[2] + 0.03)), 'head', 'frame')                                         # bridge
tag(cube((0.08, 0.015, 0.018), (0.01, -0.152, HC[2] - 0.075), rot=(0, 0.15, 0)), 'head', 'mouth')                 # grin
hair = sphere(0.168, (0, 0.012, HC[2] + 0.012), 10, 7, (1.02, 0.98, 1.06))
bpy.context.view_layer.update()
cut(hair, lambda c: (c.y > 0.02 and c.z > HC[2] - 0.13) or (c.z > HC[2] + 0.05 and c.y > -0.11))          # back + top, no beard
tag(hair, 'head', 'hair')
cap = sphere(0.172, (0, 0.005, HC[2] + 0.035), 10, 7, (1.03, 1.0, 0.9))
bpy.context.view_layer.update()
cut(cap, lambda c: c.z > HC[2] + 0.06)                                                                           # dome only
tag(cap, 'head', 'cap')
tag(cyl(0.11, 0.02, (0, 0.17, HC[2] + 0.06), verts=8), 'head', 'cap').scale = (1, 0.75, 1)                       # brim, out the BACK
tag(cube((0.035, 0.035, 0.03), (0, 0, HC[2] + 0.17)), 'head', 'coatS')                                           # button

# ---------------- arms --------------------------------------------------------
for name, sd in (('armL', -1), ('armR', 1)):
    sx = sd * SH_X
    tag(skin([(sx, 0, SH_Z), (sx + sd * 0.01, 0.01, SH_Z - 0.2), (sx + sd * 0.005, -0.01, SH_Z - 0.37)],
             [(0.068, 0.07), (0.06, 0.06), (0.06, 0.06)], name), name, 'coat', True)
    tag(cyl(0.064, 0.05, (sx + sd * 0.005, -0.01, SH_Z - 0.36), verts=8), name, 'coatS')                         # cuff
    tag(sphere(0.05, (sx + sd * 0.005, -0.01, SH_Z - 0.43), 6, 4), name, 'skin', True)                           # hand
    if sd > 0:
        tag(cube((0.06, 0.08, 0.2), (sx, -0.03, SH_Z - 0.52), bevel=0.01), name, 'gun')                           # ray gun
        tag(cyl(0.035, 0.06, (sx, -0.03, SH_Z - 0.64), verts=8), name, 'glow')
        tag(cube((0.045, 0.06, 0.08), (sx, 0.04, SH_Z - 0.45)), name, 'frame')                                    # grip

# ---------------- facet pass + export -------------------------------------------
dg = bpy.context.evaluated_depsgraph_get()
for objs in parts.values():
    for o in objs:
        if o.get('facet'):
            s = o.modifiers.new('sub', 'SUBSURF'); s.levels = 1; s.render_levels = 1
            d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = DEC
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()

JOINT = {'torso': (0, 0, HIP_Z), 'head': NECK, 'armL': (-SH_X, 0, SH_Z), 'armR': (SH_X, 0, SH_Z), 'leg': HIPS[0]}
pal = list(C.keys())
out = {'parts': {}, 'pal': [C[k] for k in pal]}
tris_total = 0
for pname, objs in parts.items():
    jx, jy, jz = JOINT[pname]
    P, K = [], []
    for o in objs:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        mw = o.matrix_world
        ci = pal.index(o['col'])
        for tri in me.loop_triangles:
            vs = [mw @ me.vertices[i].co for i in tri.vertices]
            vs = [vs[0], vs[2], vs[1]]                         # flip winding (handedness)
            for v in vs:
                P += [round(v.x - jx, 4), round(v.z - jz, 4), round(-(v.y - jy), 4)]
            K.append(ci)
        ev.to_mesh_clear()
    out['parts'][pname] = {'p': P, 'c': K}
    tris_total += len(K) * (2 if pname == 'leg' else 1)
# skeleton in Babylon coords, relative to the hip centre
out['hipY'] = HIP_Z
out['hips'] = [[-0.09, 0, 0], [0.09, 0, 0]]
out['neck'] = [0, NECK[2] - HIP_Z, 0]
out['shoulders'] = [[-SH_X, SH_Z - HIP_Z, 0], [SH_X, SH_Z - HIP_Z, 0]]
out['h'] = HC[2] + 0.2
out['tris'] = tris_total
js = ('// danny_sculpt.js - GENERATED by Blender (bpy) from the scratch script\n'
      '// danny_bpy.py: low-poly Super Dude Danny as jointed parts (positions\n'
      '// relative to each joint, Babylon axes; c = palette index per triangle).\n'
      'window.PC = window.PC || {};\nPC.DANNY_SCULPT = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
print('tris', tris_total, 'bytes', len(js))
