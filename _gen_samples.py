#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 원가계산서 12행(불량·갖춘)을 계산해 data/samples.js 를 만든다. 숫자를 손으로 쓰지 않는다."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent


def safety_rate(base):
    if base < 5e8:
        return 2.15
    if base < 5e9:
        return 1.86
    if base < 1.2e10:
        return 1.72
    return 1.67


def sheet(kind_key, m, l, e, oh_rate, pf_rate, *, pf_with_material=False, oh_factor=1.0, vat_factor=0.1,
          total_fix=False, safety=True, sic=True, emp=True, direct_delta=0, oh_rate_blank=False):
    direct = m + l + e + direct_delta
    oh = round((m + l + e) * oh_rate / 100 * oh_factor) if not oh_rate_blank else round((m + l + e) * 6 / 100)
    base = (m + l + e + oh) if pf_with_material else (l + e + oh)
    pf = round(base * pf_rate / 100)
    sic_v = round(l * 0.036) if sic else ""
    emp_v = round(l * 0.011) if emp else ""
    saf_v = round((m + l) * safety_rate(m + l) / 100) if (safety and kind_key == "works") else ""
    vat = round((direct + oh + pf) * vat_factor)
    total = direct + oh + pf + (round((direct + oh + pf) * 0.1) if total_fix else vat)
    return dict(direct=direct, oh=oh, pf=pf, sic=sic_v, emp=emp_v, safety=saf_v, vat=vat, total=total)


BAD = [
    ("CN-2026-001", "본관 냉난방 설비 교체공사", "가상시설관리공단", "공사(종합)", "2026-11-01", "2026-11-06", 60000000, 40000000, 20000000, 8, 15, {}, "김검토"),
    ("CN-2026-002", "도서관 전기설비 보수공사", "가상교육청", "공사(전문)", "2026-10-28", "2026-11-03", 420000000, 260000000, 120000000, 8, 15, {}, ""),
    ("CN-2026-003", "청사 외벽 도장공사", "가상구청", "공사(전문)", "2026-11-02", "2026-11-07", 90000000, 70000000, 30000000, 8, 15, {"pf_with_material": True}, "이심사"),
    ("CN-2026-004", "옥외 조경 유지관리 용역", "가상공원관리소", "용역(기타)", "2026-11-01", "2026-11-05", 8000000, 38000000, 6000000, 6, 10, {"oh_factor": 0.9}, "최검토"),
    ("CN-2026-004", "상하수도 관로 긴급 보수공사(재검토)", "가상시", "공사(전문)", "2026-10-30", "2026-11-04", 150000000, 110000000, 40000000, 8, 15, {"safety": False}, "정원가"),
    ("CN-2026-006", "전산장비 구매·설치", "가상재단", "제조·구매", "2026-11-01", "2026-11-06", 168000000, 12000000, 20000000, 7, 25, {"sic": False, "emp": False}, "한검토"),
    ("CN-2026-007", "청소년센터 리모델링공사", "가상청소년재단", "공사(종합)", "2026-11-03", "2026-11-08", 78000000, 52000000, 20000000, 8, 15, {"vat_factor": 0.09, "total_fix": True}, ""),
    ("CN-2026-008", "홈페이지 유지보수 용역", "가상도서관", "용역(기타)", "2026-11-01", "2026-11-05", 3000000, 33000000, 4000000, 6, 10, {"direct_delta": 2000000}, "서검토"),
    ("", "폐기물 처리 위탁 용역", "", "용역(기타)", "", "2026-11-05", 2000000, 26000000, 4000000, 6, 10, {}, ""),
    ("CN-2026-010", "노후 승강기 교체공사", "가상주택공사", "공사(종합)", "2026-10-29", "2026-11-04", 260000000, 150000000, 70000000, 8, 20, {}, "윤심사"),
    ("CN-2026-011", "행사 운영 대행 용역", "가상문화재단", "용역(행사)", "2026-11-02", "2026-11-06", 4000000, 46000000, 8000000, 8, 10, {"oh_rate_blank": True}, "강검토"),
    ("CN-2026-012", "안내표지판 제작·설치", "가상공원관리소", "제조·구매", "2025-03-02", "", 0, 4000000, 3000000, 11, 25, {}, ""),
]

