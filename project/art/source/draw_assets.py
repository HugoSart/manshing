"""Editable pixel-art source. Run with Python and Pillow to export the native sheets."""
from pathlib import Path
import json

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1] / "assets"
INK = "#142131"
FOAM = "#F5F8EB"
SKY = "#A9DFEE"
SAND = "#F6D493"
SAND_SHADE = "#D7AA68"
ASPHALT = "#5C6770"
SURFACE = "#398F94"
WATER = "#175760"
DEEP = "#103944"
FLOOR = "#22525A"
MINT = "#80DCBD"
CORAL = "#F77F70"
AMBER = "#FFD17A"
TIMBER = "#884F3E"
PEARL = "#E0CBFF"
MUTED = "#AABAC6"
ATLAS = {}


class Cel:
    def __init__(self, size):
        self.image = Image.new("RGBA", size)
        self.draw = ImageDraw.Draw(self.image)

    def poly(self, points, fill, edge=None):
        self.draw.polygon(points, fill=fill, outline=edge)

    def rect(self, box, fill, edge=None):
        self.draw.rectangle(box, fill=fill, outline=edge)

    def line(self, points, fill, width=1):
        self.draw.line(points, fill=fill, width=width)

    def dot(self, point, fill):
        self.draw.point(point, fill=fill)


def export(group, name, frames, pivot, durations=None, loop=False, sockets=None, **details):
    width, height = frames[0].image.size
    strip = Image.new("RGBA", (width * len(frames), height))
    for i, frame in enumerate(frames):
        strip.alpha_composite(frame.image, (i * width, 0))
    path = ROOT / group / f"{name}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    strip.save(path, optimize=True)
    ATLAS[f"{group}/{name}"] = {
        "png": path.relative_to(ROOT).as_posix(),
        "cell": [width, height],
        "frames": len(frames),
        "pivot": pivot,
        "frame_ms": durations,
        "loop": loop,
        **({"sockets": sockets} if sockets else {}),
        **details,
    }


def player(mode, i):
    c = Cel((28, 20))
    nose, center = (21, 10) if mode == "tug" and not i else (25, 9)
    tail = [7, 10, 12, 10][i % 4]
    if mode == "air_flop":
        tail = [5, 13][i]
    c.poly([(9, 9), (2, tail - 4), (3, tail), (2, tail + 4), (10, 12)], "#53A99C", INK)
    c.line([(3, tail - 3), (8, 9)], MINT)
    c.poly([(7, 9), (10, 5), (15, 3), (21, 4), (nose, center - 2),
            (nose, center + 3), (21, 14), (16, 16), (10, 14)], MINT, INK)
    c.poly([(8, 11), (13, 13), (21, 13), (nose, center + 3), (16, 16), (10, 14)], "#428D87")
    c.line([(10, 6), (15, 4), (20, 5)], "#AFEDD2")
    c.poly([(12, 10), (16, 11), (13, 14)], "#57AD99", "#36766F")
    eye = nose - 6
    c.rect((eye, center - 4, eye + 4, center), FOAM, INK)
    c.rect((eye + 2, center - 3, eye + 3, center - 1), INK)
    c.dot((nose - 1, center + 2), INK)
    return c, {"mouth": [nose, center + 2], "tow": [2, tail], "balloon": [16, 4]}


def keeper(mode, i):
    c = Cel((30, 28))
    c.poly([(4, 13), (6, 8), (13, 5), (20, 6), (26, 11), (27, 21),
            (24, 25), (8, 25), (2, 21)], "#76BBA6", INK)
    c.poly([(3, 20), (12, 22), (23, 19), (27, 21), (24, 25), (8, 25)], "#43867C")
    c.poly([(5, 8), (8, 3), (19, 2), (23, 6), (25, 8), (18, 10), (5, 10)], FOAM, INK)
    c.rect((6, 8, 23, 9), "#3A5866")
    c.rect((12, 7, 14, 9), PEARL)
    if mode == "idle" and i:
        c.line([(7, 14), (12, 15), (15, 14)], INK)
    else:
        c.poly([(6, 13), (15, 13), (13, 17), (8, 17)], FOAM, INK)
        c.rect((8, 14, 13, 15), "#5B9F8D")
        c.dot((10, 16), INK)
    c.line([(4, 20), (9, 20), (11, 21)], INK)
    tip = [(3, 24), (6, 16), (9, 23)][i] if mode == "stamp" else (9, 23)
    c.poly([(15, 18), tip, (13, 24), (19, 21)], "#9DD4AC", INK)
    return c, {"register": [3, 24], "fin_tip": list(tip)}


# Joint destinations are relative to a common torso-centered pivot.
POSES = {
    "walk": [(-6, 14, 6, 14, 6, 1, -5, 4), (-1, 14, 4, 11, 5, 3, -4, 2),
             (5, 14, -6, 14, -4, 4, 6, 0), (2, 11, -3, 14, -4, 2, 5, 4)],
    "double_take": [(-4, 14, 4, 14, 5, 4, -5, 4), (-4, 14, 4, 14, 2, -4, -7, 2),
                    (-4, 14, 4, 14, 7, -6, -7, 2)],
    "reach": [(-5, 14, 5, 14, 8, 2, -6, 3), (-6, 14, 6, 14, 11, 5, -6, 5)],
    "slip": [(-6, 14, 6, 14, 9, 3, -7, 4), (-4, 14, 4, 14, 4, 4, -5, 5)],
    "launch": [(-9, 9, -4, 13, 12, -6, 8, -9)],
    "tumble": [(-8, 12, 9, 8, 10, -6, -8, -8), (-8, 7, 6, 12, 8, 1, -10, -5)],
    "settle": [(-9, 8, 9, 8, 8, 3, -8, 3)] * 2,
    "carry": [(-9, 10, 6, 11, 8, 1, -7, 3)],
    "step_out": [(-5, 10, 5, 8, 7, -1, -5, 2), (-6, 14, 3, 11, 6, 0, -6, 2),
                 (-4, 14, 7, 14, 5, 4, -5, 3)],
}
BEACH_TIMING = {
    "walk": ([100] * 4, True), "double_take": ([80] * 3, False),
    "reach": ([80] * 2, False), "slip": ([100] * 2, False),
    "launch": ([100], False), "tumble": ([100] * 2, True),
    "settle": ([2300, 100], True), "carry": (None, False),
    "step_out": ([100] * 3, False),
}
SKINS = [
    ("#F7C29C", "#C58069", "#664035"),
    ("#C88861", "#965845", "#392936"),
    ("#925746", "#693D39", "#272231"),
]


