/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Costline — 이 원가계산서, 숫자가 맞나": "Costline — does this estimate add up?",
"계산서 넣기로 바로 가기": "Skip to the estimate register",
"Costline 홈": "Costline home",
"공사·용역 원가계산서": "Works and services cost estimate",
"주요 섹션": "Main sections",
"계산서": "Estimate",
"판정": "Verdict",
"계산서별": "By estimate",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"이 계산서,": "This estimate,",
"숫자가 맞나": "does it add up?",
"원가계산서는 다섯 비목으로 서 있습니다. 재료비·노무비·경비를 더해 순원가를 만들고, 그 합계에 일반관리비율을 곱해 일반관리비를, 노무비·경비·일반관리비에 이윤율을 곱해 이윤을 붙이고, 마지막에 부가세 10%를 더합니다. 여기서 자주 틀리는 자리가 있습니다 — 일반관리비율은 공사 규모에 따라 8%에서 5%로 줄어드는데 작년 율을 그대로 쓰고, 이윤의 기준액에 재료비까지 넣고, 산업안전보건관리비를 빠뜨리고, 부가세를 공급가액이 아닌 총액에 곱합니다. 이 도구는 계산서를 그 다섯 줄과 상한에 견주어, 맞지 않는 자리를 행 번호로 먼저 짚습니다. 계약 전에, 또는 원가심사 자료를 만들기 전에 한 번 돌려 보세요. 계산서는 저장되지도 전송되지도 않습니다.": "A cost estimate stands on five items. Material, labor and expense are added into the direct cost; that total is multiplied by the overhead rate to give overhead; labor, expense and overhead are multiplied by the profit rate to give profit; and finally 10% VAT is added. This is where the mistakes sit — the overhead rate steps down from 8% to 5% with the size of the works and last year's rate is reused, material is folded into the profit base, the safety and health cost is left out, or VAT is taken on the total instead of the supply value. This tool sets an estimate against those five lines and the ceilings, and points to the places that do not match, row by row. Run it before a contract, or before a cost-review file is made. The estimate is neither stored nor sent.",
"바로 검산하기": "Try the sample",
"내 계산서 넣기": "Check my own estimate",
"검산 기준": "How it checks",
"표본 계산서": "sample estimates",
"검산 신호": "check signals",
"대장 항목": "register fields",
"전송": "sent",
"표본 원가계산서 검산 요약": "Sample cost estimates, verdict summary",
"표본 · 가상 원가계산서 12건": "Sample · 12 fictional estimates",
"12행 · 21열": "12 rows · 21 fields",
"지적 17건": "18 findings",
"계산서별 판정 분포 — 정상 1 · 관리비와 이윤 4 · 식별 3 · 보험·총액·검토 4": "Verdict mix — 1 sound · 4 overhead or profit · 3 identity · 4 insurance, total or review",
"정상": "Sound",
"관리비·이윤": "Overhead & profit",
"식별": "Identity",
"보험·총액·검토": "Insurance, total, review",
"맞지 않는 자리": "Where it does not add up",
"도서관 전기설비 보수공사": "Library electrical repair",
"일반관리비율 초과": "Overhead rate exceeded",
"8% (한도 6.5%)": "8% (ceiling 6.5%)",
"청사 외벽 도장공사": "Office exterior painting",
"이윤 기준액 오류": "Profit base wrong",
"재료비 포함": "Material included",
"상하수도 관로 보수공사(재검토)": "Emergency water main repair (re-review)",
"안전관리비 미계상": "No safety cost",
"산업안전보건관리비 없음": "No safety and health cost",
"한도 초과": "Over the ceiling",
"재료비를 이윤에": "Material in profit",
"안전비 미계상": "No safety cost",
"01 — 계산서": "01 — Estimate",
"계산서 한 장에 한 줄이면 됩니다": "One line per estimate is enough",
"머리글 한 줄과 계산서 한 장당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 요약표를 붙여넣어도 됩니다. 구분에는 공사(종합)·공사(전문)·용역(기타)·용역(행사)·용역(폐기물)·제조·구매처럼 적습니다. 구분의 괄호가 일반관리비율의 체감 구간과 업종 상한을 가릅니다. 일반관리비율과 이윤율은 % 없이 숫자로 적어도 되고, 금액은 원 단위 숫자나 “1억 5천만”처럼 적어도 됩니다. 순원가는 비워 두면 세 비목의 합으로 계산합니다. 날짜는 2026-11-01 형식이 가장 안전합니다. 계산서는 브라우저 안에서만 읽습니다.": "A header line, then one line per estimate. Commas and tabs both work, and a summary table copied from Excel pastes straight in. Write the kind as works (general), works (specialty), services (other), services (event), services (waste disposal) or goods (manufacture) — the bracket chooses the size step and the sector ceiling. Rates may be plain numbers with or without %, amounts may be won figures or written as 150 million, and the direct cost may be left blank to be computed from the three items. Dates in 2026-11-01 form are safest. The register is read inside the browser only.",
"원가계산서 요약 대장": "Cost estimate summary register",
"대장 파일 고르기": "Choose a register file",
"표본 — 숫자가 어긋난 계산서": "Sample — estimates that do not add up",
"표본 — 맞게 선 계산서": "Sample — estimates that do",
"검산하기": "Check",
"비우기": "Clear",
"머리글 예 — 계산서번호, 사업명, 발주기관, 구분, 단가기준일, 재료비, 노무비, 경비, 순원가, 일반관리비율, 일반관리비, 이윤율, 이윤, 산재보험료, 고용보험료, 산업안전보건관리비, 부가세, 총액, 검토자, 검토일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — estimate no, project, authority, kind, rates as of, material, labor, expense, direct cost, overhead rate, overhead, profit rate, profit, accident insurance, employment insurance, safety cost, VAT, total, reviewer, review date, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 계산서는 그 다섯 줄을 지켰는가": "Did this estimate hold those five lines?",
"여덟 신호는 각각 다른 자리를 봅니다. 계산서·식별은 번호와 사업명으로 이 계산서를 특정할 수 있는가, 원가 구성은 재료비·노무비·경비의 합이 순원가와 같은가, 일반관리비는 순원가에 율을 곱한 값이며 그 율이 규모별 상한 안인가, 이윤은 노무비·경비·일반관리비에 율을 곱한 값이며 상한 안인가, 보험료는 노무비에 산재·고용 요율을 곱해 계상했는가, 안전관리비는 대상액의 요율 이상인가, 부가세는 공급가액의 10%이고 총액이 그 합과 같은가, 검토·근거는 단가기준일과 검토자·검토일이 남았는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks at a different place. Estimate and identity: can it be fixed by number and project? Cost build-up: do material, labor and expense add up to the direct cost? Overhead: is it the direct cost times the rate, and is the rate inside the size ceiling? Profit: is it labor, expense and overhead times the rate, inside its ceiling? Insurance: were accident and employment premiums booked on labor? Safety cost: is it at least the base amount times the rate? VAT and total: is VAT 10% of the supply value and does the total equal the four items? Review and basis: are the price basis date, reviewer and review date kept? Each signal loses points in proportion to the rows it catches.",
"계산서 점수": "Estimate score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 계산서별": "03 — By estimate",
"어느 계산서부터 다시 볼까": "Which estimate to look at first",
"막대 하나가 계산서 한 장이고, 길이는 그 행에 식별·원가 구성·일반관리비·이윤·보험료·안전비·부가세·검토가 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 원가심사에 올릴 수 없는 계산서”입니다. 한도를 넘은 관리비·이윤과 재료비를 넣은 이윤부터 손대면, 금액이 달라지는 계산서와 서류만 고칠 계산서를 나눌 수 있습니다.": "One bar is one estimate, and its length is how much identity, cost build-up, overhead, profit, insurance, safety cost, VAT and review that row carries. A low row is an estimate that cannot yet go to cost review. Starting with the ones over a ceiling and the ones with material in the profit base splits the list into estimates whose amounts change and estimates where only the papers change.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"계산서·관리비·이윤": "Estimate, overhead, profit",
"문제 유형 필터": "Issue filter",
"계산서·식별": "Estimate & id",
"일반관리비": "Overhead",
"이윤": "Profit",
"부가세·총액": "VAT & total",
"보험·안전": "Insurance & safety",
"일반관리비율": "Overhead rate",
"이윤 기준액": "Profit base",
"총액": "Total",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 일반관리비율이 구간을 넘은 계산서는 체감표(종합 50억·300억, 전문 5억·30억)로 율을 다시 잡고 금액을 고칩니다. 이윤 기준액에 재료비를 넣은 계산서는 노무비·경비·일반관리비로 다시 계산합니다. 산업안전보건관리비가 빠진 공사는 대상액 구간의 요율(2.15·1.86·1.72·1.67%)로 계상하고, 부가세는 공급가액의 10%로 다시 더합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For a rate above its step, take the rate again from the step table (general works at KRW 5bn and 30bn, specialty at 500m and 3bn) and redo the amount. For an estimate with material in the profit base, recompute on labor, expense and overhead. For works without a safety cost, book it at the rate for the base band (2.15, 1.86, 1.72, 1.67%) and add VAT again at 10% of the supply value. After fixing, run the same register again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 장 가운데 몇 장인지, 어떤 상한과 요율로 보았는지를 함께 적습니다. 이 보고서는 예정가격의 적정성이나 작성자의 책임을 판정하지 않고, 원가심사에 올리기 전에 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, and against which ceilings and rates. The report does not judge whether a ceiling price is reasonable or hold the author responsible; it lists what to look at again before a cost review.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"원가는 다섯 비목으로 선다": "Cost stands on five items",
"「지방자치단체를 당사자로 하는 계약에 관한 법률 시행규칙」 제6조는 원가계산에 의한 예정가격에 재료비·노무비·경비·일반관리비·이윤을 포함시키고, 일반관리비는 재료비·노무비·경비의 합계액에 일반관리비율을 곱한 금액, 이윤은 노무비·경비·일반관리비의 합계액에 이윤율을 곱한 금액이라고 정합니다. 재료비는 이윤의 기준액에서 빠집니다. 이 도구는 대장에 적힌 금액이 이 산식과 1원 이내로 맞는지, 아니면 재료비를 넣은 값과 맞는지를 함께 봅니다.": "Article 6 of the Enforcement Rule of the Act on Contracts to Which a Local Government Is a Party requires a cost-based ceiling price to carry material, labor, expense, overhead and profit; overhead is the material, labor and expense total times the overhead rate, and profit is the labor, expense and overhead total times the profit rate. Material is left out of the profit base. This tool checks whether the amount in the register matches that formula within one won, or instead matches a figure with material folded in.",
"일반관리비율은 규모와 업종이 가른다": "Overhead is set by size and sector",
"같은 규칙 제8조는 일반관리비율 상한을 공사 8%, 용역은 업종별 5~10%(폐기물 10·시설물관리 9·행사 8·장비유지 10·여행 5·기타 6), 제조·구매는 업종별 6~14%로 정합니다. 계약예규 「예정가격 작성기준」 제20조는 공사를 규모별로 체감합니다 — 종합공사 50억원 미만 8.0%·50억원 이상 300억원 미만 6.5%·300억원 이상 5.0%, 전문·전기·정보통신·소방 및 기타공사 5억원 미만 8.0%·5억원 이상 30억원 미만 6.5%·30억원 이상 5.0%입니다.": "Article 8 of the same rule caps overhead at 8% for works, 5–10% by sector for services (10 waste, 9 facility management, 8 events, 10 equipment maintenance, 5 travel, 6 other) and 6–14% by sector for goods. Article 20 of the contract rules on ceiling prices steps works down by size — general works 8.0% under KRW 5bn, 6.5% to KRW 30bn, 5.0% above; specialty, electrical, ICT, fire and other works 8.0% under KRW 500m, 6.5% to KRW 3bn, 5.0% above.",
"이윤·안전관리비·부가세": "Profit, safety cost and VAT",
"이윤율 상한은 공사 15%·제조·구매(수입물품 제외) 25%·수입물품 구매 10%·용역 10%입니다(같은 규칙 제8조②). 산업안전보건관리비는 대상액(재료비+노무비)에 따라 5억원 미만 2.15%·5억원 이상 50억원 미만 1.86%·50억원 이상 120억원 미만 1.72%·120억원 이상 1.67%를 계상합니다. 산재·고용보험료는 노무비에 요율을 곱하고, 부가세는 공급가액의 10%를 별도로 계상합니다(「부가가치세법」 제30조). 발주기관의 예규·고시가 다른 요율을 두면 그 값이 우선입니다.": "Profit ceilings are 15% for works, 25% for goods (other than imported), 10% for imported goods and 10% for services (Article 8② of the same rule). The safety and health management cost is booked at 2.15% of the base (material plus labor) under KRW 500m, 1.86% to KRW 5bn, 1.72% to KRW 12bn and 1.67% above. Accident and employment premiums apply to labor, and VAT is 10% of the supply value, booked separately (Value Added Tax Act, Article 30). Where an institution's own rule or notice sets another rate, that rate prevails.",
"낮은 점수는 “이 계산서는 아직 원가심사에 올릴 수 없다”는 뜻입니다. 예정가격의 적정성이나 작성자의 책임에 대한 판단이 아니며, 감사·조사·원가심사를 대신하지 않습니다. 설계서·품셈·단가 근거가 다른 값을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this estimate cannot yet go to cost review”. It is not a judgment on whether a ceiling price is reasonable or on the author's responsibility, and does not replace an audit, an investigation or a cost review. Where the design, the work quantities or the unit prices set another value, that value prevails. This page is not an audit or a staff appraisal.",
"공사·용역·제조 원가계산서를 여덟 신호와 견주어, 일반관리비율 상한·이윤 기준액·보험료·안전관리비·부가세·총액의 어긋난 자리를 행 번호로 짚는 정적 페이지입니다. 계산서를 저장하거나 어디로 보내지 않습니다.": "A static page that compares works, services and goods cost estimates against eight signals and points, row by row, to gaps in the overhead ceiling, the profit base, premiums, the safety cost, VAT and the total. The estimate is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Costline — does this estimate add up?";
  var META_EN = {"og:locale": "en_US", "og:title": "Does this estimate add up?", "og:description": "Material, labor and expense add up; overhead and profit are rates on top. Profit leaves material out — that one line is what this tool checks. Never sent.", "twitter:title": "Costline — does this estimate add up?", "twitter:description": "Overhead ceilings, a profit base without material, safety cost rates, 10% VAT. Eight signals on a cost estimate.", "og:image:alt": "Costline screen — eight signals on a works and services cost estimate"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
