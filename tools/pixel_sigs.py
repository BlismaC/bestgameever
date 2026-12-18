# Hand-pixeled sprites for the boss signature attacks (projectiles, strike effects, puddles).
import math, os
from PIL import Image
from pixel_pro import *
R = ramp; WH = (252, 252, 255)
def strip(frames, scale):
    w, h = frames[0].w, frames[0].h; out = Image.new('RGBA', (w * len(frames), h), (0, 0, 0, 0))
    for i, f in enumerate(frames): out.alpha_composite(f.image(), (i * w, 0))
    return out.resize((out.width * scale, out.height * scale), Image.NEAREST)
def mkframes(fn, n, w, h):
    fs = []
    for i in range(n): c = Cv(w, h); fn(c, i); fs.append(c.outline())
    return fs
# ---------------- projectiles (3 frames of 40x40, facing right)
def jewel(c, f):
    col = ('#e0245e', '#4aa8ff', '#3aff9a')[f]; c.glow(20, 20, 17, (255, 220, 90), a=(40, 70, 110)); c.ell(20, 20, 11, 11, R('#f2b52c')); c.shape([(20, 9), (30, 20), (20, 31), (10, 20)], R(col)); c.shape([(20, 12), (26, 20), (20, 28), (14, 20)], R(col), edge=False, bias=.25); c.put(16 + f * 2, 14, WH); c.put(17 + f * 2, 14, WH)
def scarab(c, f):
    for sx in (-1, 1):
        for k in range(3): y = 20 + sx * (8 + (k + f) % 2 * 1); c.line(14 + k * 6, 20 + sx * 4, 10 + k * 6 + (f % 2) * 2, y, (70, 50, 20), 1)
    c.ell(20, 20, 10, 8, R('#d8a830'), tex=T_plate(4)); c.line(10, 20, 30, 20, (110, 70, 20)); c.ell(31, 20, 5, 5, R('#6a4a18')); c.shape([(33, 17), (38, 14), (35, 19)], R('#3a2a10'), dither=False); c.shape([(33, 23), (38, 26), (35, 21)], R('#3a2a10'), dither=False); c.ell(14, 20, 4, 6, R('#3ae8d8'), edge=False, bias=.2); c.glow(20, 20, 14, (255, 210, 80), a=(30, 50, 80))
def bone(c, f):
    c.glow(20, 20, 16, (200, 220, 255), a=(30, 50, 80)); c.shape([(4, 17), (10, 12), (26, 15), (37, 20), (26, 25), (10, 28), (4, 23), (8, 20)], R('#e8e4d0'), tex=T_stone(f)); c.line(10, 20, 30, 20, (150, 140, 120)); c.put(26, 17, WH)
def voidshard(c, f):
    c.glow(20, 20, 17, (150, 70, 255), a=(40, 70, 110)); c.shape([(3, 20), (14, 12), (36, 19), (38, 20), (36, 21), (14, 28)], R('#6a2ac8'), tex=T_noise(f, .5)); c.shape([(10, 20), (20, 16), (34, 20), (20, 24)], R('#c8a0ff'), edge=False, bias=.2); [c.put(8 + k * 6 + f, 15 + (k * 5) % 9, WH) for k in range(5)]
def lavaball(c, f):
    c.glow(20, 20, 18, (255, 110, 20), a=(46, 76, 116)); c.shape([(2, 20), (10, 14 + f), (6, 20), (10, 26 - f)], R('#ffb02e'), dither=False); c.ell(23, 20, 12, 12, R('#4a2a24'), tex=T_stone(f)); [c.line(18 + k * 4, 14 + (k * 3 + f) % 10, 22 + k * 3, 20 + (k * 2) % 8, (255, 140, 30), 1) for k in range(4)]; c.put(28, 15, (255, 220, 120))
def cowspirit(c, f):
    c.glow(20, 20, 19, (255, 242, 160), a=(46, 76, 116)); c.blob(18, 22, 13, 8, R('#fffbe0'), seed=f, tex=T_fur(2)); c.ell(31, 17, 6, 5, R('#fffbe0')); c.shape([(31, 13), (35, 8), (36, 14)], R('#ffd23f'), dither=False)
    for k, x in enumerate((9, 14, 22, 27)): c.line(x, 27, x + ((k + f) % 2) * 3 - 1, 34, (255, 250, 210), 2)
    [c.put(x, y, (255, 220, 90)) for x, y in ((12, 20), (20, 18), (24, 24))]; c.ell(32, 16, 1.2, 1.2, R('#3a2a40'), edge=False)