def beachgoer(clip, frame, build, tone):
    base, shade, hair = SKINS[tone]
    span = 3 + build
    lx, ly, rx, ry, hx, hy, bx, by = POSES[clip][frame]
    resting = clip == "settle"
    head_dx = 2 if clip == "reach" else (-1 if clip == "slip" else 0)
    head_y = 18 if resting else 14 - build
    face = (21 + head_dx, head_y)
    body, front, bikini, shorts, glasses, watch, chain = [Cel((40, 40)) for _ in range(7)]

    def limb(layer, start, end, color):
        layer.line([start, end], INK, 4)
        layer.line([start, end], color, 2)
        layer.dot(end, base)

    limb(body, (18, 25), (20 + lx, 20 + ly), shade)
    limb(body, (22, 25), (20 + rx, 20 + ry), base)
    limb(body, (18, 20), (20 + bx, 20 + by), shade)
    body.line([(20 + lx, 21 + ly), (22 + lx, 21 + ly)], INK)
    body.line([(20 + rx, 21 + ry), (22 + rx, 21 + ry)], INK)
    body.poly([(20 - span, 19), (20 + span, 18), (24 + build, 22),
               (23 + build, 27), (17 - build, 27), (16 - build, 23)], base, INK)
    body.line([(17 - build, 22), (18 - build, 26)], shade)

    x, y = face
    body.poly([(x - 5, y - 4), (x - 3, y - 7), (x + 2, y - 7), (x + 5, y - 4),
               (x + 5, y + 2), (x + 1, y + 5), (x - 4, y + 3)], base, INK)
    body.poly([(x - 5, y - 4), (x - 3, y - 7), (x + 2, y - 7), (x + 5, y - 4),
               (x + 1, y - 5), (x - 3, y - 2), (x - 5, y)], hair)
    body.dot((x + 5, y), base)
    if resting and frame:
        body.line([(x, y), (x + 3, y)], INK)
    else:
        body.rect((x, y - 2, x + 3, y), FOAM)
        body.dot((x + 2, y - (1 if clip in ("launch", "tumble", "double_take") else 0)), INK)
    body.line([(x + 1, y + 2), (x + 3, y + 2)], shade)
    if clip in ("launch", "tumble"):
        body.rect((x + 2, y + 2, x + 3, y + 3), INK)

    accent = ["#DA5F76", "#4B7BA8", "#9B62A2"][tone]
    bikini.poly([(17 - build, 20), (20, 21), (23 + build, 20), (24 + build, 22),
                 (20, 23), (16 - build, 22)], accent, INK)
    bikini.poly([(16 - build, 25), (24 + build, 25), (22, 28), (19, 28)], accent, INK)
    bikini.dot((21, 21), CORAL)
    shorts.poly([(16 - build, 24), (24 + build, 24), (25 + build, 29),
                 (21, 29), (20, 28), (19, 29), (15 - build, 29)], accent, INK)
    shorts.line([(17 - build, 25), (23 + build, 25)], "#E7ACAA")

    hand = (20 + hx, 20 + hy)
    limb(front, (22 + build, 20), hand, base)
    front.dot((hand[0] - 1, hand[1]), "#FFD0AC" if tone == 0 else base)
    wrist = [hand[0] + (1 if hx < 2 else -1), hand[1]]
    glasses.poly([(x - 5, y - 3), (x + 6, y - 3), (x + 5, y + 1),
                 (x + 2, y + 1), (x, y), (x - 3, y + 1)], INK)
    glasses.line([(x - 3, y - 2), (x - 1, y - 2)], "#7487B1")
    glasses.line([(x + 2, y - 2), (x + 4, y - 2)], "#7487B1")
    watch.rect((wrist[0] - 1, wrist[1] - 2, wrist[0] + 2, wrist[1] + 1), AMBER, INK)
    watch.dot((wrist[0], wrist[1] - 1), FOAM)
    chain.line([(17 - build, 19), (20, 22), (23 + build, 19)], "#664035", 2)
    chain.line([(18 - build, 19), (20, 21), (23 + build, 19)], AMBER)
    chain.dot((20, 22), PEARL)
    layers = (body, front, bikini, shorts, glasses, watch, chain)
    sockets = {
        "face": list(face), "hand": list(hand), "wrist": wrist,
        "neck": [20, 19], "ground": [20, 29 if resting else 35], "tow": [17, 18],
    }
    if resting:
        for layer in layers:
            rotated = layer.image.transpose(Image.Transpose.ROTATE_90)
            layer.image = Image.new("RGBA", rotated.size)
            layer.image.alpha_composite(rotated, (0, 1))
        sockets = {name: [y, 40 - x] for name, (x, y) in sockets.items()}
        sockets["ground"] = [20, max(layer.image.getbbox()[3] - 1 for layer in layers)]
    return layers, sockets


