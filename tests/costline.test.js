import { describe, it, expect } from "vitest";
import {
  analyze, parseMoney, parseRate, parseDate, dayDiff, hasText, kindOf,
  overheadCap, profitCap, safetyRate, classifyRow, rowVerdict, toCsv,
  gradeOf, bandOf, AXES, parseTable, parseCsvLine,
} from "../assets/costline.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

describe("값 해석", () => {
  it("원 단위와 억·만 표기를 읽는다", () => {
    expect(parseMoney("152,000,000")).toBe(152000000);
    expect(parseMoney("1억 5천만")).toBe(150000000);
    expect(parseMoney("3,500만원")).toBe(35000000);
    expect(parseMoney("12억")).toBe(1200000000);
    expect(parseMoney("0")).toBe(0);
    expect(parseMoney("없음")).toBeNull();
    expect(parseMoney("")).toBeNull();
  });

  it("비율은 %와 소수를 모두 받는다", () => {
    expect(parseRate("8")).toBe(8);
    expect(parseRate("6.5%")).toBe(6.5);
    expect(parseRate("0.1")).toBe(10);
    expect(parseRate("")).toBeNull();
  });

  it("날짜 형식 세 가지를 같은 값으로 읽는다", () => {
    expect(parseDate("2026-11-01")).toBe(Date.UTC(2026, 10, 1));
    expect(parseDate("2026.11.1")).toBe(Date.UTC(2026, 10, 1));
    expect(parseDate("2026년 11월 1일")).toBe(Date.UTC(2026, 10, 1));
    expect(parseDate("11/01")).toBeNull();
  });

  it("날짜 사이 일수를 센다", () => {
    expect(dayDiff("2026-11-01", "2026-11-12")).toBe(11);
    expect(dayDiff("2026-11-12", "2026-11-01")).toBe(-11);
    expect(dayDiff("", "2026-11-01")).toBeNull();
  });
});

describe("요율 기준", () => {
  it("구분을 공사·용역·제조로 가른다", () => {
    expect(kindOf("공사(종합)")).toBe("works");
    expect(kindOf("Works (general)")).toBe("works");
    expect(kindOf("용역(기타)")).toBe("services");
    expect(kindOf("Services (other)")).toBe("services");
    expect(kindOf("제조·구매")).toBe("goods");
    expect(kindOf("Goods (manufacture)")).toBe("goods");
    expect(kindOf("")).toBeNull();
  });

  it("일반관리비율은 공사 규모별로 체감한다", () => {
    expect(overheadCap("공사(종합)", 4.9e9)).toBe(8);
    expect(overheadCap("공사(종합)", 5e9)).toBe(6.5);
    expect(overheadCap("공사(종합)", 2.99e10)).toBe(6.5);
    expect(overheadCap("공사(종합)", 3e10)).toBe(5);
    expect(overheadCap("공사(전문)", 4.9e8)).toBe(8);
    expect(overheadCap("공사(전문)", 5e8)).toBe(6.5);
    expect(overheadCap("공사(전문)", 3e9)).toBe(5);
    expect(overheadCap("Works (specialty)", 8e8)).toBe(6.5);
  });

  it("일반관리비율은 용역·제조 업종이 가른다", () => {
    expect(overheadCap("용역(폐기물)", 1e8)).toBe(10);
    expect(overheadCap("용역(시설물관리)", 1e8)).toBe(9);
    expect(overheadCap("용역(행사)", 1e8)).toBe(8);
    expect(overheadCap("용역(여행)", 1e8)).toBe(5);
    expect(overheadCap("용역(기타)", 1e8)).toBe(6);
    expect(overheadCap("제조·구매", 1e8)).toBe(11);
    expect(overheadCap("제조·구매(조립금속제품)", 1e8)).toBe(7);
    expect(overheadCap("제조·구매(수입물품)", 1e8)).toBe(8);
    expect(overheadCap("", 1e8)).toBeNull();
  });

  it("이윤율 상한은 계약 종류가 가른다", () => {
    expect(profitCap("공사(종합)")).toBe(15);
    expect(profitCap("제조·구매")).toBe(25);
    expect(profitCap("제조·구매(수입물품)")).toBe(10);
    expect(profitCap("용역(기타)")).toBe(10);
    expect(profitCap("Goods (manufacture)")).toBe(25);
  });

  it("산업안전보건관리비 요율은 대상액 구간이 가른다", () => {
    expect(safetyRate(4.9e8)).toBe(2.15);
    expect(safetyRate(5e8)).toBe(1.86);
    expect(safetyRate(4.99e9)).toBe(1.86);
    expect(safetyRate(5e9)).toBe(1.72);
    expect(safetyRate(1.2e10)).toBe(1.67);
  });
});

