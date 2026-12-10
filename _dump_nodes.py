#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열을 모아 data/_nodes.json 으로 덤프한다 (i18n 사전 작성용)."""
import json
import pathlib
import re
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.nodes = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        for k, v in attrs:
            if k in ("aria-label", "title", "alt", "placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+", " ", v).strip())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if self.skip:
            return
        s = re.sub(r"\s+", " ", d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s):
            self.nodes.append(s)


p = P()
p.feed(HTML)
nodes = list(dict.fromkeys(p.nodes))
out = ROOT / "data" / "_nodes.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(nodes, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(nodes)} nodes -> {out}")
for n in nodes:
    print("-", n[:90])
