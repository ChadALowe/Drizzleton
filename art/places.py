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


def cobbles(l, y0, base, shades, seed):
    R = random.Random(seed)
    l.r(0, y0, W, H - y0, base)
    for j in range(y0 + 1, H, 4):
        for i in range(j % 8, W, 9):
            l.r(i, j, 7, 3, R.choice(shades))


def airport():
    """The terminal. The windows are left empty so the game can fly planes past them."""
    l = L(W, H)
    l.r(0, 30, W, G - 30, '#d9d6e0')
    l.r(0, 30, W, 8, '#4a4662')
    for x in range(20, W, 64):
        l.r(x, 38, 14, 3, '#fff6cf')
    # windows onto the runway
    for x in range(70, W - 70, 112):
        for j in range(62, 138):
            for i in range(x, x + 104):
                l.p[i, j] = (0, 0, 0, 0)
        l.frame(x - 2, 60, 108, 80, '#6b6c7b')
        l.r(x + 51, 62, 2, 76, '#8b8aa5')
        l.r(x, 98, 104, 1, '#8b8aa5')
    l.r(0, G - 6, W, 6, '#8b8aa5')
    # polished floor
    l.r(0, G, W, H - G, '#b9b4c4')
    for i in range(0, W, 32):
        l.r(i, G, 1, H - G, '#a39db0')
    for j in (G + 14, G + 32):
        l.r(0, j, W, 1, '#a39db0')
    for i in range(10, W, 41):
        l.ln((i, G + 6), (i + 8, G + 2), '#e8e4f0')
    # sliding doors and the way back to the bus
    l.r(8, G - 60, 52, 60, '#2a2540'); l.r(10, G - 58, 23, 58, '#9fd4e8'); l.r(35, G - 58, 23, 58, '#9fd4e8')
    l.ln((14, G - 20), (26, G - 50), '#ffffff'); l.ln((39, G - 20), (51, G - 50), '#ffffff')
    l.r(8, G - 70, 52, 10, '#24415f'); l.tc(8, 52, G - 68, 'WAY OUT', '#ffffff')
    # departures board
    l.r(148, 44, 110, 44, '#1d1a2e'); l.tc(148, 110, 47, 'DEPARTURES', '#ffd24a', F5)
    for k, (city, when, col) in enumerate((('PARIS', '10 40', '#9af07a'), ('VENICE', '12 15', '#9af07a'), ('KYOTO', '21 00', '#ffb24a'))):
        l.t(156, 60 + k * 9, city, '#f4efe8'); l.t(226, 60 + k * 9, when, col)
    # check-in desk
    l.r(166, G - 24, 74, 24, '#c8414b'); l.r(164, G - 27, 78, 4, '#f4efe8'); l.tc(166, 74, G - 16, 'CHECK IN', '#ffffff', F5)
    l.r(214, G - 40, 16, 12, '#2a2540'); l.r(216, G - 38, 12, 8, '#6af0e0')
    # queue posts
    for x in (262, 290, 318):
        l.r(x, G - 16, 2, 16, '#8b8aa5'); l.r(x - 1, G - 18, 4, 3, '#d8a21f')
    l.r(264, G - 14, 54, 2, '#c8313c')
    # duty free
    l.r(362, G - 56, 96, 56, '#5a3a5c'); l.r(362, G - 68, 96, 12, '#1d1a2e'); l.tc(362, 96, G - 65, 'DUTY FREE', '#ffd98a', F5)
    l.r(368, G - 50, 58, 46, '#ffe9b0')
    for y in (G - 36, G - 22, G - 8):
        l.r(368, y, 58, 2, '#8b6a48')
        for i in range(372, 422, 9):
            l.r(i, y - 9, 5, 9, ['#2b9f9a', '#c8414b', '#eab054', '#8a4a78'][(i + y) % 4]); l.r(i + 1, y - 11, 3, 2, '#d6c5a4')
    # benches and suitcases
    for x in (500, 572):
        l.r(x, G - 12, 48, 4, '#3a5f7e'); l.r(x, G - 22, 48, 6, '#4a7294'); l.r(x + 3, G - 8, 3, 8, '#2a2540'); l.r(x + 42, G - 8, 3, 8, '#2a2540')
    for x, c, h in ((552, '#c8414b', 16), (624, '#3f7e55', 13), (636, '#eab054', 10)):
        l.r(x, G - h, 10, h - 2, c); l.r(x + 3, G - h - 4, 4, 4, '#2a2540'); l.px(x + 2, G - 1, INK); l.px(x + 7, G - 1, INK)
    # the gate
    l.r(700, G - 62, 56, 62, '#2a2540'); l.r(704, G - 58, 48, 58, '#6f93b8'); l.r(727, G - 58, 2, 58, '#2a2540')
    l.r(694, G - 76, 68, 13, '#ffd24a'); l.tc(694, 68, G - 73, 'GATE 4', '#1d1a2e', F5)
    return l


