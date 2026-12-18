# All 24 Pals redrawn with the pixel_pro toolkit (64x56, side view facing right): volumetric shading, fur / scale textures, glossy eyes.
import math
from pixel_pro import *
R = ramp; WH = (252, 252, 255); DK = (21, 16, 26)
def eyes(c, x, y, r=3.2, iris=None, lash=False):
    c.ell(x, y, r, r * 1.15, R(iris or '#1a1420'), edge=False); c.put(x - 1, y - 2, WH); c.put(x, y - 2, WH); c.put(x + 1, y + 1, (190, 200, 220))
    if iris: c.ell(x + .5, y + .5, r * .5, r * .6, R('#05030a'), edge=False)
def quad(c, col, belly, ears='point', tail='fluffy', acc=None, mark=None, cheek=None, tex=None, eyec=None, snout=1.0, mane=None):
    B = R(col); Bl = R(belly); A = R(acc) if acc else B; tex = tex or T_fur(3); dk = R(tuple(int(v * .7) for v in hx(col)))
    if tail == 'fluffy': c.tube(bez((10, 34), (0, 32), (0, 20), (6, 14), n=10), taper(11, 4, 7), B, tex=tex)
    elif tail == 'flame':
        for i, (dx, dy, w) in enumerate(((0, 0, 7), (-6, 6, 5), (4, 8, 5))): c.tube(bez((10, 34), (2 + dx, 28 + dy), (0 + dx, 16 + dy), (6 + dx, 6 + dy), n=10), taper(11, w, 1), R(['#ff8a1a', '#ffb02e', '#ffd23f'][i]), tex=T_noise(i, .6))
    elif tail == 'bolt': c.shape([(10, 34), (2, 28), (8, 24), (0, 14), (12, 22), (6, 26), (14, 32)], R('#ffd23f'), dither=False)
    elif tail == 'leaf': c.shape([(10, 34), (2, 26), (0, 12), (10, 20), (12, 32)], R('#6ac048'), tex=T_noise(2, .5)); c.line(10, 32, 3, 16, (40, 100, 40))
    elif tail == 'fin': c.shape([(10, 34), (0, 40), (2, 28), (-1, 20), (10, 30)], R('#6ac8f0'), tex=T_noise(2, .5))
    elif tail == 'long': c.tube(bez((10, 36), (-2, 40), (-2, 22), (8, 14), n=12), taper(13, 3, 2), B, tex=tex); c.ell(8, 13, 3, 3, A)
    else: c.ell(9, 33, 4, 4, B, tex=tex)
    for x in (22, 44): c.limb((x, 40), (x - 1, 53), 4.6, 3.6, dk, tex=tex); c.ell(x - 1, 53, 4.5, 2.5, dk, edge=True)
    c.ell(27, 35, 20, 12.5, B, tex=tex); c.ell(30, 42, 14, 5.5, Bl, edge=False, bias=-.05); c.ell(16, 37, 10, 10.5, B, tex=tex)
    if mark == 'stripes': [c.line(14 + i * 5, 26 + (i % 2), 12 + i * 5, 36, (40, 24, 20), 2) for i in range(5)]
    if mark == 'spots': [c.ell(x, y, 3, 2.6, A, edge=False) for x, y in ((20, 30), (30, 27), (38, 33), (14, 38))]
    if mark == 'patch': c.ell(24, 30, 9, 6, A, edge=False)
    for x in (14, 38): c.limb((x, 40), (x - 1, 54), 5, 4, B, tex=tex); c.ell(x - 1, 54, 5, 2.8, R(tuple(int(v * .6) for v in hx(col))), edge=True); [c.put(x - 2 + i * 2, 55, (236, 230, 214)) for i in range(2)]
    c.ell(46, 27, 12, 10.5, B, tex=tex); c.ell(56, 31, 6.5 * snout, 5, Bl, tex=tex); c.ell(60, 29, 2.2, 1.8, R('#1a1218'), edge=False); c.put(59, 28, (120, 120, 140)); c.line(56, 34, 61, 33, (50, 30, 40), 1)
    if cheek: c.ell(51, 32, 3, 2, R(cheek), edge=False, bias=.2)
    eyes(c, 50, 25, 3.2, eyec)
    if ears == 'point': c.shape([(38, 20), (36, 6), (46, 16)], B, tex=tex); c.shape([(39, 18), (38, 10), (44, 16)], R('#ffb0c0'), edge=False, dither=False); c.shape([(50, 16), (54, 4), (58, 18)], B, tex=tex)
    elif ears == 'round': c.ell(40, 17, 5, 6, B, tex=tex); c.ell(40, 17, 2.6, 3.4, R('#ffb0c0'), edge=False); c.ell(53, 16, 5, 6, B, tex=tex)
    elif ears == 'long': c.shape([(38, 20), (32, 2), (44, 16)], B, tex=tex); c.shape([(48, 16), (50, -1 + 3), (56, 17)], B, tex=tex); c.shape([(39, 17), (35, 6), (42, 15)], R('#ffb0c0'), edge=False, dither=False)
    elif ears == 'leaf': c.shape([(38, 20), (30, 8), (44, 14)], R('#6ac048'), tex=T_noise(2, .5)); c.shape([(50, 16), (56, 4), (58, 18)], R('#6ac048'), tex=T_noise(3, .5))
    elif ears == 'horn': c.shape([(44, 17), (41, 0), (50, 15)], R('#e0d0ff'), tex=T_noise(2, .4)); 
    return c
