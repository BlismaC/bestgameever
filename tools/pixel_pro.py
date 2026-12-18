# A small pixel-art ILLUSTRATION toolkit: volumetric shading (light from the top-left) with ordered dithering, tapered curved limbs, material textures,
# glows and a clean outline pass. Used for the boss portraits (128x128).
import math
from PIL import Image, ImageDraw
def hx(c): c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
def mix(a, b, t): return tuple(max(0, min(255, int(a[i] * (1 - t) + b[i] * t))) for i in range(3))
def ramp(c, n=6):
    b = hx(c) if isinstance(c, str) else c; dark = tuple(int(v * 0.72) for v in b); sh = mix(tuple(int(v * 0.3) for v in b), (34, 18, 78), 0.38); hi = mix(tuple(min(255, int(v * 1.38)) for v in b), (255, 244, 214), 0.42); out = []
    for i in range(n):
        t = i / (n - 1)
        out.append(mix(sh, dark, t / 0.4) if t < 0.4 else mix(dark, b, (t - 0.4) / 0.2) if t < 0.6 else mix(b, hi, (t - 0.6) / 0.4))
    return out
def hf(x, y, s=0): n = (x * 374761393 + y * 668265263 + s * 2147483647) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.0
BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
# ---- textures: (x, y) -> shade delta in ramp steps
def T_noise(s=1, a=0.8): return lambda x, y: (hf(x, y, s) - 0.5) * 2 * a
def T_scale(sz=5): return lambda x, y: -1.1 if ((x + (y // 3 % 2) * (sz // 2 + 1)) % sz == 0 or y % 3 == 0) else 0.35
def T_bark(s=3): return lambda x, y: (-1.2 if hf(x // 2, 0, s) > 0.62 else 0.0) + (hf(x, y // 6, s) - 0.5) * 1.4
def T_plate(sz=9): return lambda x, y: -1.3 if (y % sz == 0 or (x + (y // sz % 2) * sz) % (sz * 2) == 0) else (0.6 if (y % sz == 1) else 0.0)
def T_fur(s=5): return lambda x, y: 1.0 if hf(x, y // 2, s) > 0.78 else (-1.0 if hf(x, y // 2, s) < 0.16 else 0.0)
def T_band(): return lambda x, y: -0.9 if ((x + y) // 3) % 2 else 0.4
def T_stone(s=2): return lambda x, y: (hf(x // 2, y // 2, s) - 0.5) * 2.2
def T_feather(): return lambda x, y: -1.0 if (y % 5 == 0) else (0.5 if (x + y) % 4 == 0 else 0.0)
class Cv:
    def __init__(s, w=128, h=128): s.w, s.h = w, h; s.px = [[None] * w for _ in range(h)]
    def put(s, x, y, c, a=255):
        x = int(x); y = int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.px[y][x] = (c[0], c[1], c[2], a)
    def rect(s, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1): s.put(x, y, c)
    def line(s, x0, y0, x1, y1, c, th=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(1, n); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for dx in range(th):
                for dy in range(th): s.put(int(round(x)) + dx, int(round(y)) + dy, c)
    def shape(s, pts, rp, tex=None, L=(-0.55, -0.83), bias=0.0, norm=None, edge=True, dither=True, outline=None):
        if isinstance(rp, tuple) and isinstance(rp[0], int): rp = [rp] * 6
        im = Image.new('L', (s.w, s.h), 0); ImageDraw.Draw(im).polygon([(int(round(x)), int(round(y))) for x, y in pts], fill=255); m = im.load()
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; cx = (min(xs) + max(xs)) / 2; cy = (min(ys) + max(ys)) / 2; R = max(1.0, max(max(xs) - min(xs), max(ys) - min(ys)) / 2); n = len(rp)
        x0, x1, y0, y1 = int(max(0, min(xs) - 1)), int(min(s.w - 1, max(xs) + 1)), int(max(0, min(ys) - 1)), int(min(s.h - 1, max(ys) + 1)); oc = outline or mix(rp[0], (8, 4, 14), 0.55)
        def ins(x, y): return 0 <= x < s.w and 0 <= y < s.h and m[x, y] > 0
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if m[x, y] == 0: continue
                bound = edge and not (ins(x - 1, y) and ins(x + 1, y) and ins(x, y - 1) and ins(x, y + 1))
                if bound: s.put(x, y, oc); continue
                if norm: nx, ny, nz = norm(x, y)
                else:
                    nx = (x - cx) / R; ny = (y - cy) / R; r2 = nx * nx + ny * ny
                    if r2 > 1: k = 1 / math.sqrt(r2); nx *= k; ny *= k; r2 = 1
                    nz = math.sqrt(1 - r2)
                d = nx * L[0] + ny * L[1] + nz * 0.55; t = 0.34 + 0.6 * d + bias
                if edge and not (ins(x + 1, y + 1) and ins(x, y + 1) and ins(x + 1, y)): t -= 0.16
                if edge and not (ins(x - 1, y - 1) and ins(x, y - 1) and ins(x - 1, y)): t += 0.08
                v = max(0.0, min(1.0, t)) * (n - 1) + (tex(x, y) if tex else 0.0); v = max(0.0, min(n - 1.001, v)); i = int(v); f = v - i
                if dither and f > BAY[y % 4][x % 4] / 16.0 + 0.02: i += 1
                s.put(x, y, rp[max(0, min(n - 1, i))])
    def ell(s, cx, cy, rx, ry, rp, rot=0.0, **kw):
        pts = []; cs, sn = math.cos(rot), math.sin(rot)
        for k in range(36): a = k / 36 * 6.2832; px_, py_ = math.cos(a) * rx, math.sin(a) * ry; pts.append((cx + px_ * cs - py_ * sn, cy + px_ * sn + py_ * cs))
        s.shape(pts, rp, **kw)
    def blob(s, cx, cy, rx, ry, rp, wob=0.07, seed=1, **kw):
        pts = [(cx + math.cos(k / 40 * 6.2832) * rx * (1 + (hf(k % 10, seed, 3) - 0.5) * 2 * wob), cy + math.sin(k / 40 * 6.2832) * ry * (1 + (hf(k % 10, seed, 5) - 0.5) * 2 * wob)) for k in range(40)]
        s.shape(pts, rp, **kw)
    def tube(s, path, widths, rp, tex=None, **kw):   # tapered curved limb / tentacle: path = list of (x, y), widths = list of half-widths
        L_, R_ = [], []; n = len(path)
        for i, (x, y) in enumerate(path):
            a = path[max(0, i - 1)]; b = path[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; px_, py_ = -dy / l, dx / l; w = widths[i]
            L_.append((x + px_ * w, y + py_ * w)); R_.append((x - px_ * w, y - py_ * w))
        ex, ey = path[-1]; tip = [(ex + (path[-1][0] - path[-2][0]) / (math.hypot(path[-1][0] - path[-2][0], path[-1][1] - path[-2][1]) or 1) * widths[-1], ey + (path[-1][1] - path[-2][1]) / (math.hypot(path[-1][0] - path[-2][0], path[-1][1] - path[-2][1]) or 1) * widths[-1])]
        pts = L_ + tip + R_[::-1]
        def nrm(x, y):
            bi, bd = 0, 1e9
            for i, (qx, qy) in enumerate(path):
                d = (qx - x) ** 2 + (qy - y) ** 2
                if d < bd: bd, bi = d, i
            a = path[max(0, bi - 1)]; b = path[min(n - 1, bi + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; ax, ay = dx / l, dy / l
            qx, qy = path[bi]; sc = ((-ay) * (x - qx) + ax * (y - qy)) / max(1.0, widths[bi]); sc = max(-1.0, min(1.0, sc)); return (-ay * sc, ax * sc, math.sqrt(max(0.0, 1 - sc * sc)))
        s.shape(pts, rp, tex=tex, norm=nrm, **kw)
    def limb(s, a, b, wa, wb, rp, **kw): s.tube([(a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8) for i in range(9)], [wa + (wb - wa) * i / 8 for i in range(9)], rp, **kw)
    def glow(s, cx, cy, r, col, a=(55, 95, 150)):
        for band, alpha in enumerate(a):
            rr = r * (1 - band * 0.28)
            for y in range(int(cy - rr), int(cy + rr) + 1):
                for x in range(int(cx - rr), int(cx + rr) + 1):
                    if (x - cx) ** 2 + (y - cy) ** 2 <= rr * rr and 0 <= x < s.w and 0 <= y < s.h:
                        o = s.px[y][x]
                        if o is None: s.px[y][x] = (col[0], col[1], col[2], alpha)
                        elif o[3] < 255: s.px[y][x] = (col[0], col[1], col[2], min(255, o[3] + alpha // 2))
                        else: s.px[y][x] = mix(o[:3], col, alpha / 400) + (255,)
    def outline(s, col=(10, 6, 16)):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.px[y][x] is not None and s.px[y][x][3] > 200: continue
                if any(0 <= x + dx < s.w and 0 <= y + dy < s.h and s.px[y + dy][x + dx] is not None and s.px[y + dy][x + dx][3] > 200 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): add.append((x, y))
        for x, y in add: s.px[y][x] = col + (255,)
        return s
    def save(s, path, scale=4):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); p = im.load()
        for y in range(s.h):
            for x in range(s.w):
                if s.px[y][x] is not None: p[x, y] = s.px[y][x]
        im.resize((s.w * scale, s.h * scale), Image.NEAREST).save(path)
def bez(p0, p1, p2, p3, n=14): return [((1 - t) ** 3 * p0[0] + 3 * (1 - t) ** 2 * t * p1[0] + 3 * (1 - t) * t * t * p2[0] + t ** 3 * p3[0], (1 - t) ** 3 * p0[1] + 3 * (1 - t) ** 2 * t * p1[1] + 3 * (1 - t) * t * t * p2[1] + t ** 3 * p3[1]) for t in [i / n for i in range(n + 1)]]
def taper(n, a, b): return [a + (b - a) * i / (n - 1) for i in range(n)]
def eye(c, x, y, r, iris='#c0262d', sclera='#f4ecec', pup=None, slit=False):
    c.ell(x, y, r, r * 0.9, ramp(sclera)); c.ell(x + r * 0.15, y, r * 0.62, r * 0.62, ramp(iris), bias=0.1)
    if slit: c.ell(x + r * 0.15, y, r * 0.16, r * 0.55, ramp('#05030a'), edge=False)
    else: c.ell(x + r * 0.15, y, r * 0.3, r * 0.3, ramp('#05030a'), edge=False)
    c.put(int(x - r * 0.2), int(y - r * 0.4), (255, 255, 255)); c.put(int(x - r * 0.2) + 1, int(y - r * 0.4), (255, 255, 255))
def teeth(c, x0, x1, y, n, h, up=True, col=(244, 240, 226)):
    w = (x1 - x0) / n
    for i in range(n):
        a = x0 + i * w; pts = [(a, y), (a + w, y), (a + w / 2, y + (h if up else -h))]; c.shape(pts, ramp(col), edge=True, dither=False)
def catmull(pts, n=10):
    out = []
    P = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append((0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)))
    out.append(pts[-1]); return out
def offset_path(path, widths, k):   # a path shifted toward the lower side by k * width (for belly plates)
    out = []
    for i, (x, y) in enumerate(path):
        a = path[max(0, i - 1)]; b = path[min(len(path) - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l, dx / l
        if ny < 0: nx, ny = -nx, -ny
        out.append((x + nx * widths[i] * k, y + ny * widths[i] * k))
    return out
def _image(s):
    im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); p = im.load()
    for y in range(s.h):
        for x in range(s.w):
            if s.px[y][x] is not None: p[x, y] = s.px[y][x]
    return im
Cv.image = _image
