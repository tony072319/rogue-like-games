# 第 5 种画风的老虎机底图：Blender 建模渲染。用法：python machine.py <输出目录>
import bpy,math,random,sys,os,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def rgb(c): return (*[(int(c[i:i+2],16)/255)**2.2 for i in(0,2,4)],1)
def mat(n,c,rough=.5,metal=0,em=None,es=0,noise=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=rgb(c);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if em: b.inputs['Emission Color'].default_value=rgb(em);b.inputs['Emission Strength'].default_value=es
    if noise:
        x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=noise;x.inputs['Detail'].default_value=6
        r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.62
        c1=rgb(c);r.color_ramp.elements[0].color=(c1[0]*.55,c1[1]*.5,c1[2]*.5,1);r.color_ramp.elements[1].color=c1
        t.links.new(x.outputs['Fac'],r.inputs['Fac']);t.links.new(r.outputs['Color'],b.inputs['Base Color'])
        k=t.nodes.new('ShaderNodeBump');k.inputs['Strength'].default_value=.35;t.links.new(x.outputs['Fac'],k.inputs['Height']);t.links.new(k.outputs['Normal'],b.inputs['Normal'])
    return m
body=mat('body','74855a',.45,.55,noise=1.3);dark=mat('dark','2c3328',.6,.4,noise=2);trim=mat('trim','b08a3c',.35,.8,noise=3);black=mat('black','0a0c08',.4)
scr=mat('scr','1a1204',.3,0,'e8b040',2.2);red=mat('red','c0301c',.3,.1);gold=mat('gold','e8a830',.3,.75);wood=mat('wood','4a2f1c',.7,0,noise=2.5);steel=mat('steel','9aa088',.3,.9)
bon=mat('bon','ffcf60',.3,0,'ffb030',9);boff=mat('boff','5a3a10',.4,0,'a05010',.35);led=mat('led','0a0805',.3);glow=mat('glow','7cff6a',.3,0,'58e040',3.5)
def fin(o,m,bev=0,seg=2):
    o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg
    return o
def box(x,y,z,sx,sy,sz,m,bev=.06,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev)
def cyl(x,y,z,r,h,m,rot=(0,0,0),v=24,bev=0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=v);o=fin(bpy.context.object,m,bev);bpy.ops.object.shade_smooth_by_angle(angle=.7);return o
def sph(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=20,ring_count=12);o=fin(bpy.context.object,m);bpy.ops.object.shade_smooth();return o
F=(math.pi/2,0,0)
box(0,.6,0,18,.6,10,dark,0)                                   # 后墙
for x in(-6.9,6.9): box(x,.1,1.2,1.7,.5,6.4,body,.12)
def frame(cx,cz,w,h,t,d,m,y=-.5,bev=.09):                      # 带洞的边框
    box(cx,y,cz+h/2+t/2,w+2*t,d,t,m,bev);box(cx,y,cz-h/2-t/2,w+2*t,d,t,m,bev);box(cx-w/2-t/2,y,cz,t,d,h,m,bev);box(cx+w/2+t/2,y,cz,t,d,h,m,bev)
R={}
SC=(-1.1,2.35,6.6,3.0);frame(*SC,.42,1.2,body);frame(SC[0],SC[1],SC[2]-.05,SC[3]-.05,.12,.5,trim,-1.05,.03);box(SC[0],-.05,SC[1],SC[2],.1,SC[3],scr,0);R['screen']=(*SC,-.1)
LD=(4.6,2.35,2.9,3.0);frame(*LD,.3,.9,body);box(LD[0],-.05,LD[1],LD[2],.1,LD[3],led,0);R['led']=(*LD,-.1)
RX=(-3.4,-1.1,1.2);RZ=-1.35;RW,RH=1.95,2.2
box(-1.1,-.35,RZ,8.4,1.0,3.3,body,.16)
for i,x in enumerate(RX):
    frame(x,RZ,RW,RH,.14,.5,trim,-1.0,.04);box(x,-.9,RZ,RW,.1,RH,black,0);R[f'reel{i}']=(x,RZ,RW,RH,-.96)
box(4.6,-.35,-1.35,2.9,1.0,3.3,body,.16)                       # 拉杆座
box(4.6,-1.0,-1.35,.62,.4,2.5,black,.1);frame(4.6,-1.35,.62,2.5,.14,.4,trim,-1.05,.04)
for x,z in((3.45,.0),(5.75,.0),(3.45,-2.7),(5.75,-2.7),(-5.0,.0),(2.8,.0),(-5.0,-2.7),(2.8,-2.7)): cyl(x,-.9,z,.11,.14,steel,F,6)
box(0,-2.1,-3.75,17,4.2,.5,wood,.08)                           # 台面
box(-1.1,-1.35,-3.28,8.6,1.6,.45,body,.14)
for x,m in((-3.4,trim),(-1.1,red),(1.2,trim)): cyl(x,-1.5,-3.0,.62 if m is red else .42,.32,m,(0,0,0),28,.07)
A=[];B=[]                                                      # 灯泡
def bulb(x,z,y=-1.12): (A if (len(A)+len(B))%2 else B).append(sph(x,y,z,.115,boff))
for i in range(12): bulb(SC[0]-3.5+i*7.0/11,SC[1]+1.72)
for i in range(5): bulb(SC[0]+3.52,SC[1]+1.2-i*.6)
for i in range(12): bulb(SC[0]+3.5-i*7.0/11,SC[1]-1.72)
for i in range(5): bulb(SC[0]-3.52,SC[1]-1.2+i*.6)
cyl(-6.9,-.45,.9,.42,3.6,black,(0,0,0),24);cyl(-6.9,-.5,.1,.36,1.9,glow,(0,0,0),24)     # 运气管
for z in(-.95,2.75): cyl(-6.9,-.45,z,.55,.28,trim,(0,0,0),24,.05)
for k in range(5): box(-6.35,-.75,-.4+k*.65,.3,.08,.07,trim,0)
for z in(3.4,2.6,1.8): cyl(6.95,-.25,z,.3,.3,trim,F,24,.04);cyl(6.95,-.42,z,.2,.1,black,F,20)
for z in(.6,.2,-.2,-.6,-1.0): box(6.95,-.2,z,1.1,.2,.12,black,.03)
coins=[]
def coin(x,y,z,rx=0,ry=0): coins.append(cyl(x,y,z,.36,.11,gold,(rx,ry,random.random()*6),24,.025))
for cx,cy,n in((-6.7,-2.2,9),(-5.9,-1.7,13),(-7.4,-1.6,12),(-6.6,-1.2,15),(-5.7,-2.8,5),(-7.6,-2.9,6),(6.3,-1.9,8),(7.1,-1.4,12),(7.3,-2.6,5),(5.5,-2.7,3)):
    for k in range(n): coin(cx+random.uniform(-.05,.05),cy+random.uniform(-.05,.05),-3.44+k*.115)
for k in range(34):
    a=random.choice((-1,1));coin(a*random.uniform(4.4,8.2),random.uniform(-4,-1.2),-3.42+random.random()*.12,random.uniform(-.35,.35),random.uniform(-.35,.35))
for k in range(9): coin(random.uniform(-3.6,3.6),random.uniform(-3.9,-3.0),-3.43,random.uniform(-.12,.12),0)
lev=[]
def lever(a):                                                  # a=1 上，-1 下
    for o in lev: bpy.data.objects.remove(o)
    lev.clear();p=Vector((4.6,-.9,-1.35));e=p+Vector((0,-1.6-1.0*(1-abs(a)),1.55*a));d=e-p;q=d.to_track_quat('Z','Y').to_euler();c=(p+e)/2
    lev.append(cyl(*c,.13,d.length,steel,q,16));lev.append(sph(*e,.46,red))
def light(t,loc,e,c,size=1,to=None):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=c
    if t=='AREA': l.size=size
    else: l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l);o.location=loc;S.collection.objects.link(o)
    if to: o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
