"""Dr. Foxenfield som 3D-model. Bygges helt i kode og renderes med Blender (bpy) til spillets figurbilleder.
Mål er spillets enheder: x = fremad, y = mod venstre (kameraet står ved -y), z = op. Fødderne står i z = 0."""
import bpy, math, sys, json, os
import numpy as np
from skimage.measure import marching_cubes
from mathutils import Matrix, Vector
sin, cos, pi = math.sin, math.cos, math.pi
A = np.array

# ---------- former (afstandsfelter) ----------
def smin(a, b, k): 
    h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(P, c, r):
    q = (P-A(c))/A(r); l = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q/A(r), axis=-1)
    return l*(l-1)/np.maximum(g, 1e-6)
def cap(P, a, b, r1, r2=None):
    a, b = A(a, float), A(b, float); r2 = r1 if r2 is None else r2; d = b-a
    t = np.clip(((P-a)@d)/max(d@d, 1e-9), 0, 1); return np.linalg.norm(P-a-t[..., None]*d, axis=-1)-(r1+(r2-r1)*t)
def box(P, c, h, r):
    q = np.abs(P-A(c))-A(h)+r; return np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0)-r
def chain(P, pts, rs, k=1.):
    d = None
    for i in range(len(pts)-1):
        c = cap(P, pts[i], pts[i+1], rs[i], rs[i+1]); d = c if d is None else smin(d, c, k)
    return d
def mesh(name, f, lo, hi, step, mats, matf=None, smooth=2):
    ax = [np.arange(lo[i], hi[i]+step, step) for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32); d = f(P)
    v, F, _, _ = marching_cubes(d, 0, spacing=(step,)*3); v = v+A(lo)
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], F[:, ::-1].tolist())
    for m in (mats if isinstance(mats, list) else [mats]): me.materials.append(m)
    if matf is not None: me.polygons.foreach_set('material_index', matf(v[F].mean(1)).astype(np.int32))
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if smooth: s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
    return o
