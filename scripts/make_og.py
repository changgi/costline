#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Costline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (244, 241, 233)
CARD = (253, 252, 248)
INK = (17, 24, 32)
DEEP = (34, 51, 63)
DEEP2 = (56, 80, 94)
MUT = (68, 76, 86)
FAINT = (98, 104, 116)
RULE = (212, 208, 196)
SIGNAL = (160, 58, 42)
SIGNAL_SOFT = (246, 227, 221)
OK = (29, 77, 62)
OK_SOFT = (226, 238, 231)

NAME = "Costline"
SUB = "공사·용역 원가계산서"
HEAD_1 = "이 계산서,"
HEAD_2 = "숫자가 맞나"
CHIPS = [("12", "표본 계산서"), ("8", "검산 신호"), ("21", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Costline">\n'
    '<rect width="64" height="64" rx="13" fill="#22333f"/>\n'
    '<path d="M19 15h22M19 15v34" stroke="#dbe6e0" stroke-width="3" stroke-linecap="round"/>\n'
    '<path d="M27 24h18M27 32h18M27 40h12" stroke="#dbe6e0" stroke-width="2.6" stroke-linecap="round"/>\n'
    '<circle cx="48" cy="47" r="9" fill="#a03a2a"/>\n'
    '<path d="M44.6 47l2.4 2.6 4.4-5" stroke="#f2e6d3" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def _wrap(d, text, font, max_w):
    lines, cur = [], ""
    for ch in text:
        if d.textlength(cur + ch, font=font) <= max_w:
            cur += ch
        else:
            lines.append(cur)
            cur = ch
    if cur:
        lines.append(cur)
    return lines


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(240, 237, 229))
    d.ellipse([-260, -260, 520, 300], fill=(235, 232, 222))
    d.ellipse([840, -180, 1480, 320], fill=(246, 232, 226))

    # 머리글
    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((85, 75), "CL", font=sans(26), fill=(223, 231, 234))
    d.text((148, 66), NAME, font=sans(34) if False else serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "one estimate, five lines", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(76), fill=INK)
    d.text((74, 274), HEAD_2, font=serif(76), fill=DEEP)

    body = "일반관리비 8·6.5·5% · 이윤은 재료비를 빼고 · 안전관리비 2.15~1.67% · 부가세 10%"
    d.text((78, 388), body, font=sans(22), fill=DEEP2)

    # 카드
    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 270

    # 점수 배지
    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(214, 176, 166), width=1)
    d.text((W - 300, 462), "표본 82.3 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 17건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "변경gi.github.io/costline".replace("변경", "chang"), font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    # 아이콘 — 어두운 사각형과 선
    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        w = max(2, size // 14)
        di.line([(size * 0.30, size * 0.24), (size * 0.30, size * 0.76)], fill=(223, 231, 234, 255), width=w)
        di.line([(size * 0.30, size * 0.24), (size * 0.62, size * 0.24)], fill=(223, 231, 234, 255), width=w)
        lw = max(1, size // 22)
        for i, y in enumerate((0.40, 0.52, 0.64)):
            di.line([(size * 0.42, size * y), (size * (0.76 if i < 2 else 0.64), size * y)], fill=(223, 231, 234, 255), width=lw)
        ci = size * 0.74
        di.ellipse([ci - size * 0.14, ci - size * 0.14 + size * 0.04, ci + size * 0.14, ci + size * 0.14 + size * 0.04], fill=SIGNAL + (255,))
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