def haussmann(l, x, w, seed):
    R = random.Random(seed)
    top = G - R.randrange(78, 92)
    render(l, x, top, w, G - top, '#e8dcc0', '#b5a58c')
    roof(l, x - 2, top - 16, w + 4, 16, SLATE, 8, 8, seed)
    for i in range(x + 7, x + w - 10, 17):
        l.r(i + 1, top - 10, 6, 7, '#d6c5a4'); l.r(i + 2, top - 9, 4, 5, '#ffd98a')
    for y in range(top + 8, G - 34, 20):
        for i in range(x + 6, x + w - 10, 17):
            sash(l, i, y, 8, 13, int(R.random() < .5), seed=R.randrange(99))
            l.r(i - 2, y + 14, 12, 1, INK)
            for k in range(i - 2, i + 11, 3):
                l.r(k, y + 11, 1, 3, INK)


def paris():
    l = L(W, H)
    for x, w, s in ((0, 108, 41), (112, 116, 42), (236, 104, 43), (520, 74, 44)):
        haussmann(l, x, w, s)
    # the tower
    cx = 430
    for y in range(18, G):
        k = (y - 18) / (G - 18)
        half = 2 + round(46 * k ** 2.2)
        leg = 2 + round(9 * k)
        for side in (-1, 1):
            l.r(cx + side * half - (leg if side > 0 else 0), y, leg, 1, '#6e4f48')
        if y % 7 == 0 and half > leg:
            l.r(cx - half, y, half * 2, 1, '#8b6a5e')
        if half > 8 and y < 140:
            l.px(cx - half + (y * 3) % (half * 2), y, '#8b6a5e')
    for y, extra in ((60, 3), (104, 4), (138, 5)):
        half = 2 + round(46 * ((y - 18) / (G - 18)) ** 2.2) + extra
        l.r(cx - half, y, half * 2, 5, '#5a3f3a'); l.r(cx - half, y, half * 2, 1, '#b08a70')
    l.d.arc([cx - 30, 128, cx + 30, 196], 190, 350, fill=C('#6e4f48'), width=3)
    l.r(cx, 6, 1, 14, '#6e4f48'); l.px(cx, 5, '#ff6a6a')
    # pavement
    cobbles(l, G, '#a89c90', ['#b6a99c', '#958a80', '#c0b4a6'], 3)
    l.r(0, G, W, 1, '#d6cdc0')
    # cafe
    l.r(126, G - 34, 88, 34, '#3f6e55'); glass(l, 132, G - 24, 52, 22, 1, 4); door(l, 192, G - 24, 14, 24, '#2f5340', 1)
    l.tc(126, 88, G - 32, 'CAFE', '#ffd98a', F5)
    for i in range(122, 219):
        c = '#f4efe8' if (i // 7) % 2 else '#c8313c'
        l.r(i, G - 44, 1, 9, c)
        if i % 7 < 5:
            l.px(i, G - 35, c)
    for x in (108, 222):
        l.r(x, G - 12, 14, 2, '#8b8aa5'); l.r(x + 6, G - 10, 2, 10, '#8b8aa5')
    # souvenir stall
    l.r(272, G - 30, 56, 30, '#24415f'); l.r(276, G - 24, 48, 14, '#ffe9b0')
    for i, c in enumerate(('#c8313c', '#eab054', '#2b9f9a', '#8a4a78', '#c8313c')):
        l.poly([(280 + i * 9, G - 11), (283 + i * 9, G - 22), (286 + i * 9, G - 11)], c)
    l.poly([(266, G - 30), (300, G - 46), (334, G - 30)], '#c8313c'); l.poly([(286, G - 36), (300, G - 46), (314, G - 36)], '#f4efe8')
    # carousel: roof and floor, the game spins the horses
    l.r(604, G - 6, 112, 6, '#8a2340'); l.r(604, G - 6, 112, 1, '#ffd24a')
    l.r(658, G - 56, 4, 50, '#d8a21f')
    l.r(600, G - 62, 120, 7, '#f4efe8')
    for i in range(600, 720, 10):
        l.poly([(i, G - 55), (i + 10, G - 55), (i + 5, G - 50)], '#c8313c' if (i // 10) % 2 else '#24609a')
    for k in range(12):
        l.poly([(600 + k * 10, G - 62), (610 + k * 10, G - 62), (660, G - 88)], '#c8313c' if k % 2 else '#f4efe8')
    l.r(659, G - 96, 2, 9, '#d8a21f'); l.poly([(661, G - 96), (672, G - 93), (661, G - 90)], '#ffd24a')
    for x in (100, 362, 498, 744):
        tree(l, x, G, 52, 14, 12, AUT if x % 2 else GRN, seed=x)
    for x in (246, 384, 476):
        l.r(x, G - 46, 2, 46, '#2a2236'); l.r(x - 4, G - 50, 10, 4, '#2a2236'); l.r(x - 3, G - 46, 8, 5, '#ffe8a8')
    return l


def palazzo(l, x, w, wall, shade, seed):
    R = random.Random(seed)
    top = G - R.randrange(74, 100)
    render(l, x, top, w, G - top, wall, shade)
    l.r(x - 2, top - 3, w + 4, 4, '#d6c5a4')
    for y in range(top + 9, G - 26, 24):
        for i in range(x + 8, x + w - 12, 18):
            lit = int(R.random() < .45)
            l.d.ellipse([i - 1, y - 4, i + 9, y + 6], fill=C('#efe6d8'))
            l.r(i - 1, y + 1, 11, 16, '#efe6d8')
            l.d.ellipse([i, y - 3, i + 8, y + 5], fill=C('#ffd98a' if lit else '#33405f'))
            glass(l, i, y + 1, 9, 15, lit, R.randrange(99))
            l.r(i - 3, y + 2, 2, 14, '#3f6e55'); l.r(i + 10, y + 2, 2, 14, '#3f6e55')
    door(l, x + w // 2 - 6, G - 24, 12, 24, '#5a4038', 1)


def venice():
    l = L(W, H)
    x = 0
    for i, (w, wall, shade) in enumerate(((104, '#e0a37e', '#a86c58'), (112, '#e8d0a0', '#b59a70'), (118, '#c8707a', '#8a4450'),
                                          (60, '#d8b57e', '#9a7a57'), (60, '#cf8fa0', '#9a6478'), (112, '#e8c088', '#b08a5a'), (96, '#d98a68', '#9a5a44'), (106, '#e8dcc0', '#b5a58c'))):
        if not 340 <= x < 500:
            palazzo(l, x, w, wall, shade, 50 + i)
        x += w
    # a dome behind the bridge, then the bridge
    l.d.pieslice([396, 66, 466, 136], 180, 360, fill=C('#7fa8a0')); l.r(428, 54, 6, 14, '#d6c5a4'); l.px(431, 52, '#ffd24a')
    l.r(400, 101, 62, G - 101, '#d6c5a4')
    for i in range(408, 456, 14):
        l.r(i, 112, 8, 20, '#5a5060')
    for i in range(350, 512):
        rise = round(34 * math.sin((i - 350) / 161 * math.pi))
        l.r(i, G - rise - 6, 1, rise + 6, '#c9c0b4'); l.r(i, G - rise - 8, 1, 3, '#efe6d8')
        if i % 8 < 2 and rise > 6:
            l.r(i, G - rise - 16, 1, 8, '#efe6d8')
        if rise > 6:
            l.px(i, G - rise - 17, '#efe6d8')
    l.d.pieslice([386, G - 26, 476, G + 26], 180, 360, fill=C('#3a5f7e'))
    # quay
    l.r(0, G, W, 19, '#b6a58f'); l.r(0, G, W, 1, '#d6c5a4'); l.r(0, G + 17, W, 2, '#7e6e5e')
    for i in range(0, W, 18):
        l.r(i, G + 1, 1, 16, '#9a8a76')
    # canal
    R = random.Random(8)
    l.r(0, G + 19, W, H - G - 19, '#3f7a86')
    for _ in range(260):
        l.r(R.randrange(W - 8), R.randrange(G + 21, H), R.randrange(3, 9), 1, R.choice(['#6aa8b0', '#2f5f6e', '#9fd4d0']))
    # gelato cart and mask shop
    l.r(150, G - 22, 40, 18, '#f4efe8'); l.el(152, G - 8, 9, 9, INK); l.el(179, G - 8, 9, 9, INK)
    for i, c in enumerate(('#ff9ab0', '#c9e08a', '#8d5a3e')):
        l.el(156 + i * 10, G - 27, 9, 8, c)
    for i in range(146, 194):
        l.r(i, G - 46, 1, 8, '#2b9f9a' if (i // 6) % 2 else '#f4efe8')
    l.r(148, G - 38, 2, 16, '#8b8aa5'); l.r(190, G - 38, 2, 16, '#8b8aa5')
    l.r(266, G - 38, 70, 38, '#5a3a5c'); glass(l, 272, G - 28, 40, 24, 1, 4); door(l, 318, G - 26, 12, 26, '#2a2236', 1)
    l.tc(266, 70, G - 36, 'MASKS', '#ffd98a', F5)
    for i, c in enumerate(('#f4efe8', '#d8a21f', '#c8313c')):
        l.el(275 + i * 12, G - 20, 9, 11, c); l.px(277 + i * 12, G - 16, INK); l.px(281 + i * 12, G - 16, INK)
    # striped mooring poles
    for x in (560, 586, 660, 690, 40):
        for j in range(G - 12, H - 6):
            l.r(x, j, 3, 1, '#f4efe8' if (j // 4) % 2 else '#c8313c')
        l.r(x - 1, G - 15, 5, 4, '#d8a21f')
    return l


def kyoto():
    l = L(W, H)
    # the mountain
    l.poly([(150, G), (318, 58), (338, 52), (366, 52), (386, 58), (560, G)], '#7a8ac0')
    l.poly([(291, 76), (318, 58), (338, 52), (366, 52), (386, 58), (413, 76), (398, 72), (388, 86), (372, 72), (356, 90), (340, 72), (324, 84), (312, 72)], '#f4f8ff')
    for base, col in ((34, '#8fb08a'), (18, '#5f8a5c')):
        for x in range(W):
            h = round(base + 7 * math.sin(x / 47 + base) + 3 * math.sin(x / 17))
            l.r(x, G - h, 1, h, col)
    # ground and stone path
    l.r(0, G, W, H - G, '#8a9a5a'); l.r(0, G, W, 1, '#aabc70')
    l.r(0, G + 6, W, 20, '#b6a58f')
    for i in range(0, W, 26):
        l.r(i, G + 6, 1, 20, '#8b7d78')
    l.r(0, G + 16, W, 1, '#8b7d78')
    R = random.Random(12)
    for _ in range(260):
        l.px(R.randrange(W), R.randrange(G + 28, H), R.choice(['#aabc70', '#6e7e46', '#ffc0d0']))
    # ramen stall and shop, wooden fronts
    for x, w, sign, curtain in ((128, 84, 'RAMEN', '#c8313c'), (262, 84, 'SHOP', '#24415f')):
        l.r(x, G - 40, w, 40, '#6e4a34')
        for i in range(x + 4, x + w, 8):
            l.r(i, G - 40, 1, 40, '#5a4038')
        l.poly([(x - 8, G - 40), (x + 6, G - 56), (x + w - 6, G - 56), (x + w + 8, G - 40)], '#2f3349')
        l.r(x - 8, G - 41, w + 16, 2, '#525a72')
        l.tc(x, w, G - 52, sign, '#f4efe8', F5)
        l.r(x + 8, G - 30, w - 16, 26, '#ffe9b0')
        for i in range(x + 8, x + w - 12, 14):
            l.r(i, G - 30, 12, 9, curtain)
    for x in (122, 218, 256, 352):
        l.r(x, G - 36, 1, 5, INK); l.el(x - 4, G - 31, 9, 11, '#ee6a55'); l.r(x - 2, G - 32, 5, 1, INK); l.r(x - 2, G - 21, 5, 1, INK)
    # torii gate
    for x in (420, 476):
        l.r(x, G - 60, 6, 60, '#c8413a'); l.r(x, G - 60, 2, 60, '#ee6a55'); l.r(x - 1, G - 5, 8, 5, INK)
    l.r(406, G - 70, 90, 6, '#c8413a'); l.r(402, G - 76, 98, 6, '#2a2236'); l.r(416, G - 54, 70, 5, '#c8413a'); l.r(448, G - 64, 7, 10, '#2a2236')
    # shrine
    l.r(622, G - 30, 60, 30, '#c8413a'); l.r(636, G - 24, 32, 24, '#4b3440'); l.r(640, G - 8, 24, 8, '#6e4a34')
    for y, w in ((G - 46, 80), (G - 64, 60), (G - 80, 42)):
        l.poly([(652 - w // 2 - 6, y + 16), (652 - w // 4, y + 4), (652 + w // 4, y + 4), (652 + w // 2 + 6, y + 16)], '#2f3349')
        l.r(652 - w // 2 - 6, y + 15, w + 12, 2, '#525a72')
        if y < G - 46:
            l.r(640, y + 17, 24, 3, '#c8413a')
    l.r(651, G - 92, 2, 16, '#d8a21f')
    # cherry trees
    for x, r in ((70, 22), (236, 17), (384, 20), (556, 25), (734, 21)):
        tree(l, x, G, 66, r, r - 3, ('#8a4a62', '#d878a0', '#f4a0c0', '#ffd0e0'), seed=x)
    return l
