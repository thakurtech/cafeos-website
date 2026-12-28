"""The small cafe visitors explore at /start: the shapes. Units are metres, x to the right, y to the back, z up.
Every face carries a paint from PAINT. The website gives the paints their colours, so the cafe can wear any of the six."""
import math, random
import bpy, bmesh
from mathutils import Matrix, Euler, Vector

PAINT = dict(wall="#f4ece0", pale="#f8b79a", main="#d2400d", deep="#a93209", wood="#c98f58", dark="#8a5630", steel="#ccd3d1", ink="#232b28", leaf="#2f7a4b", lime="#78a95c", pot="#c4683f", paper="#fffdf8", tile="#f7f0e3", grout="#ddcfbb",
             cream="#f3dfba", coffee="#5a3420", pink="#f0a3b2", sun="#ffbf42", street="#7f8884", path="#cfc9bd", bulb="#fff0c8", screen="#ffffff", red="#cf3a2a", blue="#5b8fc7", neon="#ffd9c4", glass="#bcd8e2")
NAMES = list(PAINT)
B = bmesh.new()
W = [Matrix.Identity(4)]
GLOWS = []  # every bulb, for the soft light around it
F0, F1, F2 = 0.21, 4.01, 7.09
random.seed(7)


class at:
    """Everything made inside stands in this place."""
    def __init__(s, x=0, y=0, z=0, rz=0): s.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rz), 4, "Z")
    def __enter__(s): W.append(W[-1] @ s.m)
    def __exit__(s, *a): W.pop()


def add(bm, paint, p=(0, 0, 0), rot=(0, 0, 0)):
    i = NAMES.index(paint)
    for f in bm.faces: f.material_index = i; f.smooth = True
    bm.transform(W[-1] @ Matrix.Translation(p) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4())
    me = bpy.data.meshes.new("t"); bm.to_mesh(me); B.from_mesh(me); bpy.data.meshes.remove(me); bm.free()


def box(w, d, h, p, paint, r=0.03, s=1, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts); r = min(r, w * 0.48, d * 0.48, h * 0.48)
    if r > 0.002: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, offset_type="OFFSET", segments=s, profile=0.5, affect="EDGES", clamp_overlap=True)
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts); add(bm, paint, p, rot)


def lathe(pts, p, paint, n=20, rot=(0, 0, 0)):
    bm = bmesh.new(); rings = []
    for r, z in pts: rings.append([bm.verts.new((0, 0, z))] if r < 1e-5 else [bm.verts.new((r * math.cos(math.tau * i / n), r * math.sin(math.tau * i / n), z)) for i in range(n)])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; q = [a[0], b[j], b[i]] if len(a) == 1 and len(b) > 1 else [a[i], a[j], b[0]] if len(b) == 1 and len(a) > 1 else [a[i], a[j], b[j], b[i]]
            if len(set(q)) > 2: bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); add(bm, paint, p, rot)


def cyl(r, h, p, paint, r2=None, n=20, b=0.015, rot=(0, 0, 0)):
    t = r if r2 is None else r2; b = min(b, r * 0.45, t * 0.45, h * 0.45)
    lathe([(0, 0), (r - b, 0), (r - b * 0.3, b * 0.3), (r, b), (t, h - b), (t - b * 0.3, h - b * 0.3), (t - b, h), (0, h)], p, paint, n, rot)


def ball(r, p, paint, sc=(1, 1, 1), u=14, v=9, rot=(0, 0, 0)):
    if paint == "bulb": GLOWS.append([*(W[-1] @ Vector(p)), r])
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r); bmesh.ops.scale(bm, vec=sc, verts=bm.verts); add(bm, paint, p, rot)


def curve(pts, k=6):
    P = [Vector(q) for q in pts]; o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for j in range(k): t = j / k; o.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]


def tube(pts, r, paint, n=6, k=0):
    P = curve(pts, k) if k else [Vector(q) for q in pts]; bm = bmesh.new(); rings = []; up = None
    for i, q in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); up = (up - d * up.dot(d)).normalized() if up is not None and (up - d * up.dot(d)).length > 1e-4 else d.orthogonal().normalized(); s = d.cross(up)
        rings.append([bm.verts.new(q + (up * math.cos(math.tau * i2 / n) + s * math.sin(math.tau * i2 / n)) * r) for i2 in range(n)])
    for a, b in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]])
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); add(bm, paint)


# ---- things that appear more than once
def cup(x, y, z, paint="paper", fill="coffee", s=1.0):
    with at(x, y, z):
        cyl(0.13 * s, 0.018 * s, (0, 0, 0), paint, n=16, b=0.006); lathe([(0, 0.015 * s), (0.055 * s, 0.015 * s), (0.08 * s, 0.05 * s), (0.092 * s, 0.13 * s), (0.082 * s, 0.13 * s), (0.078 * s, 0.108 * s)], (0, 0, 0), paint, 16); cyl(0.079 * s, 0.006, (0, 0, 0.104 * s), fill, n=16, b=0.001)
        tube([(0.085 * s, 0, 0.1 * s), (0.13 * s, 0, 0.09 * s), (0.125 * s, 0, 0.05 * s), (0.078 * s, 0, 0.045 * s)], 0.011 * s, paint, 5, 3)

def chair(x, y, rz, paint="main"):
    with at(x, y, 0, rz):
        box(0.46, 0.46, 0.07, (0, 0, 0.44), "wood", 0.03)
        for a in (-0.18, 0.18):
            for b in (-0.18, 0.18): cyl(0.022, 0.45, (a, b, 0), "dark", n=8, b=0.004)
            tube([(a, 0.2, 0.48), (a, 0.25, 0.92)], 0.02, "dark", 6)
        box(0.46, 0.05, 0.26, (0, 0.235, 0.7), paint, 0.04, 2, (-6, 0, 0))

def table(x, y, r=0.58):
    with at(x, y): cyl(r, 0.06, (0, 0, 0.74), "wood", n=30, b=0.02); cyl(0.045, 0.72, (0, 0, 0.03), "ink", n=10); cyl(0.3, 0.04, (0, 0, 0), "ink", n=20)

