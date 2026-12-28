"""Builds, lights and saves the small cafe.
  python3 scripts/cafe/make.py look out.png [width height samples]   a picture, to judge the shapes
  python3 scripts/cafe/make.py bake [size samples]                   public/cafe/: the shapes, and one light map for each group of lamps"""
import os, sys, math, time
import bpy, numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
import model as M
import props as T

def lin(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]

def paints(glow):
    out = []
    for n, h in M.PAINT.items():
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Roughness"].default_value = {"steel": 0.32, "ink": 0.5, "main": 0.5, "deep": 0.5}.get(n, 0.62); b.inputs["Metallic"].default_value = 0.5 if n == "steel" else 0
        if glow and n in ("bulb", "neon", "screen"): b.inputs["Emission Color"].default_value = (*lin(h), 1); b.inputs["Emission Strength"].default_value = {"bulb": 9, "neon": 5, "screen": 1.2}[n]
        out.append(m)
    return out

def stage(glow=False):
    o = M.build(); [o.data.materials.append(m) for m in paints(glow)]
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35)); w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True; w.weight = 60
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.render.threads_mode = "AUTO"; s.view_settings.view_transform = "Standard"; s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 4; s.cycles.glossy_bounces = 2; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4
    s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True
    return o, s

def sky(s, color, k): b = s.world.node_tree.nodes["Background"]; b.inputs[0].default_value = (*lin(color), 1); b.inputs[1].default_value = k
def sun(k, color="#ffffff", soft=5):
    l = bpy.data.lights.new("sun", "SUN"); l.energy = k; l.color = lin(color); l.angle = math.radians(soft); o = bpy.data.objects.new("sun", l); o.rotation_euler = (Vector((0.42, 0.74, -0.62))).to_track_quat("-Z", "Y").to_euler(); bpy.context.collection.objects.link(o); return o
def lamps(group, k=1, color="#ffffff"):
    out = []
    for x, y, z, e in M.LAMPS[group]: l = bpy.data.lights.new(group, "POINT"); l.energy = e * k; l.color = lin(color); l.shadow_soft_size = 0.09; o = bpy.data.objects.new(group, l); o.location = (x, y, z); bpy.context.collection.objects.link(o); out.append(o)
    return out

def seen(T, cache):
    """Which triangles anyone can ever see. The camera stays in front, so backs and undersides are left out of what visitors download."""
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons(T.reshape(-1, 3).tolist(), np.arange(len(T) * 3).reshape(-1, 3).tolist()); cams = []
    def ring(x, y, z, far, yaws, tilts): [cams.append((x + far * math.sin(math.radians(a)) * math.cos(math.radians(b)), y - far * math.cos(math.radians(a)) * math.cos(math.radians(b)), z + far * math.sin(math.radians(b)))) for a in yaws for b in tilts]
    ring(0, 1, 4.6, 46, (-10, 12, -30, 30, 0), (8, 3, 24)); [ring(x, 2, z, 13, (-8, 24, -26), (7, 20)) for x, z in ((-3.6, 1.4), (-0.8, 1.4), (2, 1.4), (4, 1.4), (-2.6, 5.2), (2.4, 5.2), (-3, 8.2), (3, 8.2), (0, 3.5))]
    cams = [Vector(c) for c in cams]; out = np.zeros(len(T), bool); mid = T.mean(1); nor = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); area = np.linalg.norm(nor, axis=1); nor = nor / np.maximum(area, 1e-12)[:, None]
    for i in range(len(T)):
        if area[i] < 1e-9: continue
        m, u = mid[i], Vector(nor[i])
        for f in (0, 0.82, -1, -2):
            q = Vector(m if f == 0 else m + (T[i][{0.82: 0, -1: 1, -2: 2}[f]] - m) * 0.82) + u * 0.0015
            for c in cams:
                d = c - q
                if d.dot(u) > 0 and tree.ray_cast(q, d.normalized(), d.length)[0] is None: out[i] = True; break
            if out[i]: break
    np.save(cache, out); return out

def clean(x):
    """Takes the grain out of a light map."""
    import pyoidn
    return pyoidn.denoise(np.ascontiguousarray(np.repeat(x[..., None], 3, 2).astype(np.float32)), filter_type="RTLightmap")[..., 0]

