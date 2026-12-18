# second pass: bosses that needed a better composition
import math
from pixel_pro import *
from pixel_bosses3 import *
R = ramp
def frost_titan():
    c = Cv(); I = R('#8fd0ee'); Wh = R('#eaf6ff'); Fu = R('#f2f6fa'); Hn = R('#e8e4d4'); c.glow(64, 60, 60, (150, 220, 255), a=(30, 55, 85))
    for x0, x1 in ((38, 58), (70, 90)):
        c.shape([(x0, 86), (x1, 86), (x1 + 4, 116), (x0 - 4, 116)], I, tex=T_stone(4)); c.ell((x0 + x1) / 2, 118, 17, 9, Fu, tex=T_fur(3)); c.shape([(x0 - 2, 102), (x1 + 2, 102), (x1 + 3, 108), (x0 - 3, 108)], Fu, tex=T_fur(6))
    c.shape([(26, 40), (40, 24), (88, 24), (102, 40), (98, 70), (88, 94), (40, 94), (30, 70)], I, tex=T_stone(5))
    for pts in ([(42, 44), (62, 38), (60, 62), (44, 64)], [(66, 38), (86, 44), (84, 64), (68, 62)], [(46, 68), (62, 64), (62, 86), (48, 86)], [(66, 64), (82, 68), (80, 86), (66, 86)]): c.shape(pts, Wh, tex=T_noise(6, .5))
    c.ell(64, 58, 8, 10, R('#4ab8ff')); c.glow(64, 58, 16, (90, 200, 255), a=(40, 70, 110)); c.ell(64, 58, 3, 4, R('#ffffff'), edge=False)
    c.rect(30, 88, 98, 95, R('#5a4a3a')[2]); c.shape([(56, 84), (72, 84), (70, 100), (58, 100)], R('#e8b43c'), tex=T_plate(5))
    c.ell(28, 38, 17, 13, Fu, tex=T_fur(7)); c.ell(100, 38, 17, 13, Fu, tex=T_fur(8))
    spikes(c, [(16, 28, -.6, -1), (26, 22, -.25, -1), (36, 24, 0, -1), (112, 28, .6, -1), (102, 22, .25, -1), (92, 24, 0, -1)], Wh, 16)
    c.tube(bez((104, 42), (120, 50), (122, 40), (112, 30), n=10), taper(11, 9, 7), I, tex=T_stone(6)); c.ell(112, 28, 8, 7, Fu, tex=T_fur(2)); c.tube([(112, 28), (112, 14), (112, 8)], [3.4, 3.4, 3.4], R('#7a5a3a'), tex=T_bark(4))
    c.shape([(96, 0), (126, 2), (127, 16), (112, 22), (97, 14)], Wh, tex=T_noise(8, .5)); c.shape([(100, 3), (112, 1), (111, 9), (102, 11)], R('#ffffff'), dither=False, edge=False); c.line(100, 10, 124, 8, (120, 170, 210))
    c.tube(bez((24, 42), (8, 54), (6, 74), (14, 90), n=10), taper(11, 9, 7), I, tex=T_stone(7)); c.ell(14, 92, 8, 7, Fu, tex=T_fur(4)); c.shape([(10, 98), (18, 98), (17, 127), (12, 127)], R('#cfeeff'), tex=T_noise(3, .4)); c.rect(5, 94, 23, 97, Hn[2])
    c.ell(64, 24, 27, 21, R('#9ab0c8'), tex=T_stone(6)); c.shape([(44, 24), (84, 24), (82, 46), (64, 56), (46, 46)], R('#10203a'))
    c.tube(bez((42, 16), (26, 14), (20, 0), (30, -2), n=10), taper(11, 5.5, 1.5), Hn, tex=T_stone(2)); c.tube(bez((86, 16), (102, 14), (108, 0), (98, -2), n=10), taper(11, 5.5, 1.5), Hn, tex=T_stone(2))
    for x in (54, 74): c.ell(x, 34, 4.5, 3, R('#4ab8ff')); c.glow(x, 34, 10, (80, 190, 255), a=(40, 70, 110)); c.put(x, 33, WH)
    for i in range(11): x = 46 + i * 3.6; c.shape([(x - 2, 46), (x + 2, 46), (x, 46 + 8 + (5 - abs(i - 5)) * 2.6)], R('#cfeeff'), dither=False)
    c.ell(64, 47, 23, 6, Fu, tex=T_fur(5))
    for (x, y, r) in ((8, 14, 2), (118, 80, 2), (6, 60, 2), (112, 104, 2), (50, 6, 1), (92, 8, 1), (120, 54, 1)): c.ell(x, y, r, r, R('#ffffff'), edge=False)
    return c.outline()
