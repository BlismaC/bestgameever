# New and redesigned Pals (44x40, side view facing right). No more rocks: every Pal is a creature.
from pixel_hand import PC, H, T, pal_quad
def t(b, l, d): return T(b, l, d)
def dustmole(pc):
    F = t('#a08868', '#c8b090', '#6a5440'); pc.poly([(5, 33), (6, 22), (14, 13), (27, 12), (36, 18), (38, 27), (33, 34)], *F); pc.poly([(12, 31), (14, 24), (27, 22), (33, 26), (31, 33)], H('#e4d2b0'), None, None, outline=False)
    pc.poly([(31, 16), (41, 21), (40, 27), (32, 29)], *F); pc.disc(41, 21, 2, H('#ff9aaa'), H('#ffd0d8'), H('#c0607a')); pc.rect(35, 18, 36, 19, H('#15101a')); pc.put(35, 18, H('#ffffff'))
    pc.disc(24, 13, 3, *F); pc.put(24, 13, H('#e8a0a8')); pc.poly([(25, 26), (31, 27), (35, 31), (31, 35), (24, 33)], *F)
    for x in (31, 33, 35): pc.poly([(x, 33), (x + 1, 38), (x + 2, 33)], H('#f0e6d0'), H('#ffffff'), H('#b8a888'))
    pc.poly([(9, 34), (15, 34), (16, 38), (8, 38)], *F)
    for (x, y) in ((8, 8), (13, 5), (20, 8)): pc.put(x, y, H('#6a5440')); pc.put(x + 1, y + 1, H('#8a7458'))
def tuskar(pc):
    pal_quad(pc, t('#8a6a4a', '#b08c64', '#5a4430'), H('#d8c0a0'), 'round', 'fluffy')
    for x in range(12, 28, 3): pc.poly([(x, 12), (x + 1, 8), (x + 2, 12)], H('#3a2a1c'), None, None, outline=False)
    pc.disc(40, 17, 2, H('#e8a0a8'), H('#ffd0d8'), H('#a85a6a')); pc.poly([(35, 19), (37, 14), (38, 19)], H('#f6f0dc'), H('#ffffff'), H('#b8b090')); pc.poly([(32, 20), (34, 15), (35, 20)], H('#f6f0dc'), H('#ffffff'), H('#b8b090'))
def dewhopper(pc):
    F = t('#4ac8c0', '#8af0e8', '#2a8a88'); pc.poly([(6, 31), (9, 22), (20, 16), (32, 17), (38, 23), (39, 31), (28, 35), (10, 35)], *F); pc.poly([(18, 30), (34, 28), (30, 35), (18, 35)], H('#c8fff4'), None, None, outline=False)
    pc.poly([(5, 30), (14, 24), (19, 34), (4, 35)], *F); pc.poly([(3, 34), (-1, 38), (8, 38), (9, 35)], *F); pc.poly([(27, 30), (33, 31), (36, 36), (26, 37)], *F)
    for (x, y) in ((29, 14), (36, 15)): pc.disc(x, y, 4, H('#e8fff8'), None, H('#6aa8a0')); pc.rect(x, y - 1, x + 1, y + 1, H('#15101a'))
    pc.line(30, 24, 38, 25, H('#1a5a58')); pc.poly([(22, 4), (26, 10), (22, 13), (18, 10)], H('#6ac0ff'), H('#c8eaff'), H('#2a78c0')); pc.put(21, 9, H('#ffffff'))
    for (x, y) in ((14, 20), (20, 19), (26, 21)): pc.put(x, y, H('#2a8a88'))