def code(x, y, z, rz=0, s=1.0):
    """The little stand with a QR code on every table."""
    with at(x, y, z, rz):
        box(0.24 * s, 0.1 * s, 0.05 * s, (0, 0, 0), "dark", 0.015); box(0.25 * s, 0.018, 0.33 * s, (0, 0, 0.035 * s), "paper", 0.008)
        for a, b in ((-0.065, 0.235), (0.065, 0.235), (-0.065, 0.105)): box(0.075 * s, 0.01, 0.075 * s, (a * s, -0.011, b * s), "ink", 0.004, 1)
        for a, b in ((0.045, 0.12), (0.085, 0.09), (0.05, 0.075), (0.0, 0.175), (0.0, 0.1)): box(0.03 * s, 0.01, 0.03 * s, (a * s, -0.011, b * s), "ink", 0.002, 1)

def pendant(x, y, top, z, paint="main", r=0.3):
    with at(x, y): tube([(0, 0, z + 0.2), (0, 0, top)], 0.012, "ink", 5); lathe([(0.03, 0.25), (0.05, 0.24), (r * 0.62, 0.17), (r * 0.94, 0.05), (r, 0), (r * 0.94, 0.005), (r * 0.58, 0.14), (0, 0.18)], (0, 0, z), paint, 22); ball(0.075, (0, 0, z + 0.05), "bulb", u=12, v=8)

def plant(x, y, s=1.0, n=9, pot="pot", tall=1.0):
    with at(x, y):
        lathe([(0, 0), (0.15 * s, 0), (0.2 * s, 0.3 * s), (0.22 * s, 0.3 * s), (0.22 * s, 0.36 * s), (0.18 * s, 0.36 * s), (0.17 * s, 0.32 * s), (0, 0.32 * s)], (0, 0, 0), pot, 18)
        for i in range(n):
            a = 360 * i / n * 2.4; t = 18 + 34 * ((i * 0.37) % 1); h = (0.3 + 0.16 * ((i * 0.61) % 1)) * s * tall; m = Matrix.Rotation(math.radians(a), 4, "Z") @ Matrix.Rotation(math.radians(t), 4, "Y"); W.append(W[-1] @ Matrix.Translation((0, 0, 0.32 * s)) @ m); ball(1, (0, 0, h), "leaf" if i % 3 else "lime", (0.1 * s, 0.03 * s, h), 8, 6); W.pop()

def bush(x, y, z, w, n, r=0.22):
    for i in range(n): ball(r * (0.8 + 0.4 * ((i * 0.618) % 1)), (x - w / 2 + w * (i + 0.5) / n, y + 0.05 * (-1) ** i, z + 0.1 * ((i * 0.37) % 1)), "leaf" if i % 2 else "lime", u=12, v=8)

def gift(x, y, z, s, paint, tie="paper", rz=0):
    with at(x, y, z, rz): box(s, s, s * 0.8, (0, 0, 0), paint, 0.02); box(s * 1.08, s * 1.08, s * 0.2, (0, 0, s * 0.72), paint, 0.02); box(s * 0.18, s * 1.1, s * 0.95, (0, 0, 0), tie, 0.006, 1); box(s * 1.1, s * 0.18, s * 0.95, (0, 0, 0), tie, 0.006, 1); ball(s * 0.17, (-s * 0.17, 0, s * 1.02), tie, (1.3, 0.6, 0.8), 8, 6); ball(s * 0.17, (s * 0.17, 0, s * 1.02), tie, (1.3, 0.6, 0.8), 8, 6)

def frame(x, z, w, h, paint, y=4.67, edge="dark"): box(w + 0.1, 0.05, h + 0.1, (x, y, z - 0.05), edge, 0.015); box(w, 0.03, h, (x, y - 0.025, z), paint, 0.008, 1)

def boards(x0, x1, y0, y1, z, rows, paints=("wood", "wood", "dark")):
    d = (y1 - y0) / rows
    for j in range(rows):
        x = x0; k = j
        while x < x1 - 0.05:
            l = min(x1 - x, 1.6 + 1.1 * (((j * 7 + k * 3) % 5) / 4)); l = x1 - x if x1 - x - l < 0.5 else l; box(l - 0.015, d - 0.015, 0.035, (x + l / 2, y0 + d * (j + 0.5), z), paints[(j * 5 + k * 3) % len(paints)], 0.008, 1); x += l; k += 1


# ---- the street
def street():
    box(12.8, 8.7, 0.7, (0, 1.2, -0.82), "street", 0.26, 4)
    for i in range(12):
        for j in range(2): box(0.95, 0.92, 0.12, (-5.335 + i * 0.97, -1.42 + j * 0.94, -0.12), "path", 0.02, 1)
    box(11.62, 5.4, 0.1, (0, 2.7, -0.12), "path", 0.02)
    for i in range(6): box(1.1, 0.1, 0.02, (-5.2 + i * 2.08, -2.5, -0.125), "paper", 0.005, 1)
    # lamp
    with at(-5.55, -1.35): cyl(0.13, 0.22, (0, 0, 0), "ink", 0.09); tube([(0, 0, 0.2), (0, 0, 3.0), (0.05, -0.05, 3.3), (0.35, -0.12, 3.42)], 0.045, "ink", 8, 4); lathe([(0.02, 0.2), (0.07, 0.17), (0.2, 0.05), (0.21, 0), (0, 0.02)], (0.4, -0.13, 3.25), "ink", 18); ball(0.11, (0.4, -0.13, 3.22), "bulb")
    # tree and hedge
    with at(5.72, 0.35): tube([(0, 0, -0.05), (0.04, 0, 0.9), (-0.03, 0.05, 1.9)], 0.09, "dark", 8, 3); [ball(r, q, c, u=16, v=11) for r, q, c in ((0.66, (0, 0, 2.3), "leaf"), (0.52, (0.12, -0.25, 2.95), "lime"), (0.5, (-0.12, 0.35, 2.85), "leaf"), (0.36, (0.02, 0, 3.45), "lime"))]
    bush(-5.52, 2.0, 0.12, 0.3, 1, 0.34); bush(-5.52, 2.7, 0.16, 0.3, 1, 0.4); bush(-5.52, 3.5, 0.12, 0.3, 1, 0.36); bush(5.56, 2.9, 0.12, 0.3, 1, 0.4); bush(5.56, 3.7, 0.12, 0.3, 1, 0.34)
    # the board outside: tables for tonight
    with at(-2.55, -0.72, 0, 10):
        box(0.72, 0.04, 1.05, (0, -0.16, 0), "dark", 0.02, 2, (-11, 0, 0)); box(0.6, 0.02, 0.86, (0, -0.175, 0.1), "ink", 0.01, 1, (-11, 0, 0)); box(0.72, 0.04, 1.05, (0, 0.24, 0), "dark", 0.02, 2, (11, 0, 0))
        for i, (w, c) in enumerate(((0.3, "sun"), (0.42, "paper"), (0.34, "paper"), (0.4, "paper"))): box(w, 0.012, 0.045, (0, -0.075 - i * 0.03, 0.78 - i * 0.15), c, 0.004, 1, (-11, 0, 0))
    with at(-3.12, -0.42): plant(0, 0, 1.05, 10, "main")


