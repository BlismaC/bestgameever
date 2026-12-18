# Hand-pixeled bosses (72x72, side view facing right) - the twelve that were still generated, plus the shrine altars.
from pixel_hand import PC, H
from pixel_mobs2 import tri
W_ = H('#ffffff'); K = H('#15101a')
def P(pc, pts, c): pc.poly(pts, *tri(c))
def mk(w, h, fn):
    def run(): pc = PC(w, h); fn(pc); return pc
    return run
def slime_king(pc):
    P(pc, [(5, 66), (3, 44), (10, 26), (24, 17), (46, 17), (60, 26), (68, 44), (67, 66), (52, 70), (20, 70)], '#4a8ee0'); P(pc, [(12, 40), (16, 28), (26, 22), (22, 32)], '#a8d0ff'); pc.poly([(8, 56), (22, 50), (50, 52), (64, 56), (60, 66), (12, 66)], H('#2f66b8'), None, None, outline=False)
    pc.poly([(20, 22), (20, 9), (28, 16), (36, 5), (44, 16), (52, 9), (52, 22)], H('#ffd23f'), H('#fff2a0'), H('#c8841a')); [pc.disc(x, 19, 2, H(c), H('#ffffff'), None, outline=False) for x, c in ((26, '#e0245e'), (36, '#4aa8ff'), (46, '#4aff9a'))]
    for x in (26, 46): pc.disc(x, 38, 7, W_, None, H('#9ab8e0')); pc.disc(x + 1, 39, 4, K, None, None, outline=False); pc.put(x - 1, 36, W_)
    pc.poly([(24, 50), (48, 50), (44, 58), (36, 60), (28, 58)], H('#15101a'), None, None); pc.rect(30, 50, 32, 53, W_); pc.rect(40, 50, 42, 53, W_); pc.disc(60, 30, 2, H('#cfe8ff'), None, None, outline=False); pc.disc(10, 36, 1, H('#cfe8ff'), None, None, outline=False)
    for x in (14, 56): pc.poly([(x, 66), (x + 3, 71), (x + 6, 66)], H('#4a8ee0'), None, None, outline=False)