if __name__ == "__main__":
    t = time.time(); a = sys.argv[1:]
    if a[0] == "look":
        W, H, N = [int(x) for x in (a[2:5] or (640, 800, 32))]; o, s = stage(True); print("faces", len(o.data.polygons), "points", len(o.data.vertices), round(time.time() - t, 1), "s")
        mode = a[5] if len(a) > 5 else "evening"
        if mode == "evening": sky(s, "#8fa6e0", 0.32); sun(0.35, "#ffb27a", 12); [lamps(g, 1.15, "#ffc98a") for g in M.LAMPS]
        else: sky(s, "#dfeaff", 0.75); sun(3.2, "#fff0dc")
        c = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(cam); s.camera = cam; at = [float(x) for x in (a[6].split(",") if len(a) > 6 else (-7.5, -34, 13.5, 0, 1.2, 4.55, 21))]; cam.location = at[:3]; cam.rotation_euler = (Vector(at[3:6]) - cam.location).to_track_quat("-Z", "Y").to_euler(); c.angle = math.radians(at[6])
        name = a[7] if len(a) > 7 else ""
        if name:
            f = bpy.data.curves.new("name", "FONT"); f.body = name; f.align_x = "CENTER"; f.align_y = "CENTER"; f.font = bpy.data.fonts.load(a[8]); f.size = 0.86; f.extrude = 0.02; f.offset = 0.004; n = bpy.data.objects.new("name", f); bpy.context.collection.objects.link(n); n.location = (0, -0.5, 3.45); n.rotation_euler = (math.radians(90), 0, 0)
            m = bpy.data.materials.new("sign"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Emission Color"].default_value = (1, 0.86, 0.66, 1); b.inputs["Emission Strength"].default_value = 2.2; f.materials.append(m)
        s.render.resolution_x, s.render.resolution_y = W, H; s.render.film_transparent = True; s.cycles.samples = N; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.filepath = os.path.abspath(a[1]); bpy.ops.render.render(write_still=True); print("done", round(time.time() - t, 1), "s")

    if a[0] == "people":  # a picture of everything that moves
        o, s = stage(False); bpy.data.objects.remove(o); mats = [bpy.data.materials[k] for k in M.NAMES]; made = {f.__name__: T.part(f) for f in T.ALL}
        for m in made.values(): [m.materials.append(k) for k in mats]
        def put(n, x, y=0, z=0, r=(0, 0, 0)): o = bpy.data.objects.new(n, made[n]); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = [math.radians(v) for v in r]; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.select_set(False)
        for i, w in enumerate((["bob", "apron", "collar"], ["short"], ["bun", "collar"], ["helmet"], ["chef", "apron"])):
            x = -2.4 + i * 0.85; [put(n, x) for n in ["legs", "top", "head", *w]]; put("arm", x - 0.215, 0, 0.84, (0, 14, 0)); put("arm", x + 0.215, 0, 0.84, (-150 if i == 0 else -20, -14, 0))
        put("scooter", 2.6, 0.4); put("cat", 1.55, -0.5); put("coffee", -2.6, -1.1); put("chai", -2.0, -1.1); put("food", -1.4, -1.1); put("coin", -0.8, -1.1); put("phone", -0.2, -1.1); put("slip", 0.3, -1.1, 0.42); put("leaf", 3.6, 0.2)
        bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(bpy.data.materials["cream"]); sky(s, "#ffffff", 0.7); sun(2.6, "#fff0dc", 9); c = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(cam); s.camera = cam; cam.location = (0.6, -15, 4.6); cam.rotation_euler = (Vector((0.9, 0, 0.72)) - cam.location).to_track_quat("-Z", "Y").to_euler(); c.angle = math.radians(29)
        s.render.resolution_x, s.render.resolution_y = 1300, 480; s.cycles.samples = 20; s.cycles.use_denoising = True; s.render.filepath = os.path.abspath(a[1]); bpy.ops.render.render(write_still=True)

    if a[0] == "bake":
        import xatlas
        size, N = [int(x) for x in (a[1:3] or (2048, 64))]; keep = a[3] if len(a) > 3 else "/tmp/cafe-bake"; os.makedirs(keep, exist_ok=True); o, s = stage(False)
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); me.calc_loop_triangles(); n = len(me.loop_triangles); L = np.zeros(n * 3, np.int32); me.loop_triangles.foreach_get("loops", L); ti = np.zeros(n, np.int32); me.loop_triangles.foreach_get("material_index", ti)
        V = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", V); V = V.reshape(-1, 3); lv = np.zeros(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); C = np.zeros(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get("vector", C); C = C.reshape(-1, 3)
        P, Q = V[lv[L]], C[L]; see = seen(P.reshape(-1, 3, 3), f"{keep}/seen.npy"); hide = P.reshape(-1, 3, 3)[~see].reshape(-1, 3); print("seen", int(see.sum()), "of", n, round(time.time() - t, 1), "s", flush=True); k3 = np.repeat(see, 3); P, Q, ti = P[k3], Q[k3], ti[see]; n = len(ti); pn = np.repeat(ti, 3); key = np.concatenate([np.round(P * 4096), np.round(Q * 100), pn[:, None]], 1).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
        print("triangles", n, "points", len(first), round(time.time() - t, 1), "s", flush=True)
        at = xatlas.Atlas(); at.add_mesh(P[first], inv.reshape(-1, 3).astype(np.uint32), Q[first]); co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = 1.4; co.max_cost = 3.0; po = xatlas.PackOptions(); po.resolution = 0; po.texels_per_unit = float(os.environ.get("TEXELS", 60)); po.padding = 4; po.bilinear = True; po.create_image = False; at.generate(co, po); vm, ix, uv = at[0]
        print("maps", at.atlas_count, at.width, at.height, "used", round(float(at.utilization), 3), "charts", at.chart_count, "points", len(vm), "per metre", round(float(at.texels_per_unit), 1), round(time.time() - t, 1), "s", flush=True)
        if size < 64: sys.exit()
        P, Q, pn = P[first][vm], Q[first][vm], pn[first][vm]; np.savez(f"{keep}/shape.npz", P=P, Q=Q, paint=pn, uv=uv, ix=ix)
        bpy.data.objects.remove(o); me = bpy.data.meshes.new("room"); me.from_pydata(P.tolist(), [], ix.tolist()); [me.materials.append(m) for m in bpy.data.materials if m.name in M.NAMES] if False else [me.materials.append(bpy.data.materials[k]) for k in M.NAMES]; me.polygons.foreach_set("material_index", pn[ix[:, 0]].astype(np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(ix), bool))
        u = me.uv_layers.new(name="light"); lv = np.zeros(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); u.data.foreach_set("uv", uv[lv].astype(np.float32).ravel()); me.normals_split_custom_set_from_vertices(Q.tolist()); me.update(); o = bpy.data.objects.new("room", me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
        back = bpy.data.meshes.new("back"); back.from_pydata(hide.tolist(), [], np.arange(len(hide)).reshape(-1, 3).tolist()); back.materials.append(bpy.data.materials["grout"].copy()); b2 = bpy.data.objects.new("back", back); bpy.context.collection.objects.link(b2)
        img = bpy.data.images.new("light", size, size, float_buffer=True, is_data=True)
        for m in me.materials: nt = m.node_tree; nt.nodes["Principled BSDF"].inputs["Metallic"].default_value = 0; q = nt.nodes.new("ShaderNodeTexImage"); q.image = img; nt.nodes.active = q; q.select = True
        s.cycles.samples = N; s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False; s.render.bake.margin = 5; s.render.bake.margin_type = "EXTEND"
        only = a[4].split(",") if len(a) > 4 else ["sun", "sky", *M.LAMPS]
        for g in only:
            sky(s, "#ffffff", 1 if g == "sky" else 0); on = [sun(3.0)] if g == "sun" else [] if g == "sky" else lamps(g); bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, use_clear=True); px = np.zeros(size * size * 4, np.float32); img.pixels.foreach_get(px); np.save(f"{keep}/{g}.npy", px.reshape(size, size, 4)[:, :, :3].mean(2).astype(np.float32)); [bpy.data.objects.remove(q) for q in on]; print(g, round(time.time() - t, 1), "s", flush=True)

    if a[0] == "save":  # from the bake to the files visitors download
        import gzip, json, struct; from PIL import Image
        keep, out = a[1], a[2]; q = int(a[3]) if len(a) > 3 else 62; os.makedirs(out, exist_ok=True); d = np.load(f"{keep}/shape.npz"); M.build(); glows = [[round(float(v), 3) for v in g] for g in M.GLOWS]; M.B.clear()
        scale = {}; groups = [("sun", "sky", "street"), ("dining", "till", "kitchen"), ("office", "lounge", "terrace")]
        for n, g in zip("abc", groups):
            ch = []
            for k in g:
                x = np.maximum(np.load(f"{keep}/{k}.npy")[::-1], 0).copy(); x = np.maximum(clean(x), 0); m = float(np.percentile(x[x > 0], 99.6)); scale[k] = round(m, 4); v = np.clip(x / m, 0, 1); ch.append(np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055))
            im = Image.fromarray((np.stack(ch, 2) * 255 + 0.5).astype(np.uint8)); im.save(f"{out}/light-{n}.avif", quality=q, subsampling="4:4:4", speed=4); print(n, im.size, os.path.getsize(f"{out}/light-{n}.avif") // 1024, "KB")
        blocks, head = [], {"paints": M.NAMES, "light": scale, "glows": glows, "lamps": {k: [list(map(float, l[:3])) for l in v] for k, v in M.LAMPS.items()}, "parts": {}}
        def block(x):
            x = np.ascontiguousarray(x); b = x.tobytes(); b += b"\0" * (-len(b) % 4); at = sum(len(y) for y in blocks); blocks.append(b); return [at, x.size]
        def delta(x): return np.diff(x.astype(np.int32), axis=0, prepend=0).astype(np.uint16)
        def order(ix, n):  # corners in the order they are first used, so the file gets small
            f = ix.reshape(-1); _, first = np.unique(f, return_index=True); old = f[np.sort(first)]; new = np.full(n, -1); new[old] = np.arange(len(old)); return old, new[f]
        def water(ix):
            hi, o = 0, np.zeros(len(ix), np.int64)
            for i, v in enumerate(ix.tolist()): o[i] = hi - v; hi += v == hi
            assert o.max() < 65536, o.max(); return o.astype(np.uint16)
        def pack(P, Q, paint, ix, uv=None):
            old, new = order(ix, len(P)); P, Q, paint = P[old], Q[old], paint[old]; r = {"p": block(delta(np.round(P * 2048))), "n": block(np.round(np.clip(Q, -1, 1) * 127).astype(np.int8)), "c": block(paint.astype(np.uint8)), "i": block(water(new))}
            if uv is not None: r["uv"] = block(delta(np.round(uv[old] * 65535)))
            return r
        head["room"] = pack(d["P"], d["Q"], d["paint"], d["ix"], d["uv"]); allP, allQ, allC, allI, base, start = [], [], [], [], 0, 0
        for f in T.ALL:
            me = T.part(f); o = bpy.data.objects.new(f.__name__, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True
            e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); L = np.array([l for t3 in e.loop_triangles for l in t3.loops]); c = np.array([t3.material_index for t3 in e.loop_triangles]); V = np.array([v.co[:] for v in e.vertices]); lv = np.array([l.vertex_index for l in e.loops]); N3 = np.array([n.vector[:] for n in e.corner_normals])
            key = np.concatenate([np.round(V[lv[L]] * 4096), np.round(N3[L] * 60), np.repeat(c, 3)[:, None]], 1).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
            allP.append(V[lv[L]][first]); allQ.append(N3[L][first]); allC.append(np.repeat(c, 3)[first]); allI.append(inv + base); head["parts"][f.__name__] = [start, len(inv)]; base += len(first); start += len(inv); o.select_set(False); bpy.data.objects.remove(o)
        P, Q, C, I = map(np.concatenate, (allP, allQ, allC, allI)); old, new = order(I, len(P)); head["props"] = pack(P, Q, C, I)
        h = json.dumps(head, separators=(",", ":")).encode(); h += b" " * (-len(h) % 4); raw = struct.pack("<I", len(h)) + h + b"".join(blocks); open(f"{out}/cafe.bin.gz", "wb").write(gzip.compress(raw, 9, mtime=0)); print("shapes", len(raw) // 1024, "KB, packed", os.path.getsize(f"{out}/cafe.bin.gz") // 1024, "KB; points", len(d["P"]), "+", len(P), "triangles", len(d["ix"]), "+", len(I) // 3)