def sparklit(c):
    quad(c, '#ffe14a', '#fff6d0', 'long', 'bolt', cheek='#ff4a4a', tex=T_fur(2)); [c.put(x, y, (255, 255, 200)) for x, y in ((24, 20), (12, 30), (34, 22))]; c.glow(49, 33, 4, (255, 240, 120), a=(60, 90, 140))
def leafling(c):
    quad(c, '#a8825a', '#ecd8b0', 'leaf', 'leaf', mark='spots', acc='#e8d0a8'); c.tube([(46, 17), (46, 10), (50, 6)], [1.6, 1.4, 1.2], R('#4aa04a')); c.shape([(50, 6), (58, 4), (54, 11)], R('#8ae060'), tex=T_noise(2, .4)); c.shape([(46, 10), (38, 6), (44, 12)], R('#6ac048'), tex=T_noise(2, .4))
def aquafin(c):
    quad(c, '#4aa8e0', '#d8f4ff', 'point', 'fin', cheek='#ff9ab0', tex=T_scale(4)); c.shape([(30, 24), (34, 14), (40, 24)], R('#8ad0f8'), tex=T_noise(2, .4)); [c.ell(x, y, 1.6, 1.6, R('#d8f4ff'), edge=False) for x, y in ((12, 24), (6, 28), (22, 16))]
def cinderfox(c):
    quad(c, '#e86a2a', '#ffe0b0', 'point', 'flame', mark='patch', acc='#ffe0b0'); [c.put(x, y, (255, 200, 90)) for x, y in ((6, 10), (2, 16), (10, 4), (34, 22))]; c.glow(8, 14, 10, (255, 150, 40), a=(30, 50, 80))
def frostpaw(c):
    quad(c, '#d8f0ff', '#ffffff', 'round', 'fluffy', acc='#9be7ff', tex=T_fur(8)); [c.shape([(x - 2, 26), (x, 14 + (x % 3) * 2), (x + 2, 26)], R('#bfe8ff'), dither=False) for x in (20, 26, 32)]; [c.put(x, y, WH) for x, y in ((4, 8), (60, 12), (30, 8))]