# ---- the building
def shell():
    box(10.4, 5.0, 0.2, (0, 2.4, -0.02), "cream", 0.03)
    for i in range(10):
        for j in range(6): box(0.785, 0.755, 0.03, (-4.6 + i * 0.8, 0.44 + j * 0.77, 0.18), "tile" if (i + j) % 2 else "pale", 0.008, 1)
    for i in range(4):
        for j in range(9): box(0.475, 0.5, 0.03, (3.24 + i * 0.49, 0.3 + j * 0.515, 0.18), "tile" if (i + j) % 2 else "grout", 0.008, 1)
    for z, h in ((0.0, 3.05), (3.98, 2.78)):
        box(10.4, 0.2, h, (0, 4.8, z), "wall", 0.02)
        for x in (-5.1, 5.1): box(0.2, 4.9, h, (x, 2.36, z), "wall", 0.02)
    # the floor between, which is also the shop's front: the name goes on it
    box(10.9, 5.3, 0.88, (0, 2.25, 3.04), "main", 0.06, 3); box(11.1, 5.45, 0.1, (0, 2.22, 3.9), "paper", 0.03); box(11.0, 0.14, 0.1, (0, -0.4, 3.0), "deep", 0.03)
    boards(-5.0, -0.27, 0.0, 4.7, 3.985, 9); boards(-0.13, 5.0, 0.0, 4.7, 3.985, 9, ("dark", "wood", "dark")); box(0.14, 4.7, 2.76, (-0.2, 2.4, 3.98), "wall", 0.02)
    box(10.8, 5.2, 0.28, (0, 2.3, 6.74), "wall", 0.04, 3); box(11.0, 5.4, 0.1, (0, 2.26, 6.96), "main", 0.035); boards(-5.0, 5.0, 0.0, 4.7, 7.055, 9)
    box(10.4, 0.16, 0.6, (0, 4.78, 7.04), "wall", 0.02); box(10.56, 0.26, 0.08, (0, 4.78, 7.62), "main", 0.03)
    for x in (-5.1, 5.1): box(0.16, 4.9, 0.6, (x, 2.36, 7.04), "wall", 0.02); box(0.26, 5.0, 0.08, (x, 2.33, 7.62), "main", 0.03)
    for i in range(9): cyl(0.022, 0.6, (-5.0 + i * 1.25, -0.1, 7.05), "ink", n=8, b=0.004)
    for z in (7.35, 7.66): tube([(-5.05, -0.1, z), (5.05, -0.1, z)], 0.025, "ink", 6)
    # lamps that light the name
    for x in (-3.9, -1.3, 1.3, 3.9): tube([(x, -0.42, 3.86), (x, -0.78, 4.05), (x, -0.95, 3.98), (x, -0.96, 3.9)], 0.018, "ink", 6, 4); lathe([(0.02, 0.1), (0.05, 0.09), (0.12, 0), (0.1, 0), (0, 0.06)], (x, -0.96, 3.8), "ink", 14); ball(0.045, (x, -0.96, 3.82), "bulb", u=10, v=6)


def door():
    for x in (-4.92, -3.5): box(0.13, 0.2, 2.62, (x, 0.02, 0.1), "deep", 0.025)
    box(1.55, 0.2, 0.14, (-4.21, 0.02, 2.62), "deep", 0.025); box(1.3, 0.05, 0.22, (-4.21, 0.02, 2.36), "glass", 0.01); box(1.3, 0.12, 0.06, (-4.21, 0.02, 2.32), "deep", 0.015); box(1.5, 0.5, 0.05, (-4.21, -0.12, 0.0), "dark", 0.02)
    for i in range(6):
        x = -5.02 + i * 0.325; c = "paper" if i % 2 else "main"; box(0.32, 0.85, 0.035, (x, -0.4, 2.72), c, 0.008, 1, (17, 0, 0)); cyl(0.158, 0.03, (x, -0.78, 2.595), c, n=16, b=0.004, rot=(90, 0, 0))