light('AREA',(-6,-9,8),1500,(1,.8,.48),3,(-1,0,0));light('AREA',(10,-6,1),420,(.35,.75,.62),3,(4,0,-1));light('POINT',(-6.5,-3.6,-1.4),45,(1,.7,.3),.4);light('POINT',(7,-3.4,-1.2),30,(1,.6,.25),.4)
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.012,.02,.016,1)
cam=bpy.data.cameras.new('c');cam.lens=45;co=bpy.data.objects.new('c',cam);co.location=(0,-20,0);co.rotation_euler=(math.pi/2,0,0);S.collection.objects.link(co);S.camera=co
S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.filter_width=.7;S.view_settings.view_transform='Standard'
def shot(n,w=480,h=270): S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.render.filepath=OUT+'/'+n;bpy.ops.render.render(write_still=True)
bpy.context.view_layer.update();J={}
for k,(cx,cz,w,h,y) in R.items():
    a=w2c(S,co,Vector((cx-w/2,y,cz+h/2)));b=w2c(S,co,Vector((cx+w/2,y,cz-h/2)));J[k]=[round(a.x*480),round((1-a.y)*270),round(b.x*480),round((1-b.y)*270)]
json.dump(J,open(OUT+'/rects.json','w'));print(J)
def bulbs(on,off):
    for o in on:o.data.materials[0]=bon
    for o in off:o.data.materials[0]=boff
lever(1);bulbs(A,B);shot('m0.png');bulbs(B,A);shot('m1.png');bulbs(A+B,[]);S.cycles.samples=28;lever(.1);shot('l1.png');lever(-1);shot('l2.png')