def pengloo(pc):
    N = t('#35405a', '#56668a', '#1a2236'); pc.poly([(13, 37), (11, 24), (16, 12), (24, 7), (32, 11), (35, 24), (33, 37)], *N)
    pc.poly([(18, 35), (17, 24), (21, 15), (27, 14), (30, 24), (29, 35)], H('#f4fbff'), H('#ffffff'), H('#b8d4e8'), ); pc.poly([(12, 22), (6, 29), (13, 30)], *N); pc.poly([(32, 22), (37, 29), (31, 29)], *N)
    pc.poly([(30, 15), (39, 17), (31, 20)], H('#ffb030'), H('#ffd870'), H('#c07818')); pc.rect(26, 12, 27, 14, H('#ffffff')); pc.put(27, 13, H('#15101a')); pc.put(25, 8, H('#56668a')); pc.put(24, 6, H('#56668a'))
    pc.poly([(15, 36), (22, 36), (23, 39), (13, 39)], H('#ffb030'), None, H('#c07818')); pc.poly([(25, 36), (32, 36), (34, 39), (24, 39)], H('#ffb030'), None, H('#c07818')); pc.put(29, 17, H('#ff9aaa'))
def bramblehog(pc):
    F = t('#7a5a3a', '#a07e58', '#4a3624'); pc.poly([(5, 31), (6, 20), (14, 12), (26, 10), (34, 16), (36, 26), (30, 33), (10, 34)], *F)
    for k in range(9): x = 8 + k * 3; pc.poly([(x, 17 - (k % 3)), (x + 2, 5 + (k % 2) * 3), (x + 4, 15)], H('#4a7a3a'), H('#7ac058'), H('#2a4a20'))
    for (x, y) in ((11, 8), (19, 5), (26, 9)): pc.disc(x, y, 1, H('#ff8ab0'), H('#ffd0e0'), None, outline=False); pc.put(x, y, H('#ffe14a'))
    pc.poly([(30, 21), (41, 25), (38, 30), (30, 30)], H('#e8d0b0'), H('#fff0d8'), H('#a89070')); pc.disc(41, 25, 1, H('#15101a')); pc.rect(35, 21, 36, 22, H('#15101a')); pc.put(35, 21, H('#ffffff'))
    pc.poly([(11, 31), (16, 31), (16, 36), (10, 36)], *F); pc.poly([(26, 31), (31, 31), (32, 36), (25, 36)], *F)
def voltstag(pc):
    pal_quad(pc, t('#e8c83a', '#fff08a', '#a88a10'), H('#fff6d0'), 'round', 'zig', None)
    for (x0, y0, x1, y1) in ((29, 8, 27, 1), (28, 4, 24, 3), (35, 7, 38, 0), (36, 3, 40, 3), (31, 6, 33, 1)): pc.line(x0, y0, x1, y1, H('#fff6e0')); pc.line(x0 + 1, y0, x1 + 1, y1, H('#c8a830'))
    for (x, y) in ((25, 2), (40, 2), (33, 0), (23, 4)): pc.put(x, y, H('#8ae0ff')); pc.put(x, y + 1, H('#ffffff'))
    pc.poly([(24, 20), (30, 20), (27, 27)], H('#fff6d0'), None, None, outline=False)
def duneling(pc):
    pal_quad(pc, t('#e8c890', '#ffe8c0', '#a88858'), H('#fff4e0'), 'none', 'fluffy')
    pc.poly([(26, 10), (23, 0), (31, 7)], H('#e8c890'), H('#ffe8c0'), H('#a88858')); pc.poly([(32, 7), (36, 0), (38, 9)], H('#e8c890'), H('#ffe8c0'), H('#a88858')); pc.poly([(27, 8), (25, 2), (30, 7)], H('#ffb0b8'), None, None, outline=False); pc.poly([(34, 7), (36, 2), (37, 8)], H('#ffb0b8'), None, None, outline=False)
    pc.rect(7, 10, 10, 11, H('#fff4e0')); pc.put(9, 17, H('#6a4a2a')); pc.put(8, 21, H('#6a4a2a'))