CLEAN = [
    ("CN-2026-101", "본관 냉난방 설비 교체공사", "가상시설관리공단", "공사(종합)", "2026-11-01", "2026-11-06", 60000000, 40000000, 20000000, 8, 15, {}),
    ("CN-2026-102", "도서관 전기설비 보수공사", "가상교육청", "공사(전문)", "2026-10-28", "2026-11-03", 420000000, 260000000, 120000000, 6.5, 15, {}),
    ("CN-2026-103", "청사 외벽 도장공사", "가상구청", "공사(전문)", "2026-11-02", "2026-11-07", 90000000, 70000000, 30000000, 8, 15, {}),
    ("CN-2026-104", "옥외 조경 유지관리 용역", "가상공원관리소", "용역(기타)", "2026-11-01", "2026-11-05", 8000000, 38000000, 6000000, 6, 10, {}),
    ("CN-2026-105", "상하수도 관로 긴급 보수공사", "가상시", "공사(전문)", "2026-10-30", "2026-11-04", 150000000, 110000000, 40000000, 8, 15, {}),
    ("CN-2026-106", "전산장비 구매·설치", "가상재단", "제조·구매", "2026-11-01", "2026-11-06", 168000000, 12000000, 20000000, 7, 25, {}),
    ("CN-2026-107", "청소년센터 리모델링공사", "가상청소년재단", "공사(종합)", "2026-11-03", "2026-11-08", 78000000, 52000000, 20000000, 8, 15, {}),
    ("CN-2026-108", "홈페이지 유지보수 용역", "가상도서관", "용역(기타)", "2026-11-01", "2026-11-05", 3000000, 33000000, 4000000, 6, 10, {}),
    ("CN-2026-109", "폐기물 처리 위탁 용역", "가상환경공단", "용역(폐기물)", "2026-11-01", "2026-11-06", 2000000, 26000000, 4000000, 10, 10, {}),
    ("CN-2026-110", "노후 승강기 교체공사", "가상주택공사", "공사(종합)", "2026-10-29", "2026-11-04", 260000000, 150000000, 70000000, 8, 15, {}),
    ("CN-2026-111", "행사 운영 대행 용역", "가상문화재단", "용역(행사)", "2026-11-02", "2026-11-06", 4000000, 46000000, 8000000, 8, 10, {}),
    ("CN-2026-112", "안내표지판 제작·설치", "가상공원관리소", "제조·구매", "2026-10-05", "2026-11-04", 12000000, 4000000, 3000000, 11, 25, {}),
]

TITLES_EN = {
    "본관 냉난방 설비 교체공사": "HVAC replacement in the main building",
    "도서관 전기설비 보수공사": "Library electrical repair",
    "청사 외벽 도장공사": "Office exterior painting",
    "옥외 조경 유지관리 용역": "Outdoor landscaping maintenance",
    "상하수도 관로 긴급 보수공사(재검토)": "Emergency water main repair (re-review)",
    "상하수도 관로 긴급 보수공사": "Emergency water main repair",
    "전산장비 구매·설치": "IT equipment purchase and setup",
    "청소년센터 리모델링공사": "Youth centre remodelling",
    "홈페이지 유지보수 용역": "Website maintenance",
    "폐기물 처리 위탁 용역": "Waste disposal outsourcing",
    "노후 승강기 교체공사": "Aged lift replacement",
    "행사 운영 대행 용역": "Event operation agency",
    "안내표지판 제작·설치": "Signboard production and installation",
}
ORGS_EN = {
    "가상시설관리공단": "Ga-sang Facilities Corporation",
    "가상교육청": "Ga-sang Office of Education",
    "가상구청": "Ga-sang District Office",
    "가상공원관리소": "Ga-sang Park Office",
    "가상시": "Ga-sang City",
    "가상재단": "Ga-sang Foundation",
    "가상청소년재단": "Ga-sang Youth Foundation",
    "가상도서관": "Ga-sang Library",
    "가상환경공단": "Ga-sang Environment Corporation",
    "가상주택공사": "Ga-sang Housing Corporation",
    "가상문화재단": "Ga-sang Culture Foundation",
}
KIND_EN = {
    "공사(종합)": "Works (general)", "공사(전문)": "Works (specialty)",
    "용역(기타)": "Services (other)", "용역(폐기물)": "Services (waste disposal)", "용역(행사)": "Services (event)",
    "제조·구매": "Goods (manufacture)",
}