def draw_actors():
    for clip, durations, loop in (
        ("swim", [80] * 4, True), ("tug", [None, 100], False), ("air_flop", [120, 120], True),
    ):
        frames, sockets = zip(*(player(clip, i) for i in range(len(durations))))
        export("actors", f"fish_player_{clip}", frames, [14, 10], durations, loop, sockets,
               authored_facing="right")
    for clip, durations, loop in (("idle", [2700, 100], True), ("stamp", [60, 70, 110], False)):
        frames, sockets = zip(*(keeper(clip, i) for i in range(len(durations))))
        export("actors", f"fish_shopkeeper_{clip}", frames, [15, 25], durations, loop, sockets,
               authored_facing="left")
    names = ["body", "front_arm", "outfit_bikini", "outfit_shorts", "tier_2_glasses",
             "tier_3_watch", "tier_3_chain"]
    for build in range(2):
        for tone in range(3):
            variant = f"b{build + 1}_s{tone + 1}"
            for clip, poses in POSES.items():
                frames, sockets = zip(*(beachgoer(clip, i, build, tone) for i in range(len(poses))))
                for layer, cels in zip(names, zip(*frames)):
                    export("beachgoers", f"beachgoer_{layer}_{variant}_{clip}", cels, [20, 20],
                           *BEACH_TIMING[clip], sockets if layer == "body" else None)