def dining():
    box(8.0, 0.05, 1.05, (-1.0, 4.68, F0), "main", 0.015); box(8.0, 0.09, 0.07, (-1.0, 4.66, F0 + 1.03), "deep", 0.02)
    for i in range(16): box(0.03, 0.03, 0.95, (-4.75 + i * 0.5, 4.65, F0 + 0.03), "deep", 0.01, 1)
    with at(0, 0, F0):
        # the long seat by the wall
        box(0.62, 3.1, 0.42, (-4.66, 2.95, 0), "deep", 0.05); box(0.62, 3.1, 0.12, (-4.64, 2.95, 0.42), "main", 0.05, 3); box(0.16, 3.1, 0.6, (-4.9, 2.95, 0.5), "main", 0.06, 3)
        box(0.34, 0.12, 0.34, (-4.7, 2.0, 0.55), "cream", 0.05, 3, (0, 0, 78)); box(0.34, 0.12, 0.34, (-4.7, 3.9, 0.55), "sun", 0.05, 3, (0, 0, 100))
        # table four, at the front
        table(-1.05, 1.25); chair(-1.95, 1.25, 90); chair(-0.15, 1.25, -90); code(-1.05, 1.42, 0.8, 0, 1.25); cup(-1.36, 1.1, 0.8); cup(-0.72, 1.08, 0.8, "paper", "cream")
        table(-3.65, 2.95); chair(-2.72, 2.95, -90); code(-3.65, 3.15, 0.8); cup(-3.45, 2.75, 0.8)
        table(-0.95, 3.35); chair(-1.85, 3.4, 90); chair(-0.05, 3.4, -90); code(-0.95, 3.55, 0.8)
        # menu board
        frame(-2.35, 1.2, 2.3, 0.98, "ink"); box(0.8, 0.02, 0.08, (-2.35, 4.625, 2.03), "sun", 0.01, 1)
        for c in (-2.92, -1.78):
            for i in range(5): w = (0.52, 0.4, 0.6, 0.46, 0.55)[(i + (c > -2)) % 5]; box(w, 0.018, 0.05, (c - 0.45 + w / 2, 4.625, 1.86 - i * 0.135), "paper", 0.005, 1); box(0.14, 0.018, 0.05, (c + 0.38, 4.625, 1.86 - i * 0.135), "pale", 0.005, 1)
        # shelves with cups and jars
        for z in (1.22, 1.74): box(1.75, 0.27, 0.05, (0.12, 4.55, z), "wood", 0.012); [box(0.04, 0.2, 0.14, (x, 4.58, z - 0.14), "ink", 0.01, 1) for x in (-0.55, 0.8)]
        for i in range(4): cup(-0.52 + i * 0.27, 4.53, 1.27, ("paper", "main", "paper", "pale")[i], s=0.95)
        for i, c in enumerate(("coffee", "cream", "pot")): lathe([(0, 0), (0.09, 0), (0.095, 0.02), (0.095, 0.2), (0.07, 0.23), (0, 0.23)], (0.52 + i * 0.22, 4.53, 1.27), c, 14); cyl(0.075, 0.04, (0.52 + i * 0.22, 4.53, 1.5), "wood", n=14)
        with at(-0.45, 4.53, 1.79): plant(0, 0, 0.42, 9, "paper", 1.1)
        with at(0.78, 4.53, 1.79): plant(0, 0, 0.42, 9, "main", 1.1)
        for i in range(3): cyl(0.13, 0.025, (0.1, 4.53, 1.79 + i * 0.03), "paper", n=18, b=0.008)
        with at(-4.55, 0.95): plant(0, 0, 1.25, 11)
    pendant(-1.05, 1.25, 3.05, 2.2); pendant(-3.65, 2.95, 3.05, 2.2); pendant(-0.95, 3.35, 3.05, 2.35, r=0.26)