def bloodbat(c, f):
    w = (6, 0, -6)[f]; c.shape([(20, 22), (6, 8 + w), (2, 18 + w), (12, 24), (20, 28)], R('#8a1a3a'), tex=T_noise(2, .5)); c.shape([(20, 22), (6, 36 - w), (2, 26 - w), (12, 20)], R('#6a1030'), tex=T_noise(3, .5)); c.ell(24, 22, 8, 5, R('#4a1020')); c.ell(32, 21, 5, 4.5, R('#5a1428')); c.shape([(31, 16), (33, 10), (35, 17)], R('#4a1020'), dither=False); c.rect(33, 20, 34, 21, (255, 60, 60)); c.put(36, 23, WH)
def wave(c, f):
    c.glow(20, 20, 18, (90, 190, 255), a=(30, 50, 80)); c.ell(18, 26, 16, 9, R('#3a9ad8'), tex=T_noise(f, .7)); c.tube(bez((4, 26), (4, 8), (26, 4), (36, 20), n=12), taper(13, 7, 3), R('#5ac8f8'), tex=T_noise(f + 3, .6))
    c.tube(bez((8, 20), (10, 12), (24, 10), (30, 18), n=10), taper(11, 2.2, 1.2), R('#f4fcff'), edge=False)
    [c.ell(10 + k * 7 + f * 2, 30 - (k % 2) * 3, 1.6, 1.6, R('#f4fcff'), edge=False) for k in range(4)]
def candy(c, f):
    c.ell(20, 20, 7, 7, R('#ff6a8a')); [c.line(14, 14 + k * 4, 26, 18 + k * 4 - 6, WH, 1) for k in range(3)]; c.shape([(12, 17), (4, 12), (4, 28), (12, 23)], R('#ff9ab0'), dither=False); c.shape([(28, 17), (36, 12), (36, 28), (28, 23)], R('#ff9ab0'), dither=False); c.put(18, 16, WH)