def draw_scene():
    back = Cel((480, 270))
    back.rect((0, 0, 479, 269), SKY)
    back.poly([(0, 94), (479, 94), (479, 269), (0, 269)], WATER)
    back.poly([(0, 156), (111, 156), (171, 145), (270, 151), (344, 142),
               (415, 151), (479, 145), (479, 269), (0, 269)], DEEP)
    export("scene", "scene_backdrop", [back], [0, 0])

    back.draw.ellipse((272, 18, 301, 47), fill="#FFE7A7")
    for x, y in [(91, 15), (181, 32), (304, 50)]:
        back.poly([(x, y + 9), (x + 4, y + 5), (x + 11, y + 5), (x + 15, y + 1),
                   (x + 23, y), (x + 29, y + 3), (x + 32, y + 6), (x + 40, y + 6),
                   (x + 45, y + 9), (x + 39, y + 11), (x + 5, y + 11)], "#D7EFF1")
        back.line([(x + 8, y + 10), (x + 36, y + 10)], "#C5E6ED")

    # Hazy ridges and a ship sit above the waterline, behind the playable beach.
    back.poly([(82, 87), (102, 79), (114, 75), (133, 61), (141, 58), (151, 64),
               (160, 74), (174, 77), (193, 63), (203, 60), (213, 66), (226, 80),
               (241, 88), (82, 88)], "#9BCFDB")
    back.poly([(95, 88), (114, 84), (130, 81), (147, 73), (158, 70), (169, 73),
               (184, 84), (197, 82), (213, 75), (224, 81), (236, 88)], "#8ABFCF")
    back.poly([(140, 75), (158, 70), (171, 78), (178, 83), (163, 79), (155, 81)],
              "#94C8D5")
    back.rect((318, 81, 320, 86), "#8BB8C7")
    back.rect((313, 85, 327, 89), "#C5E3E7")
    back.line([(315, 86), (325, 86)], "#91BFCD")
    back.poly([(303, 89), (335, 89), (330, 93), (307, 93)], "#7DAEBF")
    back.line([(304, 89), (334, 89)], "#96C6D2")
    export("scene", "scene_backdrop_decorated", [back], [0, 0])

    beach = Cel((480, 270))
    beach.poly([(0, 88), (267, 88), (280, 94), (272, 112), (256, 145),
                (235, 194), (205, 238), (0, 238)], SAND_SHADE)
    beach.poly([(0, 88), (267, 88), (280, 94), (268, 100), (194, 98),
                (138, 106), (63, 105), (0, 111)], SAND)
    beach.poly([(0, 112), (100, 110), (159, 105), (252, 104), (239, 128),
                (179, 133), (133, 146), (60, 143), (0, 151)], "#CB9863")
    beach.rect((0, 86, 71, 94), ASPHALT)
    beach.line([(0, 94), (71, 94)], "#424D57")
    beach.line([(2, 89), (13, 89)], MUTED)
    beach.line([(20, 89), (30, 89)], MUTED)
    beach.rect((49, 70, 59, 81), INK)
    beach.rect((50, 71, 58, 80), "#49657A")
    beach.line([(53, 78), (53, 73), (56, 73), (56, 75), (53, 75)], FOAM)
    beach.line([(54, 82), (54, 86)], INK)
    for x, y in [(82, 95), (108, 91), (196, 95), (229, 91), (252, 96)]:
        beach.line([(x, y), (x + 2, y)], SAND_SHADE)

    export("scene", "terrain_beach", [beach], [0, 0],
           sockets=[{"parking": [48, 86], "exit": [71, 88]}], cast_span=[72, 268, 88])

    beach.draw.ellipse((131, 88, 153, 91), fill="#E8BF82")
    beach.poly([(136, 89), (136, 75), (132, 61), (126, 50), (130, 48),
                (137, 59), (142, 73), (144, 89)], "#B58359")
    beach.line([(139, 88), (138, 75), (134, 62), (128, 51)], "#D4A26E", 2)
    for x, y in [(131, 59), (134, 66), (136, 73), (137, 80)]:
        beach.line([(x, y), (x + 4, y - 2)], "#A77956")

    beach.poly([(129, 49), (118, 44), (105, 45), (96, 51), (91, 56), (101, 53),
                (112, 50), (122, 52), (109, 56), (102, 64), (113, 60), (125, 56),
                (132, 53), (143, 55), (153, 62), (150, 56), (143, 51), (136, 49),
                (148, 47), (160, 50), (154, 44), (146, 42), (136, 43)], "#659F84")
    beach.poly([(127, 50), (118, 41), (111, 39), (106, 40), (114, 35), (122, 36),
                (130, 44), (134, 37), (142, 33), (151, 35), (142, 38), (136, 44),
                (133, 51)], "#83B69A")
    beach.line([(97, 52), (109, 47), (118, 47), (127, 50)], "#83B69A")
    beach.line([(135, 47), (145, 44), (152, 45)], "#83B69A")
    beach.draw.ellipse((125, 49, 130, 54), fill="#9E7454")
    beach.draw.ellipse((130, 49, 135, 54), fill="#AC825C")

    for x, canvas_color in [(173, "#82ADAC"), (208, "#DA9984")]:
        beach.draw.ellipse((x - 1, 88, x + 27, 90), fill="#E8BF82")
        beach.line([(x + 9, 82), (x + 7, 88)], "#AC8767", 2)
        beach.line([(x + 22, 83), (x + 24, 88)], "#AC8767", 2)
        beach.poly([(x, 72), (x + 5, 72), (x + 13, 80), (x + 25, 80),
                    (x + 27, 83), (x + 9, 84)], canvas_color)
        beach.line([(x + 2, 74), (x + 10, 82), (x + 24, 82)], "#F3DFB6")
    export("scene", "terrain_beach_decorated", [beach], [0, 0])

    band = Cel((480, 270))
    band.rect((280, 94, 479, 96), SURFACE)
    for x, length in [(284, 6), (307, 3), (334, 7), (372, 5), (401, 3), (451, 8)]:
        band.line([(x, 94), (x + length, 94)], FOAM)
    export("scene", "terrain_waterline", [band], [0, 0], water_y=94)

    floor = Cel((480, 270))
    floor.poly([(204, 238), (479, 238), (479, 269), (0, 269), (0, 234), (198, 234)], FLOOR)
    floor.line([(205, 239), (479, 239)], "#347078")
    floor.poly([(0, 260), (88, 257), (150, 260), (210, 253), (306, 258),
                (385, 252), (479, 259), (479, 269), (0, 269)], "#1C444D")
    for x, y in [(209, 245), (246, 254), (271, 247), (315, 250), (333, 246), (447, 248)]:
        floor.line([(x, y), (x + 5, y)], "#2B6069")
        floor.dot((x + 7, y + 1), "#2B6069")
    export("scene", "terrain_seabed", [floor], [0, 0], floor_y=238)

    depth = Cel((480, 270))
    for x, y, w in [(258, 169, 14), (301, 187, 22), (443, 136, 21), (227, 190, 10)]:
        depth.line([(x, y), (x + w, y)], "#16424B")
        depth.line([(x + 3, y + 1), (x + w - 3, y + 1)], "#16424B")
    export("scene", "scene_depth_clusters", [depth], [0, 0], optional=True)

    shop = Cel((120, 57))
    shop.poly([(54, 25), (61, 19), (115, 19), (119, 24), (119, 56), (54, 56)], TIMBER, INK)
    shop.rect((60, 26, 111, 53), "#AD6748", INK)
    shop.rect((64, 29, 107, 50), AMBER, "#693D3A")
    shop.rect((67, 31, 104, 48), "#DD9D58")
    shop.line([(69, 32), (101, 32)], "#FFE2A1")
    shop.line([(95, 31), (95, 48)], "#B77948")
    for x in range(54, 116, 6):
        shop.line([(x, 20), (x + 2, 23)], "#B47250")
    shop.line([(55, 24), (118, 24)], "#694039")
    shop.line([(88, 19), (88, 10)], TIMBER, 2)
    shop.poly([(76, 2), (98, 2), (102, 6), (102, 14), (97, 17), (77, 17),
               (73, 13), (73, 6)], "#3B4651", TIMBER)
    shop.poly([(85, 5), (91, 5), (94, 8), (93, 12), (90, 14), (85, 13),
               (82, 10), (82, 8)], PEARL, INK)
    shop.line([(85, 8), (87, 6), (89, 6)], FOAM)
    export("scene", "shop_storefront_back", [shop], [0, 0], origin=[350, 182],
           sockets=[{"keeper": [97, 50], "counter_prompt": [74, 38], "register": [83, 49]}])
    front = Cel((120, 57))
    front.rect((58, 48, 114, 56), TIMBER, INK)
    front.rect((55, 47, 116, 49), "#D49762", INK)
    front.line([(62, 53), (109, 53)], "#A06449")
    front.dot((64, 51), AMBER)
    front.dot((110, 51), AMBER)
    export("scene", "shop_storefront_front", [front], [0, 0], origin=[350, 182])
    register = Cel((11, 9))
    register.poly([(0, 5), (1, 2), (4, 1), (8, 1), (10, 4), (10, 8), (0, 8)], "#5A5F67", INK)
    register.line([(2, 3), (5, 3)], AMBER)
    register.line([(2, 6), (8, 6)], "#919EA1")
    export("scene", "shop_register", [register], [6, 8])
    bay = Cel((48, 2))
    bay.rect((0, 0, 47, 1), AMBER)
    bay.line([(0, 0), (1, 0)], FOAM)
    bay.line([(46, 0), (47, 0)], FOAM)
    export("scene", "shop_bay_marker", [bay], [0, 0], origin=[358, 238])


