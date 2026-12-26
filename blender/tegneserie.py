"""Tegneseriens billeder. Rude 1-7 er fra den første historie (1, 2 og 7 bruges stadig), 8-9 og a-d er den nye, s er skibet. python tegneserie.py <mappe> <lag> [skala]: renderer farver, normaler og dybde for ét lag. python tegneserie.py <mappe> tusch: laver tegning af dem alle."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
OUT, JOB = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1.
SIZE = {'1': (2000, 680), '2': (1100, 720), '3': (1300, 700), '4': (1500, 740), '5': (1000, 740), '6': (1100, 740), '7': (1500, 740), '8': (2000, 680), '9': (1000, 740), 'a': (1500, 740), 'b': (1500, 740), 'c': (1300, 740), 'd': (1300, 740), 's': (1000, 740)}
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
    def place(root, w, T):                               # flyt figuren og find skulderens nye plads
        root.matrix_world = T @ root.matrix_world; return T @ w
    def pip(at, yaw, pitch, k):                          # PIP i hånden, med ansigtet mod kameraet
        g = gunarm()
        for o in list(bpy.data.objects):
            if o.name.startswith('cifre'): bpy.data.objects.remove(o)
        eye = glow('oeje', '#0a2a4a', 0.); b = M['disp'].node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin('#7ff0ff'); b.inputs['Emission Color'].default_value = lin('#7ff0ff'); b.inputs['Emission Strength'].default_value = 1.
        o = cube((17.9, -2.75, -5.4), (2.5, .3, 2.0), M['disp']); o.parent = g
        for x in (-6.2, -4.6): o = ball('oeje', (18.4, -3.05, x), (.72, .12, .36), eye, 20); o.parent = g
        o = tube('smil', [(16.9, -3.07, -6.3), (16.45, -3.07, -5.4), (16.9, -3.07, -4.5)], .15, eye); o.parent = g
        g.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(-yaw, 4, 'Z') @ Matrix.Rotation(pitch, 4, 'Y') @ Matrix.Scale(k, 4)
    def klon():                                          # samme kvinde, men grønblå som i spillet
        for k, c in dict(skin='#b4e6d6', lip='#1d6f78', hair='#a6f0dc', hair2='#2c7f78', coat='#4c8794', blouse='#0c2c38', pants='#0f2430', boot='#12222c', glove='#1c3f4a', frame='#0c1a22', tie='#0c2c38', gold='#5fffe0').items(): M[k].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin(c)
        b = M['iris'].node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin('#5fffe0'); b.inputs['Emission Color'].default_value = lin('#5fffe0'); b.inputs['Emission Strength'].default_value = 1.6
    def only(names):                                     # figurlag: gulvet fanger kun skyggen
        for o in bpy.data.objects:
            if o.type == 'MESH': o.is_shadow_catcher = o.name == 'Cube'; o.hide_render = o.name != 'Cube'
    def sproejte(r, l, fyld=.6):                         # langs +z, nålen peger op
        o = [cyl((0, 0, l/2), r, l, G['glass']), cyl((0, 0, l*(1-fyld/2)-.1*r), r*.86, l*fyld, G['goo']), cyl((0, 0, l*(1-fyld)-r*.45), r*.88, r*.7, G['dark']), cyl((0, 0, -l*.12), r*.3, l*.9, G['paper']), cyl((0, 0, -l*.57), r*1.05, r*.28, G['paper']), cyl((0, 0, 0), r*1.75, r*.3, G['paper']), cyl((0, 0, l+r*.45), r*.55, r*.9, G['paper'], r2=r*.28), cyl((0, 0, l+r*2.6), r*.09, r*3.6, G['steel'])]
        for i in range(7): o.append(cube((0, -r*1.01, l*(.16+i*.12)), (r*(.42 if i % 2 else .28), .05*r, .035*r), G['dark'], bev=0))
        return group(o, Matrix.Identity(4))
    if JOB[0] == '4':                                    # patienten
        look((-4, -100, 43), (-6, 0, 26.5), 43); room(60); world('#41609e', .5); area((-20, -50, 80), (-6, 0, 24), 70000, 20, '#cfe6ff'); area((60, 30, 60), (10, 0, 20), 52000, 16, '#4fd8e8'); point((16, 4, 34), 4000, '#6dff9a', 8)
        if 'f' in JOB:
            only(0); root, w = build(dict(STAND, yaw=.58, hyaw=-.22, nod=.16, lean=.07, mouth=.35, smil=-.5, arm=.35, elbow=.9, tail=[1, 0])); K = .62; w = place(root, w, Matrix.Translation((-39, -8, 0)) @ Matrix.Scale(K, 4)); pip(w, .50, .22, K)
        else:
            sheet, blank = mat('lagen', '#dfeaf6', .8), mat('taeppe', '#4f8fc0', .85); weave(blank, 1.4, .15)
            cube((9, 0, 15), (33, 12, 1.4), G['steel']); cube((9, 0, 18.4), (32, 11.5, 2.4), sheet, bev=1.4); cube((-25, 0, 24), (1.2, 12, 11), G['wood'], bev=1.); cube((43, 0, 20), (1.2, 12, 7), G['wood'], bev=1.)
            for x in (-22, 40):
                for y in (-10, 10): cyl((x, y, 7.5), .8, 14, G['steel']); cyl((x, y, 1.4), 1.5, 1.4, G['dark'], (pi/2, 0, 0))
            cube((9, -12.6, 23.5), (18, .4, .5), G['steel']); [cyl((x, -12.6, 20), .4, 7, G['steel']) for x in (-8, 3, 14, 26)]
            mesh('pude', lambda P: ell(P, (-14.5, 0, 22), (8.5, 10.5, 2.9)), (-25, -12, 17), (-4, 12, 27), .4, sheet)
            def tp(P):
                d = chain(P, [(-3, 0, 22), (6, 0, 23), (18, 0, 21.5), (33, 0, 21.5)], [6.4, 6., 5., 4.4], 3.); d = smin(d, box(P, (18, 0, 19.6), (23, 12.2, 2.2), 1.), 2.6); d = smin(d, ell(P, (36, -2.4, 24), (2.4, 2.2, 3.2)), 2.); d = smin(d, ell(P, (36, 2.4, 24), (2.4, 2.2, 3.2)), 2.); return d+.22*np.sin(P[..., 0]*.55+P[..., 1]*.5)
            mesh('taeppe', tp, (-10, -14, 15), (42, 14, 31), .4, blank); cube((-5, 0, 24.4), (2.2, 8.5, 3.6), sheet, bev=1.6)
            M['hair'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin('#2f9f9a'); M['skin'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin('#e6b8a4')
            hd = head(1., 0., 0., 0., True)
            for o in list(hd):                               # ingen lokker eller pandehår: en glat hætte
                if o.name.startswith('haar'): hd.remove(o); bpy.data.objects.remove(o)
            hd.append(mesh('haette', lambda P: smax(ell(P, (-1., 0, 1.6), (9.1, 8.7, 9.3))+.12*np.sin(np.arctan2(P[..., 1], P[..., 0])*16)*np.clip((3-P[..., 2])/4, 0, 1), -(P[..., 2]-.2-.55*P[..., 0]), .5), (-11, -10, -9), (10, 10, 12), .22, M['hair']))
            maske = mat('maske', '#a8ecf4', .15, Alpha=.72, Coat_Weight=1.); hd.append(mesh('maske', lambda P: smax(ell(P, (6.3, 0, -3.4), (5.2, 4.3, 4.9)), -(P[..., 0]-4.6), .6), (3, -6, -10), (13, 6, 3), .2, maske)); hd.append(ball('ventil', (11.6, 0, -4.2), 1.5, G['steel'], 20)); hd.append(tube('strop', [(5.4, -4.2, -2.6), (1, -7.6, -1.4), (-4, -7.9, .5)], .35, G['paper']))
            group(hd, Matrix.Translation((-13.5, -1.5, 27.6)) @ Matrix.Rotation(.98, 4, 'X') @ Matrix.Rotation(-pi/2+.18, 4, 'Y') @ Matrix.Scale(.62, 4))
            tube('slange', [(-10.2, -6.5, 33), (-7, -10, 32), (2, -11, 27), (10, 13, 26), (17, 24, 24)], .55, G['paper'])
            cube((20, 28, 13), (9, 7, 13), G['cab']); cube((20, 27, 36), (11, 5, 8.5), G['dark'], bev=1.); cube((20, 21.8, 36.6), (9.6, .3, 6.6), mat('skaerm', '#06281c', 1., Specular_IOR_Level=0.)); [cyl((13+i*3, 20.6, 22), .8, .8, LIQ[i % 3], (pi/2, 0, 0)) for i in range(5)]
            cyl((-31, 16, 27), .5, 54, G['steel']); cyl((-31, 16, 53), .4, 9, G['steel'], (0, pi/2, 0)); cube((-27.5, 15, 46.4), (3.4, 1.1, 4.8), G['glass'], bev=1.); cube((-27.5, 14.6, 44.8), (2.9, 1., 2.8), G['pink'], bev=.8); cyl((-27.5, 15, 51.8), .9, 1.6, G['steel']); tube('drop', [(-27.5, 14, 41), (-26, 10, 34), (-18, 4, 27), (-8, -4, 26)], .28, G['paper'])
            cube((64, 40, 20), (10, 10, 20), G['cab']); flask(62, 34, 40, 1.4, 1); shelf(-52, 55, 38, 14); shelf(-8, 55, 47, 11)
    if JOB[0] == '5':                                    # klonen med sprøjten
        look((3, -66, 27), (3.5, 0, 25.6), 40); world('#123a44', .4); area((24, -34, 4), (2, 0, 26), 17000, 8, '#5dffc0'); area((-34, 26, 46), (0, 0, 26), 32000, 12, '#4fe0ff'); area((-16, -44, 48), (0, 0, 27), 30000, 12, '#e6fff6'); klon()
        root, w = build(dict(STAND, yaw=.52, hyaw=-.42, nod=.08, mouth=.25, smil=1.7 if 'b' not in JOB else 1.7, vred=1.05, blink=.30 if 'b' not in JOB else 1., arm2=1.15, elbow2=1.0, arm=.2, elbow=.4, tail=[2, 0])); place(root, w, Matrix.Translation((-8, 0, -24.5))); bpy.context.view_layer.update()
        hs = [o for o in bpy.data.objects if o.name.startswith('hand')]; cs = [sum((o.matrix_world @ v.co for v in o.data.vertices), Vector())/len(o.data.vertices) for o in hs]; c = min(cs, key=lambda q: q.y); print('haand', c)
        g = sproejte(2.1, 13.); g.matrix_world = Matrix.Translation(c+Vector((.2, -2.2, -3.))) @ Matrix.Rotation(.30, 4, 'Y')
    if JOB[0] == '6':                                    # ind i sprøjten
        look((0, -96, 26), (0, 0, 17), 36); world('#17405a', .5)
        if 'k' in JOB:
            klon(); area((40, -40, 30), (0, 0, 20), 60000, 12, '#6dffb0'); area((-30, 40, 60), (0, 0, 20), 80000, 12, '#6fe4ff'); area((-20, -60, 50), (0, 0, 20), 95000, 14, '#e6fff6')
            root, w = build(dict(t1=.5, b1=.9, t2=-.3, b2=.9, lean=.2, arm=2.3, elbow=.4, arm2=.9, elbow2=.9, yaw=.8, hyaw=-.2, mouth=.7, smil=1.6, vred=1., sway=6, tail=[4, 14])); place(root, w, Matrix.Translation((0, 0, -9)) @ Matrix.Scale(.72, 4))
        else:
            cube((0, 0, -1), (200, 60, 1), G['steel'], bev=0); area((-40, -40, 60), (0, 0, 8), 90000, 18, '#9fdcff'); area((50, 40, 40), (0, 0, 8), 60000, 14, '#5dffa0'); point((14, -4, 12), 9000, '#6dff8a', 6); room_b = cube((0, 62, 40), (200, 1, 60), G['wall'], bev=0)
            for i in range(-6, 7): cube((i*22, 60.5, 40), (.4, .4, 60), G['dark'], bev=0)
            g = sproejte(9.5, 50, .55); g.matrix_world = Matrix.Translation((31, 0, 11)) @ Matrix.Rotation(.10, 4, 'Z') @ Matrix.Rotation(-pi/2, 4, 'Y')      # nålen mod venstre, hvor klonen står
            for x, q in ((-52, 1), (-41, 2), (58, 0)): flask(x, 38, 0, 2., q)
            cube((44, 36, 1.), (13, 9, 1.), G['paper']); tubes(40, 34, 2, 5)
    if JOB[0] == '7':                                    # mikroskopet
        look((5, -98, 33), (5, 0, 26.5), 37); world('#41609e', .5); area((-30, -60, 60), (-16, 0, 30), 60000, 16, '#ffe6d0'); area((30, 40, 60), (10, 0, 26), 60000, 14, '#6fd0ff'); area((-60, 20, 50), (-20, 0, 30), 40000, 14, '#ff5a7a')
        if 'f' in JOB:
            only(0); root, w = build(dict(STAND, yaw=.62, hyaw=-.28, nod=.02, lean=.08, mouth=.4, smil=1.3, vred=.5, arm=.5, elbow=1.1, tail=[1, 0])); K = .70; w = place(root, w, Matrix.Translation((-19, 6, -2)) @ Matrix.Scale(K, 4)); pip(w, .45, -.30, K)
        else:
            room(66); bench(4, 40, 70); shelf(-46, 60, 50, 24); shelf(46, 60, 50, 24); cube((22, -4, 9), (30, 14, 1.2), G['wood']); cube((22, -4, 4), (28, 12, 4.4), G['cab'])
            for x, q in ((-34, 2), (-22, 0), (64, 1)): flask(x, 36, 21, 1.5, q)
            tubes(6, 36, 21, 6); hv, gu, li = mat('hvid', '#eef4fb', .25, Coat_Weight=.6), M['gold'], glow('linse', '#4fa8ff', 1.2); X = 26
            cube((X, -4, 11.4), (11, 8, 1.4), hv, bev=.9); cube((X+8.5, -4, 21), (1.9, 3, 9.6), hv, bev=.8); cube((X+3, -4, 31), (7, 2.8, 2.2), hv, (0, -.35, 0), .8); cube((X-2, -4, 19), (7.5, 6, .7), G['dark'], bev=.2); cube((X-2, -5, 19.9), (4, 1.4, .15), G['glass'], bev=0); cyl((X-2, -4, 15.4), 2.2, 4, li)
            tb = [cyl((0, 0, -1), 3.5, 14, hv), cyl((0, 0, -4.5), 3.75, 1.3, gu), cyl((0, 0, 3), 3.75, 1.3, gu), cyl((0, 0, 7.8), 2.5, 4.4, G['dark']), cyl((0, 0, 10.2), 2.9, 1.2, gu), cyl((0, 0, -9), 3.0, 2.4, G['steel']), cyl((-1.2, 0, -12), 1.5, 4.2, gu, r2=1.6), cyl((-1.2, 0, -14.4), 1.1, .8, li), cyl((2.2, 0, -11), 1.2, 3., G['steel'])]; group(tb, Matrix.Translation((X-2, -4, 35.6)) @ Matrix.Rotation(-.0, 4, 'Y'))
            for y in (-7.6,): cyl((X+8.5, y, 20), 2.6, 1.6, gu, (pi/2, 0, 0)); cyl((X+8.5, y-1, 20), 1.5, 1.6, G['dark'], (pi/2, 0, 0))
            for i in range(4): cube((2+i*3.4, -10-i, 10.3+i*.02), (3.4, 2.6, .05), G['paper'], (0, 0, i*.4), 0)
    def tint(**k):
        for n, c in k.items(): M[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin(c)
    def drop(o): bpy.data.objects.remove(o)
    def neid(p, T):                                      # Dr. Neidermann: Reviewer 2. Skaldet isse, tottet hår, overskæg, monokel og butterfly
        tint(skin='#e9ae8a', lip='#a8564a', hair='#8d93a3', hair2='#4a4c58', coat='#6b4430', blouse='#f2ecda', pants='#2a2430', glove='#e9ae8a', iris='#7a9a3a', boot='#201a1c'); M['skin'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .4
        root, w = build(dict(p, mand=1)); O = lambda n: [o for o in bpy.data.objects if o.name.startswith(n)]
        h = O('haar')[0]; H = h.parent; B = O('kaede')[0].parent
        for n in ('haar', 'vipper', 'pen', 'hestehale', 'kaede', 'nederst'):
            for o in O(n): drop(o)
        for o in O('bryn'): o.data.bevel_depth = .74
        def fr(P):
            x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = ell(P, (-1.2, 0, .6), (8.7, 8.2, 8.6)); d = smin(d, ell(np.stack([x, np.abs(y), z], -1), (-2.6, 8.2, 1.2), (3.6, 2.6, 3.4)), 1.2)
            return smax(smax(smax(d, z-2.6-.8*np.sin(y*.9), .6), -(z+5.6), .6), x-2.4-.3*z, .6)+.28*np.sin(z*2.4+np.sin(y*1.3)*1.4)+.14*np.sin(z*5+x*2)
        n = [mesh('krans', fr, (-12, -12.5, -8), (5, 12.5, 6), .2, M['hair'], smooth=1)]
        for i in range(0): n.append(tube('overskaeg', [(-3-i*.8, -6.6, 5.2), (-1.6-i, -2, 8.75), (-1.8-i, 3, 8.4), (-3-i, 6.4, 5.4)], .24, M['hair']))
        def sk(P):
            Q = P.copy(); Q[..., 1] = np.abs(Q[..., 1]); return chain(Q, [(8.9, .3, -3.3), (8.7, 2., -3.9), (7.7, 3.9, -3.8), (6.9, 5.4, -2.5), (6.9, 5.9, -1.4)], [1., 1.05, .8, .42, .16], .6)+.12*np.sin(P[..., 2]*4+Q[..., 1]*3)
        n.append(mesh('skaeg', sk, (4, -8, -6.5), (12, 8, 1), .17, M['hair2'], smooth=1)); n.append(mesh('naese', lambda P: smin(ell(P, (9.1, 0, -1.3), (1.9, 1.55, 1.6)), ell(np.stack([P[..., 0], np.abs(P[..., 1]), P[..., 2]], -1), (8.6, 1.3, -1.8), (1.1, .9, .9)), .5), (6, -4, -4), (13, 4, 2), .2, M['skin']))
        ring = [(9.0-.05*(cos(a)*2.7-0)**2, -3.05+cos(a)*2.7, .5+sin(a)*2.7) for a in np.linspace(0, 2*pi, 41)[:-1]]; n.append(tube('monokel', ring, .26, M['gold'], True)); n.append(tube('snor', [(8.2, -5.7, -.2), (6.6, -7., -3.4), (3.4, -8.2, -6)], .1, M['gold']))
        for o in n: o.parent = H
        bow = mat('butterfly', '#b01c38', .5); t = [mesh('butterfly', lambda P: smin(box(np.stack([P[..., 0], np.abs(P[..., 1]), P[..., 2]], -1), (6.3, 2.2, 15.7), (.7, 1.5, .5+.0), .4)-.55*np.clip(np.abs(P[..., 1])-.6, 0, 3)*.5, ell(P, (6.6, 0, 15.7), (1., .9, .9)), .2), (3, -6, 12), (10, 6, 20), .2, bow)]
        for o in t: o.parent = B
        place(root, w, T); bpy.context.view_layer.update(); return root
    def haand(near=True):
        hs = [o for o in bpy.data.objects if o.name.startswith('hand')]; cs = [sum((o.matrix_world @ v.co for v in o.data.vertices), Vector())/len(o.data.vertices) for o in hs]; return (min if near else max)(cs, key=lambda q: q.y)
    def kop(at, r, tilt=0., kaffe=.86):                  # en stor kaffekop
        hv = mat('porcelaen', '#f6f1e6', .2, Coat_Weight=.7); br = mat('kaffe', '#3a1a0c', .08, Coat_Weight=1.); h = r*1.7
        def f(P): q = np.hypot(P[..., 0], P[..., 1]); z = P[..., 2]; d = smax(q-r*(.80+.2*np.clip(z/h, 0, 1)), np.abs(z-h/2)-h/2, .1*r); return smax(d, -smax(q-r*(.68+.2*np.clip(z/h, 0, 1)), -(z-.12*r), .06*r), .05*r)
        o = [mesh('kop', f, (-r*1.2, -r*1.2, -r*.1), (r*1.2, r*1.2, h+r*.1), r/26, hv), cyl((0, 0, h*kaffe), r*.85, .05*r, br), tube('hank', [(r*.9, 0, h*.8), (r*1.6, 0, h*.86), (r*1.7, 0, h*.4), (r*.84, 0, h*.22)], r*.12, hv)]
        cube_ = cyl((0, 0, h*.55), r*.935, h*.12, mat('stribe', '#b01c38', .4), r2=r*.955); o.append(cube_); return group(o, Matrix.Translation(at) @ Matrix.Rotation(tilt, 4, 'Y'))
    def skib(T):                                         # mikroskopet, der er bygget om: linse forrest, kuppel, vinger og to raketter
        hv, li, ild = mat('hvid', '#eef4fb', .25, Coat_Weight=.6), glow('linse', '#4fa8ff', 1.6), glow('ild', '#ff9a2a', 5.); X = (0, pi/2, 0); o = []
        for x, rr, l, m in ((0, 5., 17, hv), (-6, 5.35, 1.6, M['gold']), (5.5, 5.35, 1.6, M['gold']), (10.6, 4., 5, G['dark']), (13.6, 4.5, 1.6, M['gold']), (14.6, 3.6, .8, li), (-10, 3.8, 4, G['steel'])): o.append(cyl((x, 0, 0), rr, l, m, X))
        for s in (-1, 1):
            o += [cube((-3, s*10, -1), (4.4, 6, .5), G['red'], (s*-.22, 0, -s*.32), .3), cyl((-6, s*14.5, -2.4), 2., 11, hv, X), cyl((-12.4, s*14.5, -2.4), 1.5, 2.4, G['dark'], X), cyl((-15.6, s*14.5, -2.4), 1.4, 5, ild, (0, -pi/2, 0), r2=.1), cyl((.6, s*14.5, -2.4), 2., 2.4, G['red'], X, r2=.3)]
        o.append(cube((-9, 0, 7), (3.4, .5, 4), G['red'], (0, -.4, 0), .3)); o.append(cyl((-15, 0, 0), 2.6, 8, ild, (0, -pi/2, 0), r2=.1))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=6.2, location=(1.5, 0, 6)); k = bpy.context.object; k.data.materials.append(G['glass']); bpy.ops.object.shade_smooth(); o.append(k)
        hd = group(head(0., .3, 1.6, .5), Matrix.Translation((1.2, 0, 7.6)) @ Matrix.Rotation(-.55, 4, 'Z') @ Matrix.Scale(.47, 4)); o.append(hd); m0 = hd.matrix_world.copy(); g = group([q for q in o if q is not hd], Matrix.Identity(4)); g.matrix_world = T; hd.matrix_world = T @ m0; return g
    def ark(x, y, z, a=0., n=9, w=5., h=6.6, col=None):  # et ark med tekstlinjer
        c = [cube((0, 0, 0), (w, h, .06), G['paper'], bev=0), cube((-w*.2, h*.78, .09), (w*.62, .28, .02), G['dark'], bev=0)]
        for i in range(n): c.append(cube((-.0 if i % 4 else -w*.12, h*(.58-i*.15), .09), (w*(.8 if i % 4 else .68), .11, .02), G['cab'], bev=0))
        return group(c, Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'))
    def stak(x, y, z, n, seed=1):
        q = random.Random(seed)
        for i in range(n): cube((x+q.uniform(-.5, .5), y+q.uniform(-.5, .5), z+.5+i*1.), (4.6, 6., .42), G['paper'] if i % 5 else G['blue' if i % 2 else 'red'], (0, 0, q.uniform(-.12, .12)), .08)
    if JOB[0] == '8':                                    # natten, hvor artiklen bliver sendt
        look((4, -112, 38), (4, 0, 26.5), 30); world('#3a4f9e', .5); area((-50, -50, 70), (-8, -8, 20), 80000, 18, '#ffd9a8'); area((50, -30, 60), (20, 0, 20), 50000, 14, '#8fc8ff'); area((0, 55, 60), (0, -10, 10), 40000, 16, '#ffb070')
        if 'f' in JOB:
            only(0); root, w = build(dict(t1=.35, b1=.15, t2=-.3, b2=.25, lean=-.04, arm=2.5, elbow=.35, yaw=.75, hyaw=-.18, nod=-.12, mouth=.75, smil=2., tail=[3, 0], sway=2)); K = .70; w = place(root, w, Matrix.Translation((-22, -6, 0)) @ Matrix.Scale(K, 4)); pip(w, .30, -.62, K)
        else:
            room(66); bench(38, 34, 46); shelf(-58, 60, 38, 30); shelf(-58, 60, 54, 30); cube((-62, 40, 17), (16, 10, 17), G['cab']); stak(-70, 38, 34, 15, 3); stak(-56, 36, 34, 9, 5)
            cube((26, 34, 36), (15, 1.6, 10.6), G['dark'], bev=.8); cube((26, 32.2, 36.4), (13.8, .3, 9.4), glow('skaerm8', '#dff0ff', 1.7), bev=0); cube((26, 36, 23.5), (2, 2, 4), G['steel']); cube((26, 32, 21.4), (7, 4, .5), G['steel'])
            cube((26, 31.7, 43), (9, .1, .8), G['dark'], bev=0); [cube((26-(2 if i == 3 else 0), 31.7, 40.6-i*1.7), (10.5 if i != 3 else 8, .1, .34), G['cab'], bev=0) for i in range(6)]; cube((33, 31.6, 29.4), (4.6, .2, 1.5), glow('send', '#2fd06a', 1.6), bev=.2)
            cube((26, 24.6, 21.5), (11, 3, .6), G['dark']); stak(54, 34, 21, 22, 1); stak(66, 33, 21, 30, 2); stak(78, 35, 21, 13, 7); kop((8, 27, 21), 2.4); kop((2, 32, 21), 2.4); kop((45, 26, 21), 2.4); cyl((12, 62, 58), 6.4, 1.4, G['paper'], (pi/2, 0, 0)); cyl((12, 61.4, 58), 7.2, 1.2, G['dark'], (pi/2, 0, 0)); cyl((12, 60.6, 58), 6.4, 1., G['paper'], (pi/2, 0, 0)); cube((12, 59.8, 60), (.3, .2, 2.6), G['dark'], bev=0); cube((13.8, 59.8, 58), (2, .2, .3), G['red'], bev=0)
            cube((56, 64.5, 58), (13, .8, 10), G['steel']); cube((56, 63.8, 58), (11.8, .8, 9), glow('nat', '#1d3f8f', 1.1)); cyl((62, 62.8, 61), 3.2, .4, glow('maane', '#e8f4ff', 3.), (pi/2, 0, 0)); cube((56, 62.8, 58), (.5, .5, 9), G['steel'])
            for i in range(14): ark(random.uniform(-70, 60), random.uniform(-34, 18), .15+i*.03, random.random()*6, 5, 3.4, 4.6)
            point((26, 24, 36), 9000, '#cfe6ff', 5)
    if JOB[0] == '9':                                    # Foxenfield er rasende
        look((3, -62, 28), (2.4, 0, 26.6), 47); world('#6a4a6c', .5); area((-26, -36, 44), (0, 0, 27), 30000, 11, '#ffe2cc'); area((30, -26, 10), (0, 0, 26), 9000, 8, '#ff7a5c'); area((30, 30, 50), (0, 0, 26), 30000, 12, '#ff9a5a')
        root, w = build(dict(STAND, yaw=.86, hyaw=.04, nod=.10, lean=.10, mouth=1.5, smil=-2., vred=1.25, blink=.12, arm=.9, elbow=1.75, arm2=.45, elbow2=1.75, tail=[9, 13], wave=1.)); place(root, w, Matrix.Translation((-3, 0, -24.5)))
    if JOB[0] == 'a':                                    # Dr. Neidermanns kontor
        look((0, -96, 38), (0, 0, 29.5), 38); world('#4a3a5e', .4)
        eg, laed, groen = mat('eg', '#6a3c22', .35, Coat_Weight=.3), mat('laeder', '#7a1f2c', .4), glow('lampe', '#3fbf7a', .7)
        if 'b' in JOB:
            cube((0, 60, 50), (120, 1, 60), mat('tapet', '#2f4a44', .8), bev=0); cube((0, 58.6, 10), (120, 1, 14), eg); cube((0, 57.6, 24.6), (120, .8, 1), eg); area((-40, -20, 80), (-10, 50, 40), 70000, 20, '#ffcf98'); area((60, 0, 60), (30, 50, 40), 34000, 16, '#8f9cff')
            for x in (-52, 48):
                cube((x, 52, 44), (19, 5, 1), eg); cube((x, 52, 62), (19, 5, 1), eg); cube((x, 52, 28), (19, 5, 1), eg); [cube((x+k*19, 52, 46), (1, 5.4, 24), eg) for k in (-1, 1)]; cube((x, 57, 46), (19, .5, 24), G['dark'], bev=0)
                for z in (29, 45):
                    xx = x-17
                    while xx < x+15:
                        ww = random.uniform(1., 2.); hh = random.uniform(9, 13); cube((xx+ww, 51, z+hh/2), (ww*.92, 3.6, hh/2), random.choice([G['red'], G['cab'], laed, G['paper'], mat('bog', '#c08a30', .6)]), (0, random.choice([0, 0, 0, .12]), 0), .2); xx += ww*2+.1
            for x in (-60, -48, 42, 55): cyl((x, 51, 64.4), 2.4, 2.6, G['dark']); cyl((x, 51, 67), .7, 3, M['gold']); cyl((x, 51, 71), 1., 6, M['gold'], r2=3.2)
            for x, z in ((-16, 58), (17, 58), (0, 66)): cube((x, 57.6, z), (8.4, .8, 6.2), M['gold']); cube((x, 56.7, z), (7.4, .4, 5.2), G['paper'], bev=0); [cube((x, 56.1, z+2.6-i*1.7), (5.2-i%2*1.4, .1, .3), G['dark'], bev=0) for i in range(4)]; cyl((x+4.6, 56, z-3), 1.2, .4, G['red'], (pi/2, 0, 0))
        else:
            area((-34, -46, 66), (0, 0, 36), 62000, 13, '#ffe0b8'); area((46, -20, 40), (0, 0, 34), 26000, 12, '#8fb0ff'); area((10, 44, 60), (0, 0, 40), 40000, 14, '#ffb070'); point((-33, -4, 33), 5000, '#c8ffd8', 3)
            cube((-2, 15, 34), (13, 3, 22), laed, bev=2.4); [cyl((-2+x*5.5, 11.6, 42+z*7), .6, .8, M['gold'], (pi/2, 0, 0)) for x in (-1, 0, 1) for z in (-1, 0, 1)]
            neid(dict(STAND, yaw=.98, hyaw=.12, nod=.05, lean=.06, mouth=.25, smil=2.1, vred=1.1, blink=.32, arm=.6, elbow=1.05, arm2=.72, elbow2=.85), Matrix.Translation((-4, 3, -.6)) @ Matrix.Scale(.84, 4))
            c = haand(); st = group([cyl((0, 0, 3.4), 1.1, 5, eg), ball('knop', (0, 0, 6.6), 1.7, eg, 24), cube((0, 0, .4), (3.4, 2.4, .9), eg, bev=.3), cube((0, 0, -.7), (3.2, 2.2, .3), G['red'], bev=0)], Matrix.Translation(c+Vector((.8, -1.8, -4.6))) @ Matrix.Rotation(.14, 4, 'Y')); print('haand', c)
            cube((0, -8, 17.6), (66, 13, 1.4), eg, bev=.6); cube((0, -7, 8), (60, 11, 8.4), eg); [cube((x, -18.6, 9), (12, .5, 5.8), mat('fyld', '#7d4a2c', .4)) for x in (-42, -14, 14, 42)]
            ark(c.x+.5, -12, 19.2, -.12, 9, 6, 6.4); stak(33, -6, 19, 15, 4); stak(46, -5, 19, 8, 9); kop((23, -12, 19), 3.1)
            cyl((-33, -4, 19.6), 3.6, 1.2, M['gold']); cyl((-33, -4, 25), .6, 11, M['gold']); o = cyl((0, 0, 0), 2.6, 13, groen, (0, pi/2, 0)); o.location = (-33, -5, 31.4)
            cube((-17, -17.2, 20.8), (10, .8, 1.8), M['gold'], (-.3, 0, 0), .3)
    if JOB[0] == 'b':                                    # skrumpemaskinen
        look((2, -108, 40), (2, 0, 32.5), 31); world('#3a4f9e', .45); area((-50, -50, 70), (-10, 0, 24), 62000, 16, '#ffe0c8'); area((40, 40, 66), (16, 0, 20), 60000, 16, '#c86aff'); area((60, -40, 40), (24, 0, 24), 30000, 14, '#6fe4ff')
        if 'f' in JOB:
            only(0); root, w = build(dict(STAND, yaw=.70, hyaw=-.10, nod=-.05, mouth=.6, smil=2., vred=.9, arm=1.75, elbow=.25, lean=.02, tail=[2, 0])); K = .84; w = place(root, w, Matrix.Translation((-33, -8, 0)) @ Matrix.Scale(K, 4)); pip(w, .55, .15, K)
        else:
            room(64); X, Y, hv, pk = 26, 8, mat('hvid', '#e8eef8', .3, Coat_Weight=.5), glow('straale', '#ff5ae0', 3.)
            cyl((X, Y, 1.8), 19, 3.6, G['steel']); cyl((X, Y, 4), 16.4, 1.4, G['dark']); cyl((X, Y, 4.8), 14.6, .5, pk); cyl((X, Y, 5), 12.8, .6, G['steel'])
            cube((X+27, Y+12, 30), (4.4, 5, 30), hv, bev=1.2); cube((X+15, Y+8, 62), (16, 4.4, 4), hv, (0, -.0, 0), 1.2); cyl((X, Y, 60), 6.4, 8, hv); cyl((X, Y, 53), 7.4, 7, G['dark'], r2=5.6); cyl((X, Y, 48.6), 3.2, 3, M['gold']); cyl((X, Y, 46), 4.6, 4, hv, r2=2.6); cyl((X, Y, 43.8), 3.6, .7, pk)
            for z in (50.4, 53, 55.6):
                bpy.ops.mesh.primitive_torus_add(major_radius=8.2-(55.6-z)*.2, minor_radius=.8, location=(X, Y, z)); bpy.context.object.data.materials.append(M['gold']); bpy.ops.object.shade_smooth()
            for i in range(3): tube('ror', [(X+8+i*4, Y+4, 66), (X+12+i*5, Y+2, 74), (X+20+i*5, Y+9, 70), (X+26, Y+11, 58-i*4)], 1., [G['red'], G['dark'], M['gold']][i])
            cube((X+27, Y+6.4, 34), (3.2, .5, 7), G['dark']); [cyl((X+25.4+(i%2)*3.2, Y+5.6, 29+i*2.4), .8, .8, LIQ[i%3], (pi/2, 0, 0)) for i in range(5)]
            cube((-8, 26, 13), (7, 5, 13), hv, bev=1.); cube((-8, 21, 27), (7, 4.4, 1), G['dark'], (.5, 0, 0)); [cyl((-12+i*2.7, 18.4, 27.4), .9, 1., LIQ[i%3], (.5, 0, 0)) for i in range(4)]; bench(-62, 46, 28); shelf(-60, 58, 42, 24); flask(-74, 42, 21, 1.6, 0); tubes(-52, 40, 21, 5); stak(-36, 44, 0, 18, 8); point((X, Y-6, 26), 16000, '#ff7ae8', 7)
            cube((-20, 62.8, 48), (15, .6, 10), mat('tavle', '#1c4a7a', .7), bev=.2); [tube('kridt', p, .22, G['paper']) for p in ([(-31, 62, 53), (-31, 62, 44)], [(-31, 62, 44), (-22, 62, 44)], [(-30, 62, 52), (-28, 62, 47), (-22, 62, 45)], [(-17, 62, 54), (-13, 62, 54), (-13, 62, 48), (-17, 62, 48), (-17, 62, 54)], [(-11.5, 62, 51), (-9, 62, 51)], [(-8, 62, 52), (-7, 62, 52), (-7, 62, 50), (-8, 62, 50), (-8, 62, 52)])]
    if JOB[0] == 'c':                                    # morgenkaffen
        look((3, -80, 45), (3, 0, 27.6), 41); world('#6a5a6e', .5); area((-34, -44, 60), (0, 0, 28), 56000, 13, '#fff0d8'); area((44, 10, 50), (0, 0, 26), 40000, 13, '#ffc27a'); area((-20, 40, 50), (0, 0, 30), 30000, 13, '#8fb0ff')
        neid(dict(STAND, yaw=.74, hyaw=-.10, nod=.20, lean=.08, mouth=1.1, smil=1.1, vred=.2, blink=.45, arm=.4, elbow=1., arm2=1.0, elbow2=1.35), Matrix.Translation((-13, 2, -24.5)))
        c = haand(); print('haand', c); kop((c.x+10.5, c.y-3, c.z-9), 9.4, -.26, .84)
    if JOB[0] == 'd':                                    # på vej ind i munden
        look((0, -70, 0), (0, 0, -1), 34); world('#7a2a3c', .35); area((-10, -60, 30), (0, 0, 0), 60000, 24, '#ffe6cc'); point((0, 34, -2), 26000, '#ff4a4a', 7); s.render.film_transparent = False
        hud, laeb, gum, tng, emalje, svaelg = mat('hudd', '#e9ae8a', .45), mat('laebd', '#b85a50', .3, Coat_Weight=.4), mat('gumme', '#c8405a', .25, Coat_Weight=.6), mat('tunge', '#e0607a', .3, Coat_Weight=.6), mat('emalje', '#fff6de', .15, Coat_Weight=.8), mat('svaelg', '#5a1024', .4, Coat_Weight=.5)
        R_ = lambda P, a, b: np.sqrt((P[..., 0]/a)**2+(P[..., 2]/b)**2)
        def huld(P): return smax(P[..., 1]*-1-6-1.5*np.cos(P[..., 0]*.05), -(R_(P, 27, 19)-1)*19, 3.)
        mesh('ansigtd', huld, (-62, -12, -40), (62, 6, 40), .8, hud); mesh('laebd', lambda P: np.hypot((R_(P, 29, 20.5)-1)*20.5*.8, P[..., 1]+6.5)-4.1+.28*np.sin(np.arctan2(P[..., 2], P[..., 0])*44), (-38, -14, -29), (38, 3, 29), .5, laeb)
        mesh('hule', lambda P: -smax(-(R_(P, 27-np.clip(P[..., 1], 0, 60)*.33, 19-np.clip(P[..., 1], 0, 60)*.22)-1)*15*-1, -99+P[..., 1]*0, 1.)*-1*-1 if False else np.abs((R_(P, 28-np.clip(P[..., 1], 0, 60)*.34, 20-np.clip(P[..., 1], 0, 60)*.23)-1)*15)-1.2+.3*np.sin(P[..., 1]*.9), (-32, 0, -24), (32, 58, 24), .8, [gum, svaelg], lambda q: (q[:, 1] > 26).astype(int)); cube((0, 60, 0), (30, 1, 30), glow('sort', '#12030a', 0.), bev=0)
        for sgn in (-1, 1):
            for i in range(-6, 7):
                a = i*.21; x, z = sin(a)*25.5, sgn*cos(a)*17.8; hh = 5.6-abs(i)*.28; mesh('tand', lambda P, x=x, z=z, a=a, hh=hh: box((P-A([x, 2.+abs(a)*7, z-sgn*hh*.7]))@A([[cos(a*sgn), 0, -sin(a*sgn)], [0, 1, 0], [sin(a*sgn), 0, cos(a*sgn)]]).T, (0, 0, 0), (2.5, 1.7, hh), 1.3), (x-8, -4, z-sgn*hh*.7-9), (x+8, 16, z-sgn*hh*.7+9), .4, emalje)
        mesh('tungen', lambda P: ell(P, (0, 22, -15.5), (15, 24, 6.5))+.9*np.exp(-(P[..., 0]/1.6)**2)+.12*np.sin(P[..., 0]*2.4)*np.sin(P[..., 1]*2.2), (-18, -4, -24), (18, 48, -6), .5, tng); mesh('droebel', lambda P: smin(cap(P, (0, 38, 15), (0, 37, 6), 2.6, 1.8), ell(P, (0, 36.6, 4), (2.5, 2.5, 3.2)), 1.), (-6, 30, -2), (6, 44, 18), .35, tng)
        def sk(P): Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); return chain(Q, [(1, -9, 27.5), (12, -11, 29), (28, -10, 27), (42, -8, 32), (47, -8, 37)], [4.2, 5., 4.2, 2.2, .7], 1.5)+.5*np.sin(Q[..., 0]*1.1+P[..., 2]*.8)
        mesh('skaegd', sk, (-54, -20, 18), (54, 0, 42), .6, M['hair2'])
    if JOB[0] == 's':                                    # skibet for sig selv
        look((0, -70, 14), (0, 0, 2.5), 40); world('#5a6aae', .6); area((-26, -44, 44), (0, 0, 2), 36000, 12, '#fff0dc'); area((30, 24, 34), (0, 0, 2), 34000, 12, '#6fe4ff'); area((20, -40, -20), (0, 0, 0), 9000, 12, '#ff6aa8'); skib(Matrix.Rotation(-.55, 4, 'Z') @ Matrix.Rotation(-.10, 4, 'Y') @ Matrix.Scale(1.05, 4))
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
