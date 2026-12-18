# Armor icons (48x48) drawn with the pixel_pro toolkit: class decides the silhouette, the set's look decides colours, accents and a per-set variant.
import math
from pixel_pro import *
R = ramp; WH = (252, 252, 255)
def pals(look):
    P = R(look['pri']); S = R(look.get('sec') or look['pri']); T = R(look.get('trim') or '#ffffff'); G = R(look['glow']) if look.get('glow') else None; return P, S, T, G
def helmet(cls, look, v):
    P, S, T, G = pals(look); c = Cv(48, 48); st = look.get('helm', 'helm'); acc = G or T
    if st == 'horns': [c.tube(bez((9 if sx < 0 else 39, 24), (3 if sx < 0 else 45, 22), (3 if sx < 0 else 45, 10), (8 if sx < 0 else 40, 4), n=9), taper(10, 5, 1.2), R('#f0ead8'), tex=T_stone(3)) for sx in (-1, 1)]
    if cls == 'melee':
        c.shape([(8, 40), (7, 26), (11, 13), (24, 7), (37, 13), (41, 26), (40, 40), (31, 40), (31, 31), (17, 31), (17, 40)], P, tex=T_plate(7))
        c.shape([(13, 24), (35, 24), (34, 30), (14, 30)], R('#0c0a14')); c.rect(16, 26, 32, 27, (30, 28, 44))
        if st == 'visor': c.shape([(13, 22), (35, 22), (34, 38), (24, 42), (14, 38)], S, tex=T_plate(6)); c.shape([(15, 25), (33, 25), (32, 29), (16, 29)], R('#0c0a14')); [c.rect(x, 32, x + 1, 38, S[0]) for x in (19, 24, 29)]
        c.tube([(24, 8), (24, 14), (24, 22)], [3, 3, 3], S, tex=T_plate(4))
        if st == 'spiky': [c.shape([(x - 2.5, 12), (x, 1 + abs(x - 24) * .25), (x + 2.5, 12)], P, tex=T_plate(4)) for x in (14, 19, 24, 29, 34)]
    elif cls == 'ranged':
        c.shape([(5, 44), (8, 26), (14, 10), (24, 3), (34, 10), (40, 26), (43, 44), (34, 44), (34, 33), (14, 33), (14, 44)], P, tex=T_noise(3, .8)); c.shape([(14, 20), (34, 20), (36, 34), (12, 34)], R('#14101c'), edge=False)
        c.shape([(8, 40), (14, 33), (34, 33), (40, 40), (36, 44), (12, 44)], S, tex=T_noise(4, .6)); c.rect(15, 20, 33, 21, T[2]); eyes_ = [c.ell(x, 28, 2.6, 2, R(look.get('trim') or '#ffe9a8'), edge=False) for x in (19, 29)]
        if st == 'cap': c.shape([(4, 22), (24, 12), (44, 22), (40, 26), (8, 26)], S, tex=T_noise(5, .5)); c.tube(bez((34, 14), (44, 8), (46, 0), (42, -1), n=8), taper(9, 2.6, .8), R('#e8f0ff'), tex=T_feather())
    elif cls == 'magic':
        c.shape([(24, 1), (31, 22), (35, 30), (46, 38), (24, 43), (2, 38), (13, 30), (17, 22)], P, tex=T_noise(6, .7)); c.ell(24, 36, 22, 5, S, tex=T_noise(2, .5)); c.shape([(14, 28), (34, 28), (36, 33), (12, 33)], T, tex=T_noise(3, .4))
        c.ell(24, 30, 3, 3, acc, edge=False); c.glow(24, 30, 6, tuple(acc[3]), a=(40, 70, 110)); c.shape([(24, 12), (26, 17), (31, 17), (27, 20), (29, 25), (24, 22), (19, 25), (21, 20), (17, 17), (22, 17)], T, dither=False, edge=False)
    else:
        c.shape([(6, 36), (7, 26), (12, 20), (36, 20), (41, 26), (42, 36), (36, 38), (12, 38)], P, tex=T_plate(6)); c.rect(7, 30, 41, 32, S[2]); [c.shape([(x - 3, 20), (x, 9 + (x % 3) * 2), (x + 3, 20)], T, tex=T_stone(x)) for x in (14, 24, 34)]
        c.ell(24, 28, 4.5, 4.5, acc, edge=True); c.glow(24, 28, 8, tuple(acc[3]), a=(40, 70, 110)); [c.tube(bez((9 if sx < 0 else 39, 22), (3 if sx < 0 else 45, 16), (4 if sx < 0 else 44, 6), (11 if sx < 0 else 37, 1), n=9), taper(10, 3.4, .8), R('#e8e0c8'), tex=T_stone(2)) for sx in (-1, 1)]
    if st == 'crown': c.shape([(10, 14), (10, 3), (17, 9), (24, 1), (31, 9), (38, 3), (38, 14)], R('#f2b52c'), tex=T_plate(5)); [c.ell(x, 12, 2.2, 2.2, R(col)) for x, col in ((16, '#e0245e'), (24, '#4aa8ff'), (32, '#3aff9a'))]
    if st == 'eye': c.ell(24, 14, 5, 3.6, R('#f4ece4')); c.ell(24, 14, 2.4, 2.4, R('#c0262d'), edge=False)
    if st == 'nemes': [c.line(x, 20, x - 2, 40, (40, 90, 190)) for x in (12, 17, 31, 36)]
    k = v % 8
    if k == 1: c.tube(bez((24, 8), (26, -2), (36, -2), (40, 6), n=8), taper(9, 3.2, 1), R('#d02a3a'), tex=T_feather())
    elif k == 2: c.ell(24, 17, 3, 3, acc, edge=False); c.glow(24, 17, 5, tuple(acc[3]), a=(40, 70, 110))
    elif k == 3: [c.shape([(24 + sx * 17, 22), (24 + sx * 28, 12), (24 + sx * 21, 28)], R('#ffffff'), tex=T_feather()) for sx in (-1, 1)]
    elif k == 4: c.tube([(24, 3), (24, 12), (24, 24)], [2.4, 2.4, 2.4], T, tex=T_plate(3))
    elif k == 5: [c.ell(x, 36, 1.4, 1.4, T, edge=False) for x in (12, 18, 30, 36)]
    elif k == 6: c.tube(bez((34, 10), (42, 4), (42, -2), (38, -1), n=8), taper(9, 2.4, .6), R('#e8f0ff'), tex=T_feather())
    return c.outline()
