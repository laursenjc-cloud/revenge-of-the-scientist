"""Dr. Foxenfield i løb og hop set bagfra (til Hjernen og Nervebanen).
Brug: python bagfra.py <mappe> <del> <antal dele>, derefter python bagfra.py <mappe> pak"""
import sys, os, json, math, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sin, cos, pi = math.sin, math.cos, math.pi; OUT = sys.argv[1]; F = {}
for i in range(10):
    a = i/10*2*pi; leg = lambda q: (.85*sin(q)+.12, .25+1.15*max(0, cos(q))); (t1, b1), (t2, b2) = leg(a), leg(a+pi)
    F[f'lob{i}'] = dict(t1=t1, b1=b1, t2=t2, b2=b2, lean=.2, lift=2.2*abs(sin(a)), sway=5+1.8*sin(2*a), arm=.4+.75*sin(a), elbow=1.3, twist=.18*sin(a), tail=[5+1.5*sin(2*a), 5+3*sin(2*a+1)], wave=2*a, yaw=0, hyaw=0)
for i in range(2): F[f'hop{i}'] = dict(t1=1.05, b1=1.5, t2=-.25, b2=.8, lean=.16, arm=1.9+.1*i, elbow=.6, sway=3-i, tail=[2, -4+2*i], wave=i*pi, yaw=0, hyaw=0)
for i in range(3): a = i/3*2*pi; F[f'fald{i}'] = dict(t1=.55, b1=.5, t2=.05, b2=.45, lean=.1, arm=2.3+.12*sin(a), elbow=.4, sway=8+sin(a), tail=[8+sin(a), 13+3*cos(a)], wave=a, yaw=0, hyaw=0)
for i in range(3): a = i/3*2*pi; F[f'svaev{i}'] = dict(t1=.25, b1=.7, t2=-.2, b2=.9, lean=.34, arm=1.5+.1*sin(a), elbow=.2, sway=10+1.5*sin(a), tail=[9+sin(a), 9+3*cos(a)], wave=a, yaw=0, hyaw=0)
F['land0'] = dict(t1=1.15, b1=1.75, t2=.7, b2=1.6, lean=.42, arm=.6, elbow=.8, sway=7, tail=[3, 8], wave=0, yaw=0, hyaw=0)
for i in range(4): a = i/4*2*pi; F[f'skin{i}'] = dict(t1=.95, b1=1.15, t2=-.15, b2=.95, lean=.3, arm=1.45+.12*sin(a), elbow=.35, sway=9+1.5*sin(a), tail=[8+sin(a), 11+3*cos(a)], wave=a, yaw=.55, hyaw=-.3)      # på skinnen i Nervebanen
F['duk0'] = dict(t1=1.75, b1=2.35, t2=.95, b2=2.2, lean=.85, arm=.9, elbow=.9, sway=10, tail=[10, 14], wave=1, yaw=.45, hyaw=-.2)
W0, H0, PX = 76, 96, 6
if sys.argv[2] != 'pak':
    from fox import *
    for n in sorted(F)[int(sys.argv[2])::int(sys.argv[3])]:
        cam = scene(W0, H0, PX, 20); bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = 1
        _, s = build(F[n]); g = gunarm(False); g.matrix_world = Matrix.Translation(Vector(s))@Matrix.Identity(4); aim(cam, 0, 36, pitch=.36, yaw=-pi/2)
        bpy.context.scene.render.filepath = f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True); print('FERDIG', n, flush=True)
else:
    from PIL import Image
    ims = []; meta = {}
    for n in sorted(F):
        im = Image.open(f'{OUT}/{n}.png').convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); b = (max(0, b[0]-3), max(0, b[1]-3), min(im.width, b[2]+3), min(im.height, b[3]+3))
        ims.append((n, im.crop(b), W0/2-b[0]/PX, H0/2+36*cos(.36)-b[1]/PX))
    W, x, y, h = 1500, 0, 0, 0; pos = {}
    for n, im, *_ in sorted(ims, key=lambda q: -q[1].height):
        if x+im.width > W: x, y, h = 0, y+h, 0
        pos[n] = (x, y); x += im.width; h = max(h, im.height)
    at = Image.new('RGBA', (W, y+h))
    for n, im, ax, ay in ims: at.paste(im, pos[n]); meta[n] = [*pos[n], *im.size, PX, round(ax, 2), round(ay, 2)]
    p = f'{OUT}/hero3.webp'; at.save(p, quality=90, method=6)
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'hero3.js'), 'w').write('// Lavet af blender/bagfra.py: x, y, bredde, hoejde, pixels pr. enhed og fodpunkt\nwindow.HERO3='+json.dumps(dict(f=meta)).replace('], ', '],\n')+";\nHERO3.src='data:image/webp;base64,"+base64.b64encode(open(p, 'rb').read()).decode()+"';\n")