describe("대장 파싱", () => {
  it("쉼표와 탭을 모두 받는다", () => {
    const a = parseTable("계산서번호\t사업명\nCN-\t도장공사");
    expect(a.ok).toBe(true);
    expect(a.delim).toBe("\t");
    expect(a.rows[0].titleRaw).toBe("도장공사");
  });

  it("머리글이 없으면 거절한다", () => {
    expect(parseTable("a,b\n1,2").ok).toBe(false);
    expect(parseTable("").ok).toBe(false);
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    expect(parseCsvLine('1,"가, 나",3', ",")).toEqual(["1", "가, 나", "3"]);
  });

  it("열 이름이 달라도 알아본다", () => {
    const t = parseTable("사업명,발주기관,노무비,일반관리비율\n어떤 공사,모 기관,1000000,8");
    expect(t.rows[0].laborRaw).toBe("1000000");
    expect(t.rows[0].ohRateRaw).toBe("8");
    expect(t.rows[0].orgRaw).toBe("모 기관");
  });

  it("빈 칸은 없는 값으로 읽는다", () => {
    expect(hasText("")).toBe(false);
    expect(hasText("없음")).toBe(false);
    expect(hasText("제조·구매")).toBe(true);
  });
});

describe("표본 검산", () => {
  it("어긋난 표본 — 82.3 B, 게이트 닫힘", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(82.3);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("blocked");
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.findings).toBe(17);
    expect(bad.stats.highCount).toBe(14);
    expect(bad.stats.medCount).toBe(3);
    expect(bad.stats.lowCount).toBe(0);
    expect(bad.stats.blocked).toBe(5);
    expect(bad.stats.avgRow).toBe(91.8);
    expect(bad.stats.worst.score).toBe(81);
  });

  it("어긋난 표본의 여덟 신호 값", () => {
    expect(bad.axes).toEqual({
      identity: 9, cost: 12.8, overhead: 10.7, profit: 13.3,
      insurance: 9.2, safety: 9.2, vat: 12.8, review: 5.3,
    });
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });

  it("맞게 선 표본 — 100.0 A+, 지적 0", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.stats.findings).toBe(0);
    expect(clean.stats.blocked).toBe(0);
    expect(clean.stats.avgRow).toBe(100);
  });

  it("영문 표본이 같은 점수를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.stats.findings).toBe(bad.stats.findings);
    expect(cleanEn.score).toBe(clean.score);
    expect(cleanEn.stats.findings).toBe(0);
  });

  it("지적 코드와 행 번호가 맞는다", () => {
    const code = (k) => bad.findings.find((f) => f.code === k);
    expect(code("oh_over_cap").rows).toEqual([2]);
    expect(code("pf_material_base").rows).toEqual([3]);
    expect(code("oh_bad_calc").rows).toEqual([4, 8]);
    expect(code("safety_missing").rows).toEqual([5]);
    expect(code("sic_missing").rows).toEqual([6]);
    expect(code("vat_bad_calc").rows).toEqual([7]);
    expect(code("total_bad_calc").rows).toEqual([7]);
    expect(code("no_missing").rows).toEqual([9]);
    expect(code("pf_over_cap").rows).toEqual([10]);
    expect(code("carry_over_residual")).toBeUndefined();
  });
});

