/*!
 * costline.js — 공사·제조·용역 원가계산서의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·classifyRow·rowVerdict 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「지방자치단체를 당사자로 하는 계약에 관한 법률 시행규칙」(이하 지방계약법 시행규칙) 제6조는
 *    원가계산에 의한 예정가격에 재료비·노무비·경비·일반관리비·이윤을 포함시키고, 일반관리비는
 *    (재료비+노무비+경비)에 일반관리비율을 곱한 금액, 이윤은 (노무비+경비+일반관리비)에 이윤율을
 *    곱한 금액이라고 정한다. 이윤의 기준액에 재료비가 들어가지 않는 것이 이 조문의 핵심이다.
 *  · 같은 규칙 제8조는 일반관리비율 상한을 공사 8%, 용역은 업종별 5~10%, 제조·구매는 업종별
 *    6~14%로, 이윤율 상한을 공사 15%·제조·구매 25%·수입물품 구매 10%·용역 10%로 정한다.
 *  · 계약예규 「예정가격 작성기준」 제20조는 공사 일반관리비율을 규모별로 체감한다 —
 *    종합공사 50억원 미만 8.0%·50억원 이상 300억원 미만 6.5%·300억원 이상 5.0%,
 *    전문·전기·정보통신·소방 및 기타공사 5억원 미만 8.0%·5억원 이상 30억원 미만 6.5%·
 *    30억원 이상 5.0%.
 *  · 같은 예규 제18조는 간접노무비를 직접노무비에 간접노무비율을 곱해 계상하고, 산업안전보건관리비는
 *    「산업안전보건법」과 고용노동부 고시의 대상액별 요율(5억원 미만 2.15%·5억원 이상 50억원 미만
 *    1.86%·50억원 이상 120억원 미만 1.72%·120억원 이상 1.67%)로 계상한다. 산재·고용보험료는
 *    노무비에 요율을 곱한다.
 *  · 부가가치는 「부가가치세법」 제30조에 따라 공급가액의 10%를 별도로 계상한다.
 *
 * 이 도구는 계산서에 적힌 수치만 센다. 예정가격의 적정성이나 계약담당자의 책임을 판정하지 않으며,
 * 감사·조사·원가심사를 대신하지 않는다. 발주기관의 예규·고시가 다른 요율을 두면 그 값이 우선이고,
 * 낮은 점수는 “이 계산서는 아직 검토를 통과하지 못했다”는 뜻이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "identity", ko: "계산서·식별", en: "Estimate & identity", max: 12 },
  { key: "cost", ko: "원가 구성", en: "Cost build-up", max: 14 },
  { key: "overhead", ko: "일반관리비", en: "Overhead", max: 16 },
  { key: "profit", ko: "이윤", en: "Profit", max: 16 },
  { key: "insurance", ko: "보험료", en: "Insurance", max: 10 },
  { key: "safety", ko: "안전관리비", en: "Safety cost", max: 10 },
  { key: "vat", ko: "부가세·총액", en: "VAT & total", max: 14 },
  { key: "review", ko: "검토·근거", en: "Review & basis", max: 8 },
];

const COLS = {
  no: ["계산서번호", "원가계산서번호", "계산서 번호", "estimate no", "cost sheet no", "sheet no", "no", "id"],
  title: ["사업명", "공사명", "용역명", "품명", "건명", "project", "title", "name", "work"],
  kind: ["구분", "계약종류", "공사종류", "유형", "kind", "type", "category", "contract type"],
  org: ["발주기관", "기관", "수요기관", "authority", "buyer", "org"],
  baseDate: ["단가기준일", "노임단가기준일", "기준일", "단가 기준일", "price basis date", "basis date", "rates as of"],
  material: ["재료비", "재료비합계", "material", "material cost", "materials"],
  labor: ["노무비", "노무비합계", "인건비", "labor", "labour", "labor cost"],
  expense: ["경비", "경비합계", "expense", "expenses", "other cost"],
  direct: ["순원가", "직접원가", "원가합계", "공사원가", "direct cost", "net cost", "prime cost"],
  ohRate: ["일반관리비율", "일반관리비율(%)", "관리비율", "overhead rate", "oh rate", "general admin rate"],
  oh: ["일반관리비", "일반관리비액", "overhead", "overhead cost", "general admin"],
  pfRate: ["이윤율", "이윤율(%)", "profit rate", "margin rate"],
  pf: ["이윤", "이윤액", "profit", "margin"],
  sic: ["산재보험료", "산재보험", "industrial accident insurance", "accident insurance", "workers compensation", "wc insurance"],
  emp: ["고용보험료", "고용보험", "employment insurance", "unemployment insurance"],
  safety: ["산업안전보건관리비", "안전관리비", "안전보건관리비", "safety cost", "safety management cost"],
  vat: ["부가세", "부가가치세", "vat", "sales tax"],
  total: ["총액", "합계", "총사업비", "도급액", "total", "grand total", "contract amount"],
  reviewer: ["검토자", "검토 담당", "reviewer", "checked by"],
  reviewDate: ["검토일", "검토일자", "review date", "checked on"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.title === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseMoney(raw) {
  const s = norm(raw).replace(/,/g, "").replace(/원$/, "");
  if (!s || NONE.test(low(s))) return null;
  const units = { "억": 1e8, "천만": 1e7, "백만": 1e6, "만": 1e4, "천": 1e3 };
  const re = /(\d+(?:\.\d+)?)\s*(억|천만|백만|만|천)?/g;
  let total = 0;
  let found = false;
  let m;
  while ((m = re.exec(s)) !== null) {
    const n = Number(m[1]);
    const u = m[2];
    if (u) { total += n * units[u]; found = true; }
    else if (!found && total === 0) total = n;
    else if (n) total += n;
  }
  if (!Number.isFinite(total) || (total === 0 && !/0/.test(s))) return null;
  return total;
}

export function parseRate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const pct = s.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pct) return Number(pct[1]);
  const n = s.match(/-?\d+(?:\.\d+)?/);
  if (!n) return null;
  const v = Number(n[0]);
  if (!Number.isFinite(v)) return null;
  return v > 0 && v <= 1 ? v * 100 : v;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/(\d{4})\D{1,4}(\d{1,2})\D{1,4}(\d{1,2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return Date.UTC(y, mo - 1, d);
}

export function dayDiff(fromRaw, toRaw) {
  const a = parseDate(fromRaw);
  const b = parseDate(toRaw);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

/* ── 요율 기준 ───────────────────────────────────────── */
export function kindOf(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/(공사|works?|construction|공구|시설공)/.test(s)) return "works";
  if (/(용역|service|services|위탁|연구)/.test(s)) return "services";
  if (/(제조|구매|물품|goods|manufactur|purchase|장비|물자)/.test(s)) return "goods";
  return null;
}