def mistfin(pc):
    F = t('#a8d8ff', '#e0f4ff', '#6a98c8'); pc.poly([(4, 12), (12, 19), (4, 29), (10, 22)], *F); pc.poly([(8, 21), (14, 12), (28, 11), (38, 17), (41, 22), (37, 28), (26, 31), (14, 29)], *F)
    pc.poly([(22, 11), (26, 4), (30, 12)], *F); pc.poly([(20, 29), (24, 36), (28, 30)], *F); pc.poly([(24, 23), (31, 28), (24, 29)], H('#cfeaff'), None, None)
    pc.disc(34, 18, 3, H('#ffffff'), None, H('#6a98c8')); pc.rect(34, 17, 35, 19, H('#15101a'))
    for (x, y, r) in ((8, 33, 2), (16, 36, 1), (27, 37, 2), (36, 34, 1)): pc.disc(x, y, r, H('#e8f6ff'), None, None, outline=False)
    pc.line(14, 20, 30, 22, H('#ffffff')); pc.line(13, 24, 26, 26, H('#c8e4ff'))
def cinderram(pc):
    pal_quad(pc, t('#c8402a', '#e8704a', '#7a2214'), H('#ffd0a0'), 'point', 'flame')
    for x in range(10, 28, 4): pc.disc(x, 13, 3, H('#2a2428'), H('#4a4248'), H('#120a0e')); pc.put(x, 11, H('#ff8a1a'))
    pc.poly([(28, 9), (23, 4), (20, 9), (22, 14), (26, 12)], H('#f08a1a'), H('#ffd23f'), H('#a84a0a')); pc.poly([(35, 8), (39, 3), (42, 8), (40, 13), (36, 12)], H('#f08a1a'), H('#ffd23f'), H('#a84a0a')); pc.line(21, 9, 24, 7, H('#fff0a0')); pc.line(40, 8, 38, 5, H('#fff0a0'))
def luminowl(pc):
    pc.disc(22, 22, 17, H('#ffe890'), None, None, outline=False); pc.disc(22, 22, 15, H('#f6e6a8'), H('#ffffff'), H('#b8a060'))
    pc.poly([(7, 22), (4, 32), (12, 34), (13, 24)], H('#c8a858'), H('#e8cc80'), H('#8a7030')); pc.poly([(37, 22), (40, 32), (32, 34), (31, 24)], H('#c8a858'), H('#e8cc80'), H('#8a7030'))
    pc.poly([(16, 28), (28, 28), (27, 36), (17, 36)], H('#fff6d8'), None, None, outline=False); [pc.put(x, y, H('#d8b868')) for x, y in ((19, 30), (22, 32), (25, 30), (20, 34), (24, 34))]
    pc.poly([(12, 11), (10, 3), (18, 9)], H('#c8a858'), H('#e8cc80'), H('#8a7030')); pc.poly([(32, 11), (34, 3), (26, 9)], H('#c8a858'), H('#e8cc80'), H('#8a7030'))
    for x in (16, 28): pc.disc(x, 17, 5, H('#fff6c0'), H('#ffffff'), H('#e8b020')); pc.disc(x, 17, 3, H('#15101a'), None, None, outline=False); pc.put(x - 1, 16, H('#ffffff'))
    pc.poly([(20, 21), (24, 21), (22, 25)], H('#ff9a2a'), H('#ffd070'), H('#b05a0a')); pc.poly([(14, 37), (19, 37), (20, 39), (13, 39)], H('#ff9a2a'), None, None); pc.poly([(25, 37), (30, 37), (31, 39), (24, 39)], H('#ff9a2a'), None, None)
def nyxen(pc):
    pal_quad(pc, t('#3a2a5a', '#6a58a0', '#1a1030'), H('#2a1a48'), 'point', 'none')
    pc.poly([(9, 18), (3, 15), (1, 9), (4, 4), (7, 8), (5, 12), (10, 16)], H('#3a2a5a'), H('#6a58a0'), H('#1a1030')); pc.poly([(3, 2), (4, 6), (7, 6), (5, 8), (6, 11), (3, 9), (0, 11), (1, 8), (-1, 6), (2, 6)], H('#c8a0ff'), H('#ffffff'), H('#7a40c0'))
    pc.rect(33, 11, 35, 12, H('#7af0ff')); pc.put(34, 11, H('#ffffff')); pc.poly([(32, 8), (34, 6), (36, 8), (34, 7)], H('#c8a0ff'), None, None, outline=False)
    for (x, y) in ((14, 16), (19, 20), (23, 15), (17, 24), (26, 19)): pc.put(x, y, H('#ffffff'))
