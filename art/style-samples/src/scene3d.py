import bpy,bmesh,math,random,sys
from mathutils import Vector
import os
OUT=os.path.dirname(os.path.abspath(__file__))+'/build/art/'
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=bpy.context.collection
def mat(n,c,rough=.8,metal=0,em=None,es=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*[ (int(c[i:i+2],16)/255)**2.2 for i in(0,2,4)],1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if em:
        b.inputs['Emission Color'].default_value=(*[(int(em[i:i+2],16)/255)**2.2 for i in(0,2,4)],1);b.inputs['Emission Strength'].default_value=es
    return m
M=dict(wood=mat('wood','8a4b2f'),wood2=mat('wood2','6b3626'),dark=mat('dark','3a2230'),wall=mat('wall','3b3558'),
 red=mat('red','b5302e'),gold=mat('gold','f0b040',.4,.25),goldd=mat('goldd','cc8430',.45,.2),cloth=mat('cloth','a8302f',.95),paper=mat('paper','e9cf8a',.9,0,'e9b860',.25),
 robe=mat('robe','2f5560'),robe2=mat('robe2','4b8a86'),skin=mat('skin','c9d8c5'),hat=mat('hat','1d1b2e'),jar=mat('jar','37707a',.25),
 lan=mat('lan','d8352a',.8,0,'ff5a26',2.6),eye=mat('eye','fff2a0',.5,0,'ffe27a',9),luck=mat('luck','7a35cc',.5,0,'6a22d8',1.15),moon=mat('moon','6f93d8',.8,0,'5f8cf0',.62),
 green=mat('green','4f8a4a'),eye2=mat('eye2','fff',.5) if 0 else mat('eye2','f4e9ff',.5,0,'f4e9ff',2),rope=mat('rope','e0b45a'),blk=mat('blk','15121f'),china=mat('china','d9dfe0',.3),blue=mat('blue','3b62a8',.4))
def add(o,m,sm=False):
    o.data.materials.append(M[m])
    if sm:
        for p in o.data.polygons:p.use_smooth=True
    return o
def box(loc,size,m,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=size
    if bev:
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=1
    return add(o,m)
def cyl(loc,r,h,m,rot=(0,0,0),v=20,r2=None,sm=True):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=loc,rotation=rot,vertices=v)
    return add(bpy.context.object,m,sm and v>10)
def sph(loc,s,m,seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2+2,location=loc);o=bpy.context.object;o.scale=s if hasattr(s,'__len__') else(s,)*3;return add(o,m,True)
def lathe(loc,prof,m,v=22):
    bm=bmesh.new();rings=[]
    for r,z in prof: rings.append([bm.verts.new((r*math.cos(2*math.pi*i/v),r*math.sin(2*math.pi*i/v),z)) for i in range(v)])
    for a,b in zip(rings,rings[1:]):
        for i in range(v): bm.faces.new((a[i],a[(i+1)%v],b[(i+1)%v],b[i]))
    bm.faces.new(rings[0][::-1])
    me=bpy.data.meshes.new('l');bm.to_mesh(me);o=bpy.data.objects.new('l',me);o.location=loc;C.objects.link(o);return add(o,m,True)
def coin(loc,r=.17,rot=(0,0,0),m='gold',h=.045):
    v=24;bm=bmesh.new();T,B=[],[]
    for z,L in((h/2,T),(-h/2,B)):
        for rad in(r,r*.8,None):
            ring=[]
            for i in range(v):
                a=2*math.pi*(i+.5)/v
                if rad: x,y=rad*math.cos(a),rad*math.sin(a)
                else:
                    k=.36*r/max(abs(math.cos(a)),abs(math.sin(a)));x,y=k*math.cos(a),k*math.sin(a)
                zz=z if rad==r or rad is None else z
                ring.append(bm.verts.new((x,y,zz if rad!=r*.8 else z*.55)))
            L.append(ring)
    q=lambda a,b,f:[bm.faces.new((a[i],a[(i+1)%v],b[(i+1)%v],b[i]) if f else (b[i],b[(i+1)%v],a[(i+1)%v],a[i])) for i in range(v)]
    q(T[0],T[1],1);q(T[1],T[2],1);q(B[0],B[1],0);q(B[1],B[2],0);q(B[0],T[0],1);q(T[2],B[2],1)
    me=bpy.data.meshes.new('c');bm.normal_update();bm.to_mesh(me);o=bpy.data.objects.new('c',me);o.location=loc;o.rotation_euler=rot;C.objects.link(o);return add(o,m)
# room
box((0,3.2,2),(12,.2,7),'wall',bev=0)
for x in(-3.95,3.95): box((x,2.9,2),(.28,.3,7),'wood2')
box((0,2.9,3.72),(9,.3,.26),'wood2')
# moon window
cyl((0,3.08,2.35),1.42,.12,'wood2',(math.pi/2,0,0),40);cyl((0,3.03,2.35),1.24,.12,'moon',(math.pi/2,0,0),40)
for a in range(3): box((-.62+.62*a,2.95,2.35),(.06,.06,2.5),'wood2',bev=0)
for a in range(3): box((0,2.95,1.73+.62*a),(2.5,.06,.06),'wood2',bev=0)
# shelves
random.seed(9)
for sx in(-1,1):
    for z in(1.05,1.95,2.85):
        box((sx*2.72,2.65,z),(1.95,.6,.09),'wood')
        x=sx*2.72-.78
        while x<sx*2.72+.8:
            k=random.choice(['jar','box','china','scroll','book']);zz=z+.045
            if k=='jar': lathe((x,2.6,zz),[(.1,0),(.17,.1),(.18,.24),(.1,.38),(.12,.43),(0,.43)],random.choice(['jar','red','goldd']),14);x+=.42
            elif k=='china': lathe((x,2.6,zz),[(.07,0),(.15,.16),(.13,.3),(.05,.42),(.08,.52),(0,.52)],random.choice(['china','blue']),14);x+=.38
            elif k=='box': box((x,2.6,zz+.13),(.3,.3,.26),random.choice(['red','robe2','goldd']));x+=.4
            elif k=='scroll':
                for i in range(3): cyl((x+.03*i,2.55,zz+.07+.12*(i==1)),.06,.42,'paper',(math.pi/2,0,0),10)
                x+=.34
            else:
                for i in range(3): box((x+i*.1,2.6,zz+.17+.02*(i%2)),(.08,.28,.36+.04*(i%2)),['blue','red','green'][i],bev=0)
                x+=.42
# counter
box((0,0,-.12),(8.6,1.9,.2),'wood');box((0,.1,-1.1),(8.3,1.5,1.8),'wood2')
for i in range(9): box((-3.8+i*.95,-.68,-1.05),(.82,.06,1.4),'wood')
box((0,-.93,-.12),(8.6,.05,.09),'goldd',bev=0)
# shopkeeper ghost
kx=0
lathe((kx,1.55,-.3),[(.95,0),(.88,.6),(.66,1.25),(.42,1.72),(.3,1.85),(0,1.86)],'robe',26)
box((kx,.98,.75),(.26,.05,1.5),'robe2',(-.33,0,0),bev=0);cyl((kx,1.4,1.45),.4,.12,'goldd',v=24)
sph((kx,1.45,1.92),(.44,.4,.44),'skin',24)
for s in(-1,1):
    sph((kx+s*.165,1.07,1.94),(.075,.05,.095),'eye',12)
    sph((kx+s*.62,.72,.28),(.36,.42,.26),'robe',18);cyl((kx+s*.5,.4,.13),.21,.07,'gold',(math.pi/2.2,0,s*.3),16);cyl((kx+s*.52,.46,.14),.2,.16,'robe2',(math.pi/2.2,0,s*.3),16);sph((kx+s*.46,.3,.08),(.13,.15,.08),'skin',12)

for i in range(-4,5): box((kx+i*.04,1.05+abs(i)*.006,1.715+.0055*i*i),(.044,.04,.04),'blk',bev=0)
for i in(-2,0,2): box((kx+i*.04,1.035,1.735+.0055*i*i),(.03,.03,.03),'china',bev=0)
for q in(-1,1):
    box((kx+q*.2,1.03,2.075),(.2,.05,.05),'hat',(0,q*-.35,0),bev=0)
    for j in range(5): sph((kx+q*(.13+.035*j),1.02-.02*j,1.63-.085*j),(.03,.03,.05),'china',8)
cyl((kx,.86,.95),.3,.05,'goldd',(math.pi/2-.33,0,0),4,sm=False);cyl((kx,.83,.95),.2,.05,'red',(math.pi/2-.33,0,0),20);cyl((kx,.8,.95),.09,.05,'gold',(math.pi/2-.33,0,0),14)
for a in range(-7,8): sph((kx+.42*math.sin(a*.2),1.02-.18*math.cos(a*.2)-.02,1.5-.32*math.cos(a*.2)+.02),.042,'red' if a%3 else 'gold',8)

cyl((kx,1.45,2.28),.47,.12,'hat',v=24);cyl((kx,1.52,2.48),.36,.42,'hat',v=24,r2=.3);cyl((kx,1.13,2.38),.09,.05,'gold',(math.pi/2,0,0),14)
for s in(-1,1): box((kx+s*.82,1.5,2.36),(.72,.05,.17),'hat',(0,s*.12,0),bev=.03)
# bag of luck
bx,by=-1.75,-.25
lathe((bx,by,-.02),[(.36,0),(.6,.12),(.68,.38),(.58,.68),(.3,.9),(.2,.98),(.3,1.12),(.36,1.24),(.3,1.2),(.17,1.0),(0,.98)],'cloth',26)
bpy.ops.mesh.primitive_torus_add(location=(bx,by,.95),major_radius=.23,minor_radius=.05,major_segments=20,minor_segments=8);add(bpy.context.object,'rope',True)
coin((bx,by-.655,.42),.24,(math.pi/2+.08,0,0),'gold')
sph((bx+.2,by-.18,.86),.07,'rope',10);cyl((bx+.23,by-.24,.7),.03,.3,'rope',(.2,.15,0),8)
# jar of bad luck
jx,jy=1.85,-.15
lathe((jx,jy,-.02),[(.34,0),(.52,.16),(.57,.42),(.5,.7),(.34,.86),(.34,.94),(.42,.98),(.42,1.04),(.3,1.04),(.28,.9),(0,.86)],'jar',26)
box((jx,jy-.55,.5),(.34,.02,.5),'paper',(-.05,0,0),bev=0)
for i,(x,z,r) in enumerate([(0,1.02,.21),(-.16,1.16,.15),(.18,1.2,.16),(.03,1.38,.13),(-.1,1.6,.08),(.14,1.72,.06),(0,1.9,.045)]): sph((jx+x,jy,z),r,'luck',14)
for (x,z,r) in [(0,1.02,.21),(-.16,1.16,.15),(.18,1.2,.16),(.03,1.38,.13)]:
    for q in(-1,1): box((jx+x+q*r*.36,jy-r*.97,z+r*.12),(r*.22,.04,r*.42),'eye2',bev=0)
# drawn tokens on counter
coin((-.62,-.5,.02),.22);coin((-.12,-.6,.02),.22);coin((-.42,-.2,.03),.22);coin((-.36,-.46,.085),.22,(.12,.08,.4))
for i in range(6): coin((2.86+.015*(i%2),-.35,.01+i*.05),.19,(0,0,i*.4))
for i in range(4): coin((3.3-.015*(i%2),-.45,.01+i*.05),.19,(0,0,i*.7))
for i in range(3): coin((3.03,-.72,.01+i*.05),.19,(0,0,i*.7))
# golden toad
tx,ty=.72,-.5
sph((tx,ty,.17),(.29,.31,.2),'gold');sph((tx,ty-.2,.26),(.2,.17,.14),'gold')
for s in(-1,1):
    sph((tx+s*.12,ty-.22,.39),.07,'gold',12);sph((tx+s*.125,ty-.28,.4),.035,'eye',8);sph((tx+s*.27,ty-.02,.08),(.12,.17,.09),'goldd',12);sph((tx+s*.18,ty-.3,.03),(.08,.1,.04),'goldd',10)
coin((tx,ty-.38,.2),.09,(math.pi/2,0,0),'goldd',.03)
# abacus-ish ledger
box((-3.05,-.1,.03),(.95,.62,.08),'red',(0,0,.18));box((-3.05,-.1,.08),(.86,.54,.05),'paper',(0,0,.18),bev=0);cyl((-2.66,-.42,.13),.03,.6,'wood',(math.pi/2,0,.9),8)
# lanterns + talismans
for x in(-1.74,1.74):
    sph((x,1.2,2.86),(.4,.4,.35),'lan',18)
    for z in(3.2,2.52): cyl((x,1.2,z),.18,.08,'gold',v=14)
    cyl((x,1.2,3.65),.018,1,'blk',v=6);cyl((x,1.2,2.32),.035,.34,'gold',v=6)
for i,x in enumerate([-1.05,-.62,.62,1.05]): box((x,1.9,3.12-.05*(i%2)),(.24,.02,.6),'paper',(0,0,.1*(-1)**i),bev=0);box((x,1.88,3.12-.05*(i%2)),(.05,.02,.36),'red',(0,0,.1*(-1)**i),bev=0)
# lights
def light(t,loc,e,c,size=.5,rot=(0,0,0)):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=c
    if t=='AREA': l.size=size
    if t=='POINT': l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=rot;C.objects.link(o)
for x in(-1.74,1.74): light('POINT',(x,.75,2.6),125,(1,.5,.22),.25)
light('POINT',(1.85,-.45,1.5),34,(.55,.22,1),.15)
light('POINT',(0,2.6,2.4),46,(.35,.55,1),.6)
light('AREA',(-2.2,-3.6,3.6),130,(1,.74,.5),1.6,(math.radians(52),0,math.radians(-28)))
light('POINT',(.3,-1.6,1.1),16,(1,.8,.5),.3)
light('AREA',(3.4,-3,2.4),30,(.45,.5,1),2,(math.radians(62),0,math.radians(48)))
light('AREA',(-1.6,2.6,3.2),70,(.5,.72,1),.8,(math.radians(-55),0,math.radians(25)))
light('AREA',(1.6,2.6,3.2),70,(.5,.72,1),.8,(math.radians(-55),0,math.radians(-25)))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.045,.13,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.objects.link(co);co.location=(0,-8.2,3.15);d=Vector((0,.4,1.12))-co.location;co.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.lens=44;S.camera=co
for i,o in enumerate([o for o in S.objects if o.type=='MESH']): o.pass_index=i+1
r=S.render;r.engine='CYCLES';S.cycles.samples=140;S.cycles.use_denoising=True;S.cycles.pixel_filter_type='BOX';S.cycles.filter_width=.01
r.resolution_x=480;r.resolution_y=270;S.view_settings.view_transform='Standard'
r.filepath=OUT+'b_beauty.png';bpy.ops.render.render(write_still=True)
# id/normal pass for outlines: override with emission by object
S.cycles.samples=1;S.cycles.use_denoising=False;S.cycles.max_bounces=0;S.view_settings.view_transform='Raw'
for o in S.objects:
    if o.type=='MESH':
        i=o.pass_index;m=bpy.data.materials.new('id');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');u=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(e.outputs[0],u.inputs[0])
        e.inputs[0].default_value=((i%16)/16+.03,(i//16)/16+.03,((i*7)%16)/16,1);o.data.materials.clear();o.data.materials.append(m)
        for p in o.data.polygons:p.material_index=0
r.filepath=OUT+'b_id.png';r.image_settings.color_depth='16';bpy.ops.render.render(write_still=True)
