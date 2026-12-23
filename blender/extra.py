"""Dr. Foxenfield set oppefra (til Petriskålen og Nattevagten) og bagfra (til Blodbanen).
Brug: python extra.py <mappe> <del> <antal dele>, derefter python extra.py <mappe> pak"""
import sys, os, json, math, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sin, cos, pi = math.sin, math.cos, math.pi; OUT = sys.argv[1]; F = {}
for i in range(8):
    a = i/8*2*pi; leg = lambda q: (.75*sin(q)+.1, .2+.9*max(0, cos(q))); (t1, b1), (t2, b2) = leg(a), leg(a+pi)
    F[f'topr{i}'] = dict(t1=t1, b1=b1, t2=t2, b2=b2, lean=.12, lift=1.2*abs(sin(a)), sway=4+1.4*sin(2*a), arm=.3+.7*sin(a), elbow=1.2, twist=.14*sin(a), tail=[5+1.*sin(2*a), 4+2*sin(2*a+1)], wave=2*a, yaw=0, hyaw=0)
for i in range(2): F[f'topi{i}'] = dict(t1=.2, b1=.16, t2=-.2, b2=.12, lean=.04, arm=.3, elbow=.7, tail=[1+i, 0], wave=i*pi, yaw=0, hyaw=0)
for i in range(4): a = i/4*2*pi; F[f'back{i}'] = dict(t1=.75, b1=1.1, t2=.25, b2=.9, lean=.22, arm=1.+.1*sin(a), elbow=.6, sway=4+1.5*sin(a), tail=[3+1.5*sin(a), 5+2*cos(a)], wave=a, yaw=0, hyaw=0)
SPEC = lambda n: (72, 72, 5) if n[:3] == 'top' else (64, 80, 6)
if sys.argv[2] != 'pak':
    from fox import *
    for n in sorted(F)[int(sys.argv[2])::int(sys.argv[3])]:
        w, h, px = SPEC(n); cam = scene(w, h, px, 20); bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = 1
        _, s = build(F[n]); g = gunarm(False); g.matrix_world = Matrix.Translation(Vector(s))@Matrix.Identity(4)
        aim(cam, 6, 36, pitch=pi/2-.001) if n[:3] == 'top' else aim(cam, 0, 36, pitch=.22, yaw=-pi/2)
        bpy.context.scene.render.filepath = f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True); print('FERDIG', n, tuple(s), flush=True)
else:
    from PIL import Image
    ims = []; meta = {}
    for n in sorted(F):
        w, h, px = SPEC(n); im = Image.open(f'{OUT}/{n}.png').convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); b = (max(0, b[0]-3), max(0, b[1]-3), min(im.width, b[2]+3), min(im.height, b[3]+3))
        ims.append((n, im.crop(b), px, w/2-(6 if n[:3] == 'top' else 0)-b[0]/px, h/2-b[1]/px))
    W, x, y, h = 1400, 0, 0, 0; pos = {}
    for n, im, *_ in sorted(ims, key=lambda q: -q[1].height):
        if x+im.width > W: x, y, h = 0, y+h, 0
        pos[n] = (x, y); x += im.width; h = max(h, im.height)
    at = Image.new('RGBA', (W, y+h))
    for n, im, px, ax, ay in ims: at.paste(im, pos[n]); meta[n] = [*pos[n], *im.size, px, round(ax, 2), round(ay, 2)]
    p = f'{OUT}/extra.webp'; at.save(p, quality=90, method=6)
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game/hero2.js'), 'w').write('// Lavet af blender/extra.py: x, y, bredde, hoejde, pixels pr. enhed og midtpunkt\nwindow.HERO2='+json.dumps(dict(f=meta)).replace('], ', '],\n')+";\nHERO2.src='data:image/webp;base64,"+base64.b64encode(open(p, 'rb').read()).decode()+"';\n"); print(at.size, os.path.getsize(p)//1024, 'kB')
