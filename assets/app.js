/*!
 * app.js — Costline 화면. 셈은 costline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict } from "./costline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rw = (n) => pl(n, "row", "rows");
const sh = (n) => pl(n, "sheet", "sheets");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
/* 금액 — 원 단위를 그대로 쓰되 큰 수는 억·만으로 줄여 읽는다. */
const krw = (v) => {
  if (v === null || v === undefined) return "—";
  if (!EN) {
    if (Math.abs(v) >= 1e8) return `${NF.format(Math.round(v / 1e7) / 10)}억`;
    if (Math.abs(v) >= 1e4) return `${NF.format(Math.round(v / 1e4))}만`;
  } else {
    if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2)}bn`;
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(1)}m`;
  }
  return NF.format(v);
};

const T = {
  ko: {
    ready: (s) => `계산서 ${NF.format(s.stats.rows)}장 · 한도 초과 ${NF.format(s.stats.overCap)} · 재료비를 이윤에 ${NF.format(s.stats.materialBase)} · 안전비 미계상 ${NF.format(s.stats.noSafety)} · 총액 불일치 ${NF.format(s.stats.badTotal)} · 기준 ${s.ruleDate}`,
    empty: "원가계산서 대장을 기다리는 중입니다.",
    noDoc: "검산할 계산서가 없습니다.",
    badHeader: "머리글에서 계산서번호(또는 사업명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 설계서·품셈·단가 근거를 확정하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `계산서번호가 없는 행 ${NF.format(d.n)}건`, text: () => `계산서번호가 없으면 원가심사·계약·감사 자료에서 이 계산서를 가리킬 수 없습니다. 발주기관의 접수번호나 자체 계산서번호를 적으세요.` },
      title_missing: { title: (d) => `사업명이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}무엇을 만드는 계산서인지 적혀 있지 않습니다. 공고·설계서에 실린 건명을 그대로 적으세요.` },
      org_missing: { title: (d) => `발주기관이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}어느 기관의 예정가격 근거인지 없으면 계약 책임의 소재를 밝힐 수 없습니다.` },
      kind_missing: { title: (d) => `구분을 알 수 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 공사·용역·제조·구매 가운데 무엇인지 없으면 일반관리비율 상한과 이윤율 상한을 고를 수 없습니다.` },
      dup_no: { title: (d) => `같은 계산서번호가 두 번 이상 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” 번호가 여러 행에 있습니다. 재검토·변경 계산서를 나눠 적은 것인지 확인하고 차수를 붙이세요.` },
      cost_missing: { title: (d) => `재료비·노무비·경비가 모두 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 세 비목이 없으면 순원가도 일반관리비도 계산할 수 없습니다. 계산서 요약의 비목별 금액을 옮겨 적으세요.` },
      material_missing: { title: (d) => `재료비가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 재료비가 0이거나 비어 있습니다. 자재를 쓰지 않는 계산서인지, 옮겨 적다 빠뜨린 것인지 확인하세요.` },
      labor_missing: { title: (d) => `노무비가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 공사·용역에 노무비가 없으면 보험료와 안전관리비의 기준액도 서지 않습니다.` },
      expense_missing: { title: (d) => `경비가 없는 행 ${NF.format(d.n)}건`, text: () => `경비는 재료비·노무비를 뺀 나머지 원가입니다. 0으로 두려면 “없음”이라고 적어 두는 편이 낫습니다.` },
      direct_mismatch: { title: (d) => `순원가가 세 비목의 합과 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 차이 ${d.diff === undefined ? "" : NF.format(Math.abs(d.diff))}원. 재료비·노무비·경비를 더한 값과 순원가가 1원 넘게 어긋납니다. 어느 쪽이 맞는지 계산서 원본과 맞대세요.` },
      oh_rate_missing: { title: (d) => `일반관리비율이 없는 행 ${NF.format(d.n)}건`, text: () => `일반관리비율이 없으면 일반관리비가 순원가에 율을 곱한 값인지 확인할 수 없고, 상한과 견줄 수도 없습니다.` },
      oh_missing: { title: (d) => `일반관리비가 없는 행 ${NF.format(d.n)}건`, text: () => `일반관리비는 재료비·노무비·경비의 합계액에 율을 곱해 계상합니다. 금액이 비어 있습니다.` },
      oh_over_cap: { title: (d) => `일반관리비율이 상한을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.rate === undefined ? "" : `${d1(d.rate)}%`}로 상한 ${d.cap === undefined ? "" : `${d1(d.cap)}%`}를 넘습니다. 공사는 규모별 체감(종합 8·6.5·5%, 전문 8·6.5·5%), 용역은 업종별 5~10%, 제조·구매는 업종별 6~14%입니다.` },
      oh_bad_calc: { title: (d) => `일반관리비 금액이 율과 맞지 않는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 금액 ${d.got === undefined ? "" : NF.format(d.got)}원, 순원가×율로 계산한 값 ${d.want === undefined ? "" : NF.format(Math.round(d.want))}원. 어느 쪽이 오기인지 확인하세요.` },
      pf_rate_missing: { title: (d) => `이윤율이 없는 행 ${NF.format(d.n)}건`, text: () => `이윤율이 없으면 이윤이 상한 안인지, 기준액이 맞는지 확인할 수 없습니다.` },
      pf_missing: { title: (d) => `이윤이 없는 행 ${NF.format(d.n)}건`, text: () => `이윤은 노무비·경비·일반관리비의 합계액에 율을 곱해 계상합니다. 금액이 비어 있습니다.` },
      pf_over_cap: { title: (d) => `이윤율이 상한을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.rate === undefined ? "" : `${d1(d.rate)}%`}로 상한 ${d.cap === undefined ? "" : `${d1(d.cap)}%`}를 넘습니다. 상한은 공사 15%·제조·구매 25%·수입물품 구매 10%·용역 10%입니다.` },
      pf_material_base: { title: (d) => `이윤 기준액에 재료비가 들어간 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 이윤 ${d.got === undefined ? "" : NF.format(d.got)}원은 (순원가+일반관리비)×이윤율 ${d.wrong === undefined ? "" : NF.format(Math.round(d.wrong))}원과 맞습니다. 이윤은 노무비·경비·일반관리비에만 곱합니다 — 재료비가 빠진 값은 ${d.want === undefined ? "" : NF.format(Math.round(d.want))}원입니다.` },
      pf_bad_calc: { title: (d) => `이윤 금액이 기준액·율과 맞지 않는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 금액 ${d.got === undefined ? "" : NF.format(d.got)}원, (노무비+경비+일반관리비)×이윤율로 계산한 값 ${d.want === undefined ? "" : NF.format(Math.round(d.want))}원입니다.` },
      sic_missing: { title: (d) => `산재보험료가 없는 행 ${NF.format(d.n)}건`, text: () => `노무비가 있는데 산재보험료가 0이거나 비어 있습니다. 노무비에 요율을 곱해 계상하고, 사후정산 대상인지도 함께 표시하세요.` },
      emp_missing: { title: (d) => `고용보험료가 없는 행 ${NF.format(d.n)}건`, text: () => `노무비가 있는데 고용보험료가 비어 있습니다. 산재보험료와 함께 계상하는 것이 실무의 기본입니다.` },
      ins_low: { title: (d) => `산재·고용보험료가 노무비의 3%에 못 미치는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 노무비 대비 ${d.rate === undefined ? "" : `${d.rate}%`}입니다. 요율표(건설업 산재·고용)와 견주어 다시 계산하세요.` },
      safety_missing: { title: (d) => `산업안전보건관리비가 없는 공사 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 대상액(재료비+노무비)에 요율을 곱해 계상해야 하는 비용입니다. 5억원 미만 2.15%, 5억~50억원 1.86%, 50억~120억원 1.72%, 120억원 이상 1.67%입니다.` },
      safety_short: { title: (d) => `산업안전보건관리비가 요율에 못 미치는 공사 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 금액 ${d.got === undefined ? "" : NF.format(d.got)}원, 대상액×${d.rate === undefined ? "" : `${d.rate}%`}로 계산한 값 ${d.want === undefined ? "" : NF.format(Math.round(d.want))}원입니다.` },
      vat_missing: { title: (d) => `부가세가 없는 행 ${NF.format(d.n)}건`, text: () => `부가세는 공급가액의 10%를 별도로 계상합니다. 면세 사업인지 확인하고, 아니라면 금액을 채우세요.` },
      vat_bad_calc: { title: (d) => `부가세가 공급가액의 10%와 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 금액 ${d.got === undefined ? "" : NF.format(d.got)}원, (순원가+일반관리비+이윤)의 10%는 ${d.want === undefined ? "" : NF.format(Math.round(d.want))}원입니다.` },
      total_missing: { title: (d) => `총액이 없는 행 ${NF.format(d.n)}건`, text: () => `총액은 순원가+일반관리비+이윤+부가세입니다. 금액이 비어 있으면 계약금액의 근거가 서지 않습니다.` },
      total_bad_calc: { title: (d) => `총액이 비목 합계와 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 총액 ${d.got === undefined ? "" : NF.format(d.got)}원, 비목 합계 ${d.want === undefined ? "" : NF.format(Math.round(d.want))}원입니다. 어느 비목이 오기인지 확인하세요.` },
      reviewer_missing: { title: (d) => `검토자가 없는 행 ${NF.format(d.n)}건`, text: () => `누가 검토했는지 없으면 계산서의 근거를 확인할 사람이 없습니다. 검토자와 검토일을 남기세요.` },
      review_date_missing: { title: (d) => `검토일이 없는 행 ${NF.format(d.n)}건`, text: () => `검토일이 없으면 단가기준일과의 간격을 알 수 없고, 개정 요율을 적용했는지도 확인할 수 없습니다.` },
      base_date_missing: { title: (d) => `단가기준일이 없는 행 ${NF.format(d.n)}건`, text: () => `노임단가·시중단가를 어느 시점 기준으로 썼는지 없으면, 개정 전 요율을 쓴 계산서인지 가릴 수 없습니다.` },
      base_date_old: { title: (d) => `단가기준일이 검토일보다 6개월 넘게 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.days === undefined ? "" : NF.format(d.days)}일 차이입니다. 요율·노임단가가 개정되었는지 확인하고, 필요하면 최신 기준으로 다시 계산하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 설계서·품셈·단가 근거를 확정하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identity: "계산서번호·사업명·발주기관·구분을 행마다 채웁니다. 같은 번호가 두 번 나오지 않는지 먼저 확인하세요.",
      cost: "재료비·노무비·경비를 원본 계산서에서 옮기고, 세 비목의 합으로 순원가를 다시 계산합니다.",
      overhead: "구분과 순원가로 상한을 고르고(종합·전문의 규모 구간), 그 율로 일반관리비를 다시 곱합니다. 금액과 율이 함께 움직여야 합니다.",
      profit: "이윤 기준액에서 재료비를 뺍니다 — (노무비+경비+일반관리비)×이윤율. 이윤율이 상한(공사 15·제조 25·용역 10%) 안인지 확인하세요.",
      insurance: "노무비에 산재·고용보험료 요율을 곱해 계상하고, 공사에는 산업안전보건관리비를 대상액 요율(2.15~1.67%)로 넣습니다.",
      safety: "산업안전보건관리비를 대상액(재료비+노무비) 구간의 요율로 계상합니다. 관급자재는 대상액에서 빼는 것이 원칙입니다.",
      vat: "부가세는 공급가액(순원가+일반관리비+이윤)의 10%이고, 총액은 네 비목의 합입니다. 두 값이 함께 맞는지 확인하세요.",
      review: "단가기준일·검토자·검토일을 남깁니다. 기준일이 6개월 넘게 앞서면 개정 요율을 적용했는지 확인하세요.",
    },
    report: (r) => [
      `원가계산서 ${NF.format(r.stats.rows)}장을 계산서·식별, 원가 구성, 일반관리비, 이윤, 보험료, 안전관리비, 부가세·총액, 검토·근거의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}). 순원가 합계는 ${krw(r.stats.sumDirect)}원, 총액 합계는 ${krw(r.stats.sumTotal)}원입니다.`,
      `일반관리비율이나 이윤율이 상한을 넘은 계산서는 ${NF.format(r.stats.overCap)}장, 이윤 기준액에 재료비를 넣은 계산서는 ${NF.format(r.stats.materialBase)}장, 산업안전보건관리비가 빠진 공사는 ${NF.format(r.stats.noSafety)}장, 부가세나 총액이 비목 합계와 다른 계산서는 ${NF.format(r.stats.badTotal)}장입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.${r.band === "blocked" ? " 한도를 넘은 관리비·이윤이나 어긋난 총액이 있어 원가심사 게이트는 닫혀 있습니다." : ""}`,
      `이 도구는 계산서에 적힌 수치만 셉니다. 예정가격의 적정성이나 작성자의 책임을 판정하지 않으며, 감사·조사·원가심사를 대신하지 않습니다. 기준은 지방계약법 시행규칙 제6조·제8조와 계약예규 「예정가격 작성기준」의 기본값이고, 발주기관의 예규·고시가 다른 요율을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “계산서·식별”은 번호·사업명·발주기관이 빠졌거나 번호가 겹친 행, “일반관리비”는 율이 상한을 넘었거나 금액이 율과 다른 행, “이윤”은 기준액에 재료비가 들어갔거나 율이 상한을 넘은 행, “부가세·총액”은 10%와 합계가 어긋난 행, “보험·안전”은 산재·고용보험료나 안전관리비가 빠진 행입니다.` : "—"),
    band: {
      ready: "원가심사에 올릴 수 있는 계산서 — 남은 것은 설계서·단가 근거의 확정",
      partial: "숫자가 얇은 계산서 — 일반관리비율과 이윤 기준액부터 보세요",
      poor: "아직 계산서가 아닌 목록 — 비목과 상한부터 다시 세우세요",
      blocked: "한도를 넘었거나 총액이 어긋난 계산서 — 그 계산서부터 다시 보세요",
    },
    verdict: { identity: "계산서·식별 없음", cost: "원가 구성 오류", overhead: "일반관리비 오류", profit: "이윤 오류", insurance: "보험료 미비", safety: "안전관리비 미비", vat: "부가세 오류", total: "총액 불일치", review: "검토·근거 미비", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    colTitle: "계산서",
    colA: "일반관리비율",
    colB: "이윤 기준액",
    colC: "총액",
    colD: "판정",
    ohCell: (rate, cap) => (rate === null ? "—" : `${d1(rate)}% / ${d1(cap)}%`),
    pfCell: (ok) => (ok ? "노무+경비+관리" : "재료비 포함"),
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} estimates · ${NF.format(s.stats.overCap)} over a ceiling · ${NF.format(s.stats.materialBase)} profit on material · ${NF.format(s.stats.noSafety)} without safety cost · ${NF.format(s.stats.badTotal)} total mismatch · rules ${s.ruleDate}`,
    empty: "Waiting for a cost estimate register.",
    noDoc: "No estimate to check.",
    badHeader: "No estimate-number (or project) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is settling the design, the work quantities and the unit prices.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${rw(d.n)} without an estimate number`, text: () => `Without a number the estimate cannot be cited in a cost review, a contract or an audit. Record the intake or internal number.` },
      title_missing: { title: (d) => `${rw(d.n)} without a project name`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Nothing says what is being built. Use the title as published.` },
      org_missing: { title: (d) => `${rw(d.n)} without an authority`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Without an authority there is nowhere to place contract responsibility.` },
      kind_missing: { title: (d) => `${rw(d.n)} with no readable kind`, text: (d) => `“${d.sample || "—"}” — works, services, goods or purchase? Without it the overhead ceiling and the profit ceiling cannot be chosen.` },
      dup_no: { title: (d) => `The same estimate number appears in ${rw(d.n)}`, text: (d) => `“${d.sample || "—"}” appears more than once. Check whether a re-review or a revision was split across rows and add a round.` },
      cost_missing: { title: (d) => `${rw(d.n)} with no material, labor or expense`, text: (d) => `“${d.sample || "—"}” — without the three items neither the direct cost nor the overhead can be computed. Copy the summary lines from the sheet.` },
      material_missing: { title: (d) => `${rw(d.n)} without material cost`, text: (d) => `“${d.sample || "—"}” — material is zero or blank. Check whether the work uses none, or the line was dropped in transcription.` },
      labor_missing: { title: (d) => `${rw(d.n)} without labor cost`, text: (d) => `“${d.sample || "—"}” — without labor in works or services, the base for insurance and safety cost is missing too.` },
      expense_missing: { title: (d) => `${rw(d.n)} without expense`, text: () => `Expense is everything in cost other than material and labor. If it is nil, writing “none” is better than leaving it blank.` },
      direct_mismatch: { title: (d) => `${rw(d.n)} where the direct cost differs from the three items`, text: (d) => `“${d.sample || "—"}” — a difference of ${d.diff === undefined ? "" : NF.format(Math.abs(d.diff))}. Material, labor and expense do not add up to the direct cost. Compare with the original sheet.` },
      oh_rate_missing: { title: (d) => `${rw(d.n)} without an overhead rate`, text: () => `Without the rate the overhead cannot be tested against the base or against the ceiling.` },
      oh_missing: { title: (d) => `${rw(d.n)} without overhead`, text: () => `Overhead is the material, labor and expense total multiplied by the rate. The amount is blank.` },
      oh_over_cap: { title: (d) => `${rw(d.n)} above the overhead ceiling`, text: (d) => `“${d.sample || "—"}” — ${d.rate === undefined ? "" : `${d1(d.rate)}%`} against a ceiling of ${d.cap === undefined ? "" : `${d1(d.cap)}%`}. Works step down by size (8, 6.5, 5%), services run 5–10% by sector, goods 6–14%.` },
      oh_bad_calc: { title: (d) => `${rw(d.n)} where overhead does not match the rate`, text: (d) => `“${d.sample || "—"}” — stated ${d.got === undefined ? "" : NF.format(d.got)}, direct cost × rate gives ${d.want === undefined ? "" : NF.format(Math.round(d.want))}.` },
      pf_rate_missing: { title: (d) => `${rw(d.n)} without a profit rate`, text: () => `Without the rate the profit cannot be tested against its ceiling or its base.` },
      pf_missing: { title: (d) => `${rw(d.n)} without profit`, text: () => `Profit is labor, expense and overhead multiplied by the rate. The amount is blank.` },
      pf_over_cap: { title: (d) => `${rw(d.n)} above the profit ceiling`, text: (d) => `“${d.sample || "—"}” — ${d.rate === undefined ? "" : `${d1(d.rate)}%`} against a ceiling of ${d.cap === undefined ? "" : `${d1(d.cap)}%`}. Ceilings are 15% works, 25% goods, 10% services, 10% imported goods.` },
      pf_material_base: { title: (d) => `${rw(d.n)} where material was included in the profit base`, text: (d) => `“${d.sample || "—"}” — the stated profit ${d.got === undefined ? "" : NF.format(d.got)} equals (direct cost + overhead) × rate = ${d.wrong === undefined ? "" : NF.format(Math.round(d.wrong))}. Profit applies to labor, expense and overhead only; the correct amount is ${d.want === undefined ? "" : NF.format(Math.round(d.want))}.` },
      pf_bad_calc: { title: (d) => `${rw(d.n)} where profit does not match base × rate`, text: (d) => `“${d.sample || "—"}” — stated ${d.got === undefined ? "" : NF.format(d.got)}, while (labor + expense + overhead) × rate gives ${d.want === undefined ? "" : NF.format(Math.round(d.want))}.` },
      sic_missing: { title: (d) => `${rw(d.n)} without accident insurance`, text: () => `Labor is present but the accident insurance premium is zero or blank. Multiply labor by the rate and mark whether it is settled afterwards.` },
      emp_missing: { title: (d) => `${rw(d.n)} without employment insurance`, text: () => `Labor is present but the employment insurance premium is blank. It is normally booked alongside the accident premium.` },
      ins_low: { title: (d) => `${rw(d.n)} with insurance under 3% of labor`, text: (d) => `“${d.sample || "—"}” — ${d.rate === undefined ? "" : `${d.rate}%`} of labor. Check the construction rate table and recalculate.` },
      safety_missing: { title: (d) => `${rw(d.n)} works without a safety cost`, text: (d) => `“${d.sample || "—"}” — safety and health management cost is booked as material plus labor multiplied by the rate: 2.15% under KRW 500m, 1.86% to KRW 5bn, 1.72% to KRW 12bn, 1.67% above.` },
      safety_short: { title: (d) => `${rw(d.n)} with a safety cost under the rate`, text: (d) => `“${d.sample || "—"}” — stated ${d.got === undefined ? "" : NF.format(d.got)}, base × ${d.rate === undefined ? "" : `${d.rate}%`} gives ${d.want === undefined ? "" : NF.format(Math.round(d.want))}.` },
      vat_missing: { title: (d) => `${rw(d.n)} without VAT`, text: () => `VAT is 10% of the supply value, booked separately. Check whether the project is exempt, and fill it in if not.` },
      vat_bad_calc: { title: (d) => `${rw(d.n)} where VAT is not 10% of the supply value`, text: (d) => `“${d.sample || "—"}” — stated ${d.got === undefined ? "" : NF.format(d.got)}, while 10% of (direct cost + overhead + profit) is ${d.want === undefined ? "" : NF.format(Math.round(d.want))}.` },
      total_missing: { title: (d) => `${rw(d.n)} without a total`, text: () => `The total is direct cost + overhead + profit + VAT. Without it there is no basis for the contract amount.` },
      total_bad_calc: { title: (d) => `${rw(d.n)} where the total differs from the items`, text: (d) => `“${d.sample || "—"}” — stated ${d.got === undefined ? "" : NF.format(d.got)}, items add to ${d.want === undefined ? "" : NF.format(Math.round(d.want))}.` },
      reviewer_missing: { title: (d) => `${rw(d.n)} without a reviewer`, text: () => `Without a reviewer nobody can trace the basis of the estimate. Record the reviewer and the date.` },
      review_date_missing: { title: (d) => `${rw(d.n)} without a review date`, text: () => `Without a review date the gap to the price basis cannot be measured, so a superseded rate cannot be spotted.` },
      base_date_missing: { title: (d) => `${rw(d.n)} without a price basis date`, text: () => `Without the date of the wage and market rates, an estimate built on last year's rates cannot be told apart.` },
      base_date_old: { title: (d) => `${rw(d.n)} whose rates are more than six months older than the review`, text: (d) => `“${d.sample || "—"}” — ${d.days === undefined ? "" : NF.format(d.days)} days apart. Check whether the rates or ceilings were revised and recalculate if needed.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is settling the design, the work quantities and the unit prices.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      identity: "Fill the estimate number, project, authority and kind on every row. Check first that no number appears twice.",
      cost: "Copy material, labor and expense from the original sheet, then recompute the direct cost from the three.",
      overhead: "Pick the ceiling from kind and direct cost (general and specialty works step down by size) and multiply again. Amount and rate must move together.",
      profit: "Take material out of the profit base — (labor + expense + overhead) × rate. Check the rate sits under 15% works, 25% goods, 10% services.",
      insurance: "Book accident and employment insurance on labor, and for works add the safety and health cost at the base rate (2.15–1.67%).",
      safety: "Book the safety cost at the rate for the base band (material + labor); supplied materials are excluded from the base.",
      vat: "VAT is 10% of the supply value (direct cost + overhead + profit) and the total is the sum of the four. Check both together.",
      review: "Record the price basis date, the reviewer and the review date. If the basis is over six months old, check whether the rates were revised.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} cost estimates were judged on estimate and identity, cost build-up, overhead, profit, insurance, safety cost, VAT and total, and review and basis (rules ${r.ruleDate}). Direct costs sum to ${krw(r.stats.sumDirect)} and totals to ${krw(r.stats.sumTotal)}.`,
      `${NF.format(r.stats.overCap)} estimates exceeded an overhead or profit ceiling, ${NF.format(r.stats.materialBase)} put material into the profit base, ${NF.format(r.stats.noSafety)} works lacked a safety cost, and ${NF.format(r.stats.badTotal)} had a VAT or total that does not match the items.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.${r.band === "blocked" ? " An estimate is over a ceiling or its total does not add up, so the cost-review gate is closed." : ""}`,
      `This tool counts what the estimate says. It does not judge whether a ceiling price is reasonable or hold the author responsible, and does not replace an audit, an investigation or a cost review. The criteria are defaults from Articles 6 and 8 of the Local Contract Act Enforcement Rule and the contract rules on ceiling prices; where an institution sets another rate, that rate prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Estimate” is a row missing number, project, authority or with a repeated number; “Overhead” a rate above the ceiling or an amount that does not match it; “Profit” material in the base or a rate above the ceiling; “VAT & total” a 10% or sum mismatch; “Insurance & safety” missing premiums or safety cost.` : "—"),
    band: {
      ready: "An estimate that can go to cost review — what remains is settling the design and unit prices",
      partial: "A thin estimate — start with the overhead rate and the profit base",
      poor: "Not yet an estimate — rebuild the cost items and the ceilings",
      blocked: "An estimate over a ceiling or with a total that does not add up — start with those",
    },
    verdict: { identity: "identity missing", cost: "cost build-up", overhead: "overhead", profit: "profit", insurance: "insurance", safety: "safety cost", vat: "VAT", total: "total", review: "review basis", clear: "clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    colTitle: "Estimate",
    colA: "Overhead",
    colB: "Profit base",
    colC: "Total",
    colD: "Verdict",
    ohCell: (rate, cap) => (rate === null ? "—" : `${d1(rate)}% / ${d1(cap)}%`),
    pfCell: (ok) => (ok ? "labor+expense+oh" : "material inside"),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-overdue", "#k-work", "#k-path"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-overdue").textContent = t.countCell(r.stats.overCap);
  $("#k-work").textContent = t.countCell(r.stats.materialBase);
  $("#k-path").textContent = t.countCell(r.stats.noSafety);
}

function flagsOf(row, ledger = null) {
  const c = classifyRow(row, ledger);
  return {
    identity: !c.hasNo || !c.hasTitle || !c.hasOrg || c.dupNo,
    overhead: c.ohOverCap || c.ohBadCalc || !c.hasOh || !c.hasOhRate,
    profit: c.pfOverCap || c.pfMaterialBase || !c.hasPf || !c.hasPfRate || !c.pfGoodBase,
    vat: c.vatBadCalc || c.totalBadCalc || !c.hasVat || !c.hasTotal,
    insurance: (c.hasLabor && (!c.hasSic || !c.hasEmp || c.insLow)) || (c.kind === "works" && (!c.hasSafety || c.safetyShort)),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const noCount = new Map();
  for (const row of r.rows) {
    const k = String(row.noRaw || "").trim().toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row, noCount)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const who = clip(row.titleRaw || row.noRaw || "—", 26);
    const ohCell = t.ohCell(c.ohRate, c.ohCap === null ? 0 : c.ohCap);
    const pfCell = t.pfCell(c.pfGoodBase);
    const totalCell = c.total === null ? t.noDate : krw(c.total);
    const cells = [
      [who, ""],
      [ohCell, c.ohOverCap || !c.hasOhRate || c.ohBadCalc ? "bad" : ""],
      [pfCell, c.pfMaterialBase || c.pfOverCap || !c.pfGoodBase ? "bad" : ""],
      [totalCell, c.totalBadCalc || !c.hasTotal ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("costline-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "costline", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("costline-register.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Cost estimate review — Costline" : "원가계산서 검산 — Costline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("costline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("costline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
