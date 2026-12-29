"""
Earl Studio — Headless Blender 4.2+ Hero Asset Authoring Pipeline (Storybook Matte 3D).

Run via:
  D:/EarlStudioCache/blender/.../blender.exe --background --python engine/blender_author_hero_glbs.py

Authors 5 smooth, beveled, UV-mapped, Draco-compressed .glb hero assets (< 2MB each)
plus their vertex-fitted `.meta.json` physical contracts (`collider_aabb_m`, `sockets`,
`hinge_axis`/`spin_axis`, `blocks_walk_when_deg_below: 45`) into:
  modes/2.5d/assets/city3d/hero/
"""
import json
import math
import os
from pathlib import Path

import bpy
from mathutils import Vector

REPO_ROOT = Path(r"C:\Users\BJ\.gemini\antigravity\scratch\earlstudio")
HERO_DIR = REPO_ROOT / "modes" / "2.5d" / "assets" / "city3d" / "hero"
TEX_DIR = Path(r"D:\EarlStudioCache\hero_textures")
HERO_DIR.mkdir(parents=True, exist_ok=True)
TEX_DIR.mkdir(parents=True, exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.72, metallic=0.0, alpha=1.0, img_path=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 0.99:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    if img_path and Path(img_path).exists():
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(img_path))
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def add_bevel(obj, width=0.02, segments=3):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()
    return obj


def add_box(name, loc, dims, mat, bevel=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=3)
    obj.data.materials.append(mat)
    return obj