COLS = ["no", "title", "org", "kind", "baseDate", "material", "labor", "expense", "direct", "ohRate", "oh",
        "pfRate", "pf", "sic", "emp", "safety", "vat", "total", "reviewer", "reviewDate", "note"]

HEAD_KO = ("계산서번호,사업명,발주기관,구분,단가기준일,재료비,노무비,경비,순원가,일반관리비율,일반관리비,"
           "이윤율,이윤,산재보험료,고용보험료,산업안전보건관리비,부가세,총액,검토자,검토일,비고")
HEAD_EN = ("Estimate no,Project,Authority,Kind,Rates as of,Material,Labor,Expense,Direct cost,Overhead rate %,Overhead,"
           "Profit rate %,Profit,Accident insurance,Employment insurance,Safety cost,VAT,Total,Reviewer,Review date,Note")


def kind_key(kind):
    if kind.startswith("공사"):
        return "works"
    if kind.startswith("용역"):
        return "services"
    return "goods"


def rows_for(data, clean=False):
    out = []
    for r in data:
        if clean:
            no, title, org, kind, bd, rd, m, l, e, ohr, pfr, kw = r
            reviewer = "김검토"
        else:
            no, title, org, kind, bd, rd, m, l, e, ohr, pfr, kw, reviewer = r
        v = sheet(kind_key(kind), m, l, e, ohr, pfr, **kw)
        rec = dict(no=no, title=title, org=org, kind=kind, baseDate=bd, material=m, labor=l, expense=e,
                   direct=v["direct"], ohRate=("" if kw.get("oh_rate_blank") else ohr), oh=v["oh"], pfRate=pfr,
                   pf=v["pf"], sic=v["sic"], emp=v["emp"], safety=v["safety"], vat=v["vat"], total=v["total"],
                   reviewer=reviewer, reviewDate=rd, note="")
        out.append(rec)
    return out


def csv_text(head, recs, en=False):
    lines = [head]
    for rec in recs:
        vals = []
        for c in COLS:
            v = rec[c]
            if en and c == "title":
                v = TITLES_EN[v]
            elif en and c == "org":
                v = ORGS_EN.get(v, "") if v else ""
            elif en and c == "kind":
                v = KIND_EN[v]
            vals.append(str(v))
        lines.append(",".join(vals))
    return "\n".join(lines)


bad_ko = csv_text(HEAD_KO, rows_for(BAD))
clean_ko = csv_text(HEAD_KO, rows_for(CLEAN, clean=True))
bad_en = csv_text(HEAD_EN, rows_for(BAD), en=True)
clean_en = csv_text(HEAD_EN, rows_for(CLEAN, clean=True), en=True)

js = f'''/* 표본 — 가상 기관의 원가계산서(공사·용역·제조) 요약입니다.
   사업명·기관·금액은 표본을 위해 지어낸 값이며 실존 계산서의 검토와 관계가 없습니다.
   기준일은 2026-12-10이고 모든 금액은 원 단위입니다. 열은 아래 COLS 순서로 만듭니다. */

export const COLS = ["no", "title", "org", "kind", "baseDate", "material", "labor", "expense", "direct",
  "ohRate", "oh", "pfRate", "pf", "sic", "emp", "safety", "vat", "total", "reviewer", "reviewDate", "note"];

export const HEAD_KO = {HEAD_KO!r};
export const HEAD_EN = {HEAD_EN!r};

const BAD_KO = `{bad_ko}`;
const CLEAN_KO = `{clean_ko}`;
const BAD_EN = `{bad_en}`;
const CLEAN_EN = `{clean_en}`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {{
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}}
'''

(ROOT / "data" / "samples.js").write_text(js, encoding="utf-8")
print("wrote data/samples.js")
