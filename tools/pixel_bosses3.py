# The twelve classic bosses, redrawn as 128x128 illustrations with pixel_pro.
import math
from pixel_pro import *
R = ramp; WH = (250, 250, 255); BLK = (6, 4, 12)
def arcband(c, cx, cy, r0, r1, a0, a1, rp, **kw):
    pts = [(cx + math.cos(math.radians(a)) * r1, cy + math.sin(math.radians(a)) * r1) for a in range(int(a0), int(a1) + 1, 6)] + [(cx + math.cos(math.radians(a)) * r0, cy + math.sin(math.radians(a)) * r0) for a in range(int(a1), int(a0) - 1, -6)]; c.shape(pts, rp, **kw)
def spikes(c, pts_base, rp, h, **kw):
    for (x, y, dx, dy) in pts_base: c.shape([(x - dy * 0.35, y + dx * 0.35), (x + dx * h, y + dy * h), (x + dy * 0.35, y - dx * 0.35)], rp, **kw)

def slime_king():
    c = Cv(); J = R('#3d84e6'); J2 = R('#79b8ff'); Gd = R('#f2b52c'); Pu = R('#7a1f6a'); Wt = R('#f4f4fa')
    c.glow(64, 70, 62, (90, 160, 255))
    c.shape([(26, 48), (6, 98), (14, 118), (40, 112), (64, 120), (90, 112), (114, 118), (122, 98), (102, 48)], Pu, tex=T_noise(2, .5))
    for x in range(10, 122, 9): c.ell(x, 115 + ((x // 9) % 2) * 2, 5, 4, Wt); c.put(x, 116, (20, 14, 26))
    c.blob(64, 86, 52, 34, J, wob=.05, seed=3, tex=T_noise(4, .6)); c.blob(64, 62, 38, 30, J, wob=.04, seed=5, tex=T_noise(5, .5)); c.ell(70, 84, 30, 18, J2, bias=-.12, edge=False)
    for (x, y, r) in ((26, 92, 5), (96, 98, 4), (88, 68, 3), (40, 72, 3), (106, 82, 3), (58, 102, 4), (20, 76, 3)): c.ell(x, y, r, r, R('#bfe0ff'))
    c.shape([(28, 58), (38, 44), (54, 38), (46, 50), (35, 64)], R('#ffffff'), edge=False, dither=False, bias=1); c.ell(96, 62, 4, 8, R('#ffffff'), rot=.5, edge=False, bias=1)
    for x in (18, 40, 88, 110): c.tube([(x, 108), (x, 113), (x + 1, 119)], [4, 3, 2], J)
    c.shape([(38, 38), (34, 12), (46, 25), (54, 6), (64, 22), (74, 6), (82, 25), (94, 12), (90, 38)], Gd, tex=T_plate(6)); c.rect(38, 34, 90, 40, Gd[1])
    for (x, col) in ((46, '#e0245e'), (64, '#4aa8ff'), (82, '#3aff9a')): c.ell(x, 35, 4, 4, R(col))
    for (x, y) in ((34, 12), (54, 6), (74, 6), (94, 12)): c.ell(x, y - 1, 2.4, 2.4, R('#ffffff'))
    for (x, y) in ((48, 66), (80, 66)): c.ell(x, y, 12, 13, R('#ffffff')); c.ell(x + 2, y + 1, 7.5, 8.5, R('#1a2a5a')); c.ell(x + 2, y + 1, 3.8, 4.4, R('#05030a'), edge=False); c.put(x - 1, y - 4, WH); c.put(x, y - 4, WH); c.put(x + 4, y + 3, (200, 220, 255))
    c.line(34, 52, 58, 57, (20, 40, 100), 2); c.line(94, 52, 70, 57, (20, 40, 100), 2)
    for x in (30, 98): c.ell(x, 82, 7, 4, R('#ff7aa8'), edge=False, bias=.25)
    c.shape([(44, 90), (84, 90), (80, 102), (64, 108), (48, 102)], R('#3a0a22')); c.ell(64, 102, 9, 5, R('#ff6a8a'), edge=False); teeth(c, 46, 82, 90, 5, 7, True)
    for (x, y, s_) in ((12, 113, 9), (116, 111, 8)): c.blob(x, y, s_, s_ * .8, J, seed=x); c.rect(x - 3, y - 2, x - 2, y - 1, (20, 20, 40)); c.rect(x + 2, y - 2, x + 3, y - 1, (20, 20, 40))
    return c.outline()

def eye_of_dread():
    c = Cv(); F = R('#8a2a4a'); Sc = R('#f2e8e6'); c.glow(76, 64, 58, (220, 30, 50))
    for p, w in (([(60, 72), (40, 70), (30, 96), (10, 100)], taper(16, 9, 2)), ([(58, 58), (36, 56), (26, 30), (6, 28)], taper(16, 8, 2)), ([(58, 80), (48, 96), (46, 116), (34, 124)], taper(16, 8, 2))):
        pts = bez(*p, n=15); c.tube(pts, w[:16], F, tex=T_noise(3, .7))
        for i in range(3, 15, 3): x, y = pts[i]; c.shape([(x - 2, y - 2), (x, y - 7), (x + 2, y - 2)], R('#4a1a5a'), dither=False)
    c.ell(78, 64, 41, 41, Sc, tex=T_noise(3, .45))
    import random; rr = random.Random(9)
    for k in range(16):
        a = rr.uniform(0, 6.28); r0 = 40; x0, y0 = 78 + math.cos(a) * r0, 64 + math.sin(a) * r0; x1, y1 = 78 + math.cos(a) * 26, 64 + math.sin(a) * 26; xm, ym = (x0 + x1) / 2 + rr.uniform(-4, 4), (y0 + y1) / 2 + rr.uniform(-4, 4)
        c.line(int(x0), int(y0), int(xm), int(ym), (176, 30, 42)); c.line(int(xm), int(ym), int(x1), int(y1), (210, 54, 60)); c.line(int(xm), int(ym), int(xm + rr.uniform(-7, 7)), int(ym + rr.uniform(-7, 7)), (150, 24, 36))
    c.ell(88, 64, 25, 25, R('#c8202a'), bias=.05)
    for k in range(30):
        a = k / 30 * 6.28; c.line(int(88 + math.cos(a) * 9), int(64 + math.sin(a) * 9), int(88 + math.cos(a) * 24), int(64 + math.sin(a) * 24), (255, 150, 70) if k % 2 else (120, 12, 22))
    c.ell(88, 64, 25, 25, R('#c8202a'), edge=True, dither=False, tex=lambda x, y: 9 if False else 0) if False else None
    c.ell(89, 64, 7, 18, R('#05030a'), edge=False); c.line(89, 50, 89, 78, (40, 8, 20)); c.shape([(52, 40), (60, 30), (74, 26), (62, 36), (56, 46)], R('#ffffff'), edge=False, dither=False, bias=1); c.ell(98, 56, 4, 6, R('#ffffff'), rot=.4, edge=False, bias=1)
    spikes(c, [(40 + i * 11, 30 - abs(i - 3) * 1.2, (i - 3) * .12, -1) for i in range(7)], R('#3a1a4a'), 14, tex=T_stone()); spikes(c, [(48 + i * 14, 100 + abs(i - 2) * 1.5, (i - 2) * .1, 1) for i in range(5)], R('#3a1a4a'), 11)
    return c.outline()

def elder_ent():
    c = Cv(); B = R('#6b4527'); Lf = R('#3f8a2c'); Mo = R('#4aa83a'); c.glow(64, 40, 56, (110, 200, 80), a=(30, 50, 80))
    for p in ([(46, 100), (30, 112), (14, 124), (8, 126)], [(60, 104), (62, 116), (58, 124), (60, 127)], [(82, 100), (98, 112), (110, 122), (122, 126)]): c.tube(bez(*p, n=12), taper(13, 11, 3), B, tex=T_bark())
    c.shape([(40, 112), (30, 100), (28, 74), (34, 46), (50, 28), (78, 28), (94, 46), (100, 76), (98, 100), (88, 112), (96, 124), (72, 116), (64, 126), (56, 116), (32, 124)], B, tex=T_bark(5))
    for (p, w) in (([(36, 66), (22, 70), (10, 84), (4, 96)], taper(13, 9, 2)), ([(96, 56), (110, 50), (120, 36), (124, 22)], taper(13, 9, 2))):
        pts = bez(*p, n=12); c.tube(pts, w, B, tex=T_bark(7))
        ex, ey = pts[-1]
        for a in (-0.9, -0.3, 0.3, 0.9): c.tube([(ex, ey), (ex + math.cos(a + 1.5) * 6, ey + math.sin(a + 1.5) * 6 + 2), (ex + math.cos(a + 1.5) * 11, ey + math.sin(a + 1.5) * 11 + 4)], [2.2, 1.6, .8], B)
    for (x, y, rx, ry) in ((16, 28, 14, 10), (34, 14, 17, 12), (56, 8, 18, 11), (80, 8, 18, 11), (100, 16, 17, 12), (114, 30, 13, 10), (46, 24, 16, 12), (72, 22, 17, 12), (92, 30, 14, 10), (24, 40, 10, 8), (106, 44, 10, 8)): c.ell(x, y, rx, ry, Lf, tex=T_noise(x, .9))
    for (x, y) in ((22, 20), (44, 10), (66, 12), (88, 12), (106, 24), (40, 28), (82, 30)): c.ell(x, y, 2.6, 2.6, R('#e0245e')); c.put(x - 1, y - 1, (255, 190, 200))
    for x in (30, 54, 78, 100): c.tube([(x, 34), (x + 2, 46), (x - 1, 58), (x + 1, 66)], [2, 1.6, 1.2, .8], R('#3a7a2a'))
    for (x, y, rx, ry) in ((40, 48, 8, 4), (88, 52, 9, 4), (46, 100, 10, 4), (84, 96, 9, 4), (62, 36, 10, 3)): c.ell(x, y, rx, ry, Mo, tex=T_noise(x + 2, .8))
    for (x, y) in ((92, 80), (38, 86)): c.shape([(x - 8, y + 3), (x - 6, y - 3), (x + 4, y - 4), (x + 8, y + 3)], R('#e07a2a'), tex=T_stone()); c.line(x - 6, y + 1, x + 6, y + 1, (140, 60, 10))
    for (x, y) in ((50, 58), (80, 58)): c.shape([(x - 14, y - 4), (x, y - 10), (x + 14, y - 2), (x + 12, y + 2), (x, y - 4), (x - 12, y + 2)], R('#4a2e18'), tex=T_bark(9)); c.ell(x, y + 4, 8, 7, R('#0a0604'), edge=False); c.ell(x, y + 4, 5, 4.5, R('#ffc83a')); c.glow(x, y + 4, 11, (255, 190, 60), a=(40, 70, 110)); c.rect(x - 1, y + 3, x + 1, y + 6, BLK)
    c.shape([(56, 78), (66, 70), (78, 72), (80, 84), (68, 92), (56, 88)], R('#0a0604'), edge=True); c.ell(68, 90, 8, 4, R('#4aa83a'), edge=False); c.ell(64, 70, 4, 6, B, tex=T_bark(11))
    for (x0, y0, x1, y1) in ((52, 34, 60, 50), (84, 38, 90, 56), (66, 32, 68, 40)): c.line(x0, y0, x1, y1, (255, 190, 60)); c.glow(x1, y1, 4, (255, 190, 60), a=(40, 60, 90))
    return c.outline()

def pharaoh():
    c = Cv(); Gd = R('#e8b43c'); Bl = R('#2a5ab0'); Bn = R('#e8e0c0'); Sk = R('#dcae52'); c.glow(64, 30, 40, (255, 170, 40), a=(40, 70, 110))
    for x0 in (46, 68): c.tube([(x0 + 6, 104), (x0 + 6, 116), (x0 + 6, 124)], [9, 7, 7], Bn, tex=T_band()); c.shape([(x0 - 3, 121), (x0 + 15, 121), (x0 + 17, 127), (x0 - 5, 127)], Gd, tex=T_plate(4))
    c.shape([(40, 108), (38, 84), (48, 70), (80, 70), (90, 84), (88, 108)], Bn, tex=T_band()); c.shape([(44, 108), (48, 84), (60, 78), (74, 78), (82, 84), (86, 108)], Gd, tex=lambda x, y: -1.2 if x % 5 == 0 else 0.2)
    for x in (50, 58, 66, 74): c.line(x, 90, x - 1, 106, R('#8a6a18')[1])
    c.shape([(34, 70), (46, 54), (82, 54), (94, 70), (92, 90), (36, 90)], Bn, tex=T_band())
    arcband(c, 64, 52, 24, 34, 10, 170, Gd, tex=T_plate(5)); arcband(c, 64, 52, 18, 24, 10, 170, Bl, tex=T_noise(2, .5)); arcband(c, 64, 52, 12, 18, 10, 170, R('#d03030'), tex=T_noise(3, .5))
    for a in range(15, 170, 12): c.put(int(64 + math.cos(math.radians(a)) * 29), int(52 + math.sin(math.radians(a)) * 29), (255, 240, 160))
    c.tube([(40, 74), (30, 86), (52, 96), (66, 92)], taper(4, 7, 6), Bn, tex=T_band()); c.tube([(88, 74), (98, 86), (76, 96), (62, 92)], taper(4, 7, 6), Bn, tex=T_band())
    c.rect(100, 20, 102, 118, (120, 70, 20)); c.tube(bez((101, 24), (101, 6), (118, 6), (118, 20), n=10), taper(11, 2.2, 2.2), Gd); c.tube([(101, 24), (101, 22)], [2.4, 2.4], Bl)
    c.tube(bez((22, 30), (22, 60), (14, 70), (14, 100), n=10), taper(11, 1.6, 1.6), R('#8a6a3a'))
    for i, (x, y) in enumerate(((10, 100), (14, 106), (18, 100))): c.ell(x, y, 4, 4, Gd)
    c.ell(64, 84, 8, 6, R('#3ae8d8')); c.shape([(56, 82), (44, 76), (46, 88)], Gd, dither=False); c.shape([(72, 82), (84, 76), (82, 88)], Gd, dither=False); c.line(64, 78, 64, 90, BLK)
    c.shape([(32, 40), (38, 8), (64, 2), (90, 8), (96, 40), (92, 56), (84, 40), (44, 40), (36, 56)], Gd, tex=T_plate(5))
    for k in range(7): x = 40 + k * 7; c.line(x, 8, x - (3 - k) * 2 + (-3 if k < 3 else 3), 54, (40, 90, 190), 1)
    c.shape([(44, 14), (84, 14), (88, 44), (64, 56), (40, 44)], Sk, tex=T_noise(5, .6)); c.shape([(44, 12), (84, 12), (80, 22), (48, 22)], Gd)
    for x in (52, 76): c.shape([(x - 7, 31), (x + 7, 31), (x + 6, 37), (x - 6, 37)], R('#101018'), edge=False); c.ell(x, 34, 3, 2.6, R('#3ae8d8'), edge=False); c.glow(x, 34, 8, (60, 240, 220), a=(40, 70, 110))
    c.line(46, 30, 36, 28, BLK, 2); c.line(82, 30, 92, 28, BLK, 2); c.shape([(60, 40), (68, 40), (66, 48), (62, 48)], Sk, edge=True); c.line(56, 50, 72, 50, (90, 50, 30), 2)
    c.shape([(58, 56), (70, 56), (68, 80), (64, 84), (60, 80)], Bl, tex=T_noise(7, .5)); [c.line(60, y, 68, y, Gd[3]) for y in (62, 68, 74)]
    c.shape([(60, 14), (64, 4), (68, 14), (66, 22), (62, 22)], R('#3ae870'), dither=False); c.put(63, 10, (255, 230, 80))
    return c.outline()

def frost_titan():
    c = Cv(); I = R('#8fd0ee'); Wh = R('#eaf6ff'); Fu = R('#f2f6fa'); Dk = R('#3a6a96'); c.glow(64, 60, 60, (150, 220, 255), a=(30, 55, 85))
    for x in (38, 70): c.shape([(x, 84), (x + 22, 84), (x + 24, 122), (x - 2, 122)], I, tex=T_stone(4)); c.shape([(x - 5, 112), (x + 28, 112), (x + 30, 126), (x - 7, 126)], Fu, tex=T_fur(3))
    c.shape([(22, 40), (34, 24), (94, 24), (106, 40), (102, 90), (26, 90)], I, tex=T_stone(5))
    for pts in ([(34, 46), (60, 40), (56, 62), (36, 66)], [(68, 40), (96, 46), (92, 66), (70, 62)], [(40, 70), (62, 66), (60, 86), (42, 86)], [(66, 66), (88, 70), (86, 86), (68, 86)]): c.shape(pts, Wh, tex=T_noise(6, .5))
    c.rect(26, 80, 102, 88, R('#5a4a3a')[2]); c.shape([(58, 76), (70, 76), (68, 92), (60, 92)], R('#e8b43c'))
    c.shape([(14, 38), (24, 22), (44, 26), (50, 44), (30, 50)], Fu, tex=T_fur(7)); c.shape([(114, 38), (104, 22), (84, 26), (78, 44), (98, 50)], Fu, tex=T_fur(8))
    spikes(c, [(20, 24, -.6, -1), (30, 20, -.3, -1), (40, 24, -.1, -1)], Wh, 18); spikes(c, [(108, 24, .6, -1), (98, 20, .3, -1), (88, 24, .1, -1)], Wh, 18)
    c.tube(bez((100, 46), (112, 52), (116, 36), (114, 18), n=10), taper(11, 9, 6), I, tex=T_stone(6)); c.tube([(114, 18), (116, 6)], [4, 4], R('#7a5a3a'))
    c.shape([(96, 2), (126, 4), (128, 20), (110, 26), (96, 18)], Wh, tex=T_plate(6)); c.shape([(100, 4), (112, 2), (110, 10), (102, 12)], R('#ffffff'), dither=False, edge=False)
    c.tube(bez((30, 46), (14, 60), (12, 80), (18, 96), n=10), taper(11, 9, 7), I, tex=T_stone(7)); c.shape([(12, 92), (28, 92), (30, 104), (10, 104)], Fu, tex=T_fur(2))
    c.shape([(40, 26), (44, 6), (64, 2), (84, 6), (88, 26), (80, 40), (48, 40)], R('#9ab0c8'), tex=T_plate(6)); c.shape([(48, 30), (80, 30), (78, 44), (64, 52), (50, 44)], R('#10203a'))
    for x in (54, 74): c.ell(x, 36, 4, 3, R('#4ab8ff')); c.glow(x, 36, 10, (80, 190, 255), a=(40, 70, 110))
    spikes(c, [(46, 8, -.7, -1), (82, 8, .7, -1)], R('#eef6ff'), 20)
    for i in range(9): x = 48 + i * 4; c.shape([(x - 2, 44), (x + 2, 44), (x, 50 + (i % 3) * 5 + (4 - abs(i - 4)) * 2)], R('#cfeeff'), dither=False)
    for (x, y, r) in ((8, 14, 2), (118, 70, 2), (14, 60, 2), (110, 100, 2), (52, 12, 1), (92, 6, 1)): c.ell(x, y, r, r, R('#ffffff'), edge=False)
    return c.outline()

def bog_horror():
    c = Cv(); M = R('#5e8036'); D = R('#3a5524'); c.glow(64, 70, 56, (130, 200, 60), a=(30, 50, 80))
    for p in ([(20, 80), (6, 70), (4, 48), (14, 36)], [(108, 78), (122, 66), (124, 44), (114, 34)], [(30, 100), (14, 112), (8, 124), (20, 126)], [(98, 100), (116, 110), (124, 120), (110, 124)]):
        c.tube(bez(*p, n=12), taper(13, 8, 2), D, tex=T_noise(9, .8)); ex, ey = bez(*p, n=12)[-1]; c.ell(ex, ey, 2.5, 2.5, R('#e8f0a0')); c.put(ex, ey, (200, 20, 20))
    c.blob(64, 82, 52, 40, M, wob=.09, seed=7, tex=T_noise(5, 1.1)); c.blob(64, 56, 38, 28, M, wob=.07, seed=9, tex=T_noise(6, 1.0))
    for (x, y, r) in ((30, 88, 6), (96, 92, 5), (50, 104, 4), (80, 106, 5)): c.ell(x, y, r, r, R('#2a3a1a'), edge=True)
    for (x, y) in ((22, 108), (100, 110), (44, 112), (84, 114)): c.tube([(x, y), (x, y + 5), (x + 1, y + 10)], [4, 3, 1.5], M)
    for (x, y) in ((40, 36), (66, 28), (92, 36), (54, 46)): c.shape([(x - 12, y + 6), (x - 6, y - 4), (x + 6, y - 4), (x + 12, y + 6)], R('#a8cc58'), tex=T_noise(x, .6)); c.ell(x, y - 2, 6, 3, R('#c8e878'), edge=False)
    for (x, y, h) in ((26, 56, 12), (100, 52, 14), (78, 44, 10)): c.rect(x, y, x + 2, y + h, R('#e8dcb0')[3]); c.ell(x + 1, y, 8, 5, R('#c0522a'), tex=T_noise(x, .8)); [c.put(x + dx, y - 1 + dy, (255, 230, 200)) for dx, dy in ((-3, 0), (3, 0), (1, -2))]
    for (x, y, r) in ((36, 66, 8), (62, 50, 7), (92, 62, 8), (50, 80, 5), (82, 80, 5)): c.ell(x, y, r, r, R('#e8f0b0')); c.ell(x + 1, y, r * .55, r * .55, R('#ff4a1a')); c.rect(x + 1, y - 2, x + 1, y + 2, BLK); c.put(x - 2, y - 2, WH)
    c.shape([(26, 92), (46, 82), (64, 90), (82, 82), (102, 92), (96, 110), (64, 120), (32, 110)], R('#2a0a10')); c.ell(64, 108, 18, 6, R('#c0305a'), edge=False)
    teeth(c, 30, 98, 91, 11, 9, True); teeth(c, 34, 94, 113, 9, 8, False)
    for k in range(7): c.ell(18 + k * 15, 14 + (k * 7 % 9), 1.5, 1.5, R('#caff6a'), edge=False)
    return c.outline()

def magma_wyrm():
    c = Cv(); Rk = R('#3a2a2a'); Lv = R('#ff8a1a'); c.glow(70, 70, 60, (255, 110, 20), a=(26, 46, 70))
    body = bez((6, 118), (10, 70), (60, 120), (80, 64), n=14) + bez((80, 64), (96, 30), (66, 40), (86, 42), n=10)[1:]
    ws = taper(len(body), 4, 15); ws = [min(15, w) for w in ws]
    c.tube(body, ws, Rk, tex=T_scale(5))
    for i in range(2, len(body) - 3, 2): x, y = body[i]; c.ell(x, y, ws[i] * .55, ws[i] * .32, Lv, edge=False, bias=-.1) if False else c.line(int(x - ws[i] * .6), int(y), int(x + ws[i] * .6), int(y), (255, 120, 20))
    belly = [(x + 2, y + 3) for x, y in body]; 
    for i in range(1, len(body) - 3, 2): x, y = body[i]; spikes(c, [(x, y - ws[i] + 1, -.3, -1)], R('#5a4a4a'), 8, tex=T_stone())
    for i in range(0, len(body) - 5, 3): x, y = body[i]; c.ell(x, y, 2.4, 2.4, R('#ffd23f'), edge=False); c.glow(x, y, 5, (255, 120, 20), a=(30, 50, 80))
    hx_, hy_ = 92, 44
    c.shape([(hx_ - 14, hy_ - 10), (hx_ + 8, hy_ - 18), (hx_ + 30, hy_ - 10), (hx_ + 36, hy_ + 2), (hx_ + 30, hy_ + 14), (hx_ - 4, hy_ + 16), (hx_ - 14, hy_ + 6)], Rk, tex=T_scale(4))
    c.shape([(hx_ + 6, hy_ + 6), (hx_ + 34, hy_ + 6), (hx_ + 30, hy_ + 22), (hx_ + 2, hy_ + 18)], R('#3a1a14'), edge=True); c.shape([(hx_ + 8, hy_ + 8), (hx_ + 30, hy_ + 8), (hx_ + 26, hy_ + 16), (hx_ + 8, hy_ + 14)], Lv, edge=False); c.glow(hx_ + 18, hy_ + 12, 12, (255, 140, 30), a=(40, 70, 110))
    teeth(c, hx_ + 6, hx_ + 32, hy_ + 7, 5, 7, True); teeth(c, hx_ + 4, hx_ + 28, hy_ + 20, 4, 5, False)
    spikes(c, [(hx_ - 6, hy_ - 12, -.8, -1), (hx_ + 6, hy_ - 16, -.2, -1)], R('#e8e0cc'), 20, tex=T_stone()); spikes(c, [(hx_ + 22, hy_ - 12, .6, -1)], R('#e8e0cc'), 14)
    c.ell(hx_ + 12, hy_ - 2, 5, 4, R('#ffd23f')); c.rect(hx_ + 12, hy_ - 4, hx_ + 13, hy_, BLK); c.glow(hx_ + 12, hy_ - 2, 9, (255, 190, 50), a=(40, 70, 110)); c.line(hx_ - 12, hy_ - 4, hx_ + 4, hy_ - 8, BLK, 2)
    for (x, y) in ((hx_ + 34, hy_ + 1), (hx_ + 32, hy_ + 5)): c.put(x, y, (40, 20, 20))
    for (x, y, r) in ((30, 22, 5), (44, 14, 4), (20, 30, 3)): c.ell(x, y, r, r, R('#6a6a74'), edge=False, bias=-.2)
    for (x, y) in ((72, 112), (88, 118), (50, 122)): c.tube([(x, y), (x, y + 4), (x + 1, y + 8)], [3, 2, 1], Lv)
    return c.outline()

def lich_king():
    c = Cv(); Rb = R('#3a2a7a'); Bn = R('#e8e4d0'); c.glow(64, 60, 56, (110, 80, 255), a=(26, 46, 70))
    c.shape([(32, 126), (26, 80), (34, 52), (50, 42), (78, 42), (94, 52), (102, 80), (96, 126), (86, 114), (76, 126), (64, 116), (52, 126), (42, 114)], Rb, tex=T_noise(3, .8)); c.shape([(44, 126), (44, 60), (84, 60), (84, 126), (74, 116), (64, 126), (54, 116)], R('#241650'), tex=T_noise(4, .6))
    c.shape([(30, 54), (8, 96), (4, 122), (22, 110), (32, 88), (40, 62)], R('#2a1c5e'), tex=T_noise(5, .7)); c.shape([(98, 54), (120, 100), (124, 122), (106, 110), (96, 88), (88, 62)], R('#2a1c5e'), tex=T_noise(6, .7))
    arcband(c, 64, 54, 22, 30, 10, 170, R('#8a8aa0'), tex=T_plate(5)); [c.put(int(64 + math.cos(math.radians(a)) * 26), int(54 + math.sin(math.radians(a)) * 26), (120, 240, 255)) for a in range(20, 170, 22)]
    for i in range(5): y = 62 + i * 7; c.line(48 - i, y, 80 + i, y, Bn[3], 2); c.line(64, 58, 64, 100, Bn[2], 2)
    for sx in (-1, 1):
        x0 = 64 + sx * 24; pts = [(x0, 52), (x0 + sx * 14, 70), (x0 + sx * 10, 92)]; c.tube(pts, [4, 3, 2.5], Bn, tex=T_stone())
        for k in range(4): c.line(x0 + sx * 10 + k * sx * 2, 92, x0 + sx * 10 + k * sx * 3, 100, Bn[3])
    c.rect(114, 10, 116, 112, (110, 76, 50)); c.rect(112, 40, 118, 42, (190, 160, 80)); c.shape([(108, 8), (114, 0), (122, 8), (122, 22), (114, 28), (108, 22)], R('#9ab0c8'), tex=T_stone()); c.glow(115, 14, 14, (90, 230, 255), a=(50, 85, 125))
    c.ell(115, 13, 5, 5, R('#e8f0e0')); c.rect(112, 12, 113, 14, BLK); c.rect(116, 12, 117, 14, BLK); c.shape([(108, 4), (112, -2), (116, 6)], R('#7affff'), dither=False, edge=False)
    c.shape([(40, 30), (44, 12), (64, 6), (84, 12), (88, 30), (82, 44), (46, 44)], Bn, tex=T_stone(7)); c.shape([(46, 40), (82, 40), (80, 52), (48, 52)], Bn, tex=T_stone(8))
    for x in (53, 75): c.ell(x, 28, 7, 8, R('#0a0612'), edge=False); c.ell(x, 29, 3, 3.5, R('#7affff'), edge=False); c.glow(x, 29, 9, (90, 230, 255), a=(40, 70, 110))
    c.shape([(61, 36), (67, 36), (64, 42)], R('#0a0612'), edge=False); [c.line(x, 46, x, 52, BLK) for x in (53, 59, 64, 69, 75)]
    c.shape([(34, 16), (36, -2), (48, 10), (56, -4), (64, 8), (72, -4), (80, 10), (92, -2), (94, 16), (88, 20), (40, 20)], R('#1a1a28'), tex=T_plate(5)); [c.ell(x, 14, 2.4, 2.4, R(col)) for x, col in ((48, '#4aa8ff'), (64, '#e0245e'), (80, '#4aa8ff'))]
    for (x, y) in ((18, 40), (104, 34), (12, 70), (116, 78)): c.shape([(x - 5, y + 6), (x - 4, y - 2), (x, y - 6), (x + 4, y - 2), (x + 5, y + 6), (x + 2, y + 4), (x, y + 7), (x - 2, y + 4)], R('#cfeaff'), edge=False, dither=False); c.put(x - 2, y - 1, (30, 40, 80)); c.put(x + 2, y - 1, (30, 40, 80))
    return c.outline()

def void_horror():
    c = Cv(); V = R('#3a1a6a'); c.glow(64, 64, 62, (150, 70, 255), a=(28, 50, 80))
    for p in ([(30, 70), (8, 84), (14, 106), (6, 124)], [(40, 96), (30, 116), (46, 126), (52, 112)], [(64, 104), (62, 124), (78, 126), (84, 118)], [(92, 96), (106, 116), (122, 118), (116, 126)], [(100, 70), (122, 82), (118, 104), (126, 118)], [(22, 50), (4, 40), (8, 20), (2, 6)], [(106, 50), (124, 38), (118, 20), (126, 8)]):
        pts = bez(*p, n=14); c.tube(pts, taper(15, 8, 2), R('#5a2a9a'), tex=T_noise(3, .6)); ex, ey = pts[-1]; c.glow(ex, ey, 6, (200, 140, 255), a=(50, 85, 125)); c.ell(ex, ey, 2, 2, R('#ffffff'))
        for i in (4, 8): x, y = pts[i]; c.ell(x, y, 3, 3, R('#e8f0ff')); c.ell(x + .5, y, 1.5, 1.5, R('#a030ff'), edge=False)
    c.blob(64, 62, 48, 44, V, wob=.06, seed=11, tex=T_noise(7, .9))
    import random; rr = random.Random(4)
    for k in range(46): x, y = rr.randint(22, 106), rr.randint(22, 102); c.put(x, y, (255, 255, 255) if k % 3 else (190, 140, 255))
    arcband(c, 64, 64, 24, 30, 0, 360, R('#7a3aff'), tex=T_noise(2, .5), edge=False)
    c.ell(64, 64, 26, 26, R('#f4f0ff'), tex=T_noise(5, .35)); c.ell(66, 64, 17, 17, R('#7a2aff')); 
    for k in range(26): a = k / 26 * 6.28; c.line(int(66 + math.cos(a) * 6), int(64 + math.sin(a) * 6), int(66 + math.cos(a) * 16), int(64 + math.sin(a) * 16), (230, 190, 255) if k % 2 else (60, 10, 140))
    c.ell(66, 64, 8, 8, R('#05030a'), edge=False); c.put(62, 60, WH); c.put(63, 60, WH); c.shape([(44, 42), (52, 36), (60, 36), (50, 44)], R('#ffffff'), edge=False, dither=False, bias=1)
    spikes(c, [(26 + i * 11, 26 + abs(i - 4) * 2.2, (i - 4) * .13, -1) for i in range(9)], R('#5a2a9a'), 14, tex=T_noise(i if False else 2, .5))
    c.shape([(34, 94), (94, 94), (88, 108), (64, 112), (40, 108)], R('#0a0412')); teeth(c, 36, 92, 94, 8, 8, True); teeth(c, 40, 88, 108, 6, 6, False)
    return c.outline()

def clockwork_colossus():
    c = Cv(); Br = R('#c49a48'); Dk = R('#6a5030'); Ir = R('#6a6a78'); c.glow(64, 66, 54, (255, 170, 40), a=(24, 44, 66))
    for x in (34, 74): c.shape([(x, 88), (x + 22, 88), (x + 24, 120), (x - 2, 120)], Dk, tex=T_plate(8)); c.rect(x + 8, 92, x + 14, 116, Ir[3]); c.shape([(x - 6, 118), (x + 30, 118), (x + 32, 127), (x - 8, 127)], Ir, tex=T_plate(6))
    c.shape([(22, 40), (34, 24), (94, 24), (106, 40), (102, 92), (26, 92)], Br, tex=T_plate(9)); 
    for (x, y) in ((30, 32), (98, 32), (30, 86), (98, 86), (64, 28)): c.ell(x, y, 2, 2, R('#e8d08a'), edge=False)
    c.ell(64, 62, 26, 26, Dk, tex=T_plate(6)); c.ell(64, 62, 21, 21, R('#2a2018'), edge=True); 
    def gear(cx, cy, r, teethn, rp, rot=0):
        pts = []
        for k in range(teethn * 2): a = k / (teethn * 2) * 6.2832 + rot; rr_ = r if k % 2 == 0 else r * .78; pts += [(cx + math.cos(a) * rr_, cy + math.sin(a) * rr_), (cx + math.cos(a + .08) * rr_, cy + math.sin(a + .08) * rr_)]
        c.shape(pts, rp, tex=T_plate(5))
    gear(56, 60, 11, 8, Br); gear(74, 68, 8, 7, R('#a8a8b8'), .3); gear(66, 52, 6, 6, R('#e8d08a'), .1)
    c.ell(64, 64, 9, 9, R('#ff9a1a')); c.ell(64, 64, 4, 4, R('#fff0a0'), edge=False); c.glow(64, 64, 18, (255, 170, 40), a=(50, 85, 125))
    c.tube(bez((24, 44), (8, 52), (6, 76), (12, 96), n=10), taper(11, 10, 8), Dk, tex=T_plate(7)); c.shape([(2, 94), (22, 94), (24, 112), (0, 112)], Ir, tex=T_plate(6)); [c.rect(x, 96, x + 1, 110, Dk[0]) for x in (6, 12, 18)]
    c.tube(bez((104, 44), (120, 52), (122, 76), (116, 96), n=10), taper(11, 10, 8), Dk, tex=T_plate(7)); c.shape([(106, 94), (126, 94), (128, 112), (104, 112)], Ir, tex=T_plate(6))
    for (x, y) in ((10, 50), (118, 50)): c.ell(x, y, 9, 9, Br, tex=T_plate(5)); c.ell(x, y, 3, 3, R('#3a2a18'))
    c.shape([(38, 26), (44, 8), (84, 8), (90, 26), (86, 40), (42, 40)], Br, tex=T_plate(7)); c.rect(52, 18, 76, 30, R('#1a1410')[0]); c.ell(64, 24, 8, 8, R('#7aefff')); c.ell(64, 24, 3.5, 3.5, R('#05030a'), edge=False); c.glow(64, 24, 14, (100, 230, 255), a=(40, 70, 110)); c.put(61, 21, WH)
    c.tube([(98, 12), (100, 4), (100, -1)], [2, 1.6, 1.4], Ir); c.ell(100, 2, 2.6, 2.6, R('#e8e8f0')); c.tube([(32, 12), (30, 5)], [1.6, 1.4], Ir); c.ell(30, 4, 2, 2, R('#e8e8f0'))
    for (x, y) in ((94, 52), (36, 74)): c.ell(x, y, 3, 3, R('#4aa04a'), edge=False, bias=-.1)
    for (x, y) in ((20, 22), (108, 20), (60, 4)): c.ell(x, y, 5, 3, R('#ffffff'), edge=False, bias=.2); c.ell(x + 4, y - 4, 3, 2, R('#ffffff'), edge=False, bias=.2)
    return c.outline()

def celestial_guardian():
    c = Cv(); Gd = R('#e8b43c'); Wt = R('#f6f0dc'); Wg = R('#fffdf0'); c.glow(64, 52, 60, (255, 240, 170), a=(34, 58, 90))
    for sx in (-1, 1):
        base = (64 + sx * 18, 52)
        for k in range(7):
            tip = (64 + sx * (40 + k * 8), 8 + k * 14 + (k > 3) * 2); mid = (64 + sx * (24 + k * 5), 40 + k * 8)
            c.tube(bez(base, (base[0] + sx * 10, base[1] - 10), (tip[0] - sx * 16, tip[1] - 8), tip, n=10), taper(11, 7, 2), Wg, tex=T_feather())
        for k in range(5): tip = (64 + sx * (34 + k * 7), 70 + k * 10); c.tube(bez((64 + sx * 14, 70), (64 + sx * 24, 74), (tip[0] - sx * 8, tip[1] - 8), tip, n=8), taper(9, 6, 2), Wg, tex=T_feather())
    c.shape([(36, 126), (40, 76), (52, 64), (76, 64), (88, 76), (92, 126), (78, 118), (64, 126), (50, 118)], R('#7a9ad8'), tex=T_noise(2, .5))
    c.shape([(40, 66), (50, 56), (78, 56), (88, 66), (84, 100), (44, 100)], Wt, tex=T_plate(10)); c.shape([(52, 62), (76, 62), (74, 86), (64, 92), (54, 86)], Gd, tex=T_plate(5)); c.ell(64, 74, 6, 6, R('#4aa8ff')); c.glow(64, 74, 12, (120, 200, 255), a=(40, 70, 110))
    c.rect(40, 96, 88, 100, Gd[2]); c.shape([(56, 94), (72, 94), (70, 104), (58, 104)], Gd)
    for x in (44, 76): c.shape([(x, 100), (x + 14, 100), (x + 13, 124), (x + 1, 124)], Wt, tex=T_plate(8)); c.shape([(x - 1, 122), (x + 15, 122), (x + 17, 127), (x - 3, 127)], Gd)
    for sx in (-1, 1): x = 64 + sx * 26; c.ell(x, 62, 11, 9, Gd, tex=T_plate(5)); c.tube([(x, 66), (x + sx * 10, 80), (x + sx * 8, 94)], [6, 5, 4], Wt, tex=T_plate(8))
    c.rect(100, 14, 102, 104, Wg[3]); c.shape([(96, 100), (106, 100), (104, 108), (98, 108)], Gd); c.rect(92, 94, 110, 96, Gd[1]); c.glow(101, 40, 30, (255, 250, 200), a=(40, 70, 110)); c.shape([(99, 0), (103, 0), (104, 14), (100, 18), (98, 14)], R('#e8f4ff'), dither=False)
    c.shape([(12, 66), (30, 60), (30, 96), (22, 110), (12, 96)], Gd, tex=T_plate(6)); c.ell(21, 82, 5, 5, R('#4aa8ff')); c.rect(20, 66, 22, 106, Gd[3])
    c.ell(64, 12, 24, 5, R('#fff4a8'), edge=True, dither=False); c.ell(64, 12, 22, 3.5, R('#fffce0'), edge=False, dither=False)
    c.shape([(46, 20), (50, 8), (78, 8), (82, 20), (80, 40), (64, 46), (48, 40)], Wt, tex=T_plate(6)); c.shape([(50, 24), (78, 24), (76, 32), (52, 32)], R('#1a2a5a')); c.rect(54, 27, 60, 29, (140, 230, 255)); c.rect(68, 27, 74, 29, (140, 230, 255)); c.glow(57, 28, 6, (120, 220, 255), a=(40, 70, 110)); c.glow(71, 28, 6, (120, 220, 255), a=(40, 70, 110))
    c.shape([(60, 8), (64, -2), (68, 8)], Gd); c.line(64, 8, 64, 40, Gd[3])
    return c.outline()

def cow_god():
    c = Cv(); Wh = R('#f4f0ea'); Bk = R('#2c2830'); Gd = R('#f2b52c'); c.glow(64, 44, 56, (255, 246, 170), a=(34, 58, 90))
    for k in range(16): a = k / 16 * 6.2832; c.line(int(64 + math.cos(a) * 28), int(34 + math.sin(a) * 28), int(64 + math.cos(a) * 44), int(34 + math.sin(a) * 44), (255, 236, 130) if k % 2 else (255, 255, 210), 2)
    c.ell(64, 34, 25, 25, R('#fff2a0'), edge=True, dither=False); c.ell(64, 34, 21, 21, R('#fffbe0'), edge=False, dither=False)
    for x in (22, 36, 80, 96): c.tube([(x, 84), (x - 1, 104), (x, 118)], [7, 6, 5], Wh, tex=T_fur(3)); c.shape([(x - 7, 116), (x + 7, 116), (x + 6, 124), (x - 6, 124)], R('#cfd8ff'), tex=T_noise(x, .5)); c.ell(x, 122, 8, 4, R('#eef4ff'), edge=False, bias=.3)
    c.blob(58, 80, 46, 28, Wh, wob=.03, seed=2, tex=T_fur(4))
    for (x, y, rx, ry, s_) in ((36, 74, 14, 12, 1), (66, 84, 16, 12, 2), (88, 70, 10, 10, 3)):
        c.blob(x, y, rx, ry, Bk, wob=.1, seed=s_, tex=T_noise(s_, .5))
        for k in range(9): c.put(x + int((hf(k, s_, 1) - .5) * rx * 1.6), y + int((hf(k, s_, 2) - .5) * ry * 1.6), (255, 255, 255) if k % 3 else (170, 190, 255))
    c.tube([(14, 70), (6, 86), (8, 106)], [3, 2.4, 2], Bk); c.ell(8, 110, 5, 7, Bk, tex=T_fur(6))
    c.shape([(78, 54), (110, 50), (122, 66), (120, 92), (100, 100), (82, 90), (74, 70)], Wh, tex=T_fur(7)); c.blob(106, 40, 11, 10, Bk, seed=5)
    c.shape([(96, 78), (122, 78), (122, 98), (98, 100)], R('#ffb0b8'), tex=T_noise(3, .4)); c.ell(114, 87, 2.4, 3, R('#c06070'), edge=False); c.ell(105, 87, 2.4, 3, R('#c06070'), edge=False)
    for (x, y) in ((92, 66), (108, 64)): c.ell(x, y, 5, 4.5, R('#ffffff')); c.ell(x + 1, y, 3, 3, R('#7aefff')); c.ell(x + 1, y, 1.4, 1.4, BLK, edge=False); c.put(x, y - 1, WH)
    for sx, base in ((1, (84, 52)), (-1, (112, 48))): pass
    c.tube(bez((80, 54), (70, 38), (80, 22), (92, 20), n=10), taper(11, 5, 2), Gd, tex=T_plate(5)); c.tube(bez((112, 48), (122, 36), (118, 20), (108, 16), n=10), taper(11, 5, 2), Gd, tex=T_plate(5))
    c.ell(80, 56, 7, 6, Wh, tex=T_fur(1)); c.tube([(84, 62), (74, 74), (78, 82)], [5, 4, 3], Wh, tex=T_fur(8))
    for k in range(8): x, y = 70 + k * 6, 96 + (k % 2) * 2 - 2; c.ell(x, y, 3.2, 3.2, R(['#ff6a8a', '#ffd23f', '#9a6aff', '#ffffff'][k % 4])); c.ell(x, y, 1, 1, R('#ffe27a'), edge=False)
    c.line(66, 94, 118, 94, (80, 150, 60), 2); c.ell(98, 106, 7, 7, Gd); c.rect(96, 108, 100, 114, (255, 246, 170)); c.ell(98, 114, 2, 2, R('#ffffff'))
    for (x, y) in ((8, 20), (118, 14), (20, 46), (120, 108), (6, 90)): c.put(x, y, WH); c.put(x + 1, y, (255, 226, 120)); c.put(x, y + 1, (255, 226, 120)); c.put(x - 1, y, (255, 226, 120)); c.put(x, y - 1, (255, 226, 120))
    return c.outline()
BOSS3 = {'slime_king': slime_king, 'eye_of_dread': eye_of_dread, 'elder_ent': elder_ent, 'pharaoh': pharaoh, 'frost_titan': frost_titan, 'bog_horror': bog_horror, 'magma_wyrm': magma_wyrm, 'lich_king': lich_king, 'void_horror': void_horror, 'clockwork_colossus': clockwork_colossus, 'celestial_guardian': celestial_guardian, 'cow_god': cow_god}
