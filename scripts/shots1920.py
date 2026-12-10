#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""1920px 대표 스크린샷 2장 (KO·EN)을 저장한다.

사용법: python3 scripts/shots1920.py [URL]
"""
from __future__ import annotations

import os
import pathlib
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]


def main() -> int:
    base = (sys.argv[1] if len(sys.argv) > 1 else "https://changgi.github.io/costline/").rstrip("/") + "/"
    out = ROOT / "shots1920"
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = b.new_context(viewport={"width": 1920, "height": 1080})
        for lang, name in (("ko", "costline-ko-1920.png"), ("en", "costline-en-1920.png")):
            page = ctx.new_page()
            page.goto(f"{base}?lang={lang}", wait_until="load")
            page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
            page.wait_for_timeout(900)
            page.screenshot(path=str(out / name), full_page=True)
            print("saved", out / name)
            page.close()
        b.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