/* 일반관리비율 상한 (지방계약법 시행규칙 제8조 + 예정가격 작성기준 제20조) */
export function overheadCap(kindRaw, direct) {
  const kind = kindOf(kindRaw);
  const s = low(kindRaw);
  const d = direct || 0;
  if (kind === "works") {
    if (/(종합|general)/.test(s)) {
      if (d < 5e9) return 8;
      if (d < 3e10) return 6.5;
      return 5;
    }
    if (d < 5e8) return 8;
    if (d < 3e9) return 6.5;
    return 5;
  }
  if (kind === "services") {
    if (/(폐기물|재활용|waste|recycl)/.test(s)) return 10;
    if (/(시설물|경비|청소|facility|cleaning|security|guard)/.test(s)) return 9;
    if (/(장비.*유지|유지.*보수|maintenance|repair)/.test(s)) return 10;
    if (/(행사|사업지원|event|support)/.test(s)) return 8;
    if (/(여행|숙박|운송|보험|travel|transport|insurance)/.test(s)) return 5;
    return 6;
  }
  if (kind === "goods") {
    if (/(음식|식료|food|beverage)/.test(s)) return 14;
    if (/(섬유|의복|가죽|textile|apparel|leather)/.test(s)) return 8;
    if (/(나무|목재|wood|timber)/.test(s)) return 9;
    if (/(종이|인쇄|출판|paper|print)/.test(s)) return 14;
    if (/(화학|석유|석탄|고무|플라스틱|chemical|plastic|rubber|petrol)/.test(s)) return 8;
    if (/(비금속|광물|nonmetallic|mineral)/.test(s)) return 12;
    if (/(1차\s*금속|제1차|primary metal|steel)/.test(s)) return 6;
    if (/(조립|기계|장비|금속|machinery|equipment|assembl)/.test(s)) return 7;
    if (/(수입|import)/.test(s)) return 8;
    return 11;
  }
  return null;
}