def draw_vehicles():
    bike = Cel((36, 18))
    for x in (7, 28):
        bike.draw.ellipse((x - 5, 7, x + 5, 17), INK)
        bike.draw.ellipse((x - 3, 9, x + 3, 15), "#72828B")
        bike.draw.ellipse((x - 1, 11, x + 1, 13), "#BAC6BF")
    bike.line([(7, 12), (15, 6), (21, 13), (9, 13)], "#B94C54", 3)
    bike.line([(28, 12), (23, 4), (24, 2), (27, 2)], "#9EAAB1", 2)
    bike.poly([(12, 7), (17, 5), (23, 5), (25, 7), (23, 10), (16, 10)], CORAL, INK)
    bike.rect((9, 4, 15, 6), INK)
    bike.rect((28, 5, 30, 7), AMBER, INK)
    export("vehicles", "vehicle_motorcycle", [bike], [18, 17], sockets=[{"seat": [12, 5]}])
    rider = Cel((18, 21))
    rider.poly([(5, 7), (8, 3), (13, 3), (16, 6), (14, 10), (9, 11)], "#F7C29C", INK)
    rider.poly([(6, 6), (7, 2), (15, 2), (17, 5), (13, 7), (8, 7)], CORAL, INK)
    rider.poly([(8, 8), (12, 9), (10, 15), (3, 16), (1, 14), (4, 10)], "#B47E6A", INK)
    rider.line([(10, 10), (15, 12), (17, 12)], "#F7C29C", 2)
    rider.line([(7, 15), (12, 17), (10, 20)], "#435E73", 3)
    export("vehicles", "vehicle_motorcycle_rider", [rider], [4, 15], tint_regions={"skin": ["#F7C29C", "#B47E6A"]})

    car, car_mask = Cel((52, 23)), Cel((52, 23))
    for x in (12, 41):
        car.draw.ellipse((x - 5, 12, x + 5, 22), INK)
        car.draw.ellipse((x - 2, 15, x + 2, 19), "#96A6AB")
    car.poly([(1, 16), (1, 12), (11, 9), (19, 2), (34, 2), (42, 8),
              (49, 9), (51, 12), (51, 18), (47, 19), (46, 14), (37, 14), (35, 19),
              (18, 19), (17, 14), (8, 14), (6, 18), (2, 18)], "#528FB2", INK)
    car.poly([(14, 9), (20, 4), (32, 4), (38, 9)], "#264D64", INK)
    car.line([(24, 5), (22, 8)], SKY)
    car.line([(28, 4), (28, 9)], INK)
    car.line([(8, 11), (46, 11)], "#81B9CE")
    car.rect((47, 12, 50, 13), AMBER)
    car.rect((2, 13, 4, 14), CORAL)
    car_mask.poly([(20, 12), (34, 12), (34, 18), (19, 18)], "#528FB2")
    car_mask.line([(31, 13), (33, 13)], "#9CC7D7")
    export("vehicles", "vehicle_car", [car], [26, 22], sockets=[{"exit": [27, 18]}])
    export("vehicles", "vehicle_car_exit_mask", [car_mask], [26, 22])

    heli, heli_mask = Cel((62, 30)), Cel((62, 30))
    heli.poly([(2, 10), (6, 8), (10, 12), (25, 14), (30, 8), (44, 8),
               (54, 10), (60, 16), (59, 21), (54, 24), (31, 24), (25, 21),
               (24, 18), (8, 16), (2, 16)], "#B16B8A", INK)
    heli.poly([(37, 11), (48, 10), (54, 12), (58, 16), (55, 18), (38, 18)], "#3A506B", INK)
    heli.line([(47, 11), (45, 16)], SKY)
    heli.line([(28, 19), (55, 20)], "#E99F9B", 2)
    heli.line([(35, 24), (33, 28), (55, 28), (58, 26)], INK, 2)
    heli.line([(49, 24), (48, 28)], INK, 2)
    heli.rect((38, 4, 40, 8), "#5B5C6B", INK)
    heli.line([(2, 9), (7, 17)], "#748293", 2)
    heli_mask.rect((32, 18, 43, 22), "#C9839D")
    heli_mask.line([(33, 22), (42, 22)], INK)
    export("vehicles", "vehicle_helicopter", [heli], [39, 29],
           sockets=[{"exit": [38, 23], "rotor": [39, 4]}])
    export("vehicles", "vehicle_helicopter_exit_mask", [heli_mask], [39, 29])
    rotors = [Cel((62, 5)), Cel((62, 5))]
    rotors[0].line([(3, 2), (60, 2)], INK, 2)
    rotors[0].line([(5, 1), (38, 1)], "#6D8794")
    rotors[1].line([(16, 0), (54, 4)], "#627A8C", 2)
    for rotor in rotors:
        rotor.rect((37, 2, 41, 3), INK)
    export("vehicles", "vehicle_helicopter_rotor", rotors, [39, 3], [60, 60], True)


