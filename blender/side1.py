"""Tegneseriens side 1. python side1.py <mappe> <lag> [skala]: renderer farver, normaler og dybde for ét lag. python side1.py <mappe> tusch: laver tegning af dem alle."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
OUT, JOB = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1.
SIZE = {'1': (2000, 680), '2': (1100, 720), '3': (1300, 700)}
if JOB != 'tusch':
    from fox import *
    import random; random.seed(4)
    W, H = SIZE[JOB[0]]; cam = scene(100, 100, 1, 28 if Q > .6 else 16); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = int(W*Q), int(H*Q); cam.data.type = 'PERSP'; s.render.threads_mode = 'FIXED'; s.render.threads = 2
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
    BGN = s.world.node_tree.nodes['Background']
    def world(c, e): BGN.inputs[0].default_value = lin(c); BGN.inputs[1].default_value = e
    def look(p, t, lens): cam.data.lens = lens; cam.location = p; cam.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.clip_end = 2000
    def area(p, t, e, size, c):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; l.color = lin(c)[:3]; o = bpy.data.objects.new('lys', l); s.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
    def point(p, e, c, r=2.):
        l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = r; l.color = lin(c)[:3]; o = bpy.data.objects.new('lys', l); s.collection.objects.link(o); o.location = p; return o
    def glow(n, c, e): return mat(n, c, .3, Emission_Color=lin(c), Emission_Strength=e)
    def cube(c, h, m, rot=(0, 0, 0), bev=.35):
        bpy.ops.mesh.primitive_cube_add(size=2, location=c, rotation=rot); o = bpy.context.object; o.scale = h; bpy.ops.object.transform_apply(location=False, rotation=False); o.data.materials.append(m)
        if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
        return o
    def cyl(c, r, h, m, rot=(0, 0, 0), r2=None):
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=h, location=c, rotation=rot); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); e = o.modifiers.new('e', 'EDGE_SPLIT'); return o
    G = dict(floor=mat('gulv', '#31425f', .32), fuge=mat('fuge', '#1a2438', .6), wall=mat('vaeg', '#2c3c5e', .8), panel=mat('panel', '#3b4f78', .7), wood=mat('bord', '#8fa3bf', .35), cab=mat('skab', '#435a86', .5), dark=mat('m', '#141b2e', .5), steel=mat('staal', '#9fb0c8', .25, Metallic=.8),
             glass=mat('g', '#bfeaf2', .05, Alpha=.28, Coat_Weight=1.), paper=mat('papir', '#e8edf5', .8), goo=glow('slim', '#6dff5a', 1.6), blue=glow('blaa', '#4fd0ff', 1.4), pink=glow('pink', '#ff5a9c', 1.4), red=mat('roed', '#d8283c', .4))
    LIQ = [G['goo'], G['blue'], G['pink']]
    def flask(x, y, z, k=1., q=0):
        cyl((x, y, z+1.6*k), 2.4*k, 3.2*k, LIQ[q], r2=1.55*k); cyl((x, y, z+2.6*k), 2.7*k, 5.2*k, G['glass'], r2=.8*k); cyl((x, y, z+6.2*k), .8*k, 2.6*k, G['glass'])
    def tubes(x, y, z, n=5):
        cube((x, y, z+2.2), (n*1.1, 1.2, .3), G['wood'])
        for i in range(n): xx = x+(i-(n-1)/2)*2.1; cyl((xx, y, z+2.4), .7, 4.8, LIQ[(i*2)%3]); cyl((xx, y, z+3.6), .85, 7., G['glass'])
    def room(back=75):
        cube((0, 0, -1), (400, 300, 1), G['floor'], bev=0)
        for i in range(-16, 17): cube((i*18, 0, .02), (.16, 300, .05), G['fuge'], bev=0)
        for j in range(-9, 9): cube((0, j*18, .02), (400, .16, .05), G['fuge'], bev=0)
        cube((0, back+2, 60), (400, 2, 60), G['wall'], bev=0); cube((0, back-.6, 3), (400, .8, 3), G['dark'])
        for i in range(-10, 11): cube((i*30, back-.2, 34), (.4, .4, 40), G['dark'], bev=0)
    def bench(x, y, w):
        cube((x, y, 20), (w, 11, 1.), G['wood']); 
        n = max(1, int(w/11))
        for i in range(n):
            xx = x-w+(i+.5)*2*w/n
            if i == n//2: continue                        # åbent rum under bordet
            cube((xx, y+.5, 9.6), (w/n-.5, 9.6, 9.4), G['cab']); cube((xx, y-9.3, 14.6), (w/n-1.5, .3, 3.2), G['panel']); cube((xx, y-9.3, 6.), (w/n-1.5, .3, 4.6), G['panel']); cube((xx, y-9.9, 16), (2.2, .4, .4), G['steel'])
    def shelf(x, y, z, w):
        cube((x, y, z), (w, 5, .6), G['wood']); xx = x-w+4
        while xx < x+w-3:
            q = random.random()
            if q < .4: flask(xx, y, z+.6, .8+random.random()*.4, random.randrange(3)); xx += 6.5
            elif q < .8: h = 4+random.random()*4; cyl((xx, y, z+.6+h/2), 1.9, h, random.choice([G['paper'], G['cab'], G['red']])); cyl((xx, y, z+1.2+h), 2.1, 1.2, G['dark']); xx += 5.4
            else:
                for k in range(3): cube((xx+k*1.6-1, y, z+5), (.7, 3, 4.4), random.choice([G['red'], G['panel'], G['paper']]))
                xx += 6.5
    if JOB[0] == '1':                                    # vågner på gulvet
        fox, red = 'f' in JOB, 'r' in JOB; look((6, -104, 21), (9, 0, 17), 33)
        room(); world('#3a5fae', .5); area((-50, -50, 60), (-8, -12, 14), 75000, 18, '#8fc0ff'); area((20, -80, 22), (-8, -4, 24), 16000, 10, '#ffd0c0'); area((0, 60, 60), (0, -20, 0), 70000, 16, '#7fb4ff')
        if not fox:
            bench(-62, 62, 34); bench(52, 62, 44); shelf(-60, 70, 40, 26); shelf(-60, 70, 55, 26); shelf(66, 70, 40, 24)
            for x, k, q in ((-88, 1.5, 0), (-78, 1.1, 2), (-46, 1.3, 1), (20, 1.4, 0), (58, 1.6, 2), (84, 1.2, 1)): flask(x, 58, 21, k, q)
            tubes(-62, 57, 21); tubes(38, 57, 21, 6); cube((72, 62, 28), (9, 5, 6.6), G['dark']); cube((72, 56.8, 28.6), (7.8, .3, 5.2), G['blue'])
            cube((0, 74, 33), (13, 1, 13), G['steel']); cube((0, 73.4, 33), (11.6, 1, 11.6), glow('nat', '#1d3f8f', 1.1)); cyl((5, 72.2, 37), 3.6, .4, glow('maane', '#e8f4ff', 3.), (pi/2, 0, 0)); cube((0, 72.4, 33), (.5, .5, 11.6), G['steel']); cube((0, 72.4, 33), (11.6, .5, .5), G['steel'])
            # væltet skammel, papir, skår og en rullet kolbe
            cyl((52, 10, 5.6), 6, 1.6, G['red'], (0, pi/2, .5)); cyl((60, 14, 5.6), .9, 17, G['steel'], (0, pi/2, .5)); cyl((67.5, 18, 5.6), 5, 1, G['steel'], (0, pi/2, .5))
            for i in range(9): cube((random.uniform(-80, 85), random.uniform(-45, 40), .12+i*.01), (3.4, 4.6, .05), G['paper'], (0, 0, random.random()*3), 0)
            for i in range(16): a = random.random()*6; q = random.random()*9; cyl((44+cos(a)*q, -28+sin(a)*q*.8, .3), random.uniform(.6, 1.9), .3, G['glass'], (random.random()*.5, 0, a), 0)
            mesh('pyt', lambda P: ell(P, (38, -30, 0), (13, 7, .55))+.7*np.sin(P[..., 0]*.7)*np.cos(P[..., 1]*.8)*.4, (20, -42, -.5), (56, -18, 2), .5, G['goo'])
        else:
            for o in bpy.data.objects: 
                if o.type == 'MESH': o.is_shadow_catcher = o.name == 'Cube'; o.hide_render = o.name != 'Cube'
            root, w = build(dict(t1=1.5, b1=.06, t2=2.2, b2=1.72, lean=-.22, arm=-.8, elbow=.2, arm2=1.55, elbow2=1.95, yaw=.62, hyaw=-.34, nod=.22, blink=.6, mouth=.5, smil=-1.1, tail=[-2, 5], sway=-1)); root.matrix_world = Matrix.Translation((-17, -2, 0)) @ Matrix.Scale(.66, 4) @ root.matrix_world
        lamp = (28, 69, 41)
        if not fox: cyl((28, 71, 41), 4.6, 5, G['dark'], (pi/2, 0, 0)); bpy.ops.mesh.primitive_uv_sphere_add(radius=3.4, location=lamp); bpy.context.object.data.materials.append(glow('alarm', '#ff2030', 14 if red else .4)); bpy.ops.object.shade_smooth()
        if red: point((28, 58, 41), 300000, '#ff1e34', 3); area((60, -30, 70), (-10, 0, 8), 110000, 14, '#ff3040')
    if JOB[0] == '2':                                    # nærbillede med PIP
        look((0, -62, 27), (6, 0, 27.4), 42); world('#1b2c66', .30); s.render.film_transparent = True
        area((26, -30, 14), (0, 0, 27), 9500, 7, '#ff6aa8'); area((30, -26, 34), (0, 0, 27), 8000, 8, '#6fe4ff'); area((-40, 34, 50), (0, 0, 26), 26000, 14, '#ff2a3c'); area((-30, -40, 60), (0, 0, 24), 5000, 20, '#5a86ff')
        if 'f' in JOB:
            root, w = build(dict(STAND, yaw=1.02, hyaw=.10, nod=.05, arm2=.12, elbow2=.35, smil=.2, mouth=.38 if 'b' not in JOB else .2, blink=1. if 'b' in JOB else 0., tail=[2, 0])); root.matrix_world = Matrix.Translation((-9.5, 0, -22.5)) @ root.matrix_world
        else:
            g = gunarm()
            for o in list(bpy.data.objects):
                if o.name.startswith('cifre'): bpy.data.objects.remove(o)
            eye = glow('oeje', '#0a2a4a', 0.); scr = M['disp'].node_tree.nodes['Principled BSDF']; scr.inputs['Base Color'].default_value = lin('#7ff0ff'); scr.inputs['Emission Color'].default_value = lin('#7ff0ff'); scr.inputs['Emission Strength'].default_value = 1.
            o = cube((17.9, -2.75, -5.4), (2.5, .3, 2.0), M['disp']); o.parent = g
            for x in (-6.2, -4.6): o = ball('oeje', (18.4, -3.05, x), (.72, .12, .36) if 'b' not in JOB else (.12, .12, .3), eye, 20); o.parent = g
            o = tube('smil', [(16.9, -3.07, -6.3), (16.45, -3.07, -5.4), (16.9, -3.07, -4.5)], .15, eye); o.parent = g
            g.matrix_world = Matrix.Translation((5.5, -15, .5)) @ Matrix.Rotation(-pi/2+.14, 4, 'Y') @ Matrix.Scale(1.4, 4)
    if JOB[0] == '3':                                    # den knuste tank
        look((-2, -96, 27), (11, 0, 16.5), 34); room(78); world('#3a5fae', .42); DX = 50
        if 'k' in JOB:                                   # skikkelsen i døren
            for o in bpy.data.objects: 
                if o.type == 'MESH': o.hide_render = True
            sort = mat('sort', '#050912', 1.)
            for k in list(M): M[k] = sort
            root, w = build(dict(t1=.5, b1=.2, t2=-.45, b2=.35, lean=.1, arm=.4, elbow=.5, arm2=-.4, elbow2=.4, yaw=-1.95, tail=[4, 2], sway=2)); root.matrix_world = Matrix.Translation((DX+1, 71, 0)) @ Matrix.Scale(.6, 4) @ root.matrix_world; world('#5fd8ff', .15); area((DX, 110, 40), (DX, 70, 20), 60000, 20, '#8fe8ff')
        else:
            TX, TY, R = -26, 12, 15.
            cyl((TX, TY, 2.5), R+3, 5, G['steel']); cyl((TX, TY, 5.6), R+1.6, 1.4, G['dark']); cyl((TX, TY, 55), R+3, 7, G['steel']); cyl((TX, TY, 51), R+1.4, 1.4, G['dark']); cyl((TX, TY, 64), 4, 14, G['steel'])
            for a in (.5, 2.6, 4.4): cyl((TX+cos(a)*(R+1.6), TY+sin(a)*(R+1.6), 28), .8, 48, G['steel'])
            n = 120; vs, fs = [], []
            for i in range(n+1):
                a = i/n*2*pi; fr = max(0, cos(a+pi/2-.5))                             # størst hul mod os og døren
                tt = (i/n*17+.3*sin(i/n*31))%1; top = 34-min(1, fr*1.7)*24+(11-5*fr)*(1-abs(tt*2-1))**1.0; vs += [(TX+cos(a)*R, TY+sin(a)*R, 6), (TX+cos(a)*R, TY+sin(a)*R, max(8, min(50, top)))]
                if i: k = i*2; fs.append((k-2, k, k+1, k-1))
            me = bpy.data.meshes.new('skal'); me.from_pydata(vs, [], fs); me.materials.append(G['glass']); o = bpy.data.objects.new('skal', me); s.collection.objects.link(o); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .5
            cyl((TX, TY, 8), R-.8, 4, G['goo']); point((TX, TY, 30), 5200, '#5dff6a', 6); point((TX, TY, 48), 5000, '#c8ffd0', 3)
            for i in range(4): a = i*1.7; cyl((TX+cos(a)*6, TY+sin(a)*6, 44), .5, 14, G['dark']); cyl((TX+cos(a)*6, TY+sin(a)*6, 36.5), .9, 2, G['pink'])
            pud = lambda P: ell(P, (-14, -14, 0), (24, 13, .6))+.25*np.sin(P[..., 0]*.45)*np.cos(P[..., 1]*.55); mesh('pyt', pud, (-46, -34, -.5), (18, 6, 2), .5, G['goo'])
            for i in range(26): a = random.random()*6.3; q = 6+random.random()*20; cyl((-10+cos(a)*q*1.1, -14+sin(a)*q*.7, .7), random.uniform(.8, 3.2), .35, G['glass'], (random.random()*.6, random.random()*.4, a), 0)
            wet = glow('vaad', '#4dff74', 1.5); p0, p1 = A([10., -10, 0]), A([DX+0., 74, 0]); d = (p1-p0)/np.linalg.norm(p1-p0); nn = A([-d[1], d[0], 0]); an = math.atan2(d[1], d[0])
            for i in range(9):                                                         # våde fodspor mod døren
                c = p0+d*(i*10.5+2)+nn*(2.6 if i % 2 else -2.6); mm = wet
                for q, r in ((0, (2.6, 1.7)), (-4.4, (1.7, 1.4))): x = c+d*q; bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(x[0], x[1], .05), rotation=(0, 0, an)); o = bpy.context.object; o.scale = (r[0], r[1], .16); o.data.materials.append(mm)
                for t in range(4): x = c+d*(3.7-.3*abs(t-1))+nn*((t-1.5)*.95); bpy.ops.mesh.primitive_uv_sphere_add(radius=.55, location=(x[0], x[1], .05)); o = bpy.context.object; o.scale[2] = .4; o.data.materials.append(mm)
            cube((DX, 75.5, 24), (12.5, .6, 24), glow('doer', '#a8f0ff', 3.2)); 
            for x in (-1, 1): cube((DX+x*13.6, 75, 24.5), (1.3, 2, 25), G['steel'])
            cube((DX, 75, 50), (15, 2, 1.4), G['steel']); area((DX, 72, 26), (DX-24, 0, 0), 26000, 22, '#8fe8ff'); bench(4, 64, 22); flask(-8, 60, 21, 1.4, 1); tubes(10, 59, 21); shelf(4, 72, 42, 18); cube((-74, 40, 22), (10, 12, 22), G['cab']); cube((-74, 27.6, 30), (7, .4, 9), G['blue'])
            cube((86, 56, 20), (9, 9, 20), G['cab']); flask(84, 52, 40, 1.5, 2)
    def save(n): s.render.filepath = f'{OUT}/{JOB}_{n}.png'; bpy.ops.render.render(write_still=True)
    save('farve')
    def over(kind):                                      # hjælpebilleder til tuschstregerne
        m = bpy.data.materials.new(kind); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); L(e.outputs[0], o.inputs[0])
        if kind == 'normal': g = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = v.inputs[2].default_value = (.5,)*3; L(g.outputs['Normal'], v.inputs[0]); L(v.outputs[0], e.inputs[0])
        else:
            c = t.nodes.new('ShaderNodeCombineColor'); q = t.nodes.new('ShaderNodeObjectInfo'); z = t.nodes.new('ShaderNodeCameraData'); d = t.nodes.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = 260; r = t.nodes.new('ShaderNodeNewGeometry')
            L(q.outputs['Random'], c.inputs[0]); L(z.outputs['View Z Depth'], d.inputs[0]); L(d.outputs[0], c.inputs[1]); L(c.outputs[0], e.inputs[0])
        return m
    s.view_settings.view_transform = 'Raw'; s.cycles.samples = 6; s.cycles.use_denoising = False; s.render.image_settings.color_depth = '16'; s.render.dither_intensity = 0
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.is_shadow_catcher: o.hide_render = True
        if o.type in ('MESH', 'CURVE') and o.data.materials and any(q and q.name in ('g', 'glas') for q in o.data.materials) and JOB[0] != '3': pass
    for k in ('normal', 'dybde'): bpy.context.view_layer.material_override = over(k); save(k)
    print('FERDIG', JOB)
else:
    from PIL import Image
    from scipy import ndimage as nd
    import glob
    for f in sorted(glob.glob(f'{OUT}/*_farve.png')):
        n = os.path.basename(f)[:-10]; im = np.asarray(Image.open(f).convert('RGBA')).astype(float)/255; h, w = im.shape[:2]; k = w/SIZE[n[0]][0]; al = im[..., 3:]; c = im[..., :3]
        nm = np.asarray(Image.open(f'{OUT}/{n}_normal.png').convert('RGBA')).astype(float)/255
        import subprocess; raw = Image.open(f'{OUT}/{n}_dybde.png'); dp = np.asarray(raw.convert('RGBA')).astype(float)/255
        def ed(a): return np.hypot(nd.sobel(a, 0), nd.sobel(a, 1))/8
        z = dp[..., 1]; e = np.clip((sum(ed(nd.gaussian_filter(nm[..., i], .7*k)) for i in range(3))-.075)*7, 0, 1); e = np.maximum(e, np.clip((ed(dp[..., 0])-.004)*60, 0, 1)); e = np.maximum(e, np.clip((ed(nm[..., 3])-.03)*9, 0, 1))
        e = np.clip(nd.gaussian_filter(nd.grey_dilation(e, size=(max(1, round(2*k)),)*2), .7*k)*1.25, 0, 1); e *= .62+.38*np.clip(1.25-z*1.2, 0, 1)      # tyndere længst væk
        g = np.stack([nd.median_filter(c[..., i], max(3, int(5*k)|1)) for i in range(3)], -1); L = g.max(-1, keepdims=True); N = 6; q = np.sqrt(np.clip(L, 0, 1))*N; fl = np.floor(q); t = np.clip((q-fl-.5)*5+.5, 0, 1); L2 = ((fl+t)/N)**2
        r = g*(L2*.8+L*.2)/np.maximum(L, 1e-3); m = r.mean(-1, keepdims=True); r = m+(r-m)*1.22                  # flade toner og stærkere farver
        yy, xx = np.mgrid[:h, :w]; p = 9*k; u, v = (xx+yy)/p*.7071*pi_ if (pi_ := 3.14159) else 0, (xx-yy)/p*.7071*3.14159; dot = (np.cos(u)*np.cos(v)); lum = nd.gaussian_filter(L[..., 0], 3*k); ht = np.clip((dot-(lum*5.5-.35))*3, 0, 1)*np.clip(1.4-lum*3, 0, 1); r = r*(1-.30*ht[..., None])      # raster i skyggerne
        r = r*(1-e[..., None])+np.array([.025, .03, .075])*e[..., None]; a = np.maximum(al[..., 0], e*(nd.maximum_filter(al[..., 0], 5) > .3))
        Image.fromarray((np.clip(np.dstack([r, a]), 0, 1)*255).astype('uint8')).save(f'{OUT}/{n}.png'); print(n, w, h)
