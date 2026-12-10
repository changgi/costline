import pathlib

p = pathlib.Path('index.html')
s = p.read_text(encoding='utf-8')
s = s.replace(
  '<div class="stackbar" role="img" aria-label="공고별 판정 분포 — 유효 1 · 기간과 가격 2 · 낙찰 무효 3 · 기록과 식별 미비 6">\n          <i data-k="good" style="width:8.3%"></i>\n          <i data-k="fair" style="width:16.7%"></i>\n          <i data-k="bad" style="width:25%"></i>\n          <i data-k="none" style="width:50%"></i>\n        </div>',
  '<div class="stackbar" role="img" aria-label="공고별 판정 분포 — 유효 1 · 기간과 가격 3 · 입찰과 낙찰 3 · 식별과 계약과 기록 5">\n          <i data-k="good" style="width:8.3%"></i>\n          <i data-k="fair" style="width:25%"></i>\n          <i data-k="bad" style="width:25%"></i>\n          <i data-k="none" style="width:41.7%"></i>\n        </div>')
s = s.replace('<li><i style="background:#8fa39a"></i>낙찰 무효</li>\n          <li><i style="background:#975919"></i>기록·식별 미비</li>',
              '<li><i style="background:#8fa39a"></i>입찰·낙찰</li>\n          <li><i style="background:#975919"></i>식별·계약·기록</li>')
p.write_text(s, encoding='utf-8')

q = pathlib.Path('_mk_i18n.py')
t = q.read_text(encoding='utf-8')
t = t.replace('"Verdict mix — 1 sound · 2 period or price · 3 award invalid · 6 record or identity gaps",',
              '"Verdict mix — 1 sound · 3 period or price · 3 bid or award · 5 identity, contract or record",')
t = t.replace('"Award invalid",\n    "Record & identity gaps",', '"Bid & award",\n    "Identity, contract, record",')
q.write_text(t, encoding='utf-8')
print('ok')
