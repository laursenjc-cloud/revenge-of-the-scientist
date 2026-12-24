"""Renderer alle figurbilleder. Brug: python render.py <mappe> <del> <antal dele>, derefter python render.py <mappe> pak"""
import sys, os, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sin, cos, pi = math.sin, math.cos, math.pi; PX, FW, FH = 4, 96, 80; OUT = sys.argv[1]
S0 = dict(t1=.2, b1=.16, t2=-.2, b2=.12, lean=.04, arm=.25, elbow=.7, yaw=.6, hyaw=-.12)
F = {}
for i in range(16): a = i/16*2*pi; F[f'idle{i:02}'] = dict(S0, breath=sin(a), wave=a, tail=[.6*sin(a), 0], sway=.6*sin(a), arm=.25+.05*sin(a), blink=1. if i == 11 else 0.)
for i in range(16):
    a = i/16*2*pi; leg = lambda q: (.9*sin(q)+.12, .25+1.25*max(0, cos(q))); (t1, b1), (t2, b2) = leg(a), leg(a+pi)
    F[f'run{i:02}'] = dict(t1=t1, b1=b1, t2=t2, b2=b2, lean=.2, lift=1.6*abs(sin(a)), sway=6+1.6*sin(2*a), arm=.25+.95*sin(a), elbow=1.35, twist=.16*sin(a), tail=[7+1.2*sin(2*a), 8+2.4*sin(2*a+1)], wave=2*a, yaw=.6, hyaw=-.12)
for i in range(2): F[f'jump{i}'] = dict(t1=1.1, b1=1.5, t2=-.25, b2=.5, lean=.12, arm=1.2, elbow=.9, sway=-1+i, tail=[-1+i, -1], wave=i*pi, yaw=.6, hyaw=-.12)
for i in range(4): a = i/4*2*pi; F[f'fall{i}'] = dict(t1=.7, b1=.9+.1*sin(a), t2=-.4, b2=.9-.1*sin(a), lean=.02, arm=2.+.15*sin(a), elbow=.5, sway=7+sin(a), tail=[3+sin(a), 17+1.5*cos(a)], wave=a, nod=.12, yaw=.6, hyaw=-.12)
for i in range(4): a = i/4*2*pi; F[f'fly{i}'] = dict(t1=.3+.06*sin(a), b1=.6, t2=-.12, b2=.8+.1*sin(a), lean=.1, arm=.9+.1*sin(a), elbow=.7, sway=1.2+sin(a), tail=[1.5+sin(a), -1], wave=a, yaw=.6, hyaw=-.12)
for i in range(2): F[f'dash{i}'] = dict(t1=1.05, b1=.6, t2=-1., b2=.35, lean=.55, arm=-1.2, elbow=.3, sway=10+i, tail=[13, 17+i], wave=i*pi, nod=-.3, yaw=.45, hyaw=-.12)
for i in range(4): a = i/4*2*pi; F[f'duck{i}'] = dict(t1=1.15, b1=2.25, t2=.1, b2=1.75, lean=.4, arm=.5, elbow=1., sway=2, hx=-3, tail=[1, 0], wave=a, breath=sin(a), nod=-.25, yaw=.6, hyaw=-.12)
F['hurt0'] = dict(t1=.8, b1=.4, t2=.2, b2=.9, lean=-.4, arm=1.9, elbow=.5, sway=-3, tail=[-3, 8], mouth=1.3, blink=.55, yaw=.75, hyaw=-.12)
F['land0'] = dict(t1=.8, b1=1.4, t2=.15, b2=1.15, lean=.28, arm=.9, elbow=.6, sway=2, tail=[2, 9], yaw=.6, hyaw=-.12)
for i, y in enumerate((1., 1.4)): F[f'turn{i}'] = dict(S0, yaw=y, hyaw=-.3, tail=[1, 1])
for i in range(4): a = i/4*2*pi; F[f'climb{i}'] = dict(t1=.75+.55*sin(a), b1=1.15+.55*sin(a), t2=.75-.55*sin(a), b2=1.15-.55*sin(a), lean=.02, arm=2.2+.45*sin(a), elbow=.8, sway=sin(a), tail=[.8*sin(a), 0], wave=a, nod=-.2, yaw=-1.15, hyaw=-.1)
if sys.argv[2] != 'pak':
    from fox import *
    names = sorted(F)+['gun0', 'gun1']
    for n in names[int(sys.argv[2])::int(sys.argv[3])]:
        cam = scene(FW, FH, PX, 20); bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = 1
        if n[:3] == 'gun': gunarm(n[3] == '1'); w = (0, 0, 0); aim(cam, 10, 0)
        else: _, w = build(F[n]); aim(cam, -2, 36)
        bpy.context.scene.render.filepath = f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True); json.dump([w[0], -w[2]], open(f'{OUT}/{n}.json', 'w')); print('FERDIG', n, flush=True)
else:
    from PIL import Image
    ims, meta = [], {}
    for n in sorted(F)+['gun0', 'gun1']:
        im = Image.open(f'{OUT}/{n}.png').convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); b = (max(0, b[0]-3), max(0, b[1]-3), min(im.width, b[2]+3), min(im.height, b[3]+3))
        cx, cz = (10, 0) if n[:3] == 'gun' else (-2, 36); ims.append((n, im.crop(b), (FW/2-cx)-b[0]/PX, (FH/2+cz)-b[1]/PX))
    W, x, y, h = 2048, 0, 0, 0; pos = {}
    for n, im, ax, ay in sorted(ims, key=lambda q: -q[1].height):
        if x+im.width > W: x, y, h = 0, y+h, 0
        pos[n] = (x, y); x += im.width; h = max(h, im.height)
    at = Image.new('RGBA', (W, y+h))
    for n, im, ax, ay in ims: at.paste(im, pos[n]); s = json.load(open(f'{OUT}/{n}.json')); meta[n] = [*pos[n], *im.size, round(ax, 2), round(ay, 2), round(s[0], 2), round(s[1], 2)]
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); at.save(f'{root}/hero.webp', quality=92, method=6)
    open(f'{root}/hero.js', 'w').write('// Lavet af blender/render.py: x, y, bredde, hoejde i hero.webp, fodpunkt (ax, ay) og skulder (sx, sy) i spillets enheder\nwindow.HERO='+json.dumps(dict(px=PX, f=meta)).replace('], ', '],\n')+';\n'); print(at.size, os.path.getsize(f'{root}/hero.webp')//1024, 'kB')
    import base64; open(f'{root}/hero.js', 'a').write("HERO.src='data:image/webp;base64,"+base64.b64encode(open(f'{root}/hero.webp','rb').read()).decode()+"';\n")   # billedet ligger i filen, så WebGL altid må bruge det