def oreback(c):
    quad(c, '#8a7a6a', '#d8c8a8', 'round', 'stub', tex=T_stone(3), snout=.9)
    for i, (x, y) in enumerate(((14, 28), (22, 24), (30, 24), (38, 27), (18, 34), (28, 32))): c.shape([(x - 5, y + 4), (x - 3, y - 4), (x + 3, y - 5), (x + 5, y + 3)], R('#a89a88'), tex=T_stone(i))
    for (x, y) in ((20, 22), (32, 20), (12, 32)): c.shape([(x - 3, y + 3), (x, y - 6), (x + 3, y + 3)], R('#ffd23f'), dither=False); c.put(x - 1, y - 2, WH)
def drakeling(c):
    c.shape([(30, 28), (12, 6), (22, 6), (18, -1 + 3), (30, 8), (40, 24)], R('#e8a878'), tex=T_noise(2, .6)); [c.line(30, 28, x, y, (130, 50, 40)) for x, y in ((14, 8), (20, 6), (30, 9))]
    quad(c, '#c44a4a', '#ffd9a0', 'none', 'long', tex=T_scale(4)); c.shape([(40, 17), (36, 5), (46, 15)], R('#f0ead8')); c.shape([(50, 15), (52, 3), (57, 16)], R('#f0ead8')); [c.shape([(8 + i * 4, 30 - i * 4), (10 + i * 4, 24 - i * 4), (12 + i * 4, 30 - i * 4)], R('#ffb02e'), dither=False) for i in range(3)]; c.glow(62, 32, 5, (255, 170, 60), a=(40, 70, 110))
def crystaleon(c):
    quad(c, '#b898f0', '#f0e0ff', 'horn', 'fluffy', tex=T_noise(3, .6), acc='#e0d0ff')
    for (x, y, h) in ((14, 26, 12), (22, 22, 14), (30, 23, 12), (38, 25, 9)): c.shape([(x - 3, y + 4), (x, y - h), (x + 3, y + 4)], R('#d8f0ff'), tex=T_noise(x, .3)); c.put(x - 1, y - h + 3, WH)
    c.glow(44, 8, 7, (210, 180, 255), a=(50, 85, 125))
def tuskar(c):
    quad(c, '#8a6a4a', '#d8c0a0', 'round', 'stub', snout=1.15)
    for x in range(14, 40, 3): c.shape([(x, 24 + abs(x - 27) * .12), (x + 1, 19 + abs(x - 27) * .1), (x + 3, 24)], R('#3a2a1c'), dither=False)
    c.shape([(55, 33), (58, 26), (60, 33)], R('#f6f0dc'), dither=False); c.shape([(50, 33), (52, 27), (54, 33)], R('#f6f0dc'), dither=False)
def nyxen(c):
    quad(c, '#3a2a5a', '#2a1a48', 'point', 'long', tex=T_fur(5), eyec='#7af0ff')
    for (x, y) in ((14, 28), (20, 24), (26, 30), (33, 26), (24, 36), (18, 33)): c.put(x, y, WH)
    c.shape([(48, 14), (50, 8), (52, 14), (50, 12)], R('#c8a0ff'), dither=False); c.shape([(6, 9), (8, 4), (10, 9), (14, 11), (10, 13), (8, 18), (6, 13), (2, 11)], R('#c8a0ff'), dither=False)
def voltstag(c):
    quad(c, '#e8c83a', '#fff6d0', 'round', 'bolt', tex=T_fur(2))
    for (x0, y0, x1, y1) in ((44, 16, 40, 2), (41, 9, 34, 6), (52, 14, 56, 1), (54, 8, 60, 6), (46, 12, 48, 4)): c.line(x0, y0, x1, y1, (255, 250, 230), 2); c.put(x1, y1, (140, 230, 255))
    c.glow(48, 5, 9, (140, 220, 255), a=(40, 70, 110))
def duneling(c):
    quad(c, '#e8c890', '#fff4e0', 'long', 'fluffy', tex=T_fur(6)); c.shape([(38, 20), (30, -1 + 2), (44, 16)], R('#e8c890'), tex=T_fur(6)); c.shape([(33, 12), (33, 6), (41, 14)], R('#ffb0b8'), edge=False, dither=False)