def chest(cls, look, v):
    P, S, T, G = pals(look); c = Cv(48, 48); acc = G or T
    if look.get('wings'): [c.shape([(24 + sx * 8, 12), (24 + sx * 24, 2), (24 + sx * 23, 22), (24 + sx * 10, 28)], R('#ffffff'), tex=T_feather()) for sx in (-1, 1)]
    if look.get('cape'): c.shape([(10, 12), (38, 12), (45, 46), (3, 46)], R('#8a1a2a'), tex=T_noise(2, .5))
    if cls == 'melee':
        c.shape([(8, 46), (9, 20), (13, 10), (35, 10), (39, 20), (40, 46)], P, tex=T_plate(8)); c.ell(8, 14, 7, 6, S, tex=T_plate(5)); c.ell(40, 14, 7, 6, S, tex=T_plate(5)); c.tube([(24, 10), (24, 30), (24, 44)], [2, 2, 2], S, tex=T_plate(4)); c.rect(9, 36, 39, 39, S[1]); c.ell(24, 37, 3, 3, acc)
        for (a, b) in ((14, 20), (34, 20), (13, 29), (35, 29)): c.ell(a, b, 1.2, 1.2, T[4], edge=False)
    elif cls == 'ranged':
        c.shape([(10, 46), (10, 18), (16, 8), (32, 8), (38, 18), (38, 46)], P, tex=T_noise(4, .8)); c.shape([(4, 12), (11, 10), (12, 24), (5, 24)], S, tex=T_noise(2, .5)); c.shape([(44, 12), (37, 10), (36, 24), (43, 24)], S, tex=T_noise(3, .5))
        c.line(14, 10, 34, 40, S[1], 2); c.line(34, 10, 14, 40, S[1], 2); [c.line(16, y, 32, y + 3, T[3], 1) for y in (16, 22)]; c.rect(10, 38, 38, 40, S[0]); c.rect(22, 36, 26, 42, T[3])
    elif cls == 'magic':
        c.shape([(14, 46), (13, 14), (18, 7), (30, 7), (35, 14), (34, 46)], P, tex=T_noise(5, .7)); c.shape([(2, 42), (6, 18), (14, 16), (13, 30)], S, tex=T_noise(6, .6)); c.shape([(46, 42), (42, 18), (34, 16), (35, 30)], S, tex=T_noise(7, .6)); c.shape([(14, 22), (34, 22), (35, 27), (13, 27)], T, tex=T_noise(2, .4))
        c.shape([(24, 31), (27, 36), (24, 41), (21, 36)], acc, dither=False); c.glow(24, 36, 7, tuple(acc[3]), a=(40, 70, 110)); c.shape([(18, 7), (24, 14), (30, 7)], S, tex=T_noise(3, .4))
    else:
        c.shape([(10, 46), (10, 18), (15, 6), (33, 6), (38, 18), (38, 46)], P, tex=T_plate(7)); c.shape([(14, 6), (17, 1), (24, 8), (31, 1), (34, 6)], S, tex=T_noise(2, .6)); c.tube([(24, 8), (24, 44)], [1.6, 1.6], S); c.ell(24, 24, 6, 6, acc); c.glow(24, 24, 10, tuple(acc[3]), a=(40, 70, 110)); c.rect(10, 38, 38, 40, S[0])
    k = v % 6
    if k == 1: c.ell(24, 20, 3, 3, acc, edge=False)
    elif k == 2: [c.ell(x, y, 1.2, 1.2, T[4], edge=False) for x in (14, 34) for y in (22, 30, 38)]
    elif k == 3: c.line(10, 12, 38, 36, T[3], 2)
    elif k == 4: c.shape([(10, 8), (38, 8), (42, 16), (6, 16)], R('#f4f4f8'), tex=T_fur(4))
    elif k == 5: [c.line(x, 22, x, 36, acc[3], 1) for x in (18, 24, 30)]
    return c.outline()