def tube(name, pts, r, mat, cyclic=False, rs=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.resolution_u = 8; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS' if not cyclic else 'POLY'); sp.points.add(len(pts)-1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = rs[i] if rs else 1
    sp.use_cyclic_u = cyclic; sp.use_endpoint_u = not cyclic; sp.order_u = 3; cu.materials.append(mat)
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); return o
def ball(name, c, r, mat, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg//2, location=c); o = bpy.context.object; o.name = name
    o.scale = r if hasattr(r, '__len__') else (r,)*3; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o
def group(objs, M, parent=None):
    e = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.matrix_world = M
    if parent: e.parent = parent
    return e

# ---------- materialer ----------
def lin(h): return tuple(((int(h[i:i+2], 16)/255+.055)/1.055)**2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16)/255/12.92 for i in (1, 3, 5))+(1,)
def mat(name, col, rough=.6, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m
def weave(m, scale, strength):          # fin stofstruktur
    t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = strength
    c = t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Object'], n.inputs['Vector'])
    t.links.new(n.outputs['Fac'], u.inputs['Height']); t.links.new(u.outputs['Normal'], t.nodes['Principled BSDF'].inputs['Normal'])
M = {}
def materials():
    sss = dict(Subsurface_Weight=.22, Subsurface_Scale=1.2, Subsurface_Radius=(1, .35, .2))
    M.update(skin=mat('hud', '#f0b896', .48, **sss), lip=mat('laeber', '#c8405a', .3), hair=mat('haar', '#f3c766', .38, Anisotropic=.5, Coat_Weight=.15), hair2=mat('bryn', '#a87428', .6),
      coat=mat('kittel', '#eef2f8', .8, Sheen_Weight=.25), blouse=mat('bluse', '#12a3a3', .5), pants=mat('bukser', '#2b3a66', .75, Sheen_Weight=.2), boot=mat('stoevler', '#6b3a22', .35, Coat_Weight=.3), sole=mat('saal', '#24150f', .7),
      glove=mat('handsker', '#8a5cf0', .3, Coat_Weight=.4), white=mat('oejne', '#fbfbff', .12, Coat_Weight=1.), iris=mat('iris', '#2f8fd0', .15, Coat_Weight=1.), pupil=mat('pupil', '#0a0f1c', .1, Coat_Weight=1.), lash=mat('vipper', '#3a2018', .6),
      frame=mat('briller', '#d01c3c', .22, Coat_Weight=.6), gold=mat('guld', '#f0b030', .2, Metallic=1.), tie=mat('elastik', '#ff4f8a', .5), blue=mat('pipette', '#2468e8', .22, Coat_Weight=.7), dark=mat('moerk', '#1b2238', .4),
      glint=mat('glimt', '#ffffff', .1, Emission_Color=(1, 1, 1, 1), Emission_Strength=3.), disp=mat('skaerm', '#dff6ff', .2, Emission_Color=lin('#bfeeff'), Emission_Strength=.5), cells=mat('stamceller', '#ff4f8c', .15, Emission_Color=lin('#ff4f8c'), Emission_Strength=.7),
      glass=mat('glas', '#d8f0f8', .05, Alpha=.35, Coat_Weight=1.), pen=mat('kuglepen', '#e8395a', .3))
    weave(M['coat'], 2.6, .06); weave(M['pants'], 3., .12)

# ---------- hoved (nulpunkt midt i kraniet) ----------
def face(P):
    s = lambda y: A([1, y, 1])
    Q = P.copy(); Q[..., 1] = np.abs(Q[..., 1])                    # symmetrisk
    d = ell(Q, (0, 0, .6), (8, 7.1, 8.1)); d = smin(d, ell(Q, (2.2, 0, -4.2), (5.2, 4.7, 4.9)), 2.4)
    d = smin(d, ell(Q, (4.9, 3.1, -2.1), (2.7, 2.5, 2.3)), 1.9); d = smin(d, ell(Q, (5.5, 0, -7.4), (1.9, 1.9, 1.5)), 1.8)
    d = smax(d, -ell(Q, (9.2, 3.05, .7), (2.5, 2.3, 1.7)), 1.3)
    d = smin(d, cap(Q, (7.1, 0, 1.5), (8.9, 0, -1.4), .65, .95), 1.1); d = smin(d, ell(Q, (8., .85, -1.75), (.8, .65, .55)), .5)
    d = smin(d, ell(Q, (6.6, 0, -4.5), (1.35, 2.3, 1.1)), 1.)       # mundparti
    d = d+.16*np.exp(-(cap(Q, (7.4, 2., -2.2), (6.3, 3.1, -4.8), 0)/.42)**2)   # let smilefold
    d = smin(d, ell(Q, (-.7, 7.1, -.6), (1.7, .8, 2.3)), .5); d = d+.35*np.exp(-(ell(Q, (-.5, 7.8, -.4), (.9, .5, 1.4))/.5)**2)
    return smin(d, cap(P, (-.6, 0, -4), (-1.2, 0, -7.2), 2.75, 2.75), 1.6)
def surf(y, z, x0=12.):                                              # x på ansigtets forside
    xs = np.linspace(x0, 0, 600); P = np.stack([xs, np.full(600, y), np.full(600, z)], -1); return float(xs[np.argmax(face(P) < 0)])
def hair(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    az = np.arctan2(y, z-2.); rid = .17*np.sin(az*24+x*.25)+.08*np.sin(az*51)
    d = ell(P, (-1., 0, 1.3), (8.9, 8.3, 8.9))+rid
    d = smax(d, -ell(P, (8.6, 0, -2.5), (7.4, 7.6, 8.8)), .7); d = smax(d, -(z+.62*np.minimum(x, 0)*-.0+4.6+.35*x), .9)
    for s in (-1, 1):                                                # løse lokker foran ørerne
        d = smin(d, chain(P, [(2.6, s*6.2, 5), (2.9, s*7.4, 0), (2.2, s*7.2, -5.), (3.1, s*6.9, -8.2)], [1.4, 1.15, .8, .15])+.1*np.sin(y*6+x*4), .8)
    # pandehår redt til siden fra en skilning
    for i, (yy, zz, r) in enumerate([(-6.9, 1.9, 1.5), (-5.2, 3.7, 1.7), (-3.2, 5.0, 1.7), (-1.2, 5.9, 1.5)]):
        d = smin(d, chain(P, [(4.2, 3.2, 8.9), (6.6-i*.05, (yy+3.2)/2, 8.3), (7.2-abs(yy)*.42, yy, zz)], [1.5, r, .35], .8)+.12*np.sin((z*1.1-y*.6)*3.3), .45)
    d = smin(d, chain(P, [(4.4, 3.4, 8.8), (6.4, 5.2, 6.4), (4.6, 6.7, 2.4)], [1.4, 1.4, .3], .8)+.12*np.sin((z+y)*3.6), .45)
    return d
def head(blink=0., mouth=0., smil=1., vred=0., haette=False):      # haette: patienten har operationshætte og ingen briller
    m = M; o = [mesh('ansigt', face, (-9, -9, -12), (11, 9, 10), .22, m['skin']), mesh('haar', hair, (-11, -10, -9.5), (10, 10, 11.5), .2, m['hair'], smooth=1)]
    for s in (-1, 1):
        c = Vector((5.75, s*3.0, .55)); g = Vector((1, -.12, .0)).normalized()      # blikket er frem og en anelse mod kameraet
        bpy.ops.mesh.primitive_uv_sphere_add(segments=200, ring_count=140, radius=2.35, location=c); e = bpy.context.object
        for q in ('white', 'iris', 'pupil'): e.data.materials.append(m[q])
        for f in e.data.polygons: a = f.center.normalized().angle(g); f.material_index = 2 if a < .25 else 1 if a < .56 else 0
        bpy.ops.object.shade_smooth(); o.append(e); o.append(ball('glimt', c+Vector((2.18, -.55, .85)), .3, m['glint'], 12))
        open_ = 1.15*(1-blink)-1.2*blink                                           # øvre låg og vipper
        lid = mesh('laag', lambda P, c=c, s=s: smax(np.linalg.norm(P-A(c), axis=-1)-2.55, -(P[..., 2]-(c.z+open_)+.10*(P[..., 1]-c.y)*s*1.), .12), tuple(c-Vector((3, 3, 3))), tuple(c+Vector((3, 3, 3))), .14, m['skin']); o.append(lid)
        pts = []
        for i in range(11):
            t = -1.+i/10*2.; y = c.y+t*2.2; z = c.z+open_-.10*(y-c.y)*s; xx = c.x+math.sqrt(max(.05, 2.62**2-(y-c.y)**2-(z-c.z)**2)); pts.append((xx, y, z-.04))
        o.append(tube('vipper', pts, .24, m['lash'], rs=[.5+.9*(i/10 if s > 0 else 1-i/10) for i in range(11)]))
        low = [(c.x+math.sqrt(max(.05, 2.4**2-(t*1.9)**2-1.55**2)), c.y+t*1.9, c.z-1.55+.25*t*t) for t in np.linspace(-1, 1, 7)]; o.append(tube('nederst', low, .09, m['hair2']))
        br = [(surf(s*y, z)+.12, s*y, z) for y, z in ((1.5, 3.55-vred), (2.7, 4.15-vred*.3), (4.1, 4.2+vred*.3), (5.4, 3.3+vred*.3))]; o.append(tube('bryn', br, .36, m['hair2'], rs=[1., 1.1, .8, .35]))
        if haette: continue
        fr = []                                                                     # brillestel
        for i in range(48):
            a = i/48*2*pi; u, v = cos(a), sin(a); fr.append((9.15-.075*(abs(s*3.15+math.copysign(abs(u)**.62, u)*2.75))**2*.55, s*3.15+math.copysign(abs(u)**.62, u)*2.75, .35+math.copysign(abs(v)**.62, v)*2.25))
        o.append(tube('stel', fr, .27, m['frame'], True)); o.append(tube('stang', [(7.9, s*5.9, 1.1), (5.2, s*7.3, 1.2), (-.6, s*7.7, 1.1)], .24, m['frame']))
        o.append(ball('oerering', (-.3, s*8., -3.6), .62, m['gold'], 16))
    if not haette: o.append(tube('bro', [(9.1, -.6, .9), (9.45, 0, 1.15), (9.1, .6, .9)], .24, m['frame']))
    ys = np.linspace(-2.05, 2.05, 9)
    for dz, r, up in ((-4.28, .42, 1), (-4.95, .52, 0)):                             # læber med et lille smil
        o.append(tube('laebe', [(surf(y, dz+.06*y*y)+.08, y, dz+(.075*y*y if up else .19*y*y)*smil-(mouth if not up else 0)) for y in ys], r, m['lip'], rs=[max(.15, 1-(y/2.15)**2)**.5 for y in ys]))
    if mouth: o.append(ball('mund', (surf(0, -4.7)-.1, 0, -4.7-mouth/2), (.5, 1.3, .5+mouth/2), m['dark'], 16))
    if haette: return o
    bpy.ops.mesh.primitive_torus_add(major_radius=1.75, minor_radius=.75, location=(-9.4, 0, 3.2), rotation=(0, pi/2-.25, 0)); t = bpy.context.object; t.data.materials.append(m['tie']); bpy.ops.object.shade_smooth(); o.append(t)
    return o

# ---------- krop ----------
def build(p, gun=False):
    """p: t1,b1,t2,b2 (nært og fjernt ben: lår frem, knæbøj), lean, arm, sway, tail, twist, breath, blink, mouth, yaw, hyaw, lift"""
    g = lambda k, d=0.: p.get(k, d); m = M; L = 10.6
    leg = lambda t, b: (A([sin(t)*L, -cos(t)*L]), A([sin(t)*L+sin(t-b)*L, -cos(t)*L-cos(t-b)*L]), t-b)
    n, f = leg(g('t1'), g('b1')), leg(g('t2'), g('b2')); hz = 3.4-min(n[1][1], f[1][1])+g('lift'); hx = g('hx'); H = A([hx, 0, hz])
    objs = []
    # ben og støvler
    def limb(P):
        d = ell(P, H+A([-.4, 0, .4]), (4.3, 4.6, 4.2))
        for s, l in ((-1, n), (1, f)):
            y = s*2.7; hip = H+A([0, y, 0]); kn = H+A([l[0][0], y*.95, l[0][1]]); an = H+A([l[1][0], y*.9, l[1][1]])
            q = smin(cap(P, hip, kn, 3.3, 2.75), cap(P, kn, an+(kn-an)*.1, 2.7, 2.15), .9); ax = (an-kn)/L
            q = q+.09*np.sin(((P-kn)@ax)*2.1+P[..., 1])*np.exp(-(np.linalg.norm(P-kn, axis=-1)/3.4)**2); d = smin(d, q, .8)
        return d
    objs.append(mesh('bukser', limb, (hx-24, -8, -1), (hx+24, 8, hz+6), .34, m['pants']))
    for s, l in ((-1, n), (1, f)):
        an = H+A([l[1][0], s*2.45, l[1][1]]); a = max(-1.15, min(.35, l[2]*.8)); ca, sa = cos(a), sin(a)
        def shoe(P, an=an, ca=ca, sa=sa):
            q = P-an; X = q[..., 0]*ca-q[..., 2]*sa*-1*-1; Z = q[..., 0]*sa*-1*-1+q[..., 2]*ca; X = q[..., 0]*ca+q[..., 2]*sa*-1; Q = np.stack([X, q[..., 1], Z], -1)
            d = cap(Q, (-.2, 0, 3.6), (-.2, 0, -.6), 2.55, 2.35); d = smin(d, cap(Q, (-.6, 0, -1.2), (4.6, 0, -1.7), 2.1, 1.65), 1.3); d = smax(d, -(Z+3.1), .25)
            return smin(d, box(Q, (-1.5, 0, -2.6), (1.4, 1.7, .8), .3), .2)
        def sole(c, an=an, ca=ca, sa=sa): q = c-an; return ((q[:, 0]*sa+q[:, 2]*ca) < -2.45).astype(int)
        objs.append(mesh('stoevle', shoe, tuple(an-A([8, 4, 8])), tuple(an+A([9, 4, 7])), .22, [m['boot'], m['sole']], sole))
    # overkrop i egne koordinater, hælder fra hoften
    up = []; tb = g('breath')
    def torso(P):
        Q = P.copy(); Q[..., 1] = np.abs(Q[..., 1]); d = ell(Q, (-.2, 0, .5), (5.4, 6.2, 4.6)); d = smin(d, ell(Q, (-.1, 0, 6.3), (4., 4.6, 4.2)), 2.4)
        d = smin(d, ell(Q, (0, 0, 11.4+tb*.3), (4.9+tb*.15, 5.7, 5.2)), 2.6); d = smin(d, ell(Q, (1.6, 0, 5.4), (6., 6.9, 6.6)), 2.4) if g('mand') else smin(d, ell(Q, (3.2+tb*.15, 2.5, 10.9+tb*.3), (2.5, 2.7, 2.5)), 1.7)
        d = smin(d, cap(Q, (-.5, 0, 15.3+tb*.4), (-.6, 5.9, 14.2+tb*.4), 2.5, 2.7), 2.); d = smin(d, cap(P, (-1.2, 0, 15), (-.9, 0, 18.2), 3.7, 3.5), 1.1)
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; v = np.abs(y)-np.clip((z-5.)*.36, 0, 3.3); inn = np.clip(-v/.25, 0, 1)*(x > 1.5); d = d+.55*inn
        d = d+.07*np.sin(z*2.3+np.abs(y)*1.6)*np.exp(-((z-6.)/3.)**2); return smax(d, z-18., .3)
    def front(c): v = np.abs(c[:, 1])-np.clip((c[:, 2]-5.)*.36, 0, 3.3); return np.where((v < 0) & (c[:, 0] > 1.2), np.where(c[:, 2] > 13.6+np.abs(c[:, 1])*.45, 2, 1), 0)
    up.append(mesh('overkrop', torso, (-8, -10.5, -5), (8, 10.5, 19), .24, [m['coat'], m['blouse'], m['skin']], front))
    tx = lambda y, z: float(np.linspace(9, 0, 400)[np.argmax(torso(np.stack([np.linspace(9, 0, 400), np.full(400, y), np.full(400, z)], -1)) < 0)])
    for s in (-1, 1):                                                               # revers og knapper
        pts = [(tx(s*(min(3.3, (z-5.)*.36)+.75), z)+.1, s*(min(3.3, (z-5.)*.36)+.75), z) for z in np.linspace(5.4, 16.2, 9)]; pts.append((-.6, s*4., 18.3))
        r = tube('revers', pts, .62, m['coat'], rs=[.5, .8, 1.1, 1.5, 1.9, 1.8, 1.4, 1.2, 1.2, 1.2]); up.append(r)
    for z in (4., 1.2): up.append(ball('knap', (tx(-.3, z)+.1, -.3, z), .5, m['disp'], 14))
    y = -4.1; x = tx(y, 9.6)                                                         # brystlomme med kuglepenne
    up.append(mesh('lomme', lambda P: smax(np.abs(torso(P)-.12)-.3, box(P, (x, y-.1, 9.1), (4, 1.5, 1.8), .3), .15), (x-4, y-3, 6), (x+4, y+3, 12), .16, m['coat']))
    for k, q in ((-.5, 'pen'), (.4, 'blue')): xx = tx(y+k, 11.4); up.append(tube('pen', [(xx+.35, y+k, 10), (xx+.5, y+k, 12.)], .3, m[q]))
    up.append(tube('kaede', [(tx(yy, 14.6+abs(yy)*.55)+.1, yy, 14.6+abs(yy)*.55) for yy in np.linspace(-2.2, 2.2, 9)], .13, m['gold']))
    up.append(tube('hals', [(-1., 0, 13.5), (-.9, 0, 17), (-.5+g('nod')*-3, 0, 21.5)], 2.85, m['skin']))
    # fjern arm
    def arm(sh, a, bend, side):
        d1 = A([sin(a), .16*side, -cos(a)]); d2 = A([sin(a+bend), -.1*side, -cos(a+bend)]); el = sh+d1*8.4; wr = el+d2*7.4
        def slv(P): return smin(cap(P, sh, el, 2.95, 2.5), cap(P, el, wr, 2.45, 2.35), .8)+.1*np.sin(((P-el)@d2)*2.3+P[..., 1])*np.exp(-(np.linalg.norm(P-el, axis=-1)/4.)**2)
        def hand(P):
            c = wr+d2*2.5; q = smin(cap(P, wr-d2*.5, wr+d2*1.2, 1.7), ell(P, c, (1.9, 1.5, 1.9)), .8)
            for k in range(4): b = c+d2*1.+A([(k-1.5)*.35, (k-1.5)*.75, 0]); q = smin(q, chain(P, [b, b+d2*1.4, b+d2*1.7+A([d2[2]*-1.1, 0, d2[0]*1.1])], [.62, .58, .5], .3), .35)
            return smin(q, cap(P, c+A([.6, -.9*side, 0]), c+d2*1.7+A([1.2, -1.2*side, 0]), .65, .55), .4)
        lo, hi = np.minimum(np.minimum(sh, el), wr)-7, np.maximum(np.maximum(sh, el), wr)+7
        return [mesh('aerme', slv, tuple(lo), tuple(hi), .24, m['coat']), mesh('hand', hand, tuple(wr-7), tuple(wr+7), .2, m['glove'])]
    up += arm(A([-.5, 6.6, 14.]), g('arm', .3), g('elbow', .9), 1)
    if 'arm2' in p: up += arm(A([-.5, -6.6, 14.]), g('arm2'), g('elbow2'), -1)      # nær arm uden pipette (tegneserien)
    R = Matrix.Translation(Vector(H)) @ Matrix.Rotation(g('lean'), 4, 'Y'); Tw = R @ Matrix.Rotation(g('twist'), 4, 'Z')
    # kittelskøder: en flade rundt om hoften, åben foran, med folder, der følger benene
    N, K = 72, 26; vs, fs = [], []; sw = g('sway')
    for j in range(K):
        v = j/(K-1); 
        for i in range(N):
            a = .30+i/(N-1)*(2*pi-.60); ca, sa = cos(a), sin(a); near = 1/(1+math.exp(sa*3)) ; legx = n[0][0]*near+f[0][0]*(1-near)   # a=0 er lige frem
            r = .88+.54*v**.85; x = (5.55*r+.35*v*sin(a*7+1))*ca; y = -(6.3*(.86+.36*v**.85)+.3*v*sin(a*7))*sa
            fw = max(0, legx)/L; bk = max(0, -legx)/L
            x += v**1.2*(max(0, ca)**.7*fw*9.5-max(0, -ca)**.7*(bk*8.5+max(0, sw)*1.05)+(-ca if ca < 0 else 0)*0)-v**1.6*sw*.28*(1 if ca < .2 else .35)
            z = 4.4-v*(16.4-max(0, -ca)*max(0, sw)*.62-max(0, ca)*fw*3.2)+.35*v*sin(a*3)
            for s, l in ((-1, n), (1, f)):                    # stoffet skubbes ud, så låret aldrig stikker igennem
                if s*y > 0:
                    k0 = A([0, 0.]); k1 = l[0]; q = A([x, z]); t = np.clip((q-k0)@k1/(k1@k1), 0, 1); dd = np.linalg.norm(q-k1*t); R_ = 4.3
                    if dd < R_: y = s*max(abs(y), 2.7+math.sqrt(R_**2-dd**2))
            vs.append((hx+x, y, max(.7, hz+z))); 
            if j and i: q = j*N+i; fs.append((q, q-1, q-N-1, q-N))
    me = bpy.data.meshes.new('skoeder'); me.from_pydata(vs, [], fs); me.materials.append(m['coat']); sk = bpy.data.objects.new('skoeder', me); bpy.context.collection.objects.link(sk)
    s = sk.modifiers.new('t', 'SOLIDIFY'); s.thickness = .55; s = sk.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); objs.append(sk)
    root = bpy.data.objects.new('figur', None); bpy.context.collection.objects.link(root)
    for o in objs: o.parent = root
    group(up, Tw, root)
    # hoved og hestehale
    hd = head(g('blink'), g('mouth'), g('smil', 1.), g('vred'), bool(g('mand'))); hc = Tw @ Vector((.7, 0, 27.2+tb*.4)); HM = Matrix.Translation(hc) @ Matrix.Rotation(g('hyaw'), 4, 'Z') @ Matrix.Rotation(g('nod'), 4, 'Y'); group(hd, HM, root)
    b = HM @ Vector((-9.6, 0, 3.2)); dr = g('tail', [0, 0]); wav = g('wave'); pts, rs = [], []
    for i in range(9):
        t = i/8; back = 5.6*sin(min(1, t*1.7)*pi/2)+dr[0]*t**1.1+.9*sin(wav+t*4)*t; dn = -17*t**1.25+2.2*sin(t*pi)+dr[1]*t**1.2; pts.append(A([b.x-back, b.y-.4*t, b.z+dn+.7*sin(wav+1+t*4)*t])); rs.append([1.7, 3., 3.7, 3.8, 3.5, 2.9, 2.2, 1.3, .25][i])
    P0 = A(pts)
    def tl(P):
        d = chain(P, pts, rs, 1.2); s = P@A([.35, 0, 1.]); return d+.2*np.sin(P[..., 1]*3.1+np.sin(s*.4)*1.3)+.12*np.sin(P[..., 1]*7+s*.3+P[..., 0]*1.5)
    objs.append(mesh('hestehale', tl, tuple(P0.min(0)-5), tuple(P0.max(0)+5), .24, m['hair'], smooth=1)); objs[-1].parent = root
    sh = Tw @ Vector((-.4, -7., 14.)); root.matrix_world = Matrix.Rotation(-g('yaw', .5), 4, 'Z') @ Matrix.Translation(Vector((-hx*0, 0, 0)))
    bpy.context.view_layer.update(); w = root.matrix_world @ sh
    return root, w

# ---------- pipettearm (nulpunkt i skulderen, løbet peger mod +x, 6 enheder under) ----------
def gunarm(multi=False):
    m = M; o = []; sh, el, wr = A([0, 0, 0.]), A([2.6, -1.2, -7.6]), A([9.6, -.2, -6.6])
    def slv(P): 
        d = smin(cap(P, sh, el, 3.1, 2.65), cap(P, el, wr, 2.6, 2.5), .9); return d+.11*np.sin(((P-el)@A([.9, 0, .2]))*2.2+P[..., 2])*np.exp(-(np.linalg.norm(P-el, axis=-1)/4.5)**2)
    o.append(mesh('aerme', slv, (-5, -6, -13), (13, 5, 5), .22, m['coat']))
    c = A([13.2, 0, -6.6])
    def hand(P):
        d = smin(cap(P, wr, wr+A([1.6, 0, 0]), 1.8), ell(P, c+A([0, .2, -.6]), (2.6, 2.1, 2.3)), .9)
        for k in range(4): x = c[0]-1.6+k*1.25; d = smin(d, chain(P, [(x, .9, -8.2), (x, -1.5, -8.4), (x, -2.55, -6.9), (x-.1, -2.1, -5.3)], [.75, .78, .74, .62], .3), .28)
        return smin(d, chain(P, [(c[0]-1.4, -.6, -4.9), (c[0]+.6, -1.1, -4.1), (c[0]+2.2, -.9, -4.4)], [.95, .8, .65], .4), .4)
    o.append(mesh('hand', hand, (8, -5, -12), (18, 4, -1), .18, m['glove']))
    ax = lambda f, lo, hi, mm, st=.18: o.append(mesh('pip', f, lo, hi, st, mm))
    ax(lambda P: smin(cap(P, (8.6, 0, -6), (20, 0, -6), 1.9, 2.5), box(P, (17.5, 0, -5.2), (3.4, 1.9, 2.2), .8), .8), (5, -5, -10), (24, 5, -1), m['blue'])
    ax(lambda P: smax(cap(P, (5.6, 0, -6), (8, 0, -6), 1.15), -P[..., 0]+4.6, .3), (3, -3, -9), (10, 3, -3), m['cells'])
    ax(lambda P: box(P, (17.8, -1.95, -5.), (2.1, .35, 1.25), .3), (15, -3, -7), (21, -1, -3), m['disp'], .12)
    o.append(tube('cifre', [(16.6, -2.36, -5.5), (17.2, -2.36, -4.5), (17.8, -2.36, -5.5)], .16, m['dark'])); o.append(tube('cifre', [(18.5, -2.36, -5.4), (19.2, -2.36, -5.4)], .16, m['dark']))
    if multi:
        ax(lambda P: box(P, (23.4, 0, -6), (1.6, 1.7, 7), .6), (20, -3, -14), (27, 3, 2), m['blue'])
        rows = (-11, -6, -1)
    else:
        ax(lambda P: cap(P, (21.6, 0, -6), (24, 0, -6), 2., 1.7), (18, -3, -9), (27, 3, -3), m['disp']); rows = (-6,)
    for z in rows:
        ax(lambda P, z=z: cap(P, (24.6, 0, z), (31.6, 0, z), 1.5, .45), (22, -2, z-2), (33, 2, z+2), m['cells'], .13)
        ax(lambda P, z=z: cap(P, (24.6, 0, z), (31.8, 0, z), 1.7, .6), (22, -2.2, z-2.2), (33, 2.2, z+2.2), m['glass'], .13)
    return group(o, Matrix.Identity(4))

# ---------- scene ----------
def scene(w, h, px, samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); materials(); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_denoising = True; c.max_bounces = 5
    s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'; s.render.resolution_x = int(w*px); s.render.resolution_y = int(h*px); s.render.resolution_percentage = 100
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, 1, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = .42
    cam = bpy.data.objects.new('kamera', bpy.data.cameras.new('k')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h); cam.data.clip_end = 500
    for loc, e, size, col in (((45, -75, 85), 62000, 34, (1, .93, .84)), ((-60, -50, 25), 11000, 50, (.6, .75, 1)), ((-45, 60, 60), 80000, 26, (.55, .8, 1)), ((60, 40, 30), 26000, 26, (1, .55, .75))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('lys', l); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector((0, 0, 30))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return cam
def aim(cam, cx, cz, pitch=0., yaw=0.):
    d = Vector((sin(yaw)*cos(pitch), -cos(yaw)*cos(pitch), sin(pitch))); t = Vector((cx, 0, cz)); cam.location = t+d*150; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
STAND = dict(t1=.2, b1=.16, t2=-.2, b2=.12, lean=.04, arm=.25, elbow=.7, yaw=.6, hyaw=-.12)