PROJ = {'jewel': jewel, 'scarab': scarab, 'bone': bone, 'voidshard': voidshard, 'lavaball': lavaball, 'cowspirit': cowspirit, 'bloodbat': bloodbat, 'wave': wave, 'candy': candy}
# ---------------- strike / telegraph sprites
def beam(c, f):
    c.rect(0, 5, 31, 18, (60, 6, 16)); c.rect(0, 8, 31, 15, (200, 24, 40)); c.rect(0, 10, 31, 13, (255, 130, 110)); c.rect(0, 11, 31, 12, (255, 255, 255))
    for x in range(0, 32, 4): y = 3 + ((x // 4 + f) % 3) * 1; c.rect(x, y, x + 2, y, (255, 80, 80)); c.rect(x + 1, 20 - ((x // 4 + f) % 3), x + 3, 20 - ((x // 4 + f) % 3), (255, 80, 80))
def beamend(c, f):
    c.glow(24, 24, 22, (255, 60, 60), a=(60, 100, 150)); c.ell(24, 24, 9 + f, 9 + f, R('#ffffff')); [c.line(24, 24, int(24 + math.cos(k * .8 + f) * (18 + f * 2)), int(24 + math.sin(k * .8 + f) * (18 + f * 2)), (255, 150, 140), 1) for k in range(8)]
def root(c, f):
    h = (6, 24, 38, 26)[f]; cx = 20; B = R('#6b4527')
    if f == 3: [c.ell(cx + dx, 52, 5, 3, R('#8a6a40'), edge=False) for dx in (-9, 9)]
    c.shape([(cx - 9, 54), (cx - 6, 54 - h * .5), (cx - 2, 54 - h), (cx + 1, 54 - h * .6), (cx + 6, 54 - h * .9), (cx + 9, 54)], B, tex=T_bark(f)); c.shape([(cx - 15, 54), (cx - 10, 54 - h * .35), (cx - 7, 54)], B, tex=T_bark(2)); c.shape([(cx + 7, 54), (cx + 12, 54 - h * .4), (cx + 16, 54)], B, tex=T_bark(3))
    for dy in (.3, .55, .8): c.shape([(cx - 3, 54 - h * dy), (cx - 11, 54 - h * dy - 4), (cx - 5, 54 - h * dy + 3)], R('#8a5a30'), dither=False)
    c.ell(cx, 55, 14, 3, R('#4a3018'), edge=False)
def ice(c, f):
    h = (8, 26, 42, 30)[f]; cx = 20; I = R('#a8e0ff'); c.glow(cx, 50 - h / 2, 18, (150, 220, 255), a=(24, 40, 60))
    c.shape([(cx - 9, 54), (cx - 5, 54 - h * .6), (cx - 1, 54 - h), (cx + 4, 54 - h * .7), (cx + 9, 54)], I, tex=T_noise(f, .5)); c.shape([(cx - 15, 54), (cx - 10, 54 - h * .4), (cx - 6, 54)], R('#8ac8f0'), dither=False); c.shape([(cx + 6, 54), (cx + 12, 54 - h * .5), (cx + 16, 54)], R('#8ac8f0'), dither=False); c.line(cx - 1, 54 - h * .9, cx - 1, 50, (240, 250, 255))
def geyser(c, f):
    h = (10, 34, 52, 40)[f]; cx = 24; G = R('#6ac040'); c.glow(cx, 60 - h / 2, 20, (120, 220, 60), a=(24, 40, 60)); c.shape([(cx - 11, 60), (cx - 7, 60 - h * .5), (cx - 4, 60 - h), (cx + 4, 60 - h), (cx + 7, 60 - h * .5), (cx + 11, 60)], G, tex=T_noise(f, .8))
    for k in range(6): c.ell(cx - 10 + k * 4 + (f * 3 % 5), 60 - h * (.2 + k * .14), 2 + k % 2, 2 + k % 2, R('#caff6a'), edge=True)
    c.ell(cx, 61, 16, 4, R('#3a5a24'), edge=False)
def pumpkin(c, f):
    c.ell(18, 20, 13, 11, R('#e8801c'), tex=T_noise(f, .5)); c.ell(18, 20, 6, 10, R('#f09a3a'), edge=False, bias=.1); c.rect(17, 6, 19, 10, (60, 120, 40)); c.shape([(10, 17), (14, 17), (12, 21)], R('#ffe14a'), dither=False); c.shape([(22, 17), (26, 17), (24, 21)], R('#ffe14a'), dither=False); c.line(11, 25, 25, 25, (255, 225, 80), 1); c.line(26, 8, 30 + f * 2, 3, (255, 180, 60), 2); c.put(31 + f * 2, 2, (255, 240, 140))
def gift(c, f):
    col = ('#d8203a', '#2a9a5a')[f]; c.shape([(6, 14), (30, 14), (30, 32), (6, 32)], R(col), tex=T_plate(6)); c.shape([(4, 10), (32, 10), (32, 16), (4, 16)], R(col)); c.rect(16, 10, 20, 32, (255, 214, 60)); c.rect(4, 12, 32, 14, (255, 214, 60)); c.shape([(18, 10), (10, 3), (14, 10)], R('#ffd23f'), dither=False); c.shape([(18, 10), (26, 3), (22, 10)], R('#ffd23f'), dither=False)
def sigil(c, f):
    c.glow(32, 32, 30, (160, 90, 255), a=(24, 40, 60)); arcband = lambda r0, r1, ang0, ang1, col: c.shape([(32 + math.cos(math.radians(a)) * r1, 32 + math.sin(math.radians(a)) * r1) for a in range(ang0, ang1 + 1, 6)] + [(32 + math.cos(math.radians(a)) * r0, 32 + math.sin(math.radians(a)) * r0) for a in range(ang1, ang0 - 1, -6)], R(col), dither=False)
    arcband(28, 30, 0, 360, '#b06aff'); arcband(20, 22, 0, 360, '#7a3aff')
    for k in range(3): a = k * 120 + f * 14; arcband(23, 27, a, a + 60, '#e0c8ff')
    for k in range(6): a = math.radians(k * 60 + 30 - f * 10); c.line(int(32 + math.cos(a) * 8), int(32 + math.sin(a) * 8), int(32 + math.cos(a) * 19), int(32 + math.sin(a) * 19), (200, 150, 255)); c.ell(32 + math.cos(a) * 24.5, 32 + math.sin(a) * 24.5, 1.6, 1.6, R('#ffffff'), edge=False)
    c.shape([(32, 24), (38, 36), (26, 36)], R('#ffffff'), dither=False, edge=False)
def hole(c, f):
    c.glow(48, 48, 46, (120, 50, 220), a=(20, 34, 50))
    for k in range(5):
        r0 = 38 - k * 6; a0 = f * 25 + k * 40
        c.shape([(48 + math.cos(math.radians(a)) * r0, 48 + math.sin(math.radians(a)) * r0) for a in range(a0, a0 + 250, 10)] + [(48 + math.cos(math.radians(a)) * (r0 - 5), 48 + math.sin(math.radians(a)) * (r0 - 5)) for a in range(a0 + 250, a0 - 1, -10)], R(['#b06aff', '#8a3aff', '#6a2ac8', '#a85aff', '#d0a0ff'][k]), dither=False, edge=False)
    c.ell(48, 48, 12, 12, R('#05030a'), edge=False)
    for k in range(10): c.put(int(48 + math.cos(k * .63 + f) * (20 + k * 2)), int(48 + math.sin(k * .63 + f) * (20 + k * 2)), WH)
def gear(c, f):
    cx = 32; Br = R('#b0b0c0'); n = 10
    for k in range(n): a = k / n * 6.2832 + f * .16; c.shape([(cx + math.cos(a - .17) * 20, cx + math.sin(a - .17) * 20), (cx + math.cos(a - .1) * 30, cx + math.sin(a - .1) * 30), (cx + math.cos(a + .1) * 30, cx + math.sin(a + .1) * 30), (cx + math.cos(a + .17) * 20, cx + math.sin(a + .17) * 20)], R('#d8d8e8'), dither=False)
    c.ell(cx, cx, 22, 22, Br, tex=T_plate(6)); c.ell(cx, cx, 14, 14, R('#6a5030')); c.ell(cx, cx, 5, 5, R('#2a2018')); [c.put(int(cx + math.cos(a * 1.5708 + f * .3) * 18), int(cx + math.sin(a * 1.5708 + f * .3) * 18), (255, 220, 120)) for a in range(4)]
    for k in range(4): c.put(int(cx + math.cos(f + k * 1.57) * 31), int(cx + math.sin(f + k * 1.57) * 31), (255, 240, 160))
def pillar(c, f):
    w = (6, 14, 18, 12)[f]; cx = 20; c.glow(cx, 70, 36, (255, 246, 190), a=(24, 40, 60))
    c.shape([(cx - w, 118), (cx - w + 3, 2), (cx + w - 3, 2), (cx + w, 118)], R('#fff2a0'), tex=T_noise(f, .3), dither=True); c.shape([(cx - w / 2, 118), (cx - w / 2, 2), (cx + w / 2, 2), (cx + w / 2, 118)], R('#ffffff'), edge=False)
    for k in range(7): c.put(cx - 8 + (k * 5 + f * 3) % 17, 10 + k * 15, (255, 255, 255)); c.shape([(cx - 4 + (k * 7) % 9, 20 + k * 14), (cx - 2 + (k * 7) % 9, 14 + k * 14), (cx + (k * 7) % 9, 20 + k * 14)], R('#fffdf0'), dither=False, edge=False)
    c.ell(cx, 117, 18, 4, R('#fff2a0'), edge=False)
def zone_gel(c, f):
    c.blob(40, 30, 38 + f, 24 + f, R('#4a8ee0'), seed=f + 1, tex=T_noise(f, .6)); c.ell(40, 28, 26, 14, R('#79b8ff'), edge=False, bias=-.05)
    for (x, y, r) in ((20 + f * 2, 26, 4), (52, 34, 3), (36, 38 - f, 3), (62, 22, 2)): c.ell(x, y, r, r, R('#bfe0ff'))
    c.ell(28, 20, 6, 3, R('#ffffff'), edge=False, bias=1)
def zone_lava(c, f):
    c.blob(40, 30, 38 + f, 24, R('#c8301a'), seed=f + 3, tex=T_noise(f, 1.0)); c.ell(40, 30, 28, 15, R('#ff8a1a'), edge=False, tex=T_noise(f + 5, 1.2)); c.glow(40, 30, 40, (255, 110, 20), a=(24, 40, 60))
    for (x, y, r) in ((24, 26, 3), (54 + f, 34, 4), (40, 22 + f, 2), (60, 28, 2)): c.ell(x, y, r, r, R('#ffe27a'), edge=False)
def build(out):
    d = os.path.join(out, 'proj'); os.makedirs(d, exist_ok=True); n = 0
    for k, fn in PROJ.items(): strip(mkframes(fn, 3, 40, 40), 2).save(os.path.join(d, k + '.png')); n += 1
    d = os.path.join(out, 'fx'); os.makedirs(d, exist_ok=True)
    for name, fn, nf, w, h, sc in (('sig_beam', beam, 3, 32, 24, 3), ('sig_beamend', beamend, 3, 48, 48, 3), ('sig_root', root, 4, 40, 56, 3), ('sig_ice', ice, 4, 40, 56, 3), ('sig_geyser', geyser, 4, 48, 64, 3), ('sig_pumpkin', pumpkin, 2, 36, 36, 3), ('sig_gift', gift, 2, 36, 36, 3), ('sig_sigil', sigil, 3, 64, 64, 3), ('sig_hole', hole, 4, 96, 96, 2), ('sig_gear', gear, 2, 64, 64, 3), ('sig_pillar', pillar, 4, 40, 120, 3), ('zone_gel', zone_gel, 3, 80, 56, 2), ('zone_lava', zone_lava, 3, 80, 56, 2)):
        strip(mkframes(fn, nf, w, h), sc).save(os.path.join(d, name + '.png')); n += 1
    return n
