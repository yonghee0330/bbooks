// ══════════════════════════════════════════════════════════════════
//  ✏️ 2027년 연간 대관 프로모션 마감일 — 아래 날짜 한 줄만 고치면 됩니다
//  · 대관 페이지(/moim/space/) 맨 위 배너와 연간 대관 페이지(/space-event/)의 기한이 함께 바뀝니다
//  · 이 날 밤 12시(한국 시간)가 지나면 배너와 기한 안내가 저절로 사라집니다
//  · 미리 확인: 주소 뒤에 ?now=2027-01-31 처럼 날짜를 붙이면 그날 화면이 보입니다
// ══════════════════════════════════════════════════════════════════
(function () {
  var UNTIL = "2027-01-17";

  var test = (location.search.match(/[?&]now=(\d{4}-\d{2}-\d{2})/) || [])[1];
  var now = test ? Date.parse(test + "T12:00:00+09:00") : Date.now();
  if (!(now <= Date.parse(UNTIL + "T23:59:59+09:00"))) return;   // 마감 뒤에는 숨긴 채로 둠

  var p = UNTIL.split("-").map(Number);
  var day = "일월화수목금토"[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()];
  var text = p[1] + "월 " + p[2] + "일(" + day + ")";
  document.querySelectorAll("[data-promo-until]").forEach(function (el) { el.textContent = text; });
  document.querySelectorAll("[data-promo]").forEach(function (el) { el.hidden = false; });
})();