def cinderram(c):
    quad(c, '#c8402a', '#ffd0a0', 'point', 'stub', tex=T_fur(4)); [c.ell(x, 25, 4.6, 4.2, R('#2a2428'), tex=T_noise(x, .6)) for x in (14, 20, 26, 32)]; [c.put(x, 22, (255, 140, 30)) for x in (14, 20, 26, 32)]
    c.tube(bez((44, 18), (30, 6), (34, -2), (44, 4), n=12), taper(13, 4, 3), R('#f08a1a'), tex=T_plate(3)); c.tube(bez((54, 17), (66, 6), (62, -2), (52, 4), n=12), taper(13, 4, 3), R('#f08a1a'), tex=T_plate(3)); c.glow(46, 5, 7, (255, 150, 40), a=(40, 70, 110))
def mossback(c):
    for x in (18, 44): c.limb((x, 42), (x, 53), 5, 4.5, R('#4a7a3a'), tex=T_scale(4)); c.ell(x, 53, 5.5, 3, R('#3a6a2a'))
    c.shape([(6, 42), (8, 28), (18, 16), (34, 12), (48, 18), (54, 30), (54, 42)], R('#6a5a3a'), tex=T_plate(7))
    for (x, y) in ((22, 22), (34, 20), (44, 28), (16, 34), (30, 32), (42, 38)): c.shape([(x - 5, y + 4), (x - 3, y - 4), (x + 3, y - 4), (x + 5, y + 4)], R('#8a7448'), tex=T_noise(x, .5))
    for (x, y, rx) in ((14, 20, 7), (30, 12, 8), (46, 18, 6)): c.ell(x, y, rx, 4, R('#4aa83a'), tex=T_noise(x, .8))
    for (x, y, col) in ((16, 16, '#ff8ab0'), (30, 8, '#ffd23f'), (46, 14, '#ffffff')): c.line(x, y, x, y + 3, (40, 100, 40)); c.ell(x, y - 1, 2, 2, R(col), edge=False); c.put(x, y - 1, (255, 230, 120))
    c.shape([(46, 34), (52, 26), (62, 28), (64, 36), (56, 44), (46, 42)], R('#7aa85a'), tex=T_scale(4)); eyes(c, 56, 32, 2.6); c.line(58, 38, 63, 37, (30, 60, 30))
def dustmole(c):
    for x in (24, 40): c.limb((x, 44), (x, 54), 4.5, 4, R('#7a6040'), tex=T_fur(2))
    c.ell(28, 36, 22, 14, R('#a08868'), tex=T_fur(2)); c.ell(32, 44, 14, 6, R('#e4d2b0'), edge=False, bias=-.1); c.ell(46, 31, 11, 9, R('#a08868'), tex=T_fur(2))
    c.shape([(52, 26), (63, 31), (61, 38), (52, 38)], R('#b49878'), tex=T_fur(2)); c.ell(63, 32, 3.2, 2.6, R('#ff9aaa')); c.put(62, 31, WH); eyes(c, 50, 28, 1.7); c.ell(38, 22, 3.4, 3.4, R('#a08868'), tex=T_fur(2)); c.ell(38, 22, 1.8, 1.8, R('#e8a0a8'), edge=False)
    for x in (44, 48, 52): c.shape([(x, 46), (x + 1, 54), (x + 3, 46)], R('#f0e6d0'), dither=False)
    c.shape([(10, 40), (8, 52), (20, 52), (18, 42)], R('#8a7050'), tex=T_fur(4)); [c.put(x, y, (110, 84, 56)) for x, y in ((8, 8), (14, 4), (22, 8), (30, 4), (46, 6))]