def gloomoth(pc):
    W1 = t('#4a3a7a', '#7a68b0', '#2a1c4a'); pc.poly([(16, 19), (3, 6), (12, 2), (24, 9), (23, 20)], *W1); pc.poly([(15, 22), (5, 33), (14, 38), (23, 29), (22, 21)], *W1)
    for (x, y) in ((11, 9), (13, 31)): pc.disc(x, y, 3, H('#ffd23f'), H('#fff0a0'), H('#c89a10')); pc.disc(x, y, 1, H('#15101a'), None, None, outline=False)
    pc.line(5, 8, 14, 15, H('#a898e0')); pc.line(7, 34, 16, 27, H('#a898e0'))
    pc.poly([(20, 17), (30, 16), (33, 21), (30, 27), (20, 26)], H('#e8dcc8'), H('#fff6e8'), H('#a89878')); pc.poly([(30, 15), (37, 16), (38, 22), (32, 24)], H('#e8dcc8'), H('#fff6e8'), H('#a89878'))
    pc.disc(35, 19, 2, H('#7af0ff'), H('#ffffff'), None, outline=False); pc.put(35, 19, H('#15101a')); pc.line(33, 15, 36, 6, H('#c8b8f0')); pc.line(36, 15, 41, 8, H('#c8b8f0')); pc.put(36, 6, H('#ffffff')); pc.put(41, 8, H('#ffffff'))
def sunbird(pc):
    for pts, c in ((((14, 30), (2, 22), (1, 30)), '#ff7a1a'), (((14, 32), (1, 33), (4, 39)), '#ff9a2a'), (((15, 34), (8, 40), (16, 40)), '#ffd23f')): pc.poly(list(pts), H(c), H('#ffd870'), H('#b8400a'))
    pc.poly([(11, 29), (14, 20), (26, 16), (34, 21), (36, 29), (28, 35), (16, 35)], H('#ff9a2a'), H('#ffcc5a'), H('#b85a0a')); pc.poly([(18, 33), (32, 29), (26, 35)], H('#fff0b0'), None, None, outline=False)
    pc.poly([(16, 22), (9, 6), (20, 3), (28, 14), (24, 24)], H('#ff7a1a'), H('#ffc03a'), H('#b8400a')); pc.poly([(12, 12), (9, 6), (16, 5)], H('#ffe27a'), None, None, outline=False); pc.line(14, 20, 22, 8, H('#ffd23f'))
    pc.poly([(28, 18), (33, 13), (39, 14), (41, 20), (38, 25), (30, 25)], H('#ff9a2a'), H('#ffcc5a'), H('#b85a0a'))
    pc.poly([(40, 17), (44, 20), (40, 22)], H('#ffe27a'), H('#fff6c0'), H('#c89a10')); pc.rect(36, 17, 37, 18, H('#15101a')); pc.put(36, 17, H('#ffffff'))
    for (x, y) in ((31, 9), (35, 8), (38, 10)): pc.poly([(x, y + 5), (x + 1, y), (x + 2, y + 5)], H('#ff5a1a'), H('#ffd23f'), None, outline=False)
    pc.line(20, 36, 20, 39, H('#c89a3a')); pc.line(26, 36, 26, 39, H('#c89a3a'))
NEW = {'dustmole': dustmole, 'tuskar': tuskar, 'dewhopper': dewhopper, 'pengloo': pengloo, 'bramblehog': bramblehog, 'voltstag': voltstag, 'duneling': duneling, 'mistfin': mistfin, 'cinderram': cinderram, 'luminowl': luminowl, 'nyxen': nyxen, 'gloomoth': gloomoth, 'sunbird': sunbird}
