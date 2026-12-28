"""The things in the small cafe that move: people, the rider, the cat, slips, dishes, coins and the door. Each stands on (0, 0, 0) and faces the visitor (-y).
The paints skin, hair, top and legs are given to each person on the website."""
import math
import bpy, bmesh
import model as M
from model import ball, box, cyl, lathe, tube, at, cup

SLOTS = ["skin", "hair", "top", "legs"]
for k, h in zip(SLOTS, ("#e2a57c", "#2a1a14", "#f6efe2", "#3b4a5a")): M.PAINT[k] = h; M.NAMES.append(k)


def part(f):
    """One thing on its own, as a mesh."""
    M.B.clear(); f(); me = bpy.data.meshes.new(f.__name__); M.B.to_mesh(me); M.B.clear(); return me

def shell(r, sc, cut, p, paint):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=r); bmesh.ops.scale(bm, vec=sc, verts=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if cut(v.co)], context="VERTS")
    g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); vs = [e for e in g["geom"] if isinstance(e, bmesh.types.BMVert)]; [setattr(v, "co", v.co * 0.93) for v in vs]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); M.add(bm, paint, p)

def wrap(pts, a0, a1, paint, n=12):
    """A piece of cloth around a body, open at the back."""
    bm = bmesh.new(); R = [[bm.verts.new((r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), r * math.sin(math.radians(a0 + (a1 - a0) * i / n)), z)) for i in range(n + 1)] for r, z in pts]
    for a, b in zip(R, R[1:]): [bm.faces.new([a[i], a[i + 1], b[i + 1], b[i]]) for i in range(n)]
    M.add(bm, paint)

BODY = [(0.0, 0.0), (0.19, 0.0), (0.225, 0.03), (0.232, 0.2), (0.225, 0.42)]
TOP = [(0.23, 0.4), (0.222, 0.55), (0.2, 0.74), (0.165, 0.88), (0.1, 0.97), (0.0, 0.99)]
def legs(): lathe(BODY, (0, 0, 0), "legs", 18)
def top(): lathe(TOP, (0, 0, 0), "top", 18)
def head():
    ball(0.215, (0, 0, 1.16), "skin", (1, 0.97, 1.02), 18, 12); cyl(0.075, 0.1, (0, 0, 0.92), "skin", n=12)
    for x in (-0.077, 0.077): ball(0.024, (x, -0.197, 1.18), "ink", (0.85, 0.5, 1.15), 8, 6); ball(0.036, (x * 1.62, -0.166, 1.115), "pink", (1, 0.35, 0.7), 8, 5)
    tube([(-0.045, -0.203, 1.095), (0, -0.21, 1.078), (0.045, -0.203, 1.095)], 0.0085, "deep", 5, 3)
def short(): shell(0.238, (1, 1, 1.02), lambda v: v.z < 0.05 - 0.55 * max(0, v.y + 0.02) or (v.y < -0.12 and v.z < 0.125), (0, 0.012, 1.17), "hair")
def bun(): short(); ball(0.095, (0, 0.13, 1.42), "hair", u=12, v=8)
def bob(): shell(0.252, (1.02, 1, 1.1), lambda v: v.z < -0.2 or (v.y < -0.085 and v.z < 0.1 and abs(v.x) < 0.205), (0, 0.018, 1.17), "hair"); shell(0.256, (1.0, 1, 1.0), lambda v: v.y > -0.1 or v.z < 0.095 + 0.35 * v.x or v.z > 0.215, (0, 0.012, 1.18), "hair")
def helmet(): shell(0.258, (1, 1.04, 1.0), lambda v: v.z < -0.09 or (v.y < -0.09 and v.z < 0.1), (0, 0.01, 1.19), "main"); box(0.34, 0.12, 0.025, (0, -0.24, 1.275), "deep", 0.01)
def chef(): cyl(0.2, 0.11, (0, 0.01, 1.29), "paper", n=18); lathe([(0.19, 0), (0.27, 0.07), (0.285, 0.16), (0.2, 0.24), (0, 0.255)], (0, 0.01, 1.38), "paper", 16)
def collar(): lathe([(0.105, 0), (0.115, 0.02), (0.112, 0.075), (0.095, 0.085)], (0, 0, 0.925), "top", 16)
def apron(): wrap([(0.236, 0.1), (0.244, 0.2), (0.24, 0.42), (0.234, 0.56), (0.213, 0.74)], 205, 335, "main"); wrap([(0.246, 0.43), (0.242, 0.5)], 180, 360, "deep"); box(0.13, 0.012, 0.1, (0, -0.243, 0.27), "deep", 0.004)
def arm(): tube([(0, 0, 0.01), (0, 0, -0.13), (0, -0.015, -0.27)], 0.05, "top", 8, 2); ball(0.052, (0, 0, 0.0), "top", u=10, v=7); ball(0.054, (0, -0.02, -0.325), "skin", u=10, v=7)