def magma_wyrm():
    c = Cv(); Rk = R('#3a2a2a'); Lv = R('#ff8a1a'); c.glow(64, 76, 64, (255, 110, 20), a=(24, 44, 66))
    for tipx, tipy in ((20, 36), (46, 14), (76, 24)):
        pass
    c.shape([(70, 90), (20, 40), (34, 36), (30, 22), (50, 20), (52, 8), (72, 14), (82, 28), (84, 70)], R('#7a1a14'), tex=T_noise(6, .9))
    for (x, y) in ((20, 40), (34, 36), (50, 20), (72, 14)): c.tube([(72, 88), ((72 + x) / 2, (88 + y) / 2 - 4), (x, y)], [3, 2.4, 1.2], R('#5a4a4a'), tex=T_stone())
    for (x, y) in ((34, 56), (52, 46), (66, 52)): c.line(70, 86, x, y, (255, 120, 30)); c.glow(x, y, 5, (255, 110, 20), a=(26, 40, 60))
    path = bez((2, 108), (26, 128), (58, 94), (88, 100), n=16) + bez((88, 100), (124, 106), (118, 54), (98, 48), n=14)[1:]; n = len(path); ws = [4 + 13 * math.sin(min(1, i / (n - 1) * 1.2) * math.pi / 2) for i in range(n)]
    c.tube(path, ws, Rk, tex=T_scale(5))
    for i in range(2, n - 2, 2):
        x, y = path[i]; a = path[i - 1]; b = path[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; px_, py_ = -dy / l, dx / l; w = ws[i] * .75
        c.line(int(x - px_ * w), int(y - py_ * w), int(x + px_ * w), int(y + py_ * w), (255, 130, 30)); c.put(int(x), int(y), (255, 220, 90))
    for i in range(2, n - 4, 3):
        x, y = path[i]; dx, dy = x - 70, y - 94; l = math.hypot(dx, dy) or 1; dx /= l; dy /= l; bx, by = x + dx * ws[i] * .9, y + dy * ws[i] * .9
        c.shape([(bx - dy * 3, by + dx * 3), (bx + dx * 10, by + dy * 10), (bx + dy * 3, by - dx * 3)], R('#5a4a4a'), tex=T_stone())
    for i in range(1, n - 6, 4): x, y = path[i]; c.glow(x, y, 6, (255, 120, 20), a=(30, 50, 80))
    hx_, hy_ = 100, 36
    c.shape([(hx_ - 16, hy_ - 4), (hx_ - 8, hy_ - 14), (hx_ + 12, hy_ - 20), (hx_ + 26, hy_ - 12), (hx_ + 28, hy_ + 2), (hx_ + 20, hy_ + 18), (hx_ - 6, hy_ + 20), (hx_ - 16, hy_ + 10)], Rk, tex=T_scale(4))
    c.shape([(hx_ - 2, hy_ + 6), (hx_ + 26, hy_ + 4), (hx_ + 24, hy_ + 20), (hx_ - 4, hy_ + 18)], R('#3a1a14')); c.shape([(hx_, hy_ + 8), (hx_ + 22, hy_ + 7), (hx_ + 20, hy_ + 15), (hx_, hy_ + 14)], Lv, edge=False); c.glow(hx_ + 12, hy_ + 11, 12, (255, 140, 30), a=(40, 70, 110))
    teeth(c, hx_ - 1, hx_ + 25, hy_ + 6, 5, 7, True); teeth(c, hx_ - 2, hx_ + 22, hy_ + 19, 4, 5, False)
    spikes(c, [(hx_ - 8, hy_ - 12, -.8, -1), (hx_ + 4, hy_ - 17, -.3, -1), (hx_ + 18, hy_ - 14, .4, -1)], R('#e8e0cc'), 18, tex=T_stone())
    c.ell(hx_ + 8, hy_ - 3, 5, 4, R('#ffd23f')); c.rect(hx_ + 8, hy_ - 5, hx_ + 9, hy_ - 1, BLK); c.glow(hx_ + 8, hy_ - 3, 9, (255, 190, 50), a=(40, 70, 110)); c.line(hx_ - 8, hy_ - 6, hx_ + 4, hy_ - 9, BLK, 2)
    for (x, y, r) in ((24, 22, 5), (40, 12, 4), (14, 32, 3), (54, 24, 3)): c.ell(x, y, r, r, R('#6a6a74'), edge=False, bias=-.2); c.glow(x, y, r + 3, (255, 110, 20), a=(26, 40, 60))
    for (x, y) in ((60, 112), (90, 118), (30, 120)): c.tube([(x, y), (x, y + 4), (x + 1, y + 8)], [3, 2, 1], Lv)
    return c.outline()
def clockwork_colossus():
    c = Cv(); Br = R('#c49a48'); Dk = R('#6a5030'); Ir = R('#6a6a78'); c.glow(64, 66, 54, (255, 170, 40), a=(24, 44, 66))
    def gear(cx, cy, r, nt, rp, rot=0):
        for k in range(nt):
            a = k / nt * 6.2832 + rot; c.shape([(cx + math.cos(a - .2) * r * .8, cy + math.sin(a - .2) * r * .8), (cx + math.cos(a - .13) * r * 1.2, cy + math.sin(a - .13) * r * 1.2), (cx + math.cos(a + .13) * r * 1.2, cy + math.sin(a + .13) * r * 1.2), (cx + math.cos(a + .2) * r * .8, cy + math.sin(a + .2) * r * .8)], rp, dither=False)
        c.ell(cx, cy, r * .92, r * .92, rp, tex=T_noise(3, .4)); c.ell(cx, cy, r * .38, r * .38, R('#2a2018'))
    for x in (34, 74): c.shape([(x, 88), (x + 22, 88), (x + 24, 120), (x - 2, 120)], Dk, tex=T_plate(11)); c.rect(x + 8, 92, x + 14, 116, Ir[3]); c.shape([(x - 6, 118), (x + 30, 118), (x + 32, 127), (x - 8, 127)], Ir, tex=T_plate(7))
    c.shape([(22, 40), (34, 24), (94, 24), (106, 40), (102, 92), (26, 92)], Br, tex=T_plate(12))
    for (x, y) in ((30, 32), (98, 32), (30, 86), (98, 86), (64, 28), (46, 88), (82, 88)): c.ell(x, y, 2.2, 2.2, R('#e8d08a'), edge=False)
    c.ell(64, 62, 28, 28, Dk, tex=T_plate(7)); c.ell(64, 62, 23, 23, R('#20180f')); gear(54, 58, 11, 9, Br); gear(75, 68, 8, 8, R('#b0b0c0'), .3); gear(68, 48, 6, 7, R('#e8d08a'), .1); gear(46, 76, 6, 7, R('#b87a3a'), .2)
    c.ell(64, 63, 6, 6, R('#ff9a1a')); c.ell(64, 63, 2.6, 2.6, R('#fff0a0'), edge=False); c.glow(64, 63, 16, (255, 170, 40), a=(46, 80, 120))
    c.tube(bez((24, 44), (8, 52), (6, 76), (12, 96), n=10), taper(11, 10, 8), Dk, tex=T_plate(9)); c.shape([(2, 94), (22, 94), (24, 112), (0, 112)], Ir, tex=T_plate(6)); [c.rect(x, 96, x + 1, 110, Dk[0]) for x in (6, 12, 18)]
    c.tube(bez((104, 44), (120, 52), (122, 76), (116, 96), n=10), taper(11, 10, 8), Dk, tex=T_plate(9)); c.shape([(106, 94), (126, 94), (127, 112), (104, 112)], Ir, tex=T_plate(6))
    for (x, y) in ((10, 50), (118, 50)): c.ell(x, y, 9, 9, Br, tex=T_plate(6)); c.ell(x, y, 3, 3, R('#3a2a18'))
    c.shape([(38, 26), (44, 8), (84, 8), (90, 26), (86, 40), (42, 40)], Br, tex=T_plate(11)); c.rect(50, 16, 78, 32, R('#1a1410')[0]); c.ell(64, 24, 9, 9, R('#7aefff')); c.ell(64, 24, 3.6, 3.6, R('#05030a'), edge=False); c.glow(64, 24, 15, (100, 230, 255), a=(40, 70, 110)); c.put(61, 21, WH)
    c.tube([(98, 12), (100, 4), (100, 0)], [2, 1.6, 1.4], Ir); c.ell(100, 2, 2.6, 2.6, R('#e8e8f0')); c.tube([(32, 12), (30, 5)], [1.6, 1.4], Ir); c.ell(30, 4, 2, 2, R('#e8e8f0'))
    for (x, y) in ((94, 52), (36, 74)): c.ell(x, y, 3, 3, R('#4aa04a'), edge=False, bias=-.1)
    for (x, y) in ((16, 22), (108, 20)): c.ell(x, y, 5, 3, R('#ffffff'), edge=False, bias=.2); c.ell(x + 5, y - 4, 3, 2, R('#ffffff'), edge=False, bias=.2)
    return c.outline()
def celestial_guardian():
    c = Cv(); Gd = R('#e8b43c'); Wt = R('#f6f0dc'); Wg = R('#fffdf0'); c.glow(64, 52, 60, (255, 240, 170), a=(34, 58, 90))
    for sx in (-1, 1):
        root = (64 + sx * 14, 50)
        for row, (a0, a1, Ln, col) in enumerate(((-102, -8, 56, R('#e4dcc4')), (-86, 10, 46, Wg), (-64, 34, 34, Wg))):
            nf = 8 - row
            for k in range(nf):
                ang = math.radians(a0 + (a1 - a0) * k / (nf - 1)); ang = math.pi - ang if sx < 0 else ang; L = Ln * (0.78 + 0.22 * math.sin(k / (nf - 1) * math.pi))
                tip = (root[0] + math.cos(ang) * L, root[1] + math.sin(ang) * L); ctl = (root[0] + math.cos(ang) * L * .55, root[1] + math.sin(ang) * L * .55 - 7)
                c.tube(bez(root, ctl, ctl, tip, n=9), [1.6 + (5.6 - row * .5) * math.sin(math.pi * (i / 9) * 0.88 + 0.25) for i in range(10)], col, tex=T_feather())
    c.shape([(36, 126), (40, 76), (52, 64), (76, 64), (88, 76), (92, 126), (78, 118), (64, 126), (50, 118)], R('#7a9ad8'), tex=T_noise(2, .5))
    c.shape([(40, 66), (50, 56), (78, 56), (88, 66), (84, 100), (44, 100)], Wt, tex=T_plate(11)); c.shape([(52, 62), (76, 62), (74, 86), (64, 92), (54, 86)], Gd, tex=T_plate(6)); c.ell(64, 74, 6, 6, R('#4aa8ff')); c.glow(64, 74, 12, (120, 200, 255), a=(40, 70, 110))
    c.rect(40, 96, 88, 100, Gd[2]); c.shape([(56, 94), (72, 94), (70, 104), (58, 104)], Gd)
    for x in (44, 76): c.shape([(x, 100), (x + 14, 100), (x + 13, 124), (x + 1, 124)], Wt, tex=T_plate(9)); c.shape([(x - 1, 122), (x + 15, 122), (x + 17, 127), (x - 3, 127)], Gd)
    for sx in (-1, 1): x = 64 + sx * 26; c.ell(x, 62, 11, 9, Gd, tex=T_plate(5)); c.tube([(x, 66), (x + sx * 10, 80), (x + sx * 8, 94)], [6, 5, 4], Wt, tex=T_plate(9))
    c.rect(100, 18, 102, 104, Wg[3]); c.shape([(96, 100), (106, 100), (104, 108), (98, 108)], Gd); c.rect(92, 94, 110, 96, Gd[1]); c.glow(101, 44, 30, (255, 250, 200), a=(40, 70, 110)); c.shape([(99, 2), (103, 2), (104, 18), (100, 22), (98, 18)], R('#e8f4ff'), dither=False)
    c.shape([(12, 66), (30, 60), (30, 96), (22, 110), (12, 96)], Gd, tex=T_plate(6)); c.ell(21, 82, 5, 5, R('#4aa8ff')); c.rect(20, 66, 22, 106, Gd[3])
    c.ell(64, 12, 24, 5, R('#fff4a8'), dither=False); c.ell(64, 12, 22, 3.5, R('#fffce0'), edge=False, dither=False)
    c.shape([(46, 22), (50, 10), (78, 10), (82, 22), (80, 42), (64, 48), (48, 42)], Wt, tex=T_plate(7)); c.shape([(50, 26), (78, 26), (76, 34), (52, 34)], R('#1a2a5a')); c.rect(54, 29, 60, 31, (150, 235, 255)); c.rect(68, 29, 74, 31, (150, 235, 255)); c.glow(57, 30, 6, (120, 220, 255), a=(40, 70, 110)); c.glow(71, 30, 6, (120, 220, 255), a=(40, 70, 110))
    c.shape([(60, 10), (64, 0), (68, 10)], Gd); c.line(64, 10, 64, 44, Gd[3])
    return c.outline()
def cow_god():
    c = Cv(); Wh = R('#f4f0ea'); Bk = R('#2c2830'); Gd = R('#f2b52c'); c.glow(96, 36, 54, (255, 246, 170), a=(34, 58, 90))
    for k in range(14): a = k / 14 * 6.2832; c.line(int(96 + math.cos(a) * 25), int(30 + math.sin(a) * 25), int(96 + math.cos(a) * 40), int(30 + math.sin(a) * 40), (255, 236, 130) if k % 2 else (255, 255, 210), 2)
    c.ell(96, 30, 21, 21, R('#fff2a0'), dither=False); c.ell(96, 30, 17, 17, R('#fffbe0'), edge=False, dither=False)
    for x in (18, 34, 66, 80): c.tube([(x, 86), (x - 1, 104), (x, 116)], [7, 6, 5], Wh, tex=T_fur(3)); c.ell(x, 120, 9, 5, R('#eef4ff'), tex=T_noise(x, .4)); c.ell(x, 124, 10, 3, R('#cfd8ff'), edge=False)
    c.blob(50, 84, 46, 28, Wh, wob=.03, seed=2, tex=T_fur(4))
    for (x, y, rx, ry, s_) in ((28, 76, 14, 12, 1), (56, 88, 16, 12, 2), (70, 72, 9, 9, 3)):
        c.blob(x, y, rx, ry, Bk, wob=.1, seed=s_, tex=T_noise(s_, .5))
        for k in range(10): c.put(x + int((hf(k, s_, 1) - .5) * rx * 1.6), y + int((hf(k, s_, 2) - .5) * ry * 1.6), (255, 255, 255) if k % 3 else (170, 190, 255))
    c.tube(bez((6, 72), (-2, 86), (2, 102), (8, 108), n=10), taper(11, 3, 2), Bk); c.ell(9, 112, 5, 8, Bk, tex=T_fur(6))
    c.shape([(70, 62), (90, 56), (96, 92), (78, 102)], Wh, tex=T_fur(9))
    c.shape([(88, 56), (104, 48), (120, 60), (124, 80), (116, 100), (98, 100), (88, 82)], Wh, tex=T_fur(7)); c.blob(104, 54, 9, 7, Bk, seed=5)
    c.shape([(104, 82), (124, 80), (125, 98), (106, 100)], R('#ffb0b8'), tex=T_noise(3, .4)); c.ell(120, 90, 2.2, 3, R('#c06070'), edge=False); c.ell(111, 91, 2.2, 3, R('#c06070'), edge=False)
    c.shape([(88, 62), (74, 54), (82, 72)], Wh, tex=T_fur(3)); c.shape([(86, 62), (78, 57), (83, 68)], R('#ffb0b8'), edge=False, dither=False); c.shape([(114, 50), (124, 42), (122, 58)], Wh); 
    for (x, y, r) in ((101, 70, 5), (115, 68, 4)): c.ell(x, y, r, r * .9, R('#ffffff')); c.ell(x + 1, y, r * .6, r * .6, R('#7aefff')); c.ell(x + 1, y, r * .28, r * .28, BLK, edge=False); c.put(x, y - 1, WH)
    c.tube(bez((92, 56), (84, 40), (92, 24), (102, 18), n=10), taper(11, 5, 2), Gd, tex=T_plate(5)); c.tube(bez((112, 52), (122, 42), (122, 26), (114, 18), n=10), taper(11, 5, 2), Gd, tex=T_plate(5))
    for k in range(9): x, y = 70 + k * 5.5, 96 + (k % 2) * 3; c.ell(x, y, 3.4, 3.4, R(['#ff6a8a', '#ffd23f', '#9a6aff', '#ffffff'][k % 4])); c.ell(x, y, 1, 1, R('#ffe27a'), edge=False)
    c.line(66, 94, 120, 96, (80, 150, 60), 2); c.ell(96, 108, 7, 7, Gd); c.rect(94, 110, 98, 116, (255, 246, 170)); c.ell(96, 116, 2, 2, R('#ffffff'))
    for (x, y) in ((8, 20), (30, 12), (60, 22), (124, 14), (14, 56), (122, 112)): c.put(x, y, WH); [c.put(x + dx, y + dy, (255, 226, 120)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    return c.outline()
BOSS3.update({'frost_titan': frost_titan, 'magma_wyrm': magma_wyrm, 'clockwork_colossus': clockwork_colossus, 'celestial_guardian': celestial_guardian, 'cow_god': cow_god})

def magma_wyrm():   # v3: a proper S-shaped fire drake
    c = Cv(); Rk = R('#3a2a2a'); Lv = R('#ff8a1a'); c.glow(64, 70, 64, (255, 110, 20), a=(24, 44, 66))
    c.shape([(74, 92), (10, 30), (26, 30), (20, 14), (42, 14), (46, 2), (68, 8), (78, 24), (90, 66)], R('#7a1a14'), tex=T_noise(6, .9))
    for (x, y) in ((10, 30), (26, 30), (42, 14), (68, 8)): c.tube([(76, 88), ((76 + x) / 2, (88 + y) / 2 - 4), (x, y)], [3.2, 2.6, 1.2], R('#5a4a4a'), tex=T_stone())
    for (x, y) in ((26, 56), (44, 40), (60, 40), (72, 56)): c.line(74, 90, x, y, (255, 120, 30)); c.glow(x, y, 5, (255, 110, 20), a=(26, 40, 60))
    pts = [(2, 112), (12, 124), (30, 127), (48, 120), (62, 106), (74, 90), (88, 78), (102, 68), (112, 56), (114, 44)]
    path = catmull(pts, 7); n = len(path); ws = [3 + 14 * math.sin(min(1.0, i / (n - 1) * 1.35) * math.pi / 2) for i in range(n)]; ws = [min(w, 15) for w in ws]
    c.tube(path, ws, Rk, tex=T_scale(5))
    bp = offset_path(path, ws, 0.5); c.tube(bp, [w * .38 for w in ws], R('#ff9a2a'), tex=T_plate(4))
    for i in range(3, n - 4, 3):
        x, y = path[i]; a = path[i - 1]; b = path[i + 1]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; px_, py_ = -dy / l, dx / l; w = ws[i] * .85
        c.line(int(x - px_ * w), int(y - py_ * w), int(x + px_ * w * .2), int(y + py_ * w * .2), (255, 120, 30)); c.glow(x, y, 4, (255, 110, 20), a=(24, 40, 60))
    for i in range(3, n - 8, 3):
        x, y = path[i]; a = path[i - 1]; b = path[i + 1]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l, dx / l
        if ny > 0: nx, ny = -nx, -ny
        bx, by = x + nx * ws[i] * .85, y + ny * ws[i] * .85; c.shape([(bx - ny * 3.2, by + nx * 3.2), (bx + nx * 11, by + ny * 11), (bx + ny * 3.2, by - nx * 3.2)], R('#5a4a4a'), tex=T_stone())
    hx_, hy_ = 106, 38
    c.shape([(hx_ - 14, hy_ - 6), (hx_ - 6, hy_ - 16), (hx_ + 8, hy_ - 20), (hx_ + 20, hy_ - 12), (hx_ + 22, hy_ + 2), (hx_ + 14, hy_ + 14), (hx_ - 8, hy_ + 14), (hx_ - 16, hy_ + 6)], Rk, tex=T_scale(4))
    c.shape([(hx_ - 2, hy_ + 3), (hx_ + 22, hy_ + 2), (hx_ + 20, hy_ + 16), (hx_ - 4, hy_ + 15)], R('#3a1a14')); c.shape([(hx_, hy_ + 5), (hx_ + 20, hy_ + 4), (hx_ + 18, hy_ + 12), (hx_, hy_ + 11)], Lv, edge=False); c.glow(hx_ + 12, hy_ + 9, 13, (255, 140, 30), a=(44, 76, 116))
    teeth(c, hx_ - 1, hx_ + 20, hy_ + 3, 4, 6, True); teeth(c, hx_ - 2, hx_ + 18, hy_ + 15, 3, 5, False)
    spikes(c, [(hx_ - 8, hy_ - 12, -.9, -1), (hx_ + 2, hy_ - 16, -.4, -1), (hx_ + 14, hy_ - 14, .2, -1)], R('#e8e0cc'), 15, tex=T_stone())
    c.ell(hx_ + 7, hy_ - 4, 4.6, 3.6, R('#ffd23f')); c.rect(hx_ + 7, hy_ - 6, hx_ + 8, hy_ - 2, BLK); c.glow(hx_ + 7, hy_ - 4, 8, (255, 190, 50), a=(40, 70, 110)); c.line(hx_ - 4, hy_ - 7, hx_ + 4, hy_ - 9, BLK, 2)
    for (x, y, r) in ((20, 70, 3), (8, 84, 2), (36, 96, 2), (96, 100, 3), (116, 90, 2)): c.ell(x, y, r, r, R('#6a6a74'), edge=False, bias=-.2); c.glow(x, y, r + 3, (255, 110, 20), a=(26, 40, 60))
    return c.outline()

def cow_god():   # v3: serene divine cow
    c = Cv(); Wh = R('#f4f0ea'); Bk = R('#2c2830'); Gd = R('#f2b52c'); c.glow(98, 34, 56, (255, 246, 170), a=(34, 58, 90))
    for k in range(16): a = k / 16 * 6.2832; c.line(int(98 + math.cos(a) * 26), int(32 + math.sin(a) * 26), int(98 + math.cos(a) * 44), int(32 + math.sin(a) * 44), (255, 236, 130) if k % 2 else (255, 255, 210), 1)
    arcband(c, 98, 32, 19, 24, 0, 360, R('#ffe27a'), dither=False)
    for x in (18, 34, 66, 80): c.tube([(x, 86), (x - 1, 104), (x, 116)], [7, 6, 5], Wh, tex=T_fur(3)); c.ell(x, 120, 9, 5, R('#eef4ff'), tex=T_noise(x, .4)); c.ell(x, 124, 10, 3, R('#cfd8ff'), edge=False)
    c.blob(50, 84, 46, 28, Wh, wob=.03, seed=2, tex=T_fur(4))
    for (x, y, rx, ry, s_) in ((28, 76, 14, 12, 1), (56, 88, 16, 12, 2), (70, 72, 9, 9, 3)):
        c.blob(x, y, rx, ry, Bk, wob=.1, seed=s_, tex=T_noise(s_, .5))
        for k in range(14): c.put(x + int((hf(k, s_, 1) - .5) * rx * 1.7), y + int((hf(k, s_, 2) - .5) * ry * 1.7), (255, 255, 255) if k % 3 else (170, 190, 255))
    c.tube(bez((6, 72), (-2, 86), (2, 102), (8, 108), n=10), taper(11, 3, 2), Bk); c.ell(9, 113, 5, 8, Bk, tex=T_fur(6))
    c.shape([(70, 62), (90, 56), (96, 92), (78, 102)], Wh, tex=T_fur(9))
    c.shape([(88, 58), (104, 50), (120, 62), (124, 80), (116, 100), (98, 100), (88, 82)], Wh, tex=T_fur(7)); c.blob(104, 55, 10, 7, Bk, seed=5); c.ell(97, 52, 5, 3, R('#ffffff'), edge=False, bias=.3)
    c.shape([(104, 82), (124, 80), (125, 98), (106, 100)], R('#ffb0b8'), tex=T_noise(3, .4)); c.ell(120, 90, 2.2, 3, R('#c06070'), edge=False); c.ell(111, 91, 2.2, 3, R('#c06070'), edge=False); c.line(108, 97, 120, 96, (150, 70, 90), 1)
    c.shape([(88, 62), (74, 54), (82, 72)], Wh, tex=T_fur(3)); c.shape([(86, 62), (78, 57), (83, 68)], R('#ffb0b8'), edge=False, dither=False); c.shape([(114, 50), (124, 42), (122, 58)], Wh)
    for (x, y, col) in ((78, 56, '#ff6a8a'), (82, 54, '#ffd23f'), (120, 46, '#9a6aff')): c.ell(x, y, 3, 3, R(col)); c.put(x, y, (255, 240, 160))
    for (x, y, r) in ((101, 71, 5.5), (115, 69, 4.2)):
        c.ell(x, y, r, r * .85, R('#ffffff')); c.ell(x + 1, y + 1, r * .6, r * .6, R('#7aefff')); c.ell(x + 1, y + 1, r * .28, r * .28, BLK, edge=False); c.put(x - 1, y - 1, WH)
        c.shape([(x - r - 1, y - 1), (x - 2, y - r + 1), (x + r, y - 2), (x + r, y - 1), (x - 2, y - r + 3), (x - r - 1, y)], R('#f4f0ea'), edge=False, dither=False); c.line(int(x - r), int(y - 1), int(x + r), int(y - 2), (60, 50, 60), 1)
        for dx in (-3, 0, 3): c.line(int(x + dx), int(y - r + 1), int(x + dx - 1), int(y - r - 2), (40, 30, 40))
    for (x, y) in ((96, 76), (121, 74)): c.ell(x, y, 4, 2.4, R('#ff9ab0'), edge=False, bias=.3)
    c.tube(bez((92, 56), (84, 40), (92, 24), (102, 18), n=10), taper(11, 5, 2), Gd, tex=T_plate(5)); c.tube(bez((112, 52), (122, 42), (122, 26), (114, 18), n=10), taper(11, 5, 2), Gd, tex=T_plate(5))
    for k in range(9): x, y = 70 + k * 5.5, 96 + (k % 2) * 3; c.ell(x, y, 3.4, 3.4, R(['#ff6a8a', '#ffd23f', '#9a6aff', '#ffffff'][k % 4])); c.ell(x, y, 1, 1, R('#ffe27a'), edge=False)
    c.line(66, 94, 120, 96, (80, 150, 60), 2); c.ell(96, 108, 7, 7, Gd); c.rect(94, 110, 98, 116, (255, 246, 170)); c.ell(96, 116, 2, 2, R('#ffffff'))
    for (x, y) in ((8, 20), (30, 12), (60, 22), (124, 14), (14, 56), (122, 112)): c.put(x, y, WH); [c.put(x + dx, y + dy, (255, 226, 120)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    return c.outline()
BOSS3.update({'magma_wyrm': magma_wyrm, 'cow_god': cow_god})