/* 이윤율 상한 (지방계약법 시행규칙 제8조②) */
export function profitCap(kindRaw) {
  const kind = kindOf(kindRaw);
  if (kind === "works") return 15;
  if (kind === "goods") return /(수입|import)/.test(low(kindRaw)) ? 10 : 25;
  if (kind === "services") return 10;
  return null;
}

/* 산업안전보건관리비 요율 (고용노동부 고시 대상액별) */
export function safetyRate(baseAmount) {
  if (baseAmount === null || baseAmount === undefined) return null;
  if (baseAmount < 5e8) return 2.15;
  if (baseAmount < 5e9) return 1.86;
  if (baseAmount < 1.2e10) return 1.72;
  return 1.67;
}

const round1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const material = parseMoney(row.materialRaw);
  const labor = parseMoney(row.laborRaw);
  const expense = parseMoney(row.expenseRaw);
  const directRaw = parseMoney(row.directRaw);
  const sum = (material || 0) + (labor || 0) + (expense || 0);
  const direct = directRaw !== null ? directRaw : (material !== null || labor !== null || expense !== null ? sum : null);
  const ohRate = parseRate(row.ohRateRaw);
  const oh = parseMoney(row.ohRaw);
  const pfRate = parseRate(row.pfRateRaw);
  const pf = parseMoney(row.pfRaw);
  const sic = parseMoney(row.sicRaw);
  const emp = parseMoney(row.empRaw);
  const safety = parseMoney(row.safetyRaw);
  const vat = parseMoney(row.vatRaw);
  const total = parseMoney(row.totalRaw);

  const kind = kindOf(row.kindRaw);
  const ohCap = overheadCap(row.kindRaw, direct);
  const pfCap = profitCap(row.kindRaw);
  const ohExpected = direct !== null && ohRate !== null ? (direct * ohRate) / 100 : null;
  const pfBase = labor !== null || expense !== null || oh !== null ? (labor || 0) + (expense || 0) + (oh || 0) : null;
  const pfExpected = pfBase !== null && pfRate !== null ? (pfBase * pfRate) / 100 : null;
  /* 흔한 오류: 재료비까지 이윤 기준액에 넣은 경우 */
  const pfWrongBase = direct !== null && oh !== null && pfRate !== null ? ((direct + oh) * pfRate) / 100 : null;
  const insSum = (sic || 0) + (emp || 0);
  const insRate = labor ? (insSum / labor) * 100 : null;
  const safetyBase = (material || 0) + (labor || 0);
  const sRate = safetyRate(safetyBase || null);
  const vatExpected = direct !== null && oh !== null && pf !== null ? (direct + oh + pf) * 0.1 : null;
  const totalExpected = direct !== null && oh !== null && pf !== null && vat !== null ? direct + oh + pf + vat : null;
  const baseAge = dayDiff(row.baseDateRaw, row.reviewDateRaw);
  const no = norm(row.noRaw).toUpperCase();

  const near = (a, b) => a !== null && b !== null && Math.abs(a - b) <= 1.5;

  return {
    material, labor, expense, direct, directRaw, sum, ohRate, oh, pfRate, pf, sic, emp, safety, vat, total,
    kind, ohCap, pfCap, ohExpected, pfBase, pfExpected, pfWrongBase, insSum, insRate, safetyBase, sRate,
    vatExpected, totalExpected, baseAge,
    hasNo: hasText(row.noRaw),
    hasTitle: hasText(row.titleRaw),
    hasKind: kind !== null,
    hasOrg: hasText(row.orgRaw),
    hasBaseDate: parseDate(row.baseDateRaw) !== null,
    hasMaterial: material !== null,
    hasLabor: labor !== null,
    hasExpense: expense !== null,
    hasDirect: direct !== null,
    hasOhRate: ohRate !== null,
    hasOh: oh !== null,
    hasPfRate: pfRate !== null,
    hasPf: pf !== null,
    hasSic: sic !== null && sic > 0,
    hasEmp: emp !== null && emp > 0,
    hasSafety: safety !== null && safety > 0,
    hasVat: vat !== null,
    hasTotal: total !== null,
    hasReviewer: hasText(row.reviewerRaw),
    hasReviewDate: parseDate(row.reviewDateRaw) !== null,
    directMismatch: directRaw !== null && (material !== null || labor !== null || expense !== null) && Math.abs(directRaw - sum) > 1.5,
    ohOverCap: ohRate !== null && ohCap !== null && ohRate > ohCap + 1e-9,
    ohBadCalc: oh !== null && ohExpected !== null && !near(oh, ohExpected),
    pfOverCap: pfRate !== null && pfCap !== null && pfRate > pfCap + 1e-9,
    pfGoodBase: near(pf, pfExpected),
    pfMaterialBase: !near(pf, pfExpected) && near(pf, pfWrongBase),
    insLow: insRate !== null && insRate > 0 && insRate < 3,
    safetyShort: safety !== null && sRate !== null && safety < (safetyBase * sRate) / 100 - 1.5,
    vatBadCalc: vat !== null && vatExpected !== null && !near(vat, vatExpected),
    totalBadCalc: total !== null && totalExpected !== null && Math.abs(total - totalExpected) > 1.5,
    baseOld: baseAge !== null && baseAge > 185,
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const noCount = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw).toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, noCount);
    const name = { sample: r.titleRaw || `#${r.i}` };

    /* 1 — 계산서·식별 */
    if (!c.hasNo) { flag("identity", r.i); add("no_missing", "high", r.i, { sample: r.titleRaw || `#${r.i}` }); }
    if (!c.hasTitle) { flag("identity", r.i); add("title_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasOrg) { flag("identity", r.i); add("org_missing", "high", r.i, name); }
    if (!c.hasKind) { flag("identity", r.i); add("kind_missing", "med", r.i, { sample: r.kindRaw || r.titleRaw }); }
    if (c.dupNo) { flag("identity", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 원가 구성 */
    if (!c.hasMaterial && !c.hasLabor && !c.hasExpense) { flag("cost", r.i); add("cost_missing", "high", r.i, name); }
    else {
      if (!c.hasMaterial) { flag("cost", r.i); add("material_missing", "med", r.i, name); }
      if (!c.hasLabor && c.kind !== "goods") { flag("cost", r.i); add("labor_missing", "med", r.i, name); }
      if (!c.hasExpense) { flag("cost", r.i); add("expense_missing", "med", r.i, name); }
      if (c.directMismatch) { flag("cost", r.i); add("direct_mismatch", "high", r.i, { sample: r.titleRaw, diff: c.directRaw - c.sum }); }
    }

    /* 3 — 일반관리비 */
    if (!c.hasOhRate) { flag("overhead", r.i); add("oh_rate_missing", "high", r.i, name); }
    if (!c.hasOh) { flag("overhead", r.i); add("oh_missing", "high", r.i, name); }
    if (c.ohOverCap) { flag("overhead", r.i); add("oh_over_cap", "high", r.i, { sample: r.titleRaw, rate: c.ohRate, cap: c.ohCap }); }
    if (c.ohBadCalc) { flag("overhead", r.i); add("oh_bad_calc", "high", r.i, { sample: r.titleRaw, got: c.oh, want: c.ohExpected }); }

    /* 4 — 이윤 */
    if (!c.hasPfRate) { flag("profit", r.i); add("pf_rate_missing", "high", r.i, name); }
    if (!c.hasPf) { flag("profit", r.i); add("pf_missing", "high", r.i, name); }
    if (c.pfOverCap) { flag("profit", r.i); add("pf_over_cap", "high", r.i, { sample: r.titleRaw, rate: c.pfRate, cap: c.pfCap }); }
    if (c.pfMaterialBase) { flag("profit", r.i); add("pf_material_base", "high", r.i, { sample: r.titleRaw, got: c.pf, want: c.pfExpected, wrong: c.pfWrongBase }); }
    else if (!c.pfGoodBase && c.hasPf) { flag("profit", r.i); add("pf_bad_calc", "med", r.i, { sample: r.titleRaw, got: c.pf, want: c.pfExpected }); }

    /* 5 — 보험료 */
    if (!c.hasLabor) { /* already counted in cost */ }
    else {
      if (!c.hasSic) { flag("insurance", r.i); add("sic_missing", "high", r.i, name); }
      if (!c.hasEmp) { flag("insurance", r.i); add("emp_missing", "med", r.i, name); }
      if (c.insLow) { flag("insurance", r.i); add("ins_low", "low", r.i, { sample: r.titleRaw, rate: r2(c.insRate) }); }
    }

    /* 6 — 안전관리비 */
    if (c.kind === "works") {
      if (!c.hasSafety) { flag("safety", r.i); add("safety_missing", "high", r.i, name); }
      else if (c.safetyShort) {
        flag("safety", r.i);
        add("safety_short", "med", r.i, {
          sample: r.titleRaw, got: c.safety, rate: c.sRate,
          want: c.safetyBase ? (c.safetyBase * c.sRate) / 100 : null,
        });
      }
    }

    /* 7 — 부가세·총액 */
    if (!c.hasVat) { flag("vat", r.i); add("vat_missing", "high", r.i, name); }
    else if (c.vatBadCalc) { flag("vat", r.i); add("vat_bad_calc", "high", r.i, { sample: r.titleRaw, got: c.vat, want: c.vatExpected }); }
    if (!c.hasTotal) { flag("vat", r.i); add("total_missing", "high", r.i, name); }
    else if (c.totalBadCalc) { flag("vat", r.i); add("total_bad_calc", "high", r.i, { sample: r.titleRaw, got: c.total, want: c.totalExpected }); }

    /* 8 — 검토·근거 */
    if (!c.hasReviewer) { flag("review", r.i); add("reviewer_missing", "med", r.i, name); }
    if (!c.hasReviewDate) { flag("review", r.i); add("review_date_missing", "med", r.i, name); }
    if (!c.hasBaseDate) { flag("review", r.i); add("base_date_missing", "high", r.i, name); }
    else if (c.baseOld) { flag("review", r.i); add("base_date_old", "low", r.i, { sample: r.titleRaw, days: c.baseAge }); }
  }

  /* 축 점수 — 그 신호에 걸린 행의 비율만큼 잃는다. */
  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, noCount);
    let lost = 0;
    if (!c.hasNo) lost += 8;
    if (!c.hasTitle) lost += 6;
    if (!c.hasOrg) lost += 6;
    if (!c.hasKind) lost += 3;
    if (c.dupNo) lost += 5;
    if (!c.hasMaterial && !c.hasLabor && !c.hasExpense) lost += 8;
    else {
      if (!c.hasMaterial) lost += 3;
      if (!c.hasLabor && c.kind !== "goods") lost += 3;
      if (!c.hasExpense) lost += 2;
      if (c.directMismatch) lost += 6;
    }
    if (!c.hasOhRate) lost += 5;
    if (!c.hasOh) lost += 5;
    if (c.ohOverCap) lost += 6;
    if (c.ohBadCalc) lost += 6;
    if (!c.hasPfRate) lost += 4;
    if (!c.hasPf) lost += 4;
    if (c.pfOverCap) lost += 5;
    if (c.pfMaterialBase) lost += 7;
    else if (!c.pfGoodBase && c.hasPf) lost += 4;
    if (c.hasLabor) {
      if (!c.hasSic) lost += 4;
      if (!c.hasEmp) lost += 2;
      if (c.insLow) lost += 2;
    }
    if (c.kind === "works") {
      if (!c.hasSafety) lost += 5;
      else if (c.safetyShort) lost += 3;
    }
    if (!c.hasVat) lost += 5;
    else if (c.vatBadCalc) lost += 6;
    if (!c.hasTotal) lost += 5;
    else if (c.totalBadCalc) lost += 4;
    if (!c.hasReviewer) lost += 2;
    if (!c.hasReviewDate) lost += 2;
    if (!c.hasBaseDate) lost += 3;
    else if (c.baseOld) lost += 1;
    rowScore.push({
      i: r.i,
      title: r.titleRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      direct: c.direct,
      ohRate: c.ohRate === null ? null : round1(c.ohRate),
      total: c.total,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const blocked = rows.filter((r) => {
    const c = classifyRow(r, noCount);
    return c.ohOverCap || c.pfOverCap || c.pfMaterialBase || c.directMismatch || c.totalBadCalc;
  }).length;

  const stats = {
    rows: rows.length,
    sheets: noCount.size || rows.length,
    blocked,
    overCap: rows.filter((r) => { const c = classifyRow(r, noCount); return c.ohOverCap || c.pfOverCap; }).length,
    materialBase: rows.filter((r) => classifyRow(r, noCount).pfMaterialBase).length,
    noSafety: rows.filter((r) => { const c = classifyRow(r, noCount); return c.kind === "works" && !c.hasSafety; }).length,
    badTotal: rows.filter((r) => classifyRow(r, noCount).totalBadCalc).length,
    sumDirect: rows.reduce((s, r) => s + (classifyRow(r, noCount).direct || 0), 0),
    sumTotal: rows.reduce((s, r) => s + (classifyRow(r, noCount).total || 0), 0),
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, blocked > 0), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

const band = (c) => {
  if (c.dupNo || !c.hasNo || !c.hasTitle || !c.hasOrg) return "identity";
  if (!c.hasMaterial && !c.hasLabor && !c.hasExpense) return "cost";
  if (c.directMismatch || !c.hasMaterial || !c.hasExpense) return "cost";
  if (c.ohOverCap) return "overhead";
  if (!c.hasOh || !c.hasOhRate) return "overhead";
  if (c.ohBadCalc) return "overhead";
  if (c.pfMaterialBase) return "profit";
  if (c.pfOverCap) return "profit";
  if (!c.hasPf || !c.hasPfRate) return "profit";
  if (!c.pfGoodBase) return "profit";
  if (c.hasLabor && (!c.hasSic || !c.hasEmp)) return "insurance";
  if (c.kind === "works" && (!c.hasSafety || c.safetyShort)) return "safety";
  if (c.totalBadCalc) return "total";
  if (c.vatBadCalc) return "vat";
  if (!c.hasTotal) return "total";
  if (!c.hasVat) return "vat";
  if (!c.hasReviewer || !c.hasReviewDate || !c.hasBaseDate) return "review";
  if (c.baseOld) return "review";
  return "clear";
};

export function rowVerdict(row, ledger = null) {
  return band(classifyRow(row, ledger));
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Estimate no", "Project", "Kind", "Authority", "Rates as of", "Material", "Labor", "Expense", "Direct cost", "Overhead rate %", "Overhead", "Profit rate %", "Profit", "Accident insurance", "Employment insurance", "Safety cost", "VAT", "Total", "Reviewer", "Review date", "Note", "Verdict", "Row score"]
    : ["행", "계산서번호", "사업명", "구분", "발주기관", "단가기준일", "재료비", "노무비", "경비", "순원가", "일반관리비율", "일반관리비", "이윤율", "이윤", "산재보험료", "고용보험료", "산업안전보건관리비", "부가세", "총액", "검토자", "검토일", "비고", "판정", "행 점수"];
  const vmap = en
    ? { identity: "identity missing", cost: "cost build-up", overhead: "overhead", profit: "profit", insurance: "insurance", safety: "safety cost", vat: "VAT", total: "total", review: "review basis", clear: "clear" }
    : { identity: "계산서·식별 없음", cost: "원가 구성 오류", overhead: "일반관리비 오류", profit: "이윤 오류", insurance: "보험료 미비", safety: "안전관리비 미비", vat: "부가세 오류", total: "총액 불일치", review: "검토·근거 미비", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.titleRaw, row.kindRaw, row.orgRaw, row.baseDateRaw,
      row.materialRaw, row.laborRaw, row.expenseRaw, row.directRaw, row.ohRateRaw, row.ohRaw,
      row.pfRateRaw, row.pfRaw, row.sicRaw, row.empRaw, row.safetyRaw, row.vatRaw, row.totalRaw,
      row.reviewerRaw, row.reviewDateRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}

export const money = parseMoney;