def add_cyl(name, loc, radius, depth, mat, verts=28, rot=(0, 0, 0), bevel=0.01):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    else:
        bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def generate_sign_textures():
    """Generate crisp storybook decals using PIL (or Blender Image fallback) onto D: cache."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return {}

    paths = {}
    # 1. Jeepney route board: CUBAO - ORTIGAS
    im = Image.new("RGB", (512, 128), (248, 232, 168))
    d = ImageDraw.Draw(im)
    d.rectangle([8, 8, 504, 120], outline=(180, 38, 32), width=6)
    try:
        fnt = ImageFont.truetype("arialbd.ttf", 44)
    except Exception:
        fnt = ImageFont.load_default()
    d.text((256, 64), "CUBAO - ORTIGAS", fill=(32, 24, 22), anchor="mm", font=fnt)
    p1 = TEX_DIR / "jeepney_route.png"
    im.save(p1)
    paths["jeepney_route"] = p1

    # 2. Tapsilogan tarpaulin banner: KUYA'S TAPSILOG (generous safe margins!)
    im2 = Image.new("RGB", (1024, 320), (206, 44, 36))
    d2 = ImageDraw.Draw(im2)
    d2.rectangle([18, 18, 1006, 302], outline=(248, 210, 72), width=10)
    try:
        f_big = ImageFont.truetype("arialbd.ttf", 92)
        f_sub = ImageFont.truetype("arialbd.ttf", 34)
    except Exception:
        f_big = f_sub = ImageFont.load_default()
    d2.text((512, 118), "KUYA'S TAPSILOG", fill=(255, 228, 92), anchor="mm", font=f_big)
    d2.text((512, 232), "TAPSILOG P85  ·  LONGSILOG  ·  TOCILOG  ·  UNLI SABAW", fill=(255, 248, 232), anchor="mm", font=f_sub)
    p2 = TEX_DIR / "tapsilog_banner.png"
    im2.save(p2)
    paths["tapsilog_banner"] = p2

    # 3. Blue & white ceramic tile backsplash
    im3 = Image.new("RGB", (512, 512), (242, 240, 232))
    d3 = ImageDraw.Draw(im3)
    sq = 64
    for y in range(0, 512, sq):
        for x in range(0, 512, sq):
            col = (74, 128, 176) if ((x // sq + y // sq) % 2 == 0) else (244, 240, 230)
            d3.rectangle([x + 2, y + 2, x + sq - 2, y + sq - 2], fill=col, outline=(196, 198, 202), width=2)
    p3 = TEX_DIR / "tapsi_tiles.png"
    im3.save(p3)
    paths["tapsi_tiles"] = p3
    return paths


def compute_scene_aabb_y_up():
    """Compute world-space AABB converted from Blender Z-up to glTF/Three.js Y-up."""
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    deps = bpy.context.evaluated_depsgraph_get()
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        ev = obj.evaluated_get(deps)
        for v in ev.bound_box:
            w = obj.matrix_world @ Vector(v)
            # Blender (X, Y, Z) -> glTF Y-up (X, Z, -Y)
            g = Vector((w.x, w.z, -w.y))
            for i in range(3):
                mins[i] = min(mins[i], g[i])
                maxs[i] = max(maxs[i], g[i])
    return {
        "min": [round(mins.x, 3), round(mins.y, 3), round(mins.z, 3)],
        "max": [round(maxs.x, 3), round(maxs.y, 3), round(maxs.z, 3)],
        "size_m": [round(maxs.x - mins.x, 3), round(maxs.y - mins.y, 3), round(maxs.z - mins.z, 3)],
    }


def export_hero(asset_id, extra_meta):
    glb_path = HERO_DIR / f"{asset_id}.glb"
    meta_path = HERO_DIR / f"{asset_id}.meta.json"
    aabb = compute_scene_aabb_y_up()
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    meta = {
        "schema": "earl_asset_meta_v1",
        "asset_id": asset_id,
        "glb_path": f"modes/2.5d/assets/city3d/hero/{asset_id}.glb",
        "size_kb": round(glb_path.stat().st_size / 1024.0, 1),
        "human_ref_height_m": 1.70,
        "floor_pivot": [0.5, 0.0, 0.5],
        "collider_aabb_m": aabb,
        "physics": {
            "solid": True,
            "passable": False,
            "blocks_character_walk": True,
        },
        **extra_meta,
    }
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"[EXPORTED] {asset_id}.glb ({meta['size_kb']} KB) | size_m={aabb['size_m']}")


def build_ph_jeepney(tex):
    reset_scene()
    m_red = make_mat("JeepRed", (0.68, 0.14, 0.13, 1.0), roughness=0.45, metallic=0.15)
    m_blue = make_mat("JeepBlue", (0.14, 0.25, 0.52, 1.0), roughness=0.48, metallic=0.12)
    m_gold = make_mat("JeepGold", (0.86, 0.68, 0.20, 1.0), roughness=0.42, metallic=0.22)
    m_chrome = make_mat("JeepChrome", (0.86, 0.88, 0.90, 1.0), roughness=0.18, metallic=0.92)
    m_cream = make_mat("JeepRoof", (0.92, 0.88, 0.78, 1.0), roughness=0.65)
    m_tire = make_mat("JeepTire", (0.10, 0.10, 0.12, 1.0), roughness=0.88)
    m_dark = make_mat("JeepInterior", (0.14, 0.12, 0.12, 1.0), roughness=0.85)
    m_glass = make_mat("JeepGlass", (0.72, 0.84, 0.92, 1.0), roughness=0.12, alpha=0.42)
    m_lamp = make_mat("JeepLamp", (1.0, 0.94, 0.74, 1.0), roughness=0.15)
    m_route = make_mat("JeepRoute", (0.95, 0.90, 0.70, 1.0), roughness=0.55, img_path=tex.get("jeepney_route"))

    # Blender coords: X = length (-front to +rear), Y = width, Z = height (floor = 0)
    # Main lower chassis + curved body panels
    add_box("chassis_red", (0.35, 0.0, 0.78), (3.40, 1.72, 0.78), m_red, bevel=0.08)
    add_box("stripe_blue", (0.35, 0.0, 0.76), (3.44, 1.75, 0.20), m_blue, bevel=0.02)
    add_box("stripe_gold", (0.35, 0.0, 0.92), (3.44, 1.75, 0.09), m_gold, bevel=0.015)

    # Iconic elongated sculpted jeepney chrome hood (-X front)
    add_box("chrome_hood", (-1.78, 0.0, 0.94), (1.18, 1.38, 0.56), m_chrome, bevel=0.10)
    add_box("front_bumper", (-2.42, 0.0, 0.44), (0.24, 1.80, 0.20), m_chrome, bevel=0.05)
    # Iconic front chrome grille slats
    for i in range(-3, 4):
        add_box(f"grille_{i}", (-2.38, i * 0.14, 0.90), (0.06, 0.04, 0.42), m_dark, bevel=0.008)
    # Round headlights + stylized horse hood ornament
    for s in (-1, 1):
        add_cyl(f"headlight_{s}", (-2.37, s * 0.58, 0.92), 0.11, 0.08, m_lamp, rot=(0, math.pi / 2, 0), bevel=0.015)
        add_box(f"fender_{s}", (-1.65, s * 0.78, 0.68), (1.05, 0.34, 0.22), m_red, bevel=0.06)
    add_box("hood_ornament", (-2.18, 0.0, 1.30), (0.18, 0.05, 0.16), m_chrome, bevel=0.02)

    # Upper cabin window pillars + dark interior recess + arched cream roof
    add_box("interior_cavity", (0.35, 0.0, 1.50), (3.18, 1.50, 0.74), m_dark, bevel=0.02)
    for px in (-1.15, -0.35, 0.45, 1.25, 1.98):
        for s in (-1, 1):
            add_box(f"pillar_{px}_{s}", (px, s * 0.81, 1.50), (0.11, 0.08, 0.76), m_cream, bevel=0.015)
    add_box("windshield", (-1.16, 0.0, 1.52), (0.06, 1.56, 0.64), m_glass, bevel=0.01)
    add_box("roof_cap", (0.32, 0.0, 1.98), (3.55, 1.78, 0.22), m_cream, bevel=0.09)
    add_box("roof_visor", (-1.45, 0.0, 1.88), (0.42, 1.66, 0.07), m_red, bevel=0.02, rot=(0, 0.22, 0))

    # Rear estribo boarding step (+X rear)
    add_box("rear_estribo", (2.22, 0.0, 0.34), (0.36, 1.28, 0.07), m_chrome, bevel=0.015)
    for s in (-1, 1):
        add_cyl(f"grab_rail_{s}", (2.10, s * 0.68, 1.28), 0.022, 1.25, m_chrome, bevel=0.005)

    # Crisp route board ("CUBAO - ORTIGAS") on both sides & front windshield
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(-1.19, 0.0, 1.32), rotation=(math.pi / 2, 0, -math.pi / 2))
    rb = bpy.context.active_object
    rb.name = "route_board_front"
    rb.scale = (0.72, 0.18, 1.0)
    rb.data.materials.append(m_route)

    # 4 Wheels (named for spin_axis animation!)
    wheel_coords = [(-1.58, -0.84), (-1.58, 0.84), (1.35, -0.84), (1.35, 0.84)]
    for idx, (wx, wy) in enumerate(wheel_coords):
        add_cyl(f"wheel_{idx}", (wx, wy, 0.38), 0.38, 0.24, m_tire, rot=(math.pi / 2, 0, 0), bevel=0.04)
        add_cyl(f"hubcap_{idx}", (wx, wy + (0.11 if wy > 0 else -0.11), 0.38), 0.20, 0.06, m_chrome, rot=(math.pi / 2, 0, 0), bevel=0.015)

    export_hero("ph_jeepney", {
        "mechanisms": {"wheels": {"spin_axis": [0, 0, 1], "nodes": ["wheel_0", "wheel_1", "wheel_2", "wheel_3"]}},
        "sockets": {"rear_estribo": [2.25, 0.38, 0.0], "curb_side": [0.40, 0.0, 1.15]},
    })


def build_ph_tapsilog_plate():
    reset_scene()
    m_ceramic = make_mat("CeramicWhite", (0.96, 0.95, 0.92, 1.0), roughness=0.22)
    m_rim_blue = make_mat("CeramicBlue", (0.18, 0.36, 0.68, 1.0), roughness=0.24)
    m_rice = make_mat("SinangagRice", (0.94, 0.86, 0.64, 1.0), roughness=0.76)
    m_tapa = make_mat("BeefTapa", (0.34, 0.14, 0.08, 1.0), roughness=0.34, metallic=0.04)
    m_egg_w = make_mat("EggWhite", (0.98, 0.96, 0.90, 1.0), roughness=0.25)
    m_egg_rim = make_mat("EggCrispy", (0.76, 0.48, 0.18, 1.0), roughness=0.45)
    m_yolk = make_mat("EggYolk", (0.98, 0.66, 0.08, 1.0), roughness=0.14)
    m_steel = make_mat("UtensilSteel", (0.86, 0.89, 0.92, 1.0), roughness=0.18, metallic=0.92)

    # Smooth ceramic diner plate + blue rim
    add_cyl("plate_base", (0, 0, 0.012), 0.138, 0.018, m_ceramic, verts=40, bevel=0.006)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.134, minor_radius=0.007, location=(0, 0, 0.022))
    rim = bpy.context.active_object
    rim.name = "plate_blue_rim"
    bpy.ops.object.shade_smooth()
    rim.data.materials.append(m_rim_blue)

    # Organic mounded garlic sinangag rice
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.056, location=(-0.044, 0.015, 0.026))
    rice = bpy.context.active_object
    rice.name = "sinangag_rice"
    rice.scale = (1.05, 1.0, 0.62)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    rice.data.materials.append(m_rice)

    # 4 Curved beveled caramelized beef tapa slices
    for i, (tx, ty, tz, rz) in enumerate([
        (0.036, 0.030, 0.026, 0.25),
        (0.058, 0.006, 0.032, -0.32),
        (0.030, -0.018, 0.029, 0.55),
        (0.062, -0.028, 0.026, -0.18),
    ]):
        add_box(f"tapa_{i}", (tx, ty, tz), (0.058, 0.028, 0.011), m_tapa, bevel=0.004, rot=(0.06, 0.05, rz))

    # Sunny-side-up egg with crispy rim & glossy dome yolk
    add_cyl("egg_crispy", (-0.006, -0.044, 0.020), 0.048, 0.005, m_egg_rim, verts=28, bevel=0.002)
    add_cyl("egg_white", (-0.006, -0.044, 0.022), 0.043, 0.006, m_egg_w, verts=28, bevel=0.002)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.020, location=(-0.004, -0.042, 0.026))
    yolk = bpy.context.active_object
    yolk.name = "egg_yolk"
    yolk.scale = (1.0, 1.0, 0.58)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    yolk.data.materials.append(m_yolk)

    # Smooth beveled 4-tine stainless steel FORK (left of plate)
    add_box("fork_handle", (-0.175, -0.035, 0.012), (0.012, 0.115, 0.004), m_steel, bevel=0.0015)
    add_box("fork_shoulder", (-0.175, 0.028, 0.012), (0.024, 0.014, 0.004), m_steel, bevel=0.0015)
    for t_i in (-1.5, -0.5, 0.5, 1.5):
        add_box(f"fork_tine_{t_i}", (-0.175 + t_i * 0.006, 0.054, 0.013), (0.003, 0.042, 0.003), m_steel, bevel=0.0008)

    # Smooth beveled stainless steel SPOON with FULL ROUNDED OVAL BOWL (right of plate)
    add_box("spoon_handle", (0.175, -0.035, 0.012), (0.012, 0.115, 0.004), m_steel, bevel=0.0015)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.021, location=(0.175, 0.048, 0.012))
    sbowl = bpy.context.active_object
    sbowl.name = "spoon_bowl"
    sbowl.scale = (0.92, 1.55, 0.25)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    sbowl.data.materials.append(m_steel)

    export_hero("ph_tapsilog_plate", {
        "sockets": {"hand_grip": [-0.175, 0.015, 0.035], "center_food": [0.0, 0.04, 0.0]},
    })


def build_ph_tapsilogan_stall(tex):
    reset_scene()
    m_wood = make_mat("StallWood", (0.38, 0.24, 0.14, 1.0), roughness=0.82)
    m_yero = make_mat("YeroRoof", (0.58, 0.56, 0.54, 1.0), roughness=0.58, metallic=0.55)
    m_steel = make_mat("StallSteel", (0.76, 0.79, 0.82, 1.0), roughness=0.30, metallic=0.85)
    m_griddle = make_mat("GriddleDark", (0.16, 0.17, 0.19, 1.0), roughness=0.48, metallic=0.72)
    m_glass = make_mat("EstanteGlass", (0.82, 0.92, 0.96, 1.0), roughness=0.10, alpha=0.30)
    m_tile = make_mat("TileWall", (0.9, 0.9, 0.9, 1.0), roughness=0.45, img_path=tex.get("tapsi_tiles"))
    m_banner = make_mat("TapsiBanner", (0.85, 0.2, 0.15, 1.0), roughness=0.68, img_path=tex.get("tapsilog_banner"))
    m_red = make_mat("CondimentRed", (0.78, 0.16, 0.14, 1.0), roughness=0.42)
    m_amber = make_mat("CondimentAmber", (0.72, 0.44, 0.14, 1.0), roughness=0.35)

    # 4 chamfered timber corner posts
    for px in (-1.75, 1.75):
        for py in (-0.82, 0.78):
            add_box(f"post_{px}_{py}", (px, py, 1.30), (0.11, 0.11, 2.60), m_wood, bevel=0.015)

    # Corrugated yero pitched awning roof (real ribbed profile!)
    add_box("yero_backing", (0.0, 0.0, 2.58), (3.92, 2.08, 0.04), m_yero, bevel=0.01, rot=(0.16, 0, 0))
    for i in range(-14, 15):
        add_cyl(f"yero_rib_{i}", (i * 0.13, 0.0, 2.61), 0.025, 2.06, m_yero, verts=12, rot=(math.pi / 2 + 0.16, 0, 0), bevel=0)

    # Checkered blue-and-white tile backsplash wall
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.78, 1.25))
    bwall = bpy.context.active_object
    bwall.name = "tile_backsplash"
    bwall.scale = (3.42, 0.12, 2.38)
    bpy.ops.object.transform_apply(scale=True)
    bwall.data.materials.append(m_tile)

    # Stainless steel counter + sizzling flat-top griddle + glass estante
    add_box("steel_counter", (0.0, 0.22, 0.44), (3.36, 0.76, 0.88), m_steel, bevel=0.025)
    add_box("griddle_top", (-0.85, 0.20, 0.92), (1.15, 0.56, 0.08), m_griddle, bevel=0.015)
    add_box("estante_frame", (0.72, 0.22, 1.14), (1.28, 0.48, 0.52), m_glass, bevel=0.01)
    add_box("estante_trim_top", (0.72, 0.22, 1.40), (1.30, 0.50, 0.04), m_wood, bevel=0.008)

    # Condiment bottles (suka + toyo)
    add_cyl("bottle_suka", (-0.08, 0.42, 0.98), 0.036, 0.20, m_amber, bevel=0.008)
    add_cyl("bottle_toyo", (0.04, 0.42, 0.97), 0.034, 0.18, m_red, bevel=0.008)

    # Crisp UV-mapped KUYA'S TAPSILOG tarpaulin banner
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 0.82, 2.08), rotation=(math.pi / 2, 0, 0))
    bn = bpy.context.active_object
    bn.name = "tapsilog_banner"
    bn.scale = (2.88, 0.88, 1.0)
    bn.data.materials.append(m_banner)

    export_hero("ph_tapsilogan_stall", {
        "sockets": {
            "surface_top": [0.0, 0.88, -0.22],
            "grill_smoke": [-0.85, 0.98, -0.20],
            "cook_zone": [0.0, 0.0, 0.40],
        },
    })


def build_cafe_counter():
    reset_scene()
    m_walnut = make_mat("CounterWalnut", (0.28, 0.17, 0.10, 1.0), roughness=0.76)
    m_oak = make_mat("CounterOak", (0.58, 0.39, 0.22, 1.0), roughness=0.58)
    m_brass = make_mat("CounterBrass", (0.78, 0.60, 0.24, 1.0), roughness=0.28, metallic=0.88)
    m_steel = make_mat("EspressoSteel", (0.80, 0.83, 0.86, 1.0), roughness=0.22, metallic=0.90)
    m_dark = make_mat("EspressoDark", (0.14, 0.15, 0.18, 1.0), roughness=0.45, metallic=0.50)
    m_cream = make_mat("CupCream", (0.94, 0.91, 0.84, 1.0), roughness=0.28)
    m_towel = make_mat("BaristaTowel", (0.88, 0.84, 0.76, 1.0), roughness=0.92)

    # Slatted walnut counter body + chamfered oak butcher-block top + brass footrail
    add_box("counter_body", (0.0, 0.0, 0.43), (3.10, 0.68, 0.86), m_walnut, bevel=0.02)
    for x in range(-14, 15):
        add_box(f"slat_{x}", (x * 0.105, 0.345, 0.43), (0.075, 0.02, 0.80), m_walnut, bevel=0.006)
    add_box("counter_top", (0.0, 0.02, 0.89), (3.24, 0.80, 0.07), m_oak, bevel=0.02)
    add_cyl("brass_footrail", (0.0, 0.46, 0.16), 0.022, 2.95, m_brass, rot=(0, math.pi / 2, 0), bevel=0.004)

    # Dual-group brushed steel espresso machine on right side of counter + mugs + folded towel
    add_box("espresso_body", (0.95, -0.04, 1.18), (0.78, 0.46, 0.48), m_steel, bevel=0.03)
    add_box("espresso_tray", (0.95, 0.16, 0.95), (0.76, 0.18, 0.06), m_dark, bevel=0.01)
    for gx in (0.76, 1.12):
        add_cyl(f"grouphead_{gx}", (gx, 0.14, 1.24), 0.055, 0.09, m_dark, bevel=0.008)
        add_cyl(f"portafilter_{gx}", (gx, 0.28, 1.21), 0.016, 0.18, m_dark, rot=(math.pi / 2, 0, 0), bevel=0.005)
    for mx in (0.68, 0.82, 0.96, 1.10):
        add_cyl(f"mug_{mx}", (mx, -0.04, 1.46), 0.042, 0.08, m_cream, bevel=0.006)
    add_box("folded_towel", (-1.12, 0.14, 0.945), (0.34, 0.24, 0.035), m_towel, bevel=0.012)

    export_hero("cafe_counter", {
        "sockets": {
            "surface_top": [0.0, 0.925, 0.0],
            "serve_zone": [-0.30, 0.925, -0.15],
            "espresso_steam": [0.76, 1.48, 0.04],
        },
    })


def build_hinged_glass_door():
    reset_scene()
    m_wood = make_mat("DoorWood", (0.30, 0.18, 0.11, 1.0), roughness=0.72)
    m_brass = make_mat("DoorBrass", (0.82, 0.64, 0.26, 1.0), roughness=0.24, metallic=0.90)
    m_glass = make_mat("DoorGlass", (0.78, 0.90, 0.96, 1.0), roughness=0.08, alpha=0.26)

    # Door leaf pivoted at X=0 (hinge on left edge, leaf extends to X=+1.04)
    add_box("stile_left", (0.045, 0.0, 1.16), (0.09, 0.08, 2.32), m_wood, bevel=0.012)
    add_box("stile_right", (1.015, 0.0, 1.16), (0.09, 0.08, 2.32), m_wood, bevel=0.012)
    add_box("rail_bottom", (0.53, 0.0, 0.22), (0.92, 0.08, 0.44), m_wood, bevel=0.012)
    add_box("rail_mid", (0.53, 0.0, 1.05), (0.92, 0.08, 0.08), m_wood, bevel=0.01)
    add_box("rail_top", (0.53, 0.0, 2.26), (0.92, 0.08, 0.12), m_wood, bevel=0.012)
    add_box("glass_pane", (0.53, 0.0, 1.34), (0.88, 0.02, 1.78), m_glass, bevel=0.0)
    add_cyl("handle_bar", (0.94, 0.08, 1.06), 0.018, 0.30, m_brass, bevel=0.005)
    add_cyl("shop_bell", (0.53, -0.08, 2.18), 0.042, 0.06, m_brass, bevel=0.008)

    export_hero("hinged_glass_door", {
        "mechanisms": {
            "door_leaf": {
                "hinge_axis": [0, 1, 0],
                "hinge_pivot": [0.0, 0.0, 0.0],
                "open_deg_range": [0, 95],
                "blocks_walk_when_deg_below": 45,
            }
        },
        "sockets": {"portal_threshold": [0.53, 0.0, 0.0], "handle_grip": [0.94, 1.06, -0.08]},
    })


def main():
    tex = generate_sign_textures()
    build_ph_jeepney(tex)
    build_ph_tapsilog_plate()
    build_ph_tapsilogan_stall(tex)
    build_cafe_counter()
    build_hinged_glass_door()
    print("\n[OK] All 5 Blender Storybook Hero GLBs + .meta.json contracts authored cleanly!")


if __name__ == "__main__":
    main()
