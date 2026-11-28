"""Run: Blender --background --python blender/build_camera.py
Creates an editable .blend and the web-ready GLB; never changes user preferences.
Coordinate helper: web XYZ -> Blender X,-Z,Y. Frame names are the web contract.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector
ROOT = Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def mat(name, color, metal=0, rough=.4):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Metallic'].default_value=metal; bs.inputs['Roughness'].default_value=rough
    return m
black=mat('Camera | charcoal enamel',(.025,.032,.034),.65,.3)
silver=mat('Camera | brushed aluminum',(.48,.54,.55),.85,.27)
rubber=mat('Camera | grip',(.009,.012,.014),.1,.64)
red=mat('Camera | record red',(.8,.023,.035),.3,.25)
glass=mat('Camera | optical glass',(.025,.12,.17),.9,.13)
film=mat('Film | matte black',(.012,.015,.012),.15,.42)
screen=mat('Screen | video replacement',(.3,.38,.22),0,.7)

def pos(p): return (p[0],-p[2],p[1])
def cube(name,p,size,material,bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos(p)); o=bpy.context.object; o.name=name
    o.dimensions=(size[0],size[2],size[1]); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(material)
    if bevel:
        b=o.modifiers.new('Soft machined edges','BEVEL'); b.width=bevel; b.segments=3
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return o

def cyl(name,p,r,depth,material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=pos(p),rotation=(math.pi/2,0,0))
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    b=o.modifiers.new('Rim bevel','BEVEL'); b.width=.025; b.segments=2
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL'); return o

cube('CameraBody',(-2.5,0,0),(2.35,1.65,1.05),black,.16)
cube('RearHousing',(-2.5,0,-.57),(1.95,1.36,.2),silver,.12)
cube('FrontPlate',(-2.5,0,.57),(2.15,1.45,.13),silver,.1)
cube('Grip',(-3.49,-.05,.73),(.28,1.21,.28),rubber,.09)
for i in range(9): cube('GripRidge',(-3.49,-.5+i*.12,.89),(.23,.035,.025),black,.005)
for x in [-3.1,-1.82]:
    cyl('ReelShell',(x,1.35,0),.76,.32,black)
    cyl('ReelFace',(x,1.35,.19),.69,.07,silver)
    for i in range(6):
        a=i*math.tau/6
        cyl('ReelInset',(x+.44*math.cos(a),1.35+.44*math.sin(a),.235),.16,.025,rubber)
    cyl('ReelHub',(x,1.35,.26),.16,.09,black)
    cyl('ReelBolt',(x,1.35,.32),.055,.04,silver)
for i,(r,d) in enumerate([(.55,.27),(.5,.27),(.55,.13),(.47,.13)]):
    cyl('LensBarrel',(-2.3,-.07,.76+i*.2),r,d,black if i%2==0 else rubber)
cyl('LensRim',(-2.3,-.07,1.48),.48,.075,silver)
cyl('LensGlass',(-2.3,-.07,1.53),.405,.025,glass)
cyl('LensInner',(-2.3,-.07,1.55),.21,.008,black)
cyl('LensReflection',(-2.43,.08,1.562),.07,.009,glass)
cyl('RecordButton',(-1.65,.48,.68),.1,.07,red)
cube('Viewfinder',(-3.6,.6,-.1),(.47,.3,.45),black,.05)
cube('TopHandle',(-2.48,2.22,-.1),(1.32,.16,.28),black,.07)
cube('Base',(-2.5,-.98,0),(1.3,.22,.75),black,.05)
# Tape label and tiny screws, all ordinary glTF-friendly geometry.
cube('RedLabel',(-2.5,-.57,.66),(.6,.16,.035),red,.012)
for x in [-3.35,-1.65]:
    for y in [-.56,.56]: cyl('CaseScrew',(x,y,.663),.04,.016,black)
# The film emerges from the right side, with actual open sprocket gaps.
def fy(x): return .24+ .42*math.sin((x+.5)*.7)
def fz(x): return -.1+ .18*math.sin(x*.8)
def ribbon(name,lower,upper):
    vertices=[]; faces=[]; n=160
    for i in range(n+1):
        x=-1.3+6.9*i/n
        for y in [lower,upper]: vertices.append(pos((x,fy(x)+y,fz(x))))
    for i in range(n): faces.append((i*2,i*2+1,i*2+3,i*2+2))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(film)
    s=o.modifiers.new('Film thickness','SOLIDIFY'); s.thickness=.018
ribbon('FilmRailTop',.47,.58);ribbon('FilmRailBottom',-.58,-.47);ribbon('FilmCenter',-.39,.39)
for i in range(62):
    x=-1.3+i*.112
    for y in [-.43,.43]: cube('SprocketBridge',(x,fy(x)+y,fz(x)),(.05,.1,.018),film,.005)
for i,x in enumerate([.2,1.68,3.16,4.64]):
    angle=math.atan(.294*math.cos((x+.5)*.7))
    o=cube('FrameBorder_%02d'%(i+1),(x,fy(x),fz(x)+.025),(1.4,.87,.025),film,.01)
    o.rotation_euler[1]=angle
    # Plane local XY exported to Three XY, with front normal +Z and UVs intact.
    bpy.ops.mesh.primitive_plane_add(size=1,location=pos((x,fy(x),fz(x)+.045)),rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.name='VideoFrame_%02d'%(i+1);o.scale=(1.25,.7,1);o.rotation_euler[1]=angle
    o.data.materials.append(screen)
# Modeling workspace: material shading, framed asset, no default cube/camera clutter.
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=13
        area.spaces.active.region_3d.view_location=Vector((.6,0,.4))
        area.spaces.active.shading.type='MATERIAL'
        area.spaces.active.clip_end=100
bpy.ops.object.select_all(action='SELECT')
(ROOT/'public/models').mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender/dcut-camera.blend'))
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/dcut-camera.glb'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True)
print('DCUT asset exported:',ROOT/'public/models/dcut-camera.glb')