def scooter():
    for x in (-0.56, 0.6): lathe([(0.1, -0.05), (0.2, -0.06), (0.235, -0.03), (0.235, 0.03), (0.2, 0.06), (0.1, 0.05), (0.1, -0.05)], (x, 0, 0.235), "ink", 20, (90, 0, 0)); cyl(0.105, 0.09, (x, 0.045, 0.235), "steel", n=16, rot=(90, 0, 0))
    box(0.62, 0.32, 0.07, (0.12, 0, 0.26), "deep", 0.03, 2); box(0.78, 0.34, 0.36, (-0.46, 0, 0.3), "main", 0.13, 4); box(0.66, 0.3, 0.1, (-0.36, 0, 0.64), "ink", 0.045, 3)
    M.W.append(M.W[-1] @ M.Matrix.Translation((0.5, 0, 0.3)) @ M.Matrix.Rotation(math.radians(-17), 4, "Y")); box(0.1, 0.42, 0.62, (0, 0, 0), "main", 0.045, 3); box(0.02, 0.3, 0.3, (-0.06, 0, 0.12), "pale", 0.01); tube([(0, 0, 0.5), (0, 0, 0.8)], 0.03, "ink", 8); tube([(-0.02, -0.27, 0.82), (0, 0, 0.8), (-0.02, 0.27, 0.82)], 0.024, "ink", 8, 3); ball(0.085, (0.06, 0, 0.66), "bulb", (0.7, 1, 1), 12, 8); M.W.pop()
    box(0.34, 0.18, 0.1, (0.6, 0, 0.42), "main", 0.05, 3); box(0.52, 0.5, 0.46, (-0.62, 0, 0.72), "main", 0.05, 3); box(0.54, 0.52, 0.06, (-0.62, 0, 1.12), "deep", 0.025); cyl(0.12, 0.012, (-0.62, -0.25, 0.94), "paper", n=20, rot=(90, 0, 0)); box(0.05, 0.12, 0.06, (-0.9, 0, 0.5), "red", 0.015)
def cat():
    ball(0.17, (0, 0.03, 0.15), "sun", (0.92, 1.05, 1.0), 14, 10); ball(0.13, (0, -0.05, 0.36), "sun", (1.08, 0.95, 0.95), 14, 10); ball(0.1, (0, -0.1, 0.13), "cream", (0.9, 0.7, 1.1), 10, 8)
    for x in (-0.075, 0.075): lathe([(0.045, 0), (0.025, 0.05), (0, 0.085)], (x, -0.04, 0.44), "sun", 6); ball(0.015, (x * 0.66, -0.168, 0.375), "ink", u=8, v=6); ball(0.04, (x, -0.15, 0.035), "cream", (1, 1.2, 0.8), 8, 6)
    ball(0.013, (0, -0.178, 0.345), "pink", u=6, v=5); tube([(0.05, 0.17, 0.06), (0.2, 0.2, 0.05), (0.27, 0.08, 0.05), (0.2, -0.04, 0.05)], 0.032, "sun", 7, 4)
def slip():
    box(0.27, 0.012, 0.38, (0, 0, -0.38), "paper", 0.003); box(0.15, 0.006, 0.035, (-0.03, -0.008, -0.08), "main", 0.002); [box(w, 0.006, 0.018, (-0.105 + w / 2, -0.008, -0.14 - i * 0.05), "ink", 0.002) for i, w in enumerate((0.18, 0.13, 0.2, 0.1))]
def coffee(): cup(0, 0, 0, s=1.35)
def chai(): cyl(0.15, 0.014, (0, 0, 0), "steel", n=18, b=0.005); lathe([(0, 0.014), (0.045, 0.014), (0.058, 0.15), (0, 0.15)], (-0.05, 0, 0), "pot", 12); lathe([(0.05, 0.15), (0.064, 0.17), (0.058, 0.17), (0.05, 0.152)], (-0.05, 0, 0), "paper", 12); ball(0.06, (0.075, 0, 0.04), "wood", (1, 1, 0.7), 10, 7)
def food(): cyl(0.19, 0.018, (0, 0, 0), "paper", n=22, b=0.007); cyl(0.105, 0.045, (0, 0, 0.018), "wood", n=16); cyl(0.12, 0.02, (0, 0, 0.06), "lime", n=12); cyl(0.11, 0.03, (0, 0, 0.078), "coffee", n=16); lathe([(0.112, 0), (0.105, 0.035), (0.06, 0.07), (0, 0.082)], (0, 0, 0.108), "wood", 16)
def coin(): cyl(0.15, 0.04, (0, 0, 0), "sun", n=22, b=0.01); cyl(0.105, 0.046, (0, 0, -0.003), "wood", n=18, b=0.004); cyl(0.09, 0.05, (0, 0, -0.005), "sun", n=18, b=0.004)
def phone(): box(0.13, 0.018, 0.25, (0, 0, 0), "ink", 0.018, 2); box(0.112, 0.006, 0.222, (0, -0.0105, 0.014), "screen", 0.003)
def leaf():
    """The front door. It turns on its left edge."""
    for x in (0.045, 1.215): box(0.09, 0.07, 2.18, (x, 0, 0.02), "main", 0.018)
    for z, h in ((0.02, 0.62), (2.08, 0.12)): box(1.1, 0.06, h, (0.63, 0, z), "main", 0.01)
    box(0.92, 0.02, 0.42, (0.63, -0.032, 0.12), "deep", 0.02); box(1.1, 0.012, 1.46, (0.63, 0, 0.63), "glass", 0.002); tube([(1.13, -0.07, 0.86), (1.13, -0.07, 1.22)], 0.018, "sun", 7); box(0.36, 0.02, 0.17, (0.62, -0.03, 1.46), "paper", 0.02); box(0.24, 0.008, 0.045, (0.62, -0.043, 1.52), "main", 0.004)
ALL = [legs, top, head, short, bun, bob, helmet, chef, collar, apron, arm, scooter, cat, slip, coffee, chai, food, coin, phone, leaf]