def wispy(c):
    c.shape([(16, 52), (12, 36), (16, 22), (28, 10), (44, 12), (52, 26), (50, 40), (42, 52), (38, 44), (32, 54), (26, 44)], R('#a8f0e0'), tex=T_noise(2, .6)); c.ell(36, 28, 10, 12, R('#d8fff6'), edge=False, bias=.1)
    for (x, y) in ((16, 54), (30, 56), (44, 54)): c.tube([(x, y - 4), (x - 2, y), (x, y + 3)], [3, 2, 1], R('#a8f0e0'))
    eyes(c, 40, 26, 3.4, '#4a9a8a'); eyes(c, 28, 26, 3.4, '#4a9a8a'); c.ell(34, 36, 3, 2, R('#4a9a8a'), edge=False); c.glow(34, 30, 24, (190, 255, 240), a=(26, 44, 66))
    for (x, y) in ((8, 20), (56, 14), (6, 40), (58, 44)): c.ell(x, y, 2, 2, R('#d8fff6'), edge=False)
def voidling(c):
    c.glow(32, 32, 28, (150, 70, 255), a=(28, 50, 80))
    for p in ([(18, 46), (8, 52), (4, 56)], [(28, 50), (26, 56), (30, 58)], [(40, 50), (46, 56), (54, 54)]): c.tube(bez(p[0], p[0], p[1], p[2], n=8), taper(9, 4, 1.2), R('#5a2a9a'), tex=T_noise(3, .6))
    c.blob(32, 32, 22, 20, R('#3a1a6a'), seed=4, tex=T_noise(5, .8)); import random; rr = random.Random(2)
    for k in range(16): c.put(rr.randint(14, 50), rr.randint(16, 46), WH if k % 2 else (190, 140, 255))
    c.ell(24, 28, 6, 7, R('#f4f0ff')); c.ell(40, 28, 6, 7, R('#f4f0ff')); c.ell(25, 29, 3.4, 4, R('#9a4aff'), edge=False); c.ell(41, 29, 3.4, 4, R('#9a4aff'), edge=False); c.put(23, 26, WH); c.put(39, 26, WH); teeth(c, 24, 40, 40, 4, 4, False)
def sunbird(c):
    for pts, col in (([(16, 36), (4, 26), (2, 38)], '#ff7a1a'), ([(16, 38), (2, 40), (6, 52)], '#ff9a2a'), ([(18, 40), (10, 54), (20, 54)], '#ffd23f')): c.shape(pts, R(col), tex=T_noise(2, .6))
    c.ell(30, 34, 16, 12, R('#ff9a2a'), tex=T_feather()); c.ell(32, 40, 10, 6, R('#fff0b0'), edge=False)
    c.shape([(24, 30), (14, 8), (30, 4), (42, 18), (36, 32)], R('#ff7a1a'), tex=T_feather()); c.shape([(18, 14), (14, 8), (24, 6)], R('#ffe27a'), edge=False, dither=False)
    c.ell(46, 26, 9, 8, R('#ff9a2a'), tex=T_feather()); c.shape([(53, 23), (62, 27), (53, 31)], R('#ffe27a')); eyes(c, 49, 24, 2.4)
    for (x, y, h) in ((42, 16, 8), (47, 15, 10), (52, 17, 7)): c.shape([(x - 2, y + 2), (x, y - h), (x + 2, y + 2)], R('#ff5a1a'), dither=False); c.put(x, y - h + 3, (255, 230, 120))
    c.glow(30, 30, 26, (255, 190, 80), a=(24, 40, 60)); c.line(28, 46, 28, 54, (200, 150, 60)); c.line(34, 46, 34, 54, (200, 150, 60))