def draw_props():
    hamburguer = Cel((15, 11))
    hamburguer.poly([(0, 8), (14, 8), (13, 10), (1, 10)], "#CC783F", INK)
    hamburguer.line([(2, 9), (12, 9)], AMBER)
    hamburguer.rect((0, 5, 14, 8), "#884F3E", INK)
    hamburguer.line([(1, 7), (13, 7)], CORAL)
    hamburguer.line([(1, 6), (3, 6), (4, 7), (5, 6), (9, 6), (10, 7), (11, 6), (13, 6)], MINT)
    hamburguer.poly([(0, 5), (1, 3), (3, 1), (6, 0), (8, 0), (11, 1),
                     (13, 3), (14, 5)], "#DE914C", INK)
    hamburguer.line([(2, 4), (4, 2), (6, 1), (8, 1), (10, 2)], AMBER)
    for seed in [(4, 3), (7, 2), (9, 4), (11, 3)]:
        hamburguer.dot(seed, FOAM)
    sneaker = Cel((13, 9))
    sneaker.poly([(0, 7), (0, 3), (2, 0), (5, 1), (7, 4), (10, 4),
                  (12, 6), (12, 8), (1, 8)], "#7675A0", INK)
    sneaker.line([(1, 6), (5, 6), (8, 5), (11, 6)], CORAL)
    sneaker.line([(4, 2), (6, 4)], FOAM)
    sneaker.line([(1, 7), (11, 7)], FOAM)
    watch = Cel((13, 15))
    watch.rect((3, 0, 9, 14), "#A76630", INK)
    for y in (1, 3, 11, 13):
        watch.line([(4, y), (8, y)], "#D79341")
        watch.line([(5, y), (7, y)], AMBER)
    watch.rect((10, 6, 12, 8), "#D79341", INK)
    watch.dot((11, 7), AMBER)
    watch.draw.ellipse((1, 2, 11, 12), "#D79341", INK)
    watch.draw.arc((2, 3, 10, 11), 165, 300, AMBER)
    watch.draw.ellipse((3, 4, 9, 10), DEEP, INK)
    watch.dot((6, 9), AMBER)
    watch.line([(6, 5), (6, 7), (8, 7)], FOAM)
    export("props", "bait_hamburguer", [hamburguer], [7, 5], sockets=[{"line": [2, 2], "ground": [7, 10]}])
    export("props", "bait_sneaker", [sneaker], [6, 4], sockets=[{"line": [1, 4], "ground": [6, 8]}])
    export("props", "bait_brolex_watch", [watch], [6, 7], sockets=[{"line": [4, 1], "ground": [6, 14]}])
    pearl = Cel((7, 7))
    pearl.draw.ellipse((0, 0, 6, 6), PEARL, "#716687")
    pearl.line([(1, 4), (2, 5), (4, 5)], "#A694CB")
    pearl.line([(1, 3), (2, 2), (3, 2)], FOAM)
    export("props", "item_pearl", [pearl], [3, 3])

    balloon = Cel((18, 23))
    balloon.poly([(5, 0), (12, 0), (16, 3), (17, 7), (17, 11), (14, 16),
                  (10, 19), (10, 20), (12, 22), (6, 22), (8, 20), (7, 19),
                  (3, 16), (0, 11), (0, 5), (2, 2)], CORAL, INK)
    balloon.poly([(16, 7), (16, 11), (13, 16), (9, 19), (6, 16), (11, 15), (14, 12)], "#CE5764")
    balloon.line([(3, 7), (3, 5), (5, 3), (7, 3)], "#FFE0BB", 2)
    export("props", "item_balloon", [balloon], [9, 21], sockets=[{"tether": [9, 22]}])
    icon = Cel((12, 15))
    icon.draw.ellipse((0, 0, 11, 11), CORAL, INK)
    icon.line([(3, 5), (3, 3), (5, 2)], FOAM)
    icon.poly([(5, 11), (6, 11), (8, 14), (3, 14)], "#CE5764", INK)
    export("ui", "ui_icon_balloon", [icon], [6, 7])


