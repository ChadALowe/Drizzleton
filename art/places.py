"""The two places you can visit: a village (by taxi) and a seaside town (by plane).

Each is one 768-wide layer drawn over the town's sky. Buildings stand on G=168;
the player's feet are at 180, as in town.
"""
from lib import *
import math
import random

W, H, G = 768, 216, 168
THATCH = ('#7d5a34', '#9a7a42', '#b8944e', '#d8b866')


def thatch(l, x, y, w, h, seed):
    R = random.Random(seed)
    for j in range(h):
        inset = round((1 - j / h) ** 2 * w * .28)
        for i in range(inset, w - inset):
            k = 2 if (i + j * 3) % 7 > 2 else 1
            if j < 3: k = 3
            if R.random() < .08: k = 0
            l.px(x + i, y + j, THATCH[k])
    for i in range(0, w, 6):
        l.r(x + i, y + h, 4, 2, THATCH[1])


def cottage(l, x, w, wall, door_c, seed):
    top = G - 36
    render(l, x, top, w, 36, *wall)
    thatch(l, x - 5, top - 26, w + 10, 27, seed)
    chimney(l, x + w - 16, top - 36, 10, 16, RED, 2)
    door(l, x + w // 2 - 6, G - 22, 12, 22, door_c, 0)
    for wx in (x + 6, x + w - 18):
        sash(l, wx, G - 26, 12, 12, 1, seed=seed)
        l.r(wx - 1, G - 12, 14, 3, '#6e4a34')
        for i in range(wx, wx + 12, 3):
            l.r(i, G - 14, 2, 2, ['#c8313c', '#ffd24a', '#ff9ab0'][(i + seed) % 3])


def ground(l, x0, x1, top, edge, speck, seed):
    R = random.Random(seed)
    l.r(x0, G, x1 - x0, 18, top)
    l.r(x0, G, x1 - x0, 1, edge)
    for _ in range((x1 - x0) // 2):
        l.px(R.randrange(x0, x1), R.randrange(G + 2, G + 18), speck)


def village():
    l = L(W, H)
    # rolling hills, hedgerows and sheep behind everything
    for base, a, b, col, hedge_c in ((62, 16, 7, '#8ea3a0', '#7b918f'), (34, 11, 5, '#6d9468', '#557a55')):
        def top(x, base=base, a=a, b=b):
            return G - round(base + a * math.sin(x / 71 + base) + b * math.sin(x / 29))
        for x in range(W):
            l.r(x, top(x), 1, G - top(x), col)
            l.px(x, top(x), mix(col, '#ffe3bd', .45))
            if (x // 3) % 5:
                l.px(x, top(x) + 14 + round(4 * math.sin(x / 40)), hedge_c)
    R = random.Random(21)
    for _ in range(14):
        x, y = R.randrange(10, W - 10), G - R.randrange(14, 30)
        l.r(x, y, 6, 4, '#f4efe8'); l.r(x + 5, y - 1, 3, 3, '#3a3550'); l.r(x + 1, y + 4, 1, 2, '#3a3550'); l.r(x + 4, y + 4, 1, 2, '#3a3550')
    ground(l, 0, W, '#5f8547', '#9aae55', '#3a5f45', 1)
    # lane in front
    l.r(0, G + 18, W, H - G - 18, '#8b7a68')
    R = random.Random(2)
    for j in range(G + 19, H, 4):
        for i in range((j % 8), W, 9):
            l.r(i, j, 7, 3, R.choice(['#9a8a76', '#7e6e5e', '#a3937e']))
    l.r(0, G + 18, W, 2, '#6b5f66')
    for x, r, pal in ((96, 20, GRN), (292, 17, AUT), (398, 16, GRN), (588, 22, GRN), (756, 24, AUT)):
        tree(l, x, G, 62, r, r - 2, pal, seed=x)
    cottage(l, 112, 76, ('#f0e2cc', '#b59d98'), '#2f7f74', 3)
    cottage(l, 204, 70, ('#e8d0c0', '#a87f86'), '#8a2340', 7)
    # antiques shop
    x = 308
    brick(l, x, G - 56, 76, 56, STONE)
    roof(l, x - 3, G - 74, 82, 18, SLATE, 8, 8, 5)
    sash(l, x + 10, G - 50, 12, 13, 1, seed=2); sash(l, x + 52, G - 50, 12, 13, 0, seed=3)
    l.r(x + 3, G - 34, 70, 10, '#5a3a5c'); l.tc(x, 76, G - 32, 'BIBS AND BOBS', '#ffd98a', F5)
    glass(l, x + 6, G - 22, 42, 18, 1, 4)
    for i, c in enumerate(['#2b8f8c', '#c8313c', '#eab054']):
        l.r(x + 10 + i * 13, G - 12, 7, 8, c); l.r(x + 12 + i * 13, G - 15, 3, 3, c)
    door(l, x + 56, G - 22, 12, 22, '#6e4a34', 1)
    # pond and green
    l.el(424, G + 1, 100, 15, '#6b4a44'); l.el(427, G + 2, 94, 12, '#4f7fa0')
    for i in range(436, 512, 11):
        l.r(i, G + 6 + (i % 5), 6, 1, '#8fb0cb')
    for i in range(422, 432, 2):
        l.r(i, G - 5, 1, 9, '#3a5f45'); l.r(i, G - 7, 1, 3, '#6e4a34')
    # red phone box
    l.r(536, G - 34, 16, 34, '#b8323f'); l.r(535, G - 37, 18, 4, '#8a2340'); l.r(540, G - 36, 8, 2, '#f4efe8')
    for yy in range(G - 29, G - 6, 6):
        for xx in (539, 544):
            l.r(xx, yy, 4, 4, '#ffd98a')
    # allotments: shed and fence; the beds themselves are drawn by the game
    l.r(566, G - 30, 30, 30, '#8b6a48')
    for i in range(566, 596, 5):
        l.r(i, G - 30, 1, 30, '#6e4a34')
    l.poly([(562, G - 30), (581, G - 42), (600, G - 30)], '#525a72'); l.r(576, G - 18, 10, 18, '#4b3440')
    for i in range(604, 744, 10):
        l.r(i, G - 14, 2, 14, '#d6c5a4')
    l.r(604, G - 11, 140, 2, '#d6c5a4'); l.r(604, G - 5, 140, 2, '#d6c5a4')
    l.r(604, G + 8, 140, 10, '#6e4a34')
    # village sign
    l.r(70, G - 26, 2, 26, '#5a4038'); l.r(94, G - 26, 2, 26, '#5a4038')
    l.r(62, G - 38, 42, 15, '#f4efe8'); l.frame(62, G - 38, 42, 15, '#24415f')
    l.tc(62, 42, G - 36, 'LITTLE', '#24415f'); l.tc(62, 42, G - 30, 'PUDDLING', '#24415f')
    return l


def seaside():
    l = L(W, H)
    R = random.Random(9)
    # sea to the horizon
    top = 112
    l.r(0, top, W, G - top, '#3f6f96')
    for j in range(top, G):
        k = (j - top) / (G - top)
        l.r(0, j, W, 1, mix('#6f9ab8', '#2f5a7e', k))
    l.r(0, top, W, 1, '#c9dce6')
    for _ in range(420):
        i, j = R.randrange(W), R.randrange(top + 2, G)
        l.r(i, j, R.randrange(2, 7), 1, R.choice(['#8fb8d0', '#a9cfe0', '#4f7fa8']))
    # sailing boat
    l.poly([(470, 128), (470, 106), (486, 128)], '#f4efe8'); l.poly([(468, 128), (468, 112), (458, 128)], '#ee7a6a')
    l.poly([(454, 129), (490, 129), (484, 134), (460, 134)], '#6e4a34')
    # lighthouse on rocks
    for x, y, r in ((676, 134, 14), (694, 130, 17), (712, 136, 12)):
        l.el(x - r, y - r // 2, r * 2, r, '#6b6c7b'); l.el(x - r + 3, y - r // 2 + 1, r, r // 2, '#8b8aa5')
    for j in range(62):
        w = 8 + j // 10
        l.r(694 - w // 2, 66 + j, w, 1, '#f4efe8' if (j // 10) % 2 == 0 else '#c8313c')
    l.r(688, 58, 13, 9, '#2c3654'); l.r(690, 60, 9, 5, '#ffe27a'); l.poly([(686, 58), (694, 50), (703, 58)], '#c8313c')
    # promenade, sand and pier
    l.r(0, G, 420, 18, '#b6a58f'); l.r(0, G, 420, 1, '#d6c5a4')
    for i in range(0, 420, 16):
        l.r(i, G + 1, 1, 17, '#9a8a76')
    l.r(420, G, 200, H - G, '#e8cf98'); l.r(420, G, 200, 1, '#f6e4b8')
    for _ in range(260):
        l.px(R.randrange(420, 620), R.randrange(G + 2, H), R.choice(['#c9ab74', '#f6e4b8']))
    l.r(0, G + 18, 420, H - G - 18, '#d0b684')
    for _ in range(330):
        l.px(R.randrange(0, 420), R.randrange(G + 20, H), R.choice(['#a98f64', '#e8cf98', '#8b8aa5']))
    l.r(620, G, W - 620, H - G, '#3f6f96')
    for _ in range(90):
        l.r(R.randrange(620, W - 6), R.randrange(G + 16, H), 5, 1, '#8fb8d0')
    l.r(612, G, W - 612, 16, '#8b6a48'); l.r(612, G, W - 612, 2, '#b79a78'); l.r(612, G + 15, W - 612, 2, '#5a4038')
    for i in range(612, W, 8):
        l.r(i, G, 1, 15, '#6e4a34')
    for i in range(628, W, 28):
        l.r(i, G + 17, 4, H - G - 17, '#5a4038')
        l.ln((i + 4, G + 20), (i + 27, G + 36), '#5a4038')
    for i in range(616, W, 14):
        l.r(i, G - 12, 2, 12, '#f4efe8')
    l.r(616, G - 12, W - 616, 2, '#f4efe8')
    # railing along the prom
    for i in range(66, 420, 14):
        l.r(i, G - 11, 2, 11, '#e8e4e0')
    l.r(66, G - 11, 354, 2, '#e8e4e0')
    # little airstrip at the west end
    l.r(0, G + 2, 64, 10, '#6b6c7b')
    for i in range(4, 60, 12):
        l.r(i, G + 7, 7, 1, '#f4efe8')
    l.r(58, G - 30, 2, 30, '#8b8aa5'); l.poly([(60, G - 30), (74, G - 27), (60, G - 23)], '#e4872e'); l.r(64, G - 29, 4, 5, '#f4efe8')
    # beach huts
    for n, c in enumerate(['#ee7a6a', '#2b9f9a', '#ffd24a', '#5a7ac8', '#8fbf6a']):
        x = 84 + n * 33
        l.r(x, G - 32, 28, 32, c)
        for i in range(x, x + 28, 5):
            l.r(i, G - 32, 1, 32, mix(c, INK, .2))
        l.poly([(x - 2, G - 32), (x + 14, G - 46), (x + 30, G - 32)], '#f4efe8')
        l.poly([(x + 4, G - 34), (x + 14, G - 43), (x + 24, G - 34)], mix(c, '#ffffff', .35))
        l.r(x + 8, G - 22, 12, 22, '#f4efe8'); l.r(x + 13, G - 22, 1, 22, c); l.px(x + 11, G - 11, INK)
    # gift shop
    x = 266
    render(l, x, G - 52, 72, 52, '#cfe0e8', '#8fa8b8')
    roof(l, x - 3, G - 68, 78, 16, SLATE, 10, 10, 8)
    l.r(x + 3, G - 42, 66, 11, '#24609a'); l.tc(x, 72, G - 40, 'SHELLS', '#ffffff', F5)
    for i in range(x + 3, x + 69):
        c = '#f4efe8' if (i - x) // 5 % 2 else '#24609a'
        l.r(i, G - 31, 1, 6, c)
    glass(l, x + 6, G - 23, 40, 19, 1, 3)
    for i, c in enumerate(['#ffd0c0', '#ee7a6a', '#f4efe8']):
        l.el(x + 9 + i * 12, G - 12, 9, 8, c)
    door(l, x + 52, G - 22, 12, 22, '#2b9f9a', 1)
    # ice cream kiosk
    l.r(368, G - 30, 42, 30, '#f4efe8'); l.r(373, G - 24, 32, 12, '#2c3654')
    for i in range(365, 413):
        c = '#ff9ab0' if (i // 6) % 2 else '#fff4d8'
        l.r(i, G - 38, 1, 8, c)
        if i % 6 in (1, 2, 3, 4):
            l.px(i, G - 30, c)
    l.poly([(383, G - 39), (395, G - 39), (389, G - 46)], '#d8a24a'); l.el(382, G - 56, 14, 12, '#ff9ab0')
    return l


CW = 1152


def shopfront(l, x, w, wall, shade, sign, ink, name, floors, window, door_c, seed):
    """A city shop: flats above, a lit sign, a big window and a door on the right."""
    top = G - 46 - floors * 24
    render(l, x, top, w, G - top, wall, shade)
    l.r(x - 1, top - 4, w + 2, 4, mix(shade, INK, .25))
    R = random.Random(seed)
    for f in range(floors):
        for i in range(x + 8, x + w - 14, 24):
            sash(l, i, top + 6 + f * 24, 12, 14, int(R.random() < .55), seed=R.randrange(99))
    l.r(x + 2, G - 46, w - 4, 13, sign)
    l.r(x + 2, G - 46, w - 4, 1, mix(sign, '#ffffff', .4))
    l.tc(x, w, G - 43, name, ink, F5)
    glass(l, x + 6, G - 30, w - 32, 27, 1, 4)
    window(l, x + 6, G - 30, w - 32)
    l.r(x + 4, G - 3, w - 28, 3, mix(shade, INK, .3))
    door(l, x + w - 20, G - 28, 14, 28, door_c, 1)


def city():
    l = L(CW, H)
    R = random.Random(31)
    # towers behind, getting paler with distance
    for col, lit, lo, hi, step in (('#8d8fb0', '#f6dfae', 70, 118, 46), ('#646790', '#ffd98a', 46, 96, 58)):
        x = -10
        while x < CW:
            w, h = R.randrange(24, step), R.randrange(lo, hi)
            l.r(x, G - h - 20, w, h + 20, col)
            l.r(x, G - h - 20, w, 1, mix(col, '#ffffff', .3))
            if R.random() < .3:
                l.r(x + w // 2, G - h - 30, 1, 10, col)
                l.px(x + w // 2, G - h - 31, '#ff6a6a')
            for yy in range(G - h - 16, G - 30, 7):
                for xx in range(x + 3, x + w - 3, 5):
                    if R.random() < .22:
                        l.r(xx, yy, 2, 3, lit)
            x += w + R.randrange(2, 12)
    # pavement, kerb and road
    l.r(0, G, CW, 18, '#9a96a6')
    l.r(0, G, CW, 1, '#c2bfca')
    for i in range(0, CW, 22):
        l.r(i, G + 1, 1, 17, '#86829a')
    l.r(0, G + 18, CW, 3, '#d6d2dc')
    l.r(0, G + 21, CW, H - G - 21, '#3a3550')
    for i in range(6, CW, 34):
        l.r(i, G + 33, 16, 2, '#e8e4e0')
    # station: brick front, three arches and a clock
    brick(l, 0, G - 84, 138, 84, RED)
    l.r(0, G - 88, 138, 5, '#d6c5a4')
    l.poly([(30, G - 88), (69, G - 108), (108, G - 88)], '#a04f43')
    l.ln((30, G - 89), (69, G - 109), '#d6c5a4'); l.ln((69, G - 109), (108, G - 89), '#d6c5a4')
    l.el(61, G - 104, 17, 17, '#d6c5a4'); l.el(63, G - 102, 13, 13, '#f4efe8')
    l.r(69, G - 100, 1, 5, INK); l.r(69, G - 96, 4, 1, INK)
    l.r(20, G - 76, 98, 13, '#24415f'); l.tc(20, 98, G - 73, 'POURINGHAM', '#ffffff', F5)
    for ax in (8, 52, 96):
        l.d.ellipse([ax, G - 58, ax + 34, G - 24], fill=C('#d6c5a4'))
        l.r(ax, G - 41, 35, 41, '#d6c5a4')
        l.d.ellipse([ax + 3, G - 55, ax + 31, G - 27], fill=C('#2a2540'))
        l.r(ax + 3, G - 41, 29, 41, '#2a2540')
        for i in range(ax + 8, ax + 30, 9):
            l.r(i, G - 36, 3, 3, '#ffd98a')

    def mannequins(l, x, y, w):
        for i, c in enumerate(('#c8414b', '#2b9f9a', '#8a4a78')):
            a = x + 10 + i * (w // 3)
            l.el(a + 1, y + 4, 5, 5, '#f4efe8'); l.poly([(a, y + 9), (a + 7, y + 9), (a + 10, y + 24), (a - 3, y + 24)], c)

    def furniture_(l, x, y, w):
        l.r(x + 6, y + 16, 30, 8, '#3f7a68'); l.r(x + 8, y + 11, 26, 6, '#4f937e')
        l.r(x + 52, y + 6, 2, 19, '#5a4038'); l.poly([(x + 47, y + 6), (x + 59, y + 6), (x + 56, y + 1), (x + 50, y + 1)], '#ffd24a')
        l.r(x + 70, y + 14, 26, 11, '#2a2236'); l.r(x + 70, y + 12, 26, 2, '#f4efe8')
        for i in range(x + 72, x + 95, 3):
            l.px(i, y + 13, INK)

    def vinyl(l, x, y, w):
        for i in range(x + 5, x + w - 18, 22):
            l.el(i, y + 5, 18, 18, '#1d1a2e'); l.el(i + 5, y + 10, 8, 8, ['#c8313c', '#ffd24a', '#2b9f9a', '#e86aa8'][(i // 22) % 4]); l.px(i + 9, y + 14, INK)

    def pets(l, x, y, w):
        for i, c in enumerate(('#c9925a', '#f4efe8', '#6b4a44')):
            a = x + 8 + i * (w // 3)
            l.el(a, y + 14, 13, 9, c); l.el(a + 6, y + 8, 9, 9, c); l.r(a + 6, y + 8, 2, 5, mix(c, INK, .3)); l.px(a + 12, y + 12, INK)
        l.r(x, y + 23, w, 2, '#8b6a48')

    def bowls(l, x, y, w):
        for i in range(x + 8, x + w - 14, 24):
            l.poly([(i, y + 15), (i + 16, y + 15), (i + 12, y + 23), (i + 4, y + 23)], '#c8313c'); l.r(i + 1, y + 14, 14, 2, '#ffe27a')
            for k in (4, 9):
                l.r(i + k, y + 6, 1, 3, '#ffffff'); l.r(i + k + 1, y + 9, 1, 3, '#ffffff')
        for i in range(x + 6, x + w - 4, 18):
            l.r(i, y, 1, 3, '#5a4038'); l.el(i - 3, y + 3, 7, 8, '#ee6a55')

    def claws(l, x, y, w):
        for i in range(x + 4, x + w - 30, 34):
            l.r(i, y + 2, 28, 25, '#2f3349'); l.r(i + 2, y + 4, 24, 15, '#9fd4e8')
            l.r(i + 13, y + 4, 1, 5, '#8b8aa5'); l.r(i + 10, y + 9, 7, 1, '#8b8aa5')
            for k, c in enumerate(('#c9925a', '#ffd24a', '#ff9ab0')):
                l.el(i + 3 + k * 7, y + 13, 8, 7, c)
            l.r(i + 9, y + 22, 10, 3, '#c8313c')

    # the shops, in the order you walk past them
    shopfront(l, 150, 156, '#e8dcc0', '#b5a58c', '#5a3a5c', '#ffd98a', 'HARTLEYS', 3, furniture_, '#6e4a34', 1)
    shopfront(l, 322, 118, '#cf8fa0', '#9a6478', '#2a2236', '#ff9ab0', 'STITCH', 2, mannequins, '#8a2340', 2)
    shopfront(l, 456, 118, '#7a8ac0', '#54608e', '#c8313c', '#ffffff', 'GROOVE', 3, vinyl, '#2a2236', 3)
    shopfront(l, 590, 118, '#a8c89a', '#739468', '#e4872e', '#ffffff', 'PAWS', 1, pets, '#2b7f8c', 4)
    shopfront(l, 724, 118, '#c0574a', '#8a3a34', '#1d1a2e', '#ff6a6a', 'NOODLES', 2, bowls, '#2f3349', 5)
    shopfront(l, 858, 138, '#4a4272', '#2f2a50', '#0f0c22', '#6af0e0', 'ARCADE', 3, claws, '#8a4a78', 6)
    # a little park at the far end
    l.r(1010, G - 2, 142, 2, '#5f8547')
    for x, r, pal in ((1040, 19, GRN), (1100, 22, AUT), (1140, 15, GRN)):
        tree(l, x, G, 60, r, r - 2, pal, seed=x)
    l.r(1062, G - 9, 26, 3, '#8b6a48'); l.r(1062, G - 15, 26, 3, '#8b6a48'); l.r(1064, G - 6, 2, 6, INK); l.r(1084, G - 6, 2, 6, INK)
    # street lamps and banners
    for x in (144, 448, 716, 1004):
        l.r(x, G - 52, 2, 52, '#2a2236'); l.r(x - 4, G - 54, 10, 3, '#2a2236'); l.r(x - 3, G - 51, 8, 4, '#ffe8a8')
    return l