def gloomoth(c):
    for pts in ([(28, 28), (6, 6), (24, 2), (40, 16), (36, 30)], [(28, 32), (10, 52), (30, 54), (40, 42)]): c.shape(pts, R('#4a3a7a'), tex=T_noise(3, .8))
    for (x, y) in ((22, 12), (28, 46)): c.ell(x, y, 5, 5, R('#ffd23f')); c.ell(x, y, 2.4, 2.4, R('#15101a'), edge=False)
    c.ell(40, 30, 12, 8, R('#e8dcc8'), tex=T_fur(4)); c.ell(52, 28, 8, 7, R('#e8dcc8'), tex=T_fur(4)); eyes(c, 55, 27, 2.6, '#3ad8e8')
    for (x0, y0, x1, y1) in ((52, 22, 56, 8), (55, 23, 62, 12)): c.tube([(x0, y0), (x1, y1)], [1.2, .8], R('#c8b8f0')); c.ell(x1, y1, 1.6, 1.6, R('#ffffff'), edge=False)
def pengloo(c):
    c.ell(32, 32, 17, 22, R('#35405a'), tex=T_noise(2, .5)); c.ell(35, 36, 11, 16, R('#f4fbff'), edge=False, bias=.05); c.shape([(18, 30), (8, 42), (18, 44)], R('#35405a'), tex=T_noise(3, .4)); c.shape([(44, 30), (54, 40), (44, 42)], R('#35405a'), tex=T_noise(4, .4))
    c.ell(38, 20, 10, 9, R('#35405a'), tex=T_noise(5, .5)); eyes(c, 41, 18, 2.8); c.shape([(46, 20), (58, 24), (46, 27)], R('#ffb030')); c.ell(44, 24, 3, 2, R('#ff9ab0'), edge=False, bias=.2)
    for x in (24, 38): c.shape([(x - 5, 52), (x + 5, 52), (x + 7, 56), (x - 7, 56)], R('#ffb030'), tex=T_noise(x, .3))
    [c.put(x, y, (120, 140, 190)) for x, y in ((36, 8), (38, 6), (34, 7))]
def bramblehog(c):
    for x in (22, 42): c.limb((x, 46), (x, 54), 4, 3.5, R('#4a3624'), tex=T_fur(2))
    c.ell(30, 36, 22, 15, R('#7a5a3a'), tex=T_fur(2))
    for i in range(14): x = 12 + i * 2.6; c.shape([(x, 30), (x + 1.5, 10 + (i % 3) * 4 + abs(i - 7) * .6), (x + 4, 28)], R('#4a7a3a') if i % 3 else R('#6a9a4a'), tex=T_noise(i, .4))
    for (x, y, col) in ((16, 12, '#ff8ab0'), (26, 8, '#ffe14a'), (36, 10, '#ff8ab0'), (22, 14, '#ffffff')): c.ell(x, y, 2.4, 2.4, R(col)); c.put(x, y, (255, 200, 90))
    c.ell(48, 36, 11, 9, R('#e8d0b0'), tex=T_fur(5)); c.shape([(52, 32), (63, 37), (60, 42), (52, 42)], R('#e8d0b0'), tex=T_fur(5)); c.ell(63, 37, 2.2, 2, R('#15101a'), edge=False); eyes(c, 50, 33, 2.4); c.ell(42, 30, 3.5, 3, R('#7a5a3a'), tex=T_fur(2))
def luminowl(c):
    c.glow(32, 32, 28, (255, 240, 150), a=(28, 48, 72))
    c.ell(32, 34, 20, 22, R('#f0d890'), tex=T_feather()); c.ell(34, 40, 12, 13, R('#fff6d8'), edge=False); [c.shape([(x - 2, 34 + (x % 3) * 2), (x, 30), (x + 2, 34 + (x % 3) * 2)], R('#d8b868'), dither=False, edge=False) for x in (26, 32, 38, 30, 36)]
    for sx in (-1, 1): c.shape([(32 + sx * 16, 34), (32 + sx * 26, 44), (32 + sx * 16, 54), (32 + sx * 12, 40)], R('#c8a858'), tex=T_feather())
    for sx in (-1, 1): c.shape([(32 + sx * 10, 16), (32 + sx * 16, 4), (32 + sx * 18, 18)], R('#c8a858'), tex=T_feather())
    for sx in (-1, 1): x = 32 + sx * 8; c.ell(x, 24, 7.5, 7.5, R('#fff6c0')); c.ell(x, 24, 4.4, 4.4, R('#15101a'), edge=False); c.put(x - 1, 22, WH); c.glow(x, 24, 11, (255, 230, 120), a=(30, 54, 80))
    c.shape([(29, 27), (35, 27), (32, 34)], R('#ff9a2a')); [c.shape([(x - 4, 54), (x + 4, 54), (x + 5, 57), (x - 5, 57)], R('#ff9a2a')) for x in (26, 38)]