def draw_effects():
    splashes = []
    for width, height in [(5, 5), (11, 11), (10, 4)]:
        splash = Cel((24, 12))
        x = 12
        splash.poly([(x - width, 11), (x - width + 1, 11 - height),
                     (x - 3, 9), (x, 11 - height // 2), (x + 4, 8),
                     (x + width, 11 - height), (x + width, 11)], SURFACE, FOAM)
        splash.dot((x - 4, max(0, 8 - height // 2)), FOAM)
        splash.dot((x + 3, max(0, 8 - height // 2)), FOAM)
        splashes.append(splash)
    export("fx", "fx_water_splash_entry", splashes, [12, 11], [60, 80, 100])
    shadow = Cel((16, 3))
    shadow.draw.ellipse((0, 0, 15, 2), "#16333F")
    export("fx", "fx_floor_shadow", [shadow], [8, 1])
    bubbles = []
    for size in (2, 3, 4):
        bubble = Cel((4, 4))
        bubble.draw.ellipse((0, 0, size - 1, size - 1), outline=MINT)
        bubble.dot((1, 0), FOAM)
        bubbles.append(bubble)
    export("fx", "fx_bubble", bubbles, [1, 1], selection="size", visible_sizes=[2, 3, 4])
    burst = []
    for j in range(3):
        pop = Cel((24, 20))
        for dx, dy in [(-2, 1), (1, -2), (2, 0), (-1, -1), (0, 2)]:
            x, y = 10 + dx * (2 + j), 8 + dy * (2 + j)
            pop.image.alpha_composite(bubbles[(j + abs(dx)) % 3].image, (x, y))
        burst.append(pop)
    export("fx", "fx_sale_pop_burst", burst, [12, 10], [50, 60, 90])

# Seven rows per glyph, encoded as five-bit masks from left to right.
GLYPHS = {
    "A": "0e11111f111111", "B": "1e11111e11111e", "C": "0e11101010110e",
    "D": "1e11111111111e", "E": "1f10101e10101f", "F": "1f10101e101010",
    "G": "0e11101711110f", "H": "1111111f111111", "I": "0e04040404040e",
    "J": "0702020202120c", "K": "11121418141211", "L": "1010101010101f",
    "M": "111b1515111111", "N": "11191513111111", "O": "0e11111111110e",
    "P": "1e11111e101010", "Q": "0e11111115120d", "R": "1e11111e141211",
    "S": "0f10100e01011e", "T": "1f040404040404", "U": "1111111111110e",
    "V": "11111111110a04", "W": "1111111515150a", "X": "11110a040a1111",
    "Y": "11110a04040404", "Z": "1f01020408101f",
    "0": "0e11131519110e", "1": "040c040404040e", "2": "0e11010204081f",
    "3": "1e01010e01011e", "4": "02060a121f0202", "5": "1f10101e01011e",
    "6": "0e10101e11110e", "7": "1f010204080808", "8": "0e11110e11110e",
    "9": "0e11110f01010e", " ": "00000000000000", "!": "04040404040004",
    ".": "00000000000004", "·": "00000004000000", "/": "01010204081010",
    "+": "0004041f040400", "-": "0000001f000000", ":": "00040000040000",
    "(": "02040808080402", ")": "08040202020408", "?": "0e110204040004",
    "↑": "040e1504040404", "↓": "04040404150e04", "←": "0004081f080400",
    "→": "0004021f020400",
    "a": "00000e010f110f", "b": "10101e1111111e", "c": "00000e1110110e",
    "d": "01010f1111110f", "e": "00000e111f100f", "f": "0609091c080808",
    "g": "00000f110f010e", "h": "10101e11111111", "i": "04000c0404040e",
    "j": "0200060202120c", "k": "101011121c1211", "l": "0c04040404040e",
    "m": "00001a15151511", "n": "00001e11111111", "o": "00000e1111110e",
    "p": "00001e111e1010", "q": "00000f110f0101", "r": "00001619101010",
    "s": "00000f100e011e", "t": "08081e08080906", "u": "0000111111110f",
    "v": "00001111110a04", "w": "0000111115150a", "x": "0000110a040a11",
    "y": "000011110f010e", "z": "00001f0204081f",
    ",": "00000000000408", "$": "040f140e051e04",
    "'": "04040800000000", "…": "00000000000015",
    "¿": "0400040408110e", "¡": "04000404040404",
}

# Accents occupy the first two rows of the cell. Lowercase letters already
# reserve those rows, while capitals use a compact five-row body.
ACCENTED = {
    "á": ("a", "0204"), "à": ("a", "0804"), "â": ("a", "040a"), "ã": ("a", "000d"),
    "é": ("e", "0204"), "ê": ("e", "040a"), "í": ("i", "0204"), "ñ": ("n", "000d"),
    "ó": ("o", "0204"), "ô": ("o", "040a"), "õ": ("o", "000d"),
    "ú": ("u", "0204"), "ü": ("u", "0a00"),
    "Á": ("0e111f1111", "0204"), "À": ("0e111f1111", "0804"),
    "Â": ("0e111f1111", "040a"), "Ã": ("0e111f1111", "000d"),
    "É": ("1f101e101f", "0204"), "Ê": ("1f101e101f", "040a"),
    "Í": ("0e0404040e", "0204"), "Ñ": ("1119151311", "000d"),
    "Ó": ("0e1111110e", "0204"), "Ô": ("0e1111110e", "040a"), "Õ": ("0e1111110e", "000d"),
    "Ú": ("111111110e", "0204"), "Ü": ("111111110e", "0a00"),
}
for letter, (base, accent) in ACCENTED.items():
    GLYPHS[letter] = accent + (GLYPHS[base][4:] if base in GLYPHS else base)
GLYPHS["ç"] = "00000e10100e04"
GLYPHS["Ç"] = "0e111010110e04"


def draw_font():
    for height, line_height, advance in ((7, 10, 6), (9, 12, 7), (14, 18, 12)):
        font = Cel((16 * advance, ((len(GLYPHS) + 15) // 16) * line_height))
        entries = {}
        glyph_width = advance - (2 if height == 14 else 1)
        for i, (letter, mask) in enumerate(GLYPHS.items()):
            x, y = i % 16 * advance, i // 16 * line_height
            rows = [int(mask[r:r + 2], 16) for r in range(0, 14, 2)]
            for py in range(height):
                row = rows[py * 7 // height]
                for px in range(glyph_width):
                    if row & (16 >> (px * 5 // glyph_width)):
                        font.dot((x + px, y + py), FOAM)
            entries[letter] = [x, y, glyph_width, height, advance]
        export("ui", f"ui_font_{height}", [font], [0, 0],
               glyphs=entries, line_height=line_height)


def panel(size):
    c = Cel(size)
    w, h = size
    c.poly([(1, 0), (w - 2, 0), (w - 1, 1), (w - 1, h - 2),
            (w - 2, h - 1), (1, h - 1), (0, h - 2), (0, 1)], INK, "#617789")
    c.line([(3, 1), (w - 4, 1)], "#94A9AE")
    return c


def button(width, state):
    c = Cel((width + 2, 26))
    x = width
    c.poly([(2, 1), (x - 1, 1), (x, 2), (x, 23), (x - 1, 24), (2, 24),
            (1, 23), (1, 2)], INK)
    edge = AMBER if state in ("focus", "buy") else MUTED
    if state == "disabled":
        for left in range(2, width, 4):
            for y in [1, 24]:
                c.line([(left, y), (min(left + 1, width - 1), y)], "#748492")
        for top in range(3, 23, 4):
            for side in [1, x]:
                c.line([(side, top), (side, top + 1)], "#748492")
    else:
        c.poly([(2, 1), (x - 1, 1), (x, 2), (x, 23), (x - 1, 24), (2, 24),
                (1, 23), (1, 2)], INK, edge)
    if state == "hover":
        for x0 in (3, x - 2):
            for y in (3, 22):
                c.dot((x0, y), FOAM)
    if state == "focus":
        for pos in ((0, 0), (x + 1, 0), (0, 25), (x + 1, 25)):
            c.dot(pos, AMBER)
    if state == "pressed":
        c.line([(3, 2), (x - 2, 2)], "#324554")
    return c


def draw_ui():
    hud = panel((144, 32))
    hud.line([(46, 4), (46, 27)], "#617789")
    export("ui", "ui_hud", [hud], [0, 0], origin=[328, 12],
           sockets=[{"pearl_icon": [10, 11], "pearl_count_right": [41, 12], "bait_icon": [59, 15],
                     "bait_name": [69, 12]}])
    for name, size, origin in (
        ("menu", (272, 204), [104, 33]), ("shop", (256, 140), [112, 65]),
        ("win", (184, 76), [148, 97]), ("catalog", (256, 200), [112, 49]),
    ):
        export("ui", f"ui_panel_{name}", [panel(size)], [0, 0], origin=origin)
    icon = Cel((32, 32))
    icon.poly([(4, 0), (27, 0), (31, 4), (31, 27), (27, 31), (4, 31),
               (0, 27), (0, 4)], DEEP, SURFACE)
    icon.poly([(10, 15), (4, 10), (5, 16), (4, 22), (11, 19)], "#53A99C", INK)
    icon.line([(5, 12), (9, 15)], MINT)
    icon.poly([(8, 16), (11, 11), (16, 8), (22, 8), (27, 11), (29, 14),
               (29, 19), (24, 23), (17, 24), (12, 22)], MINT, INK)
    icon.poly([(10, 18), (15, 20), (25, 20), (28, 18), (28, 19), (24, 22),
               (17, 23), (13, 21)], "#428D87")
    icon.line([(12, 12), (16, 10), (21, 10)], "#AFEDD2")
    icon.poly([(13, 16), (18, 17), (15, 20)], "#57AD99", "#36766F")
    icon.rect((21, 12, 26, 17), FOAM, INK)
    icon.rect((24, 13, 25, 16), INK)
    icon.line([(26, 19), (28, 19)], INK)
    export("ui", "ui_icon_fish", [icon], [0, 0])
    scrim = Cel((480, 270))
    scrim.rect((0, 0, 479, 269), (20, 33, 49, 158))
    export("ui", "ui_shop_scrim", [scrim], [0, 0])

    states = ["rest", "hover", "focus", "pressed", "buy", "disabled"]
    for width in (64, 88):
        export("ui", f"ui_button_{width}", [button(width, state) for state in states], [1, 1],
               states=states, hit_region=[0, 0, width, 24], pressed_label_y_offset=1)
    export("ui", "ui_keycap", [panel((12, 12))], [0, 0])
    chip = panel((12, 14))
    export("ui", "ui_prompt_chip", [chip], [0, 0], slice_borders=[2, 2, 2, 2])
    blocked = panel((12, 14))
    blocked.line([(2, 1), (9, 1)], CORAL)
    export("ui", "ui_prompt_chip_coral", [blocked], [0, 0], slice_borders=[2, 2, 2, 2])
    reel_plate = panel((62, 24))
    export("ui", "ui_reel_prompt", [reel_plate], [0, 0], slice_borders=[2, 2, 2, 2])

    valid, invalid = Cel((9, 9)), Cel((9, 9))
    for coords in [[(0, 3), (0, 5)], [(8, 3), (8, 5)], [(3, 0), (5, 0)], [(3, 8), (5, 8)]]:
        valid.line(coords, INK, 2)
        invalid.line(coords, INK, 2)
    valid.line([(1, 3), (1, 5)], FOAM)
    valid.line([(7, 3), (7, 5)], FOAM)
    valid.line([(3, 1), (5, 1)], FOAM)
    valid.line([(3, 7), (5, 7)], FOAM)
    invalid.line([(1, 7), (7, 1)], CORAL, 3)
    invalid.line([(1, 7), (7, 1)], FOAM)
    export("ui", "ui_aim_reticle", [valid, invalid], [4, 4], states=["valid", "invalid"])
    dot = Cel((2, 2))
    dot.rect((0, 0, 1, 1), INK)
    dot.dot((0, 0), FOAM)
    export("ui", "ui_cast_preview", [dot], [0, 0])
    mark = Cel((7, 11))
    mark.poly([(1, 0), (5, 0), (5, 4), (4, 7), (2, 7), (1, 4)], AMBER, INK)
    mark.rect((2, 8, 4, 10), AMBER, INK)
    export("ui", "ui_reel_marker", [mark], [3, 10], bob_px=2, bob_ms=400)
    timer = Cel((48, 4))
    timer.rect((0, 0, 47, 3), "#334555", MUTED)
    export("ui", "ui_reel_timer", [timer], [0, 0], fill=[1, 1, 46, 2], total_ms=1250)
    corner = Cel((4, 4))
    corner.line([(0, 3), (0, 0), (3, 0)], INK, 2)
    corner.line([(1, 3), (1, 1), (3, 1)], AMBER)
    export("ui", "ui_grab_corners", [corner], [0, 0], mirror="four corners", gap_px=2)
    draw_font()


if __name__ == "__main__":
    draw_scene()
    draw_actors()
    draw_vehicles()
    draw_props()
    draw_effects()
    draw_ui()
    atlas = {
        "format": "horizontal PNG strips in logical pixels",
        "canvas": [480, 270],
        "beachgoer_layer_order": ["body", "outfit_bikini or outfit_shorts", "front_arm",
                                 "tier_2_glasses or tier_3_watch and tier_3_chain"],
        "beachgoer_facing": "right",
        "ui_runtime": {
            "prompt_leader_width": 1,
            "cast_line_core_width": 1,
            "balloon_tether_width": 1,
            "payout": {"distance_px": 12, "duration_ms": 800, "values": [4, 8, 16, 32]},
            "shop_rows": {"icon_box": [16, 16], "button_size": [64, 24]},
        },
    }
    # Keep one complete sprite record per line for readable sheet-by-sheet diffs.
    header = json.dumps(atlas, ensure_ascii=False, indent=2)
    records = [
        f"    {json.dumps(name)}: {json.dumps(record, ensure_ascii=False)}"
        for name, record in ATLAS.items()
    ]
    (ROOT / "atlas.json").write_text(
        header[:-2] + ',\n  "assets": {\n' + ",\n".join(records) + "\n  }\n}\n",
        encoding="utf-8",
    )
