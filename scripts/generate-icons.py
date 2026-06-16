#!/usr/bin/env python3
"""Generate soft-pink WeChat mini program tabbar icons."""

import math
import os

from PIL import Image, ImageDraw

SIZE = 81
CENTER = SIZE // 2

PALETTES = {
    'sparkles': {
        'normal': {'fill': '#fff4f8', 'ring': '#f7bfd6', 'glyph': '#b46a8b'},
        'active': {'fill': '#fde7f1', 'ring': '#f39bc5', 'glyph': '#ec4899'},
    },
    'sun': {
        'normal': {'fill': '#fff5f7', 'ring': '#f6c7d8', 'glyph': '#c77790'},
        'active': {'fill': '#fdeaf2', 'ring': '#f3a7c8', 'glyph': '#ec4899'},
    },
    'heart': {
        'normal': {'fill': '#fff3f6', 'ring': '#f7c1d1', 'glyph': '#cc708f'},
        'active': {'fill': '#fde7f0', 'ring': '#f39bbc', 'glyph': '#ec4899'},
    },
    'wand-sparkles': {
        'normal': {'fill': '#fff4f8', 'ring': '#f5bfd7', 'glyph': '#b86f93'},
        'active': {'fill': '#fde8f1', 'ring': '#f39fc4', 'glyph': '#ec4899'},
    },
    'user': {
        'normal': {'fill': '#fff4f7', 'ring': '#f2c0d1', 'glyph': '#ad7189'},
        'active': {'fill': '#fde7f0', 'ring': '#f39abc', 'glyph': '#ec4899'},
    },
}


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    color = hex_color.lstrip('#')
    return int(color[0:2], 16), int(color[2:4], 16), int(color[4:6], 16)


def draw_chip(draw: ImageDraw.ImageDraw, fill_color: str, ring_color: str) -> None:
    fill = (*hex_to_rgb(fill_color), 255)
    ring = (*hex_to_rgb(ring_color), 255)
    shadow = (*hex_to_rgb('#f8d1e1'), 108)

    draw.ellipse([9, 12, SIZE - 9, SIZE - 6], fill=shadow)
    draw.ellipse([11, 8, SIZE - 11, SIZE - 10], fill=fill, outline=ring, width=2)


def draw_sparkles(img: Image.Image, palette: dict[str, str]) -> None:
    draw = ImageDraw.Draw(img)
    glyph = hex_to_rgb(palette['glyph'])

    points = []
    for i in range(8):
        angle = math.radians(i * 45 - 90)
        radius = 23 if i % 2 == 0 else 9
        points.append((
            CENTER + radius * math.cos(angle),
            CENTER - 1 + radius * math.sin(angle),
        ))

    draw.polygon(points, outline=glyph, width=6)
    draw.ellipse([CENTER - 5, CENTER - 6, CENTER + 5, CENTER + 4], fill=glyph)
    draw.line([56, 18, 62, 18], fill=glyph, width=4)
    draw.line([59, 15, 59, 21], fill=glyph, width=4)


def draw_sun(img: Image.Image, palette: dict[str, str]) -> None:
    draw = ImageDraw.Draw(img)
    glyph = hex_to_rgb(palette['glyph'])

    radius = 13
    draw.ellipse([CENTER - radius, CENTER - radius, CENTER + radius, CENTER + radius], outline=glyph, width=5)
    for i in range(8):
        angle = math.radians(i * 45)
        x1 = CENTER + 20 * math.cos(angle)
        y1 = CENTER + 20 * math.sin(angle)
        x2 = CENTER + 29 * math.cos(angle)
        y2 = CENTER + 29 * math.sin(angle)
        draw.line([x1, y1, x2, y2], fill=glyph, width=5)


def draw_heart(img: Image.Image, palette: dict[str, str]) -> None:
    draw = ImageDraw.Draw(img)
    glyph = hex_to_rgb(palette['glyph'])

    points = []
    for i in range(81):
        t = i / 80 * 2 * math.pi
        x = CENTER + 1.14 * (16 * math.sin(t) ** 3)
        y = CENTER + 1 + 1.14 * (-(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)))
        points.append((x, y))

    draw.line(points, fill=glyph, width=6)


def draw_wand(img: Image.Image, palette: dict[str, str]) -> None:
    draw = ImageDraw.Draw(img)
    glyph = hex_to_rgb(palette['glyph'])

    draw.line([24, 56, 56, 24], fill=glyph, width=6)
    draw.line([20, 60, 28, 52], fill=glyph, width=4)

    star_points = []
    for i in range(8):
        angle = math.radians(i * 45 - 90)
        radius = 10 if i % 2 == 0 else 4
        star_points.append((
          58 + radius * math.cos(angle),
          22 + radius * math.sin(angle),
        ))
    draw.polygon(star_points, outline=glyph, width=4)


def draw_user(img: Image.Image, palette: dict[str, str]) -> None:
    draw = ImageDraw.Draw(img)
    glyph = hex_to_rgb(palette['glyph'])

    head_radius = 11
    draw.ellipse([CENTER - head_radius, CENTER - head_radius - 10, CENTER + head_radius, CENTER + head_radius - 10], outline=glyph, width=6)

    body_radius = 20
    body_top = CENTER + 2
    draw.arc([CENTER - body_radius, body_top, CENTER + body_radius, body_top + body_radius + 12], start=0, end=180, fill=glyph, width=6)


DRAWERS = {
    'sparkles': draw_sparkles,
    'sun': draw_sun,
    'heart': draw_heart,
    'wand-sparkles': draw_wand,
    'user': draw_user,
}


def generate_icon(name: str, palette: dict[str, str]) -> Image.Image:
    image = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    DRAWERS[name](image, palette)
    return image


def save_icon(image: Image.Image, output_path: str) -> None:
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    image.save(output_path, 'PNG')


def main() -> None:
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(script_dir)
    src_dir = os.path.join(project_root, 'src', 'assets', 'tabbar')
    dist_dir = os.path.join(project_root, 'dist', 'assets', 'tabbar')

    for icon_name, states in PALETTES.items():
        normal = generate_icon(icon_name, states['normal'])
        active = generate_icon(icon_name, states['active'])

        save_icon(normal, os.path.join(src_dir, f'{icon_name}.png'))
        save_icon(normal, os.path.join(dist_dir, f'{icon_name}.png'))
        save_icon(active, os.path.join(src_dir, f'{icon_name}-active.png'))
        save_icon(active, os.path.join(dist_dir, f'{icon_name}-active.png'))

        print(f'[OK] {icon_name}.png ({states["normal"]["glyph"]})')
        print(f'[OK] {icon_name}-active.png ({states["active"]["glyph"]})')

    print(f'\nDone! 10 icons generated -> {src_dir}')


if __name__ == '__main__':
    main()