def mistfin(c):
    c.glow(32, 28, 28, (190, 225, 255), a=(24, 42, 64))
    c.shape([(6, 18), (16, 28), (6, 42), (12, 30)], R('#a8d8ff'), tex=T_noise(2, .5)); c.ell(30, 30, 22, 13, R('#a8d8ff'), tex=T_scale(4)); c.ell(32, 36, 14, 6, R('#e8f6ff'), edge=False)
    c.shape([(26, 18), (32, 6), (40, 18)], R('#8ac0f0'), tex=T_noise(3, .5)); c.shape([(28, 40), (24, 52), (38, 42)], R('#8ac0f0'), tex=T_noise(4, .5)); c.shape([(34, 32), (44, 40), (34, 40)], R('#cfeaff'), tex=T_noise(5, .4))
    eyes(c, 46, 28, 3.4, '#4a78b8'); c.line(52, 34, 58, 32, (60, 90, 140))
    for (x, y, r) in ((10, 48, 3), (20, 54, 2), (44, 52, 3), (54, 46, 2)): c.ell(x, y, r, r, R('#e8f6ff'), edge=True)
    for k in range(4): c.line(10 + k * 12, 46 + k % 2 * 4, 16 + k * 12, 50, (210, 232, 255))
def dewhopper(c):
    c.shape([(6, 44), (10, 28), (24, 20), (40, 22), (52, 30), (54, 44), (40, 50), (14, 50)], R('#4ac8c0'), tex=T_noise(2, .8)); c.ell(34, 44, 14, 6, R('#c8fff4'), edge=False)
    c.shape([(8, 42), (18, 30), (26, 46), (8, 50)], R('#3ab0a8'), tex=T_noise(3, .6)); c.shape([(4, 48), (0, 54), (14, 54), (16, 49)], R('#4ac8c0')); c.shape([(40, 42), (50, 44), (54, 52), (38, 54)], R('#4ac8c0'), tex=T_noise(4, .5))
    for x in (40, 50): c.ell(x, 20, 7, 7, R('#e8fff8')); c.ell(x + 1, 21, 3.6, 4, R('#15101a'), edge=False); c.put(x - 1, 18, WH)
    c.line(44, 34, 56, 36, (20, 80, 80), 2); c.shape([(32, 2), (38, 12), (32, 18), (26, 12)], R('#6ac0ff')); c.put(31, 9, WH); c.put(30, 10, WH); [c.ell(x, y, 2, 2, R('#3a9a98'), edge=False) for x, y in ((18, 28), (28, 26), (38, 30))]
PALS = {k: (lambda f=f: (lambda c: (f(c), c.outline())[1])(Cv(64, 56))) for k, f in dict(sparklit=sparklit, leafling=leafling, aquafin=aquafin, cinderfox=cinderfox, frostpaw=frostpaw, oreback=oreback, drakeling=drakeling, crystaleon=crystaleon, tuskar=tuskar, nyxen=nyxen, voltstag=voltstag, duneling=duneling, cinderram=cinderram, mossback=mossback, dustmole=dustmole, wispy=wispy, voidling=voidling, sunbird=sunbird, gloomoth=gloomoth, pengloo=pengloo, bramblehog=bramblehog, luminowl=luminowl, mistfin=mistfin, dewhopper=dewhopper).items()}