def legs(cls, look, v):
    P, S, T, G = pals(look); c = Cv(48, 48); acc = G or T
    if cls == 'melee':
        c.shape([(9, 4), (39, 4), (37, 22), (41, 44), (27, 44), (24, 26), (21, 44), (7, 44), (11, 22)], P, tex=T_plate(8)); c.rect(9, 4, 39, 9, S[2]); c.rect(21, 4, 27, 9, T[3]); c.ell(14, 24, 5, 5, S, tex=T_plate(4)); c.ell(34, 24, 5, 5, S, tex=T_plate(4)); c.shape([(6, 38), (21, 38), (22, 46), (5, 46)], S, tex=T_plate(5)); c.shape([(27, 38), (42, 38), (43, 46), (26, 46)], S, tex=T_plate(5))
    elif cls == 'ranged':
        c.shape([(11, 4), (37, 4), (35, 24), (38, 46), (26, 46), (24, 28), (22, 46), (10, 46), (13, 24)], P, tex=T_noise(4, .8)); c.rect(11, 4, 37, 8, S[1]); c.rect(11, 22, 21, 24, S[2]); c.rect(27, 22, 37, 24, S[2]); [c.shape([(x, 34), (x + 14, 34), (x + 15, 46), (x - 1, 46)], S, tex=T_noise(x, .6)) for x in (8, 26)]; [c.line(8 if x < 20 else 26, 38, 22 if x < 20 else 40, 38, T[3]) for x in (10, 30)]
    elif cls == 'magic':
        c.shape([(12, 4), (36, 4), (42, 40), (30, 42), (24, 24), (18, 42), (6, 40)], P, tex=T_noise(5, .7)); c.rect(12, 4, 36, 8, T[2]); c.shape([(4, 38), (18, 40), (17, 46), (3, 45)], S, tex=T_noise(2, .5)); c.shape([(44, 38), (30, 40), (31, 46), (45, 45)], S, tex=T_noise(3, .5))
    else:
        c.shape([(11, 4), (37, 4), (35, 24), (37, 46), (26, 46), (24, 28), (22, 46), (11, 46), (13, 24)], P, tex=T_plate(6)); c.rect(11, 4, 37, 8, S[1]); c.ell(24, 6, 3, 3, acc); [c.line(11 if x < 20 else 27, y, 21 if x < 20 else 37, y, S[0], 2) for x in (10, 30) for y in (30, 37, 43)]
    k = v % 5
    if k == 1: [c.ell(x, 24, 2, 2, acc, edge=False) for x in (14, 34)]
    elif k == 2: c.rect(6, 41, 21, 44, R('#f4f4f8')[4]); c.rect(27, 41, 42, 44, R('#f4f4f8')[4])
    elif k == 3: c.line(12, 8, 10, 40, T[3], 1); c.line(36, 8, 38, 40, T[3], 1)
    elif k == 4: [c.ell(x, y, 1.1, 1.1, T[4], edge=False) for x in (16, 32) for y in (14, 22, 30)]
    return c.outline()
ICONS = {'helmet': helmet, 'chest': chest, 'legs': legs}
def icon(slot, cls, look):
    v = look.get('v'); v = sum(ord(ch) for ch in look['pri']) + len(look.get('helm', '')) if v is None else v
    return ICONS[slot](cls, look, v)
