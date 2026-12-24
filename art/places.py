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
