#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 짝지어 data/i18n-pairs.json 과 i18n.js 를 만든다.

번역은 data/_nodes.json 의 순서와 같은 TR 목록으로 준다(원문을 다시 타이핑하지 않기 위해).

사용법: python3 _mk_i18n.py          (누락 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
RUNTIME = pathlib.Path("/workspace/_bjgroup/memorymark/i18n.js")

TITLE_EN = "Costline — does this estimate add up?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "Does this estimate add up?",
    "og:description": "Material, labor and expense add up; overhead and profit are rates on top. Profit leaves material out — that one line is what this tool checks. Never sent.",
    "twitter:title": "Costline — does this estimate add up?",
    "twitter:description": "Overhead ceilings, a profit base without material, safety cost rates, 10% VAT. Eight signals on a cost estimate.",
    "og:image:alt": "Costline screen — eight signals on a works and services cost estimate",
}

TR = [
    'Costline — does this estimate add up?',
    'Skip to the estimate register',
    'Costline home',
    'Works and services cost estimate',
    'Main sections',
    'Estimate',
    'Verdict',
    'By estimate',
    'To do',
    'Report',
    'Rules',
    'This estimate,',
    'does it add up?',
    "A cost estimate stands on five items. Material, labor and expense are added into the direct cost; that total is multiplied by the overhead rate to give overhead; labor, expense and overhead are multiplied by the profit rate to give profit; and finally 10% VAT is added. This is where the mistakes sit — the overhead rate steps down from 8% to 5% with the size of the works and last year's rate is reused, material is folded into the profit base, the safety and health cost is left out, or VAT is taken on the total instead of the supply value. This tool sets an estimate against those five lines and the ceilings, and points to the places that do not match, row by row. Run it before a contract, or before a cost-review file is made. The estimate is neither stored nor sent.",
    'Try the sample',
    'Check my own estimate',
    'How it checks',
    'sample estimates',
    'check signals',
    'register fields',
    'sent',
    'Sample cost estimates, verdict summary',
    'Sample · 12 fictional estimates',
    '12 rows · 21 fields',
    '18 findings',
    'Verdict mix — 1 sound · 4 overhead or profit · 3 identity · 4 insurance, total or review',
    'Sound',
    'Overhead & profit',
    'Identity',
    'Insurance, total, review',
    'Where it does not add up',
    'Library electrical repair',
    'Overhead rate exceeded',
    '8% (ceiling 6.5%)',
    'Office exterior painting',
    'Profit base wrong',
    'Material included',
    'Emergency water main repair (re-review)',
    'No safety cost',
    'No safety and health cost',
    'Over the ceiling',
    'Material in profit',
    'No safety cost',
    '01 — Estimate',
    'One line per estimate is enough',
    'A header line, then one line per estimate. Commas and tabs both work, and a summary table copied from Excel pastes straight in. Write the kind as works (general), works (specialty), services (other), services (event), services (waste disposal) or goods (manufacture) — the bracket chooses the size step and the sector ceiling. Rates may be plain numbers with or without %, amounts may be won figures or written as 150 million, and the direct cost may be left blank to be computed from the three items. Dates in 2026-11-01 form are safest. The register is read inside the browser only.',
    'Cost estimate summary register',
    'Choose a register file',
    'Sample — estimates that do not add up',
    'Sample — estimates that do',
    'Check',
    'Clear',
    'Header example — estimate no, project, authority, kind, rates as of, material, labor, expense, direct cost, overhead rate, overhead, profit rate, profit, accident insurance, employment insurance, safety cost, VAT, total, reviewer, review date, note. Similar column names are recognised; missing ones are skipped.',
    '02 — Verdict',
    'Did this estimate hold those five lines?',
    'Each of the eight signals looks at a different place. Estimate and identity: can it be fixed by number and project? Cost build-up: do material, labor and expense add up to the direct cost? Overhead: is it the direct cost times the rate, and is the rate inside the size ceiling? Profit: is it labor, expense and overhead times the rate, inside its ceiling? Insurance: were accident and employment premiums booked on labor? Safety cost: is it at least the base amount times the rate? VAT and total: is VAT 10% of the supply value and does the total equal the four items? Review and basis: are the price basis date, reviewer and review date kept? Each signal loses points in proportion to the rows it catches.',
    'Estimate score',
    'High',
    'Medium',
    'Low',
    'Eight signals',
    'What was found',
    'Severity filter',
    'All',
    '03 — By estimate',
    'Which estimate to look at first',
    'One bar is one estimate, and its length is how much identity, cost build-up, overhead, profit, insurance, safety cost, VAT and review that row carries. A low row is an estimate that cannot yet go to cost review. Starting with the ones over a ceiling and the ones with material in the profit base splits the list into estimates whose amounts change and estimates where only the papers change.',
    'Row completeness',
    '90 and above',
    '75–90',
    'Below 75',
    'Estimate, overhead, profit',
    'Issue filter',
    'Estimate & id',
    'Overhead',
    'Profit',
    'VAT & total',
    'Insurance & safety',
    'Overhead rate',
    'Profit base',
    'Total',
    '04 — To do',
    'Three things to change now',
    'Start with the signal that lost the most. For a rate above its step, take the rate again from the step table (general works at KRW 5bn and 30bn, specialty at 500m and 3bn) and redo the amount. For an estimate with material in the profit base, recompute on labor, expense and overhead. For works without a safety cost, book it at the rate for the base band (2.15, 1.86, 1.72, 1.67%) and add VAT again at 10% of the supply value. After fixing, run the same register again and note how the score and the finding count moved.',
    'Check list',
    '05 — Report',
    'Put the conditions beside the numbers',
    'How many out of how many, and against which ceilings and rates. The report does not judge whether a ceiling price is reasonable or hold the author responsible; it lists what to look at again before a cost review.',
    'Copy text',
    'Save Markdown',
    'Save TXT',
    'Save JSON',
    'Save CSV',
    'Print · PDF',
    '06 — Rules',
    'What is counted, and what is not',
    'Cost stands on five items',
    'Article 6 of the Enforcement Rule of the Act on Contracts to Which a Local Government Is a Party requires a cost-based ceiling price to carry material, labor, expense, overhead and profit; overhead is the material, labor and expense total times the overhead rate, and profit is the labor, expense and overhead total times the profit rate. Material is left out of the profit base. This tool checks whether the amount in the register matches that formula within one won, or instead matches a figure with material folded in.',
    'Overhead is set by size and sector',
    'Article 8 of the same rule caps overhead at 8% for works, 5–10% by sector for services (10 waste, 9 facility management, 8 events, 10 equipment maintenance, 5 travel, 6 other) and 6–14% by sector for goods. Article 20 of the contract rules on ceiling prices steps works down by size — general works 8.0% under KRW 5bn, 6.5% to KRW 30bn, 5.0% above; specialty, electrical, ICT, fire and other works 8.0% under KRW 500m, 6.5% to KRW 3bn, 5.0% above.',
    'Profit, safety cost and VAT',
    "Profit ceilings are 15% for works, 25% for goods (other than imported), 10% for imported goods and 10% for services (Article 8② of the same rule). The safety and health management cost is booked at 2.15% of the base (material plus labor) under KRW 500m, 1.86% to KRW 5bn, 1.72% to KRW 12bn and 1.67% above. Accident and employment premiums apply to labor, and VAT is 10% of the supply value, booked separately (Value Added Tax Act, Article 30). Where an institution's own rule or notice sets another rate, that rate prevails.",
    "A low score means “this estimate cannot yet go to cost review”. It is not a judgment on whether a ceiling price is reasonable or on the author's responsibility, and does not replace an audit, an investigation or a cost review. Where the design, the work quantities or the unit prices set another value, that value prevails. This page is not an audit or a staff appraisal.",
    'A static page that compares works, services and goods cost estimates against eight signals and points, row by row, to gaps in the overhead ceiling, the profit base, premiums, the safety cost, VAT and the total. The estimate is neither stored nor sent anywhere.',
    'Footer links',
    'GitHub repository',
    'Guide',
    'MIT licence',
    'Made by',
    '© 2026 Song Chang-gi · MIT License · no personal data',
    'Version',
    '· zero external CDN · static page',
]


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    if len(nodes) != len(TR):
        print(f"노드 {len(nodes)}개 · 번역 {len(TR)}개 — 개수가 다릅니다")
        return 1
    pairs = dict(zip(nodes, TR))
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = RUNTIME.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