def eye_of_dread(pc):
    for k, (x, y) in enumerate(((10, 52), (16, 58), (22, 62), (30, 64))): pc.disc(x, y, 5 - k // 2, *tri('#8a2a4a'))
    for (x0, y0, x1, y1) in ((4, 40, 16, 50), (6, 30, 14, 40), (8, 56, 14, 66)): pc.line(x0, y0, x1, y1, H('#8a2a4a')); pc.line(x0 + 1, y0, x1 + 1, y1, H('#c04a6a'))
    pc.disc(40, 34, 27, H('#f4ecec'), H('#ffffff'), H('#c8b4b4'))
    for (x0, y0, x1, y1) in ((20, 22, 28, 28), (18, 40, 28, 38), (26, 54, 32, 46), (40, 10, 40, 18), (58, 20, 52, 27), (60, 48, 52, 42), (42, 58, 42, 50)): pc.line(x0, y0, x1, y1, H('#d02030')); pc.line(x0, y0 + 1, x1, y1 + 1, H('#a01828'))
    pc.disc(48, 34, 14, H('#c0262d'), H('#ff7a7a'), H('#6a0a14')); pc.disc(48, 34, 8, H('#1a0a0e'), None, None, outline=False); pc.rect(47, 26, 49, 42, K); pc.put(44, 29, W_); pc.put(45, 28, W_)
    for x in (22, 34, 46, 58): pc.poly([(x, 10), (x + 4, 0), (x + 8, 10)], H('#4a1a5a'), H('#7a3a8a'), H('#2a0a38'))
def elder_ent(pc):
    B = tri('#6a4426')
    for x in (12, 28, 44): pc.poly([(x, 62), (x + 6, 50), (x + 14, 52), (x + 12, 70), (x - 2, 70)], *B)
    pc.poly([(14, 56), (12, 30), (20, 14), (38, 10), (52, 16), (58, 32), (56, 58)], *B); pc.line(24, 24, 28, 54, B[2]); pc.line(44, 22, 40, 52, B[2]); pc.line(34, 18, 34, 30, B[2])
    pc.poly([(14, 28), (2, 24), (0, 40), (8, 38), (14, 42)], *B); pc.poly([(56, 26), (68, 20), (71, 36), (62, 36), (56, 40)], *B)
    for (x, y, r) in ((10, 14, 9), (24, 6, 10), (40, 5, 10), (54, 10, 9), (66, 14, 7), (4, 28, 6), (68, 26, 6), (33, 12, 8)): pc.disc(x, y, r, *tri('#3e8a2a'))
    for (x, y) in ((16, 8), (30, 4), (46, 8), (58, 12)): pc.disc(x, y, 2, H('#e0245e'), H('#ff8aa0'), None, outline=False)
    pc.rect(26, 30, 31, 35, H('#ffd23f')); pc.rect(40, 30, 45, 35, H('#ffd23f')); pc.rect(28, 31, 29, 33, K); pc.rect(42, 31, 43, 33, K); pc.poly([(28, 44), (42, 44), (38, 50), (32, 50)], H('#1a0e08'), None, None)
    for (x, y) in ((18, 40), (50, 44), (34, 56)): pc.disc(x, y, 3, *tri('#7a9a3a'))
def pharaoh(pc):
    G = tri('#e8b43c'); BL = tri('#2a5ab0')
    pc.poly([(24, 70), (22, 40), (28, 26), (44, 26), (50, 40), (48, 70)], *tri('#e8e0c0')); [pc.line(24 + i % 3, y, 48 - i % 3, y + 3, H('#b8b090')) for i, y in enumerate(range(34, 68, 5))]
    pc.poly([(26, 28), (4, 40), (6, 48), (20, 40), (28, 44)], *tri('#e8e0c0')); pc.poly([(46, 28), (64, 32), (66, 40), (52, 40), (44, 44)], *tri('#e8e0c0'))
    pc.rect(61, 8, 63, 52, H('#c8841a')); pc.poly([(56, 6), (68, 6), (66, 14), (58, 14)], *G); [pc.line(2 + k * 3, 42, 0 + k * 3, 56, H('#e8c23a')) for k in range(3)]
    pc.poly([(24, 20), (20, 36), (24, 40), (30, 32)], *G); pc.poly([(48, 20), (52, 36), (48, 40), (42, 32)], *G); pc.poly([(26, 8), (46, 8), (52, 22), (46, 30), (26, 30), (20, 22)], *G)
    for x in range(26, 48, 4): pc.line(x, 8, x - 2, 30, H('#2a5ab0'))
    pc.poly([(30, 14), (42, 14), (42, 26), (30, 26)], H('#d8b078'), H('#f0cc98'), H('#8a6a40')); pc.rect(32, 18, 35, 20, H('#3ae8d8')); pc.rect(38, 18, 41, 20, H('#3ae8d8')); pc.rect(34, 24, 38, 25, K)
    pc.poly([(32, 36), (40, 36), (42, 44), (30, 44)], *BL); pc.disc(36, 40, 2, H('#ffe27a'), None, None, outline=False)
def frost_titan(pc):
    I = tri('#9bd8f0')
    for x in (20, 42): pc.poly([(x, 52), (x + 12, 52), (x + 13, 70), (x - 1, 70)], *tri('#7ab0d0'))
    pc.poly([(14, 24), (22, 14), (50, 14), (58, 24), (56, 54), (16, 54)], *I); pc.poly([(20, 32), (52, 32), (50, 54), (22, 54)], H('#e8f8ff'), None, None, outline=False)
    pc.poly([(12, 26), (2, 34), (2, 56), (12, 58), (16, 40)], *I); pc.poly([(58, 26), (68, 32), (70, 50), (62, 52), (56, 40)], *I); [pc.poly([(x, 56), (x + 1, 66), (x + 2, 56)], H('#cfeeff'), H('#ffffff'), None) for x in (4, 7, 10)]
    for (x, y) in ((16, 20), (24, 12), (48, 12), (56, 20)): pc.poly([(x - 3, y), (x, y - 12), (x + 3, y)], H('#cfeeff'), H('#ffffff'), H('#6aa8d0'))
    pc.poly([(26, 4), (46, 4), (50, 16), (46, 26), (26, 26), (22, 16)], *tri('#d8f4ff')); pc.poly([(24, 20), (48, 20), (44, 34), (36, 40), (28, 34)], H('#ffffff'), H('#ffffff'), H('#b8d8e8')); pc.rect(30, 12, 33, 15, H('#2a8aff')); pc.rect(39, 12, 42, 15, H('#2a8aff')); pc.rect(31, 13, 32, 14, W_); pc.rect(40, 13, 41, 14, W_)
    pc.poly([(62, 4), (70, 4), (72, 20), (66, 28), (60, 18)], H('#cfeeff'), H('#ffffff'), H('#6aa8d0'))
def bog_horror(pc):
    G = tri('#6a8a3a')
    pc.poly([(4, 66), (2, 44), (12, 28), (26, 20), (46, 20), (60, 28), (68, 46), (66, 68), (48, 70), (24, 70)], *G); [pc.poly([(x, 66), (x + 2, 71), (x + 4, 66)], H('#8aaa4a'), None, None, outline=False) for x in (8, 22, 40, 56)]
    for (x, y, r) in ((16, 34, 5), (30, 28, 4), (50, 32, 5), (40, 44, 3)): pc.disc(x, y, r, H('#e8f0b0'), None, H('#8a9a40')); pc.disc(x, y, 2, H('#ff3a2a'), None, None, outline=False)
    for (x, y) in ((22, 18), (34, 12), (48, 16)): pc.rect(x, y, x + 1, y + 6, H('#d8c8a0')); pc.disc(x, y - 1, 4, H('#c0522a'), H('#e8805a'), H('#7a2a10')); pc.put(x - 1, y - 2, W_)
    pc.poly([(16, 50), (52, 50), (56, 62), (36, 66), (14, 62)], H('#1a0e08'), None, None); [pc.poly([(x, 50), (x + 2, 56), (x + 4, 50)], W_, None, None, outline=False) for x in range(20, 52, 6)]; [pc.poly([(x, 62), (x + 2, 56), (x + 4, 62)], W_, None, None, outline=False) for x in range(22, 50, 6)]
    pc.line(2, 44, -1, 60, H('#4a6a2a')); pc.line(68, 46, 71, 62, H('#4a6a2a'))
def magma_wyrm(pc):
    R = tri('#3a2a2a'); L = H('#ff8a1a')
    for k, (x, y) in enumerate(((6, 60), (14, 54), (22, 48), (30, 52), (38, 58), (46, 52), (52, 42))): pc.disc(x, y, 9 - k // 3, *R); pc.disc(x, y - 1, 3, L, H('#ffd23f'), None, outline=False); pc.put(x - 4, y + 1, H('#ff5a1a'))
    for (x, y) in ((50, 34), (54, 26)): pc.poly([(x - 4, y), (x, y - 8), (x + 4, y)], *R)
    pc.poly([(52, 30), (58, 20), (68, 22), (71, 30), (68, 40), (56, 42)], *R); pc.poly([(60, 34), (71, 34), (70, 42), (58, 42)], H('#ff5a1a'), H('#ffd23f'), H('#a8300a')); [pc.poly([(x, 34), (x + 2, 40), (x + 4, 34)], W_, None, None, outline=False) for x in (60, 64, 68)]
    pc.poly([(56, 22), (54, 10), (62, 20)], H('#f0ead8'), H('#ffffff'), H('#b0a888')); pc.poly([(64, 20), (68, 8), (68, 22)], H('#f0ead8'), H('#ffffff'), H('#b0a888')); pc.rect(62, 26, 65, 28, H('#ffd23f')); pc.put(63, 27, K)
    for (x, y) in ((8, 40), (16, 34), (32, 38), (44, 34)): pc.disc(x, y, 3, H('#5a5a64'), H('#8a8a94'), None, outline=False)
def lich_king(pc):
    pc.poly([(20, 70), (16, 36), (24, 26), (46, 26), (54, 36), (50, 70), (36, 66)], *tri('#3a2a7a')); pc.poly([(16, 40), (6, 50), (4, 64), (14, 58)], *tri('#3a2a7a')); pc.poly([(54, 38), (62, 46), (66, 58), (56, 54)], *tri('#3a2a7a'))
    pc.rect(65, 6, 66, 62, H('#8a6a4a')); pc.disc(66, 10, 8, H('#7aefff'), H('#e8ffff'), H('#2a8ab0')); pc.disc(66, 10, 4, H('#e8f0e0'), None, H('#8a9a90')); pc.rect(64, 9, 65, 11, K); pc.rect(67, 9, 68, 11, K)
    pc.disc(34, 20, 11, H('#e8e4d0'), H('#ffffff'), H('#a8a490')); pc.rect(28, 17, 32, 22, H('#15101a')); pc.rect(38, 17, 42, 22, H('#15101a')); pc.rect(30, 19, 31, 20, H('#7aefff')); pc.rect(40, 19, 41, 20, H('#7aefff')); pc.poly([(33, 24), (36, 24), (34, 28)], K, None, None); [pc.line(x, 26, x, 30, K) for x in (30, 34, 38)]
    pc.poly([(24, 12), (24, 2), (30, 8), (34, -1), (38, 8), (44, 2), (44, 12)], H('#7a2aff'), H('#b06aff'), H('#4a0aa8')); pc.disc(34, 4, 2, H('#7aefff'), None, None, outline=False)
    for y in (34, 40, 46): pc.line(26, y, 42, y, H('#c8c4b0')); pc.line(34, 30, 34, 50, H('#c8c4b0'))
def void_horror(pc):
    V = tri('#3a1a6a')
    for (x0, y0, x1, y1) in ((10, 40, 2, 62), (16, 50, 10, 70), (30, 56, 28, 71), (46, 52, 54, 70), (56, 44, 68, 62)): pc.line(x0, y0, x1, y1, H('#5a2a9a')); pc.line(x0 + 1, y0, x1 + 1, y1, H('#2a1050')); pc.disc(x1, y1, 2, H('#b06aff'), None, None, outline=False)
    pc.poly([(6, 44), (10, 24), (24, 10), (46, 8), (62, 20), (68, 40), (60, 58), (36, 62), (14, 58)], *V)
    for k, (x, y) in enumerate(((14, 30), (22, 20), (46, 18), (58, 30), (54, 50), (20, 50), (36, 56), (10, 46))): pc.put(x, y, W_); pc.put(x + 1, y + 1, H('#b06aff'))
    pc.disc(36, 34, 17, H('#ffffff'), None, H('#b0a8d0')); pc.disc(36, 34, 11, H('#7a2aff'), H('#d8a8ff'), H('#3a0a80')); pc.disc(36, 34, 5, K, None, None, outline=False); pc.put(34, 32, W_)
    for x in range(14, 62, 6): pc.poly([(x, 10), (x + 3, 0), (x + 6, 10)], H('#5a2a9a'), H('#8a4ad0'), H('#2a1050'))
    pc.poly([(26, 52), (46, 52), (42, 60), (30, 60)], K, None, None); [pc.rect(x, 52, x + 1, 55, W_) for x in (29, 34, 39)]
def clockwork_colossus(pc):
    B = tri('#c6a050'); D = tri('#6a5a3a')
    for x in (16, 40): pc.poly([(x, 52), (x + 14, 52), (x + 15, 70), (x - 1, 70)], *D); pc.rect(x - 2, 66, x + 16, 70, H('#4a4030'))
    pc.poly([(10, 22), (18, 12), (54, 12), (62, 22), (60, 54), (12, 54)], *B); pc.disc(36, 34, 13, H('#8a6a30'), H('#c8a050'), H('#4a3a18')); pc.disc(36, 34, 8, H('#ffb02e'), H('#fff0a0'), H('#c8600a')); pc.disc(36, 34, 3, W_, None, None, outline=False)
    for k in range(8): import math; a = k * math.pi / 4; pc.rect(round(36 + 14 * math.cos(a)) - 1, round(34 + 14 * math.sin(a)) - 1, round(36 + 14 * math.cos(a)) + 1, round(34 + 14 * math.sin(a)) + 1, H('#6a5a3a'))
    pc.poly([(8, 24), (0, 30), (0, 54), (10, 56), (14, 40)], *D); pc.poly([(62, 24), (72, 30), (72, 54), (62, 56), (58, 40)], *D); [pc.rect(x, 26, x + 1, 27, H('#ffe27a')) for x in (16, 22, 48, 54)]
    pc.poly([(24, 2), (48, 2), (52, 12), (20, 12)], *B); pc.disc(36, 7, 4, H('#7aefff'), H('#e8ffff'), H('#2a8ab0'), outline=True); pc.rect(35, 6, 37, 8, K)
    pc.rect(54, 2, 56, 12, H('#8a8a94')); pc.disc(55, 1, 2, H('#e8e8f0'), None, None, outline=False); pc.disc(14, 18, 3, H('#e8e8f0'), None, None, outline=False)
def celestial_guardian(pc):
    for sx, ox in ((-1, 0), (1, 1)): pass
    pc.poly([(30, 22), (8, 4), (0, 22), (6, 40), (28, 46)], H('#fffdf0'), H('#ffffff'), H('#c8c0a0')); [pc.line(10 + i * 3, 12 + i * 5, 26, 30 + i * 2, H('#d8d0b0')) for i in range(4)]
    pc.poly([(42, 22), (62, 4), (70, 22), (64, 40), (44, 46)], H('#fffdf0'), H('#ffffff'), H('#c8c0a0')); [pc.line(60 - i * 3, 12 + i * 5, 46, 30 + i * 2, H('#d8d0b0')) for i in range(4)]
    pc.poly([(26, 68), (24, 44), (30, 34), (42, 34), (48, 44), (46, 68)], *tri('#f4e8b0')); pc.poly([(30, 36), (42, 36), (44, 46), (28, 46)], *tri('#e8b43c')); pc.disc(36, 42, 3, H('#4aaaff'), H('#c8ecff'), None, outline=False)
    pc.poly([(26, 18), (46, 18), (48, 32), (36, 36), (24, 32)], *tri('#f4e8b0')); pc.rect(30, 24, 42, 27, H('#2a3a6a')); pc.rect(31, 25, 34, 26, H('#7aefff')); pc.rect(38, 25, 41, 26, H('#7aefff'))
    pc.disc(36, 8, 9, H('#fff2a0'), None, None, outline=False); pc.disc(36, 8, 6, H('#fffbe0'), None, None, outline=False); pc.poly([(26, 10), (28, 4), (44, 4), (46, 10), (36, 12)], H('#fff2a0'), H('#ffffff'), H('#c8a030'))
    pc.rect(50, 8, 52, 50, H('#e8f4ff')); pc.poly([(46, 6), (56, 6), (54, 0), (48, 0)], H('#7aefff'), H('#e8ffff'), H('#2a8ab0')); pc.poly([(14, 36), (22, 34), (22, 52), (18, 58), (14, 52)], H('#e8b43c'), H('#ffe27a'), H('#9c6a18'))
def cow_god(pc):
    pc.disc(36, 14, 20, H('#fff2a0'), None, None, outline=False); pc.disc(36, 14, 17, H('#fffbe0'), None, None, outline=False)
    for x in (12, 20, 46, 54): pc.poly([(x, 46), (x + 7, 46), (x + 8, 64), (x - 1, 64)], H('#f6f2ec'), H('#ffffff'), H('#c0b8ae')); pc.rect(x - 1, 64, x + 8, 68, H('#2a2428'))
    pc.poly([(6, 48), (8, 30), (24, 24), (50, 26), (60, 34), (60, 50), (50, 56), (12, 56)], H('#f6f2ec'), H('#ffffff'), H('#c0b8ae')); pc.poly([(12, 32), (24, 28), (28, 44), (14, 48)], H('#2a2428'), None, None, outline=False); pc.poly([(36, 34), (52, 32), (56, 48), (40, 52)], H('#2a2428'), None, None, outline=False)
    pc.poly([(54, 22), (66, 20), (72, 28), (70, 44), (58, 48), (52, 34)], H('#f6f2ec'), H('#ffffff'), H('#c0b8ae')); pc.poly([(62, 36), (72, 36), (72, 46), (60, 46)], H('#ffb0b8'), H('#ffd8dc'), H('#c07080')); pc.rect(66, 40, 67, 42, K); pc.rect(70, 40, 71, 42, K)
    pc.poly([(54, 22), (50, 10), (56, 14)], H('#ffd23f'), H('#fff2a0'), H('#c8841a')); pc.poly([(66, 20), (72, 8), (70, 22)], H('#ffd23f'), H('#fff2a0'), H('#c8841a')); pc.disc(64, 30, 3, H('#7aefff'), H('#ffffff'), None, outline=False); pc.put(64, 30, K)
    pc.disc(56, 50, 4, H('#ffd23f'), H('#fff6a0'), H('#c8841a')); pc.rect(55, 52, 57, 56, H('#fff6a0')); pc.line(6, 36, 0, 52, H('#2a2428')); pc.disc(0, 54, 2, H('#f6f2ec'), None, None, outline=False)
    for (x, y) in ((8, 8), (62, 6), (30, 2), (20, 10)): pc.put(x, y, W_); pc.put(x + 1, y, H('#ffe27a'))
BOSS2 = {k: mk(72, 72, f) for k, f in (('slime_king', slime_king), ('eye_of_dread', eye_of_dread), ('elder_ent', elder_ent), ('pharaoh', pharaoh), ('frost_titan', frost_titan), ('bog_horror', bog_horror), ('magma_wyrm', magma_wyrm), ('lich_king', lich_king), ('void_horror', void_horror), ('clockwork_colossus', clockwork_colossus), ('celestial_guardian', celestial_guardian), ('cow_god', cow_god))}
# ---- shrine altar (32x40) in the boss's colour
def shrine(col):
    def f(pc):
        S = tri('#8a8aa0'); C = tri(col)
        pc.poly([(2, 39), (4, 32), (28, 32), (30, 39)], *S); pc.poly([(6, 32), (8, 26), (24, 26), (26, 32)], *S); pc.poly([(11, 26), (12, 12), (20, 12), (21, 26)], *tri('#a0a0b8'))
        pc.poly([(7, 12), (9, 8), (23, 8), (25, 12)], *S); pc.disc(16, 6, 5, *C); pc.disc(16, 6, 2, W_, None, None, outline=False)
        for y in (16, 21): pc.line(13, y, 19, y, C[0])
        for (x, y) in ((8, 35), (14, 36), (22, 35)): pc.put(x, y, C[1])
        pc.poly([(3, 31), (6, 24), (7, 31)], *C); pc.poly([(29, 31), (26, 24), (25, 31)], *C)
    return mk(32, 40, f)
SHRINE_COL = {'slime_king': '#4a8ee0', 'eye_of_dread': '#c0262d', 'elder_ent': '#3e8a2a', 'pharaoh': '#e8b43c', 'frost_titan': '#9bd8f0', 'bog_horror': '#8aaa3a', 'magma_wyrm': '#ff6a1a', 'lich_king': '#7a2aff', 'void_horror': '#b06aff', 'clockwork_colossus': '#c6a050', 'celestial_guardian': '#fff3a8', 'cow_god': '#ffd23f'}
SHRINES = {k: shrine(c) for k, c in SHRINE_COL.items()}
