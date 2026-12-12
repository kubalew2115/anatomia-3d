"""Export named Z-Anatomy meshes from Startup.blend as indexed Y-up geometry.

Run Blender in background mode with factory settings and autoexec disabled.
The exported support geometry stays under CC BY-SA 4.0.
"""
import bpy
import bmesh
import json
import re
import sys
from mathutils import Vector

objects = [
    "Coccyx", "Sacrum", "Intervertebral disc T12-L1", "Intervertebral disc T11-T12", "Intervertebral disc L1-L2", "Mandible", "Frontal bone", "Ethmoid bone",
    "Frontalis muscle.l", "Frontalis muscle.r", "Occipitalis muscle.l", "Occipitalis muscle.r",
    "Epicranial aponeurosis.l", "Epicranial aponeurosis.r",
    "Quadratus plantae muscle.l", "Quadratus plantae muscle.r", "Calcaneus.l", "Calcaneus.r",
    "Bucinator.l", "Bucinator.r", "Levator nasolabialis.l", "Levator nasolabialis.r", "Levator anguli oris.l", "Levator anguli oris.r",
    "Zygomatic bone.l", "Zygomatic bone.r", "Zygomaticus major muscle.l", "Zygomaticus major muscle.r",
    "Depressor anguli oris.l", "Depressor anguli oris.r", "Levator labii superioris.l", "Levator labii superioris.r",
    "Femur.l", "Tibia.l", "Fibula.l", "Patella.l",
    "Anterior cruciate ligament.l", "Posterior cruciate ligament.l", "Articular capsule of knee joint.l",
]
atlas = "--atlas" in sys.argv
examples = "--examples" in sys.argv
if examples:
    skin_path = None
    objects = json.load(open(sys.argv[sys.argv.index("--examples") + 1], encoding="utf8"))
elif atlas:
    skin_path = None
    pattern = re.compile(
        r"ligament|articular (capsule|disc)|labrum|meniscus|pubic symphysis|sacrococcygeal symphysis|"
        r"costal cartilage|interosseous membrane|^diaphragm$|^platysma|digastric|^mylohyoid|^geniohyoid|"
        r"^stylohyoid|^longus (capitis|colli)|intercostal muscles|^transversus thoracis|^pyramidalis muscle|"
        r"coccygeus muscle|puborectal|^extensor digitorum brevis|^lumbrical muscles of hand|interossei muscles|"
        r"^infrapatellar fat|patellar retinaculum|^sacrum$|^mandible$|^calcaneus|^femur|^tibia\.|^humerus\.|"
        r" bone($|\.[lr]$)|^vertebra |^intervertebral disc |^atlas |^axis |^coccyx$|^vomer$|^maxilla\.|"
        r"^scapula\.|^ulna\.|^radius\.|^clavicle\.|^fibula\.|^patella\.|^talus\.| rib\.|sternum$|"
        r"^xiphoid process$|phalanx of|^incus\.|^malleus\.|^stapes\.", re.I)
    objects = [o.name for o in bpy.data.objects if o.type == 'MESH' and pattern.search(o.name)
               and ('.' not in o.name or o.name.endswith(('.l', '.r')))]
elif "--" in sys.argv:
    skin_path = sys.argv[sys.argv.index("--") + 1]
else:
    skin_path = None

knee = {"Femur.l", "Tibia.l", "Fibula.l"}
out = {}
patella = bpy.data.objects["Patella.l"]
patella_z = sum((patella.matrix_world @ Vector(p)).z for p in patella.bound_box) / 8

def cut_above(bm, altitude, direction):
    bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
                         dist=0.000001, plane_co=(0, 0, altitude), plane_no=(0, 0, direction), clear_outer=True)

def export_mesh(obj, key, is_skin=False):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.transform(bm, matrix=obj.matrix_world, verts=list(bm.verts))
    if not (atlas or examples) and key in knee:
        cut_above(bm, patella_z + .081, 1)
        cut_above(bm, patella_z - .091, -1)
    if is_skin:
        # BodyParts3D meshes use millimetres and the same Z-up convention as the raw atlas.
        # OBJ import scale is set before this function.
        cut_above(bm, 1.395, -1)
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00005)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bmesh.ops.triangulate(bm, faces=list(bm.faces))
    bm.verts.index_update()
    bm.normal_update()
    position = [[round(v.co.x, 7), round(v.co.z, 7), round(-v.co.y, 7)] for v in bm.verts]
    normals = [[round(v.normal.x, 5), round(v.normal.z, 5), round(-v.normal.y, 5)] for v in bm.verts]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    if not faces:
        raise RuntimeError(f"Empty mesh {key}")
    out[key] = {"positions": position, "normals": normals, "faces": faces}
    if examples:
        out[key]['tissue'] = [obj.material_slots[f.material_index].name for f in bm.faces]
    if atlas and key.startswith('Hip bone.'):
        out[key]['materials'] = [f.material_index for f in bm.faces]
    bm.free()

for name in objects:
    obj = bpy.data.objects.get(name)
    if obj is not None and (not atlas or len(obj.data.polygons)):
        export_mesh(obj, name)

if skin_path:
    vertices = []
    polygons = []
    with open(skin_path, encoding="ascii", errors="replace") as source:
        for line in source:
            if line.startswith("v "):
                x,y,z = map(float, line[2:].split()[:3])
                vertices.append((x / 1000, y / 1000, z / 1000))
            elif line.startswith("f "):
                polygons.append([int(part.split("/")[0]) - 1 for part in line[2:].split()])
    mesh = bpy.data.meshes.new("Skin FMA7163")
    mesh.from_pydata(vertices, [], polygons)
    mesh.update()
    obj = bpy.data.objects.new("Skin FMA7163", mesh)
    export_mesh(obj, "Skin FMA7163", True)

destination = sys.argv[-1] if atlas or examples else "scripts/z-geometry.json"
with open(destination, "w", encoding="utf8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))