def till():
    with at(0, 0, F0):
        box(1.75, 0.72, 0.98, (1.95, 1.75, 0), "main", 0.04)
        for i in range(12): box(0.075, 0.04, 0.8, (1.18 + i * 0.14, 1.385, 0.08), "deep", 0.015, 1)
        box(1.95, 0.9, 0.07, (1.95, 1.75, 0.98), "wood", 0.025); Z = 1.05
        # the screen, the bill printer, the code to pay, cakes and a bell
        with at(2.12, 1.86, Z): box(0.24, 0.2, 0.025, (0, 0, 0), "steel", 0.01); box(0.05, 0.05, 0.2, (0, 0.02, 0), "steel", 0.01); box(0.56, 0.035, 0.38, (0, 0, 0.16), "paper", 0.03, 3, (14, 0, 0)); cyl(0.055, 0.012, (0, -0.075, 0.335), "main", n=16, b=0.003, rot=(104, 0, 0))
        with at(2.62, 1.8, Z): box(0.26, 0.27, 0.19, (0, 0, 0), "ink", 0.035, 3); tube([(0, 0.02, 0.17), (0, 0.03, 0.27), (0, -0.02, 0.36), (0, -0.1, 0.4)], 0.004, "paper", 4, 3); box(0.17, 0.012, 0.24, (0, -0.02, 0.17), "paper", 0.004, 1, (12, 0, 0))
        code(1.72, 1.55, Z, 0, 0.95)
        with at(1.32, 1.72, Z): cyl(0.1, 0.02, (0, 0, 0), "paper"); cyl(0.022, 0.16, (0, 0, 0.01), "paper", n=10); cyl(0.24, 0.02, (0, 0, 0.16), "paper", n=24); cyl(0.17, 0.13, (0, 0, 0.18), "pink", n=22, b=0.03); cyl(0.172, 0.035, (0, 0, 0.235), "cream", n=22, b=0.01); [ball(0.026, (0.12 * math.cos(a * 1.05), 0.12 * math.sin(a * 1.05), 0.325), "red", u=8, v=6) for a in range(6)]
        with at(2.38, 1.52, Z): lathe([(0, 0.0), (0.075, 0.0), (0.075, 0.015), (0.062, 0.045), (0.03, 0.07), (0, 0.075)], (0, 0, 0), "sun", 16); ball(0.013, (0, 0, 0.083), "sun", u=8, v=6)
        # behind: coffee machine and grinder
        box(1.85, 0.62, 0.94, (1.98, 4.34, 0), "dark", 0.03); box(1.95, 0.7, 0.06, (1.98, 4.32, 0.94), "wood", 0.02); Z = 1.0
        for i in range(3): box(0.55, 0.02, 0.7, (1.38 + i * 0.6, 4.02, 0.12), "wood", 0.015); ball(0.022, (1.58 + i * 0.6, 4.0, 0.5), "sun", u=8, v=6)
        with at(1.72, 4.36, Z):
            for x in (-0.38, 0.38): box(0.07, 0.3, 0.06, (x, 0, 0), "ink", 0.01)
            box(0.98, 0.44, 0.14, (0, 0, 0.05), "steel", 0.03); box(0.98, 0.26, 0.42, (0, 0.1, 0.12), "steel", 0.04); box(1.0, 0.44, 0.15, (0, 0, 0.42), "steel", 0.045, 3); box(0.9, 0.02, 0.07, (0, -0.22, 0.46), "main", 0.01)
            for x in (-0.22, 0.22): cyl(0.06, 0.07, (x, -0.1, 0.35), "ink", n=14); tube([(x, -0.12, 0.34), (x, -0.32, 0.32)], 0.02, "ink", 6); cup(x, -0.1, 0.19, "paper", s=0.75)
            tube([(-0.44, -0.18, 0.42), (-0.47, -0.24, 0.3), (-0.45, -0.24, 0.2)], 0.012, "ink", 6, 3); tube([(-0.46, -0.18, 0.63), (0.46, -0.18, 0.63)], 0.01, "ink", 6); [cup(-0.33 + i * 0.22, 0.02, 0.57, "paper", s=0.75) for i in range(4)]
        with at(2.58, 4.36, Z): box(0.2, 0.26, 0.3, (0, 0, 0), "ink", 0.03); lathe([(0.05, 0), (0.12, 0.17), (0.125, 0.2), (0, 0.2)], (0, 0, 0.3), "coffee", 14); cyl(0.13, 0.025, (0, 0, 0.5), "ink", n=14)
        frame(2.35, 1.62, 0.9, 0.5, "paper"); [box(0.09, 0.02, 0.09, (2.03 + (i % 5) * 0.16, 4.625, 1.88 - (i // 5) * 0.18), "main" if i < 8 else "pale", 0.03) for i in range(10)]
    pendant(1.95, 1.75, 3.05, 2.35, "paper", 0.26)


def kitchen():
    with at(0, 0, F0):
        box(0.12, 2.6, 1.12, (3.04, 3.35, 0), "wall", 0.02); box(0.3, 2.7, 0.05, (3.04, 3.35, 1.12), "steel", 0.015)
        for i in range(7):
            for j in range(10): box(0.25, 0.025, 0.25, (3.29 + i * 0.262, 4.685, 0.04 + j * 0.262), "tile", 0.012, 1)
        with at(4.16, 4.32):
            box(1.35, 0.68, 0.92, (0, 0, 0), "steel", 0.025); box(1.3, 0.64, 0.03, (0, 0, 0.92), "ink", 0.01); box(0.72, 0.02, 0.36, (-0.12, -0.345, 0.2), "ink", 0.03); tube([(-0.44, -0.4, 0.64), (0.2, -0.4, 0.64)], 0.018, "steel", 6); [cyl(0.035, 0.03, (-0.5 + i * 0.25, -0.34, 0.79), "ink", n=12, rot=(90, 0, 0)) for i in range(5)]
            for x in (-0.34, 0.32): cyl(0.17, 0.02, (x, -0.02, 0.95), "steel", n=18)
            lathe([(0, 0), (0.17, 0), (0.21, 0.07), (0.195, 0.07), (0.16, 0.015), (0, 0.015)], (-0.34, -0.02, 0.97), "ink", 20); tube([(-0.5, -0.12, 1.03), (-0.72, -0.28, 1.06)], 0.02, "wood", 6); cyl(0.11, 0.02, (-0.34, -0.02, 0.985), "sun", n=14)
            lathe([(0, 0), (0.17, 0), (0.18, 0.02), (0.18, 0.24), (0.19, 0.25), (0, 0.29)], (0.32, -0.02, 0.97), "steel", 20); ball(0.028, (0.32, -0.02, 1.27), "ink", u=8, v=6)
            box(1.42, 0.72, 0.14, (0, 0, 1.92), "steel", 0.02); lathe([(0.78, 0), (0.36, 0.36), (0, 0.36)], (0, 0.0, 2.05), "steel", 4, (0, 0, 45)); box(0.46, 0.4, 0.55, (0, 0.08, 2.36), "steel", 0.02)
        with at(4.08, 1.5):
            box(1.62, 0.66, 0.05, (0, 0, 0.86), "steel", 0.012); box(1.5, 0.56, 0.03, (0, 0, 0.26), "steel", 0.01); [box(0.05, 0.05, 0.86, (x, y, 0), "steel", 0.01) for x in (-0.75, 0.75) for y in (-0.27, 0.27)]
            box(0.52, 0.34, 0.03, (-0.34, -0.04, 0.91), "wood", 0.012); [ball(0.06, (-0.48 + i * 0.12, -0.05 + 0.05 * (i % 2), 0.99), c, u=10, v=7) for i, c in enumerate(("red", "red", "lime"))]; box(0.24, 0.02, 0.035, (-0.3, -0.16, 0.945), "steel", 0.005, 1)
            [cyl(0.15, 0.022, (0.2, 0.04, 0.91 + i * 0.026), "paper", n=20, b=0.008) for i in range(6)]; lathe([(0, 0), (0.07, 0), (0.15, 0.1), (0.14, 0.1), (0.06, 0.012), (0, 0.012)], (0.55, 0, 0.91), "main", 18); ball(0.1, (0.55, 0, 0.99), "lime", (1, 1, 0.55), 10, 6)
            box(0.42, 0.36, 0.24, (-0.45, 0, 0.29), "wood", 0.02); box(0.36, 0.3, 0.2, (0.12, 0, 0.29), "main", 0.02); lathe([(0, 0), (0.16, 0), (0.17, 0.2), (0, 0.2)], (0.55, 0, 0.29), "steel", 16)
        # the rail where the slips hang
        tube([(3.25, 1.2, 2.3), (4.92, 1.2, 2.3)], 0.022, "steel", 8); [tube([(x, 1.2, 2.3), (x, 1.2, 2.85)], 0.012, "ink", 5) for x in (3.4, 4.78)]
        with at(4.9, 2.7, 0.9): cyl(0.075, 0.36, (0, 0, 0), "red", n=14, b=0.03); cyl(0.03, 0.06, (0, 0, 0.36), "ink", n=10)
    pendant(3.35, 2.9, 3.05, 2.4, "steel", 0.17)


def office():
    box(4.62, 0.04, 2.7, (-2.62, 4.69, F1 + 0.01), "pale", 0.01, 1)
    with at(0, 0, F1 + 0.02):
        cyl(1.25, 0.025, (-2.75, 2.55, 0), "main", n=40, b=0.01); cyl(1.08, 0.03, (-2.75, 2.55, 0), "cream", n=40, b=0.01)
        # the desk, with today on the screen
        box(2.25, 0.78, 0.06, (-2.95, 4.2, 0.74), "wood", 0.02); box(0.52, 0.68, 0.72, (-3.78, 4.22, 0), "deep", 0.025); [box(0.42, 0.02, 0.17, (-3.78, 3.87, 0.08 + i * 0.21), "main", 0.012) for i in range(3)]; [ball(0.018, (-3.78, 3.855, 0.165 + i * 0.21), "sun", u=8, v=6) for i in range(3)]; [box(0.05, 0.6, 0.74, (x, 4.22, 0), "ink", 0.012) for x in (-1.92,)]
        with at(-2.75, 4.3, 0.8): box(0.34, 0.2, 0.02, (0, 0, 0), "ink", 0.008); box(0.06, 0.04, 0.22, (0, 0.03, 0), "ink", 0.01); box(1.12, 0.05, 0.68, (0, 0, 0.14), "ink", 0.03, 3); box(1.03, 0.012, 0.59, (0, -0.026, 0.185), "screen", 0.004, 1)
        box(0.42, 0.14, 0.02, (-2.75, 3.98, 0.8), "paper", 0.008); cup(-2.15, 4.05, 0.8, "main"); box(0.24, 0.3, 0.04, (-3.55, 4.08, 0.8), "sun", 0.008, 2, (0, 0, 12)); box(0.22, 0.28, 0.035, (-3.56, 4.09, 0.84), "paper", 0.008, 2, (0, 0, -6))
        with at(-3.85, 4.32, 0.8): cyl(0.1, 0.025, (0, 0, 0), "ink", n=16); tube([(0, 0, 0.02), (0.02, 0, 0.32), (0.16, -0.1, 0.5)], 0.013, "ink", 6, 4); lathe([(0.02, 0.1), (0.05, 0.09), (0.12, 0), (0, 0.03)], (0.2, -0.12, 0.42), "sun", 14, (18, 14, 0)); ball(0.04, (0.2, -0.12, 0.43), "bulb", u=8, v=6)
        with at(-2.7, 3.12, 0): cyl(0.03, 0.34, (0, 0, 0.08), "ink", n=8); [tube([(0, 0, 0.1), (0.27 * math.cos(a * 1.257), 0.27 * math.sin(a * 1.257), 0.05)], 0.02, "ink", 6) for a in range(5)]; box(0.52, 0.5, 0.1, (0, 0, 0.42), "main", 0.045, 3); box(0.5, 0.09, 0.56, (0, -0.27, 0.6), "main", 0.045, 3, (7, 0, 0))
        # files, clock, window
        with at(-4.52, 4.48, 0):
            for x in (-0.4, 0.4): box(0.05, 0.36, 2.05, (x, 0, 0), "wood", 0.012)
            for i in range(5): box(0.82, 0.36, 0.045, (0, 0, 0.05 + i * 0.49), "wood", 0.01)
            for i in range(4):
                x = -0.33
                for j in range(6 if i % 2 else 5): w = 0.07 + 0.035 * ((i * 5 + j * 3) % 3); h = 0.28 + 0.06 * ((i + j * 2) % 3); box(w, 0.26, h, (x + w / 2, -0.02, 0.1 + i * 0.49), ("main", "paper", "leaf", "sun", "deep", "cream")[(i * 2 + j) % 6], 0.012, 1); x += w + 0.008
        cyl(0.24, 0.05, (-3.35, 4.68, 1.84), "ink", n=26, rot=(90, 0, 0)); cyl(0.205, 0.055, (-3.35, 4.675, 1.84), "paper", n=26, b=0.004, rot=(90, 0, 0)); box(0.018, 0.012, 0.14, (-3.35, 4.612, 1.84), "ink", 0.003, 1, (0, -20, 0)); box(0.018, 0.012, 0.11, (-3.35, 4.61, 1.84), "main", 0.003, 1, (0, 62, 0))
        frame(-1.45, 1.05, 1.15, 1.25, "glass", 4.67, "paper"); box(0.05, 0.05, 1.25, (-1.45, 4.63, 1.05), "paper", 0.01, 1); box(1.15, 0.05, 0.05, (-1.45, 4.63, 1.66), "paper", 0.01, 1); box(1.4, 0.2, 0.05, (-1.45, 4.58, 0.98), "paper", 0.015)
        with at(-1.8, 4.55, 1.03): plant(0, 0, 0.36, 8, "main", 1.2)
        # the safe
        with at(-0.86, 4.15): box(0.82, 0.74, 0.84, (0, 0, 0.04), "ink", 0.06, 3); box(0.66, 0.03, 0.68, (0, -0.375, 0.12), "steel", 0.03); cyl(0.1, 0.04, (-0.08, -0.39, 0.48), "ink", n=18, rot=(90, 0, 0)); cyl(0.045, 0.06, (-0.08, -0.4, 0.48), "sun", n=12, rot=(90, 0, 0)); tube([(0.18, -0.42, 0.36), (0.18, -0.42, 0.58)], 0.018, "ink", 6)
        with at(-4.55, 0.75): plant(0, 0, 1.1, 10, "paper")
        frame(-2.3, 1.6, 0.4, 0.46, "main"); ball(0.12, (-2.3, 4.63, 1.83), "cream", (1, 0.12, 1), 14, 8)
    pendant(-2.75, 2.45, 6.76, F1 + 1.95, "main", 0.34)


def lounge():
    box(5.08, 0.04, 2.7, (2.46, 4.69, F1 + 0.01), "deep", 0.01, 1)
    with at(0, 0, F1 + 0.02):
        box(3.2, 2.1, 0.025, (2.3, 2.75, 0), "pale", 0.012); box(2.98, 1.88, 0.03, (2.3, 2.75, 0), "cream", 0.012)
        with at(2.2, 4.0): box(2.35, 0.92, 0.3, (0, 0, 0.12), "main", 0.08, 3); box(2.35, 0.3, 0.72, (0, 0.33, 0.24), "main", 0.12, 4); [box(0.28, 0.92, 0.5, (x, 0, 0.18), "main", 0.12, 4) for x in (-1.12, 1.12)]; [box(0.95, 0.66, 0.18, (x, -0.1, 0.38), "pale", 0.07, 3) for x in (-0.49, 0.49)]; box(0.42, 0.14, 0.42, (-0.68, 0.06, 0.52), "sun", 0.06, 3, (-16, 0, 8)); box(0.42, 0.14, 0.42, (0.7, 0.06, 0.52), "cream", 0.06, 3, (-16, 0, -10)); [cyl(0.03, 0.13, (x, y, 0), "dark", n=8) for x in (-1.0, 1.0) for y in (-0.34, 0.34)]
        with at(2.2, 2.55): cyl(0.56, 0.05, (0, 0, 0.38), "wood", n=30, b=0.02); [tube([(0.42 * math.cos(a), 0.42 * math.sin(a), 0), (0.3 * math.cos(a), 0.3 * math.sin(a), 0.39)], 0.022, "dark", 6) for a in (0.6, 2.7, 4.7)]; cup(-0.2, -0.1, 0.43, "main"); cup(0.18, 0.16, 0.43); cyl(0.15, 0.015, (0.24, -0.16, 0.43), "paper", n=18, b=0.005); cyl(0.09, 0.07, (0.24, -0.16, 0.445), "pink", n=16, b=0.02)
        with at(4.18, 2.55, 0, -62): box(0.86, 0.8, 0.3, (0, 0, 0.12), "leaf", 0.08, 3); box(0.86, 0.24, 0.62, (0, 0.3, 0.26), "leaf", 0.1, 4); [box(0.2, 0.8, 0.42, (x, 0, 0.18), "leaf", 0.09, 4) for x in (-0.36, 0.36)]; box(0.54, 0.52, 0.14, (0, -0.06, 0.38), "lime", 0.05, 3)
        # shelf with gifts and passes
        with at(4.28, 4.48):
            for x in (-0.52, 0.52): box(0.05, 0.38, 1.95, (x, 0, 0), "wood", 0.012)
            for i in range(5): box(1.06, 0.38, 0.045, (0, 0, 0.05 + i * 0.465), "wood", 0.01)
            gift(-0.28, -0.02, 0.1, 0.27, "main", "paper", 8); gift(0.14, -0.02, 0.1, 0.24, "sun", "main", -10); gift(-0.25, -0.02, 0.565, 0.24, "pale", "main", -6); gift(0.22, -0.02, 0.565, 0.28, "leaf", "sun", 5); [box(0.26, 0.012, 0.17, (-0.3 + i * 0.3, -0.05 + i * 0.01, 1.035), c, 0.01, 1, (-10, 0, 0)) for i, c in enumerate(("main", "paper", "sun"))]; cup(-0.28, 0, 1.495, "main"); cup(0.02, 0, 1.495); cup(0.3, 0, 1.495, "pale")
        # their stamp card on the wall, and a cup in neon
        frame(0.95, 1.12, 0.95, 0.56, "paper", 4.67, "main"); [cyl(0.068, 0.02, (0.6 + (i % 5) * 0.175, 4.63, 1.55 - (i // 5) * 0.22), "main" if i < 8 else "pale", n=16, b=0.004, rot=(90, 0, 0)) for i in range(10)]
        with at(2.2, 4.6, 1.2): tube([(-0.36, 0, 0.42), (-0.33, 0, 0.12), (-0.18, 0, 0), (0.12, 0, 0), (0.27, 0, 0.12), (0.3, 0, 0.42), (-0.03, 0, 0.42), (-0.36, 0, 0.42)], 0.022, "neon", 6, 5); tube([(0.29, 0, 0.36), (0.47, 0, 0.34), (0.47, 0, 0.16), (0.27, 0, 0.13)], 0.022, "neon", 6, 5); [tube([(x, 0, 0.54), (x + 0.06, 0, 0.64), (x - 0.03, 0, 0.74), (x + 0.03, 0, 0.84)], 0.018, "neon", 6, 5) for x in (-0.2, 0.0, 0.18)]
        with at(0.42, 4.15): cyl(0.17, 0.03, (0, 0, 0), "ink", n=18); cyl(0.018, 1.5, (0, 0, 0.02), "ink", n=8); lathe([(0.16, 0.3), (0.27, 0), (0.255, 0), (0.15, 0.29)], (0, 0, 1.45), "cream", 20); ball(0.075, (0, 0, 1.56), "bulb")
        with at(4.6, 0.85): plant(0, 0, 1.2, 11, "main")
        with at(0.35, 0.9): plant(0, 0, 0.8, 9, "pot")


def terrace():
    with at(0, 0, F2):
        with at(3.05, 3.35):
            box(3.3, 2.2, 0.2, (0, 0, 0), "deep", 0.03); [box(0.53, 2.12, 0.03, (-1.36 + i * 0.545, 0, 0.2), "wood", 0.01, 1) for i in range(6)]
            for x in (-1.5, 1.5): cyl(0.035, 2.0, (x, 0.98, 0.2), "ink", n=8)
            for i in range(9): box(0.345, 0.09, 1.62, (-1.36 + i * 0.34, 0.98 + 0.03 * (-1) ** i, 0.4), "main" if i % 2 else "deep", 0.04, 3)
            tube([(-1.55, 0.98, 2.1), (1.55, 0.98, 2.1)], 0.03, "ink", 8)
            for x in (-1.3, 1.3): box(0.46, 0.4, 0.8, (x, 0.45, 0.23), "ink", 0.035); cyl(0.16, 0.02, (x, 0.245, 0.45), "steel", n=20, rot=(90, 0, 0)); cyl(0.09, 0.02, (x, 0.245, 0.8), "steel", n=16, rot=(90, 0, 0))
            cyl(0.17, 0.03, (0, -0.55, 0.23), "ink", n=18); cyl(0.016, 1.12, (0, -0.55, 0.24), "steel", n=8); tube([(0, -0.55, 1.34), (0, -0.7, 1.42)], 0.02, "ink", 6); ball(0.055, (0, -0.74, 1.44), "steel", u=10, v=7)
            with at(0.62, -0.1, 0.23): cyl(0.19, 0.05, (0, 0, 0.56), "sun", n=18); [tube([(0.15 * math.cos(a), 0.15 * math.sin(a), 0), (0.1 * math.cos(a), 0.1 * math.sin(a), 0.56)], 0.015, "ink", 5) for a in (0.7, 2.27, 3.84, 5.41)]
            with at(-0.68, 0.25, 0.23): W.append(W[-1] @ Matrix.Rotation(math.radians(-14), 4, "X") @ Matrix.Rotation(math.radians(9), 4, "Y")); cyl(0.23, 0.1, (0, 0.05, 0.25), "wood", n=22, b=0.02, rot=(90, 0, 0)); cyl(0.17, 0.1, (0, 0.05, 0.56), "wood", n=20, b=0.02, rot=(90, 0, 0)); cyl(0.06, 0.012, (0, -0.052, 0.43), "ink", n=14, b=0.002, rot=(90, 0, 0)); box(0.05, 0.04, 0.68, (0, -0.02, 0.66), "dark", 0.01); box(0.1, 0.04, 0.16, (0, -0.02, 1.32), "dark", 0.015); W.pop()
        # the birthday table
        with at(-2.95, 2.35):
            lathe([(0, 0.8), (0.7, 0.8), (0.74, 0.78), (0.76, 0.6), (0.8, 0.42), (0.76, 0.42), (0.7, 0.74), (0, 0.76)], (0, 0, 0), "paper", 28); cyl(0.05, 0.76, (0, 0, 0), "ink", n=10); cyl(0.32, 0.04, (0, 0, 0), "ink", n=18)
            cyl(0.33, 0.025, (0, 0.05, 0.8), "steel", n=24); cyl(0.27, 0.2, (0, 0.05, 0.825), "pink", n=26, b=0.04); cyl(0.17, 0.17, (0, 0.05, 1.02), "cream", n=22, b=0.035); [ball(0.03, (0.27 * math.cos(a * 0.628), 0.05 + 0.27 * math.sin(a * 0.628), 0.86), "paper", u=8, v=6) for a in range(10)]
            for x, y in ((-0.07, 0.03), (0.07, 0.03), (0, 0.12)): cyl(0.014, 0.13, (x, y, 1.19), "main", n=8, b=0.003); ball(0.024, (x, y, 1.35), "bulb", (0.8, 0.8, 1.4), 8, 6)
            cup(-0.42, -0.25, 0.8, "main"); cup(0.44, -0.2, 0.8, "sun")
            for a in (200, 340, 90): r = math.radians(a); x, y = 1.12 * math.cos(r), 1.12 * math.sin(r); cyl(0.2, 0.07, (x, y, 0.44), "main", n=18, b=0.025); [tube([(x + 0.17 * math.cos(k), y + 0.17 * math.sin(k), 0), (x + 0.1 * math.cos(k), y + 0.1 * math.sin(k), 0.45)], 0.016, "ink", 5) for k in (0.7, 2.27, 3.84, 5.41)]
        gift(-4.4, 3.2, 0, 0.42, "sun", "main", 12); gift(-3.98, 3.65, 0, 0.32, "pink", "paper", -8); gift(-4.35, 3.24, 0.42, 0.28, "leaf", "paper", 30)
        for i, (x, y, z, c) in enumerate(((-4.72, 3.9, 2.1, "main"), (-4.3, 4.1, 2.45, "sun"), (-4.5, 3.6, 2.75, "pink"), (-3.95, 3.95, 2.1, "pale"), (-4.05, 4.2, 2.85, "leaf"))): ball(0.24, (x, y, z), c, (1, 1, 1.18), 16, 11); lathe([(0, 0.03), (0.03, 0), (0, 0)], (x, y, z - 0.31), c, 8); tube([(x, y, z - 0.3), ((x - 4.3) / 2, (y + 3.9) / 2, z * 0.5), (-4.3, 3.9, 0.35)], 0.006, "paper", 4, 4)
        # planters
        for x in (-1.4, 0.35): box(1.5, 0.34, 0.34, (x, 4.48, 0), "pot", 0.03); bush(x, 4.48, 0.42, 1.3, 6, 0.21)
        box(0.34, 1.4, 0.34, (-4.8, 1.0, 0), "pot", 0.03); [bush(-4.8, 0.5 + i * 0.27, 0.42, 0.1, 1, 0.21) for i in range(5)]
        # lights on strings
        P = [(-5.05, 0.0, 2.55), (5.05, 0.0, 2.55), (-5.05, 4.7, 2.75), (5.05, 4.7, 2.75), (0.0, 4.7, 3.0)]
        for x, y, z in P: cyl(0.04, z, (x, y, 0), "ink", n=8, b=0.006)
        for a, b, sag in ((2, 4, 0.42), (4, 3, 0.42), (0, 4, 0.55), (1, 4, 0.55)):
            A, C = Vector(P[a]), Vector(P[b]); n = max(6, round((C - A).length / 0.62)); q = [A.lerp(C, i / 24) - Vector((0, 0, sag * 4 * (i / 24) * (1 - i / 24))) for i in range(25)]; tube(q, 0.012, "ink", 4)
            for i in range(1, n): t = i / n; v = A.lerp(C, t) - Vector((0, 0, sag * 4 * t * (1 - t) + 0.07)); ball(0.06, v, "bulb", (1, 1, 1.2), 8, 6)


#: Lamps by group. The website can turn each group up and down.
LAMPS = {
    "dining": [(-1.05, 1.25, 2.15, 34), (-3.65, 2.95, 2.15, 34), (-0.95, 3.35, 2.3, 26)], "till": [(1.95, 1.75, 2.28, 34), (2.2, 3.4, 2.75, 14)], "kitchen": [(4.16, 4.0, 2.05, 22), (3.95, 1.5, 2.85, 24)],
    "office": [(-2.75, 2.45, F1 + 1.9, 42), (-3.62, 4.1, F1 + 1.2, 5)], "lounge": [(0.42, 4.15, F1 + 1.62, 20), (2.4, 2.3, F1 + 2.5, 30)], "terrace": [(-3.6, 2.6, F2 + 2.2, 30), (-1.2, 3.4, F2 + 2.35, 22), (1.4, 3.4, F2 + 2.35, 22), (3.4, 2.2, F2 + 2.2, 32)],
    "street": [(-5.15, -1.48, 3.1, 40), (-3.9, -0.98, 3.75, 4), (-1.3, -0.98, 3.75, 4), (1.3, -0.98, 3.75, 4), (3.9, -0.98, 3.75, 4), (-4.2, -0.5, 2.4, 6)],
}


def build():
    street(); shell(); door(); dining(); till(); kitchen(); office(); lounge(); terrace()
    me = bpy.data.meshes.new("cafe"); B.to_mesh(me); o = bpy.data.objects.new("cafe", me); bpy.context.collection.objects.link(o); return o