describe("규칙 판정", () => {
  const row = (patch) => ({
    noRaw: "CN-1", titleRaw: "어떤 공사", orgRaw: "기관", kindRaw: "공사(전문)",
    baseDateRaw: "2026-11-01", materialRaw: "20000000", laborRaw: "30000000", expenseRaw: "10000000",
    directRaw: "60000000", ohRateRaw: "8", ohRaw: "4800000", pfRateRaw: "15", pfRaw: "6720000",
    sicRaw: "1080000", empRaw: "330000", safetyRaw: "1075000", vatRaw: "7152000",
    totalRaw: "78672000", reviewerRaw: "김검토", reviewDateRaw: "2026-11-05", noteRaw: "",
    ...patch,
  });

  it("기준을 지킨 행은 정상", () => {
    expect(rowVerdict(row({}))).toBe("clear");
  });

  it("일반관리비율이 구간 상한을 넘으면 잡는다", () => {
    /* 전문공사 6천만원 → 상한 8%, 9%는 넘는다 */
    const r = row({ ohRateRaw: "9", ohRaw: "5400000", pfRaw: "6510000", vatRaw: "7191000", totalRaw: "79101000" });
    expect(classifyRow(r).ohOverCap).toBe(true);
    expect(rowVerdict(r)).toBe("overhead");
  });

  it("일반관리비 금액이 율과 어긋나면 잡는다", () => {
    expect(classifyRow(row({ ohRaw: "5000000" })).ohBadCalc).toBe(true);
    expect(classifyRow(row({ ohRaw: "4800000" })).ohBadCalc).toBe(false);
  });

  it("이윤 기준액에 재료비가 들어가면 잡는다", () => {
    /* (60,000,000+4,800,000)×15% = 9,720,000 — 재료비 포함 오류 */
    const r = row({ pfRaw: "9720000" });
    expect(classifyRow(r).pfMaterialBase).toBe(true);
    expect(rowVerdict(r)).toBe("profit");
  });

  it("이윤율 상한을 넘으면 잡는다", () => {
    const r = row({ pfRateRaw: "20", pfRaw: "8960000" });
    expect(classifyRow(r).pfOverCap).toBe(true);
  });

  it("순원가가 세 비목의 합과 다르면 잡는다", () => {
    expect(classifyRow(row({ directRaw: "62000000" })).directMismatch).toBe(true);
    expect(rowVerdict(row({ directRaw: "62000000" }))).toBe("cost");
  });

  it("산업안전보건관리비가 요율에 못 미치면 잡는다", () => {
    /* 대상액 5천만원 → 2.15% = 1,075,000원 */
    expect(classifyRow(row({ safetyRaw: "900000" })).safetyShort).toBe(true);
    expect(classifyRow(row({ safetyRaw: "1075000" })).safetyShort).toBe(false);
    expect(classifyRow(row({ safetyRaw: "" })).hasSafety).toBe(false);
  });

  it("용역에는 안전관리비를 요구하지 않는다", () => {
    const r = row({ kindRaw: "용역(기타)", safetyRaw: "", ohRateRaw: "6", ohRaw: "3600000", pfRaw: "6360000",
      vatRaw: "6996000", totalRaw: "76956000" });
    const c = classifyRow(r);
    expect(c.kind).toBe("services");
    expect(bad.findings.every((f) => f.code !== "nope")).toBe(true);
    expect(r.safetyRaw).toBe("");
  });

  it("부가세가 10%와 다르면 잡고, 총액도 함께 본다", () => {
    expect(classifyRow(row({ vatRaw: "7000000" })).vatBadCalc).toBe(true);
    expect(classifyRow(row({ totalRaw: "80000000" })).totalBadCalc).toBe(true);
    expect(classifyRow(row({})).vatBadCalc).toBe(false);
    expect(classifyRow(row({})).totalBadCalc).toBe(false);
  });

  it("보험료가 노무비의 3%에 못 미치면 잡는다", () => {
    expect(classifyRow(row({ sicRaw: "300000", empRaw: "100000" })).insLow).toBe(true);
    expect(classifyRow(row({ sicRaw: "1080000", empRaw: "330000" })).insLow).toBe(false);
  });

  it("단가기준일이 6개월 넘게 앞서면 잡는다", () => {
    expect(classifyRow(row({ baseDateRaw: "2025-01-02" })).baseOld).toBe(true);
    expect(classifyRow(row({ baseDateRaw: "2026-10-01" })).baseOld).toBe(false);
  });

  it("한도 초과가 있으면 게이트를 닫는다", () => {
    const text = "계산서번호,사업명,발주기관,구분,재료비,노무비,경비,일반관리비율,일반관리비,이윤율,이윤,부가세,총액\n" +
      "C1,가,나,공사(전문),20000000,30000000,10000000,9,5400000,15,6510000,7041000,77541000";
    expect(analyze(text).band).toBe("blocked");
  });
});

describe("내보내기와 등급", () => {
  it("CSV 머리글과 행 수", () => {
    const csv = toCsv(bad, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0].startsWith("행,계산서번호,사업명")).toBe(true);
    expect(lines[0].split(",").length).toBe(24);
  });

  it("영문 CSV 머리글", () => {
    expect(toCsv(bad, "en").split("\n")[0].startsWith("Row,Estimate no,Project")).toBe(true);
  });

  it("CSV 는 쉼표를 인용한다", () => {
    const out = analyze('계산서번호,사업명,발주기관\nC1,"가, 나",다');
    expect(toCsv(out, "ko")).toContain('"가, 나"');
  });

  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(82.3)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });

  it("게이트 경계", () => {
    expect(bandOf(92, false)).toBe("ready");
    expect(bandOf(92, true)).toBe("blocked");
    expect(bandOf(70, false)).toBe("partial");
    expect(bandOf(69.9, false)).toBe("poor");
  });
});
