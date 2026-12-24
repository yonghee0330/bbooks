/* 비북스 메인 — 한곳에서 고치는 정보 (index.html 이 읽어서 그립니다)
 *
 * 자동으로 따라오는 것 (여기서 고칠 필요 없음)
 *  - 모임·행사 일정, 대관 공간·요금  ← 비모임 /moim/data/catalog.json
 *  - 이달의 큐레이션·문학상 후보     ← 책 주문 /order/data/books.js
 *  - 청소년 책사줄게 신청한 청소년 수 ← 책사줄게 접수 서버 youthApi?action=week 의 applied
 *    최근 고른 책 ← youth.bbooks.co.kr/data/receipts.json
 *  - '청소년 책사줄게' 카드 설명문 ← 그 페이지의 og:description (index.html 의 data-og)
 *
 * 여기서 고치는 것
 *  - season : 계절 사진·문장 (from~until 기간에만 첫 화면에 보임, 지나면 기본 사진)
 *  - hours  : 기본 영업시간 + 기간별 예외(12월처럼 요일마다 다를 때)
 *  - notices: 비모임에 없는 소식(전시·공지·팟캐스트 등). until 이 지나면 자동으로 사라짐
 *  새 페이지(새 캠페인 등)를 메인에 넣을 때: index.html 의 해당 메뉴 카드 + 맨 아래 sitemap 에 링크 추가.
 *  날짜는 'YYYY-MM-DD'. 지어낸 내용 금지 — 인스타·운영 페이지에서 확인한 것만.
 */
window.BB_HUB = {
  updated: "2026-12-25",

  // 청소년 책사줄게 접수 서버(공개 주소, youth-book-gift/config.js 의 api 와 같음). 신청 수만 읽음
  youthApi: "https://script.google.com/macros/s/AKfycbwyQeNiCIkx9v_wMskOJArsKQw2j2ugGkG9VT6nkrK8pRSLaw8KEJCGZk4fBIjegV6A/exec",

  season: [
    {
      from: "2026-12-01", until: "2026-12-31",
      img: "images/season/2026-xmas.jpg",
      alt: "책을 쌓아 만든 눈사람이 빨간 리본을 두르고 원형 테이블 위에 서 있다",
      kicker: "12월의 비북스",
      text: "비북스, 크리스마스 모드 ON",
      sub: "원형 책선반은 트리가 되고, 책으로 쌓은 눈사람이 자리를 잡았어요.",
      link: "https://www.instagram.com/p/Dghgt0En4NN/"
    }
  ],
  defaultPhoto: { img: "images/shelves.jpg", alt: "벽을 따라 칸칸이 나뉜 비북스의 나무 서가" },

  hours: {
    // 0=일 1=월 … 6=토. null = 휴무
    regular: { 0: ["10:00", "18:00"], 1: ["10:00", "18:00"], 2: ["10:00", "18:00"], 3: ["10:00", "18:00"], 4: ["10:00", "18:00"], 5: ["10:00", "18:00"], 6: ["10:00", "18:00"] },
    regularText: "10:00 — 18:00",
    periods: [
      // 먼저 맞는 기간이 우선. 연말연시 휴무(스레드 12월 공지: 마지막 영업 12/26, 새해 첫 영업 1/4)
      { from: "2026-12-27", until: "2027-01-03", label: "연말연시 휴무",
        text: "12/27(일) – 1/3(일) 휴무 · 새해 첫 영업 1/4(월)",
        days: { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null } },
      // 크리스마스 당일은 금요일이지만 문을 연다 (인스타 12/20 공지 DhM2gaYHzL3: 12/24 10–17, 12/25 10–18, 12/26 10–18)
      { from: "2026-12-25", until: "2026-12-25", label: "크리스마스 영업",
        text: "12/25(금) 크리스마스 10–18 영업 · 12/26(토) 10–18 · 12/27부터 연말연시 휴무",
        days: { 0: null, 1: ["10:00", "18:00"], 2: ["10:00", "18:00"], 3: ["10:00", "17:00"], 4: ["10:00", "17:00"], 5: ["10:00", "18:00"], 6: ["10:00", "18:00"] } },
      { from: "2026-12-01", until: "2026-12-31", label: "12월 영업시간",
        text: "월·화·토 10–18 · 수·목 10–17 · 금·일 휴무",
        days: { 0: null, 1: ["10:00", "18:00"], 2: ["10:00", "18:00"], 3: ["10:00", "17:00"], 4: ["10:00", "17:00"], 5: null, 6: ["10:00", "18:00"] } },
      // 1월: 사용자 확인 2026-12-25. 다음 달 일정이 따로 없으면 이 시간을 이어 쓴다(기간만 새로 추가)
      { from: "2027-01-01", until: "2027-01-31", label: "1월 영업시간",
        text: "월·화·수·토 10–18 · 목 10–17 · 금·일 휴무",
        days: { 0: null, 1: ["10:00", "18:00"], 2: ["10:00", "18:00"], 3: ["10:00", "18:00"], 4: ["10:00", "17:00"], 5: null, 6: ["10:00", "18:00"] } }
    ]
  },

  notices: [
    { from: "2026-12-20", until: "2026-12-26", tag: "영업", title: "크리스마스에도 문 열어요",
      text: "손글씨 쪽지 한 장 보고 고르는 블라인드북, 2027 양의 해를 미리 만나는 양 포토존, 서점 곳곳의 크리스마스 오브제가 기다려요.",
      when: "12.24(목) 10–17 · 12.25(금) 10–18 · 12.26(토) 10–18", url: "https://www.instagram.com/p/DhM2gaYHzL3/" },
    { from: "2026-12-08", until: "2026-12-12", tag: "분가 1호", title: "까치울 〈비하인더문〉 오픈",
      text: "0.1평 서점에서 독립해 나가는 첫 번째 책방. 책보다 먼저 경사로를 들인 달의 뒷면 같은 책방이에요.",
      when: "12.12(토) 15:00 · 부천 오정구 작동", url: "https://www.threads.com/@b_books2026/post/Dgr5pp1EneF" },
    { from: "2026-12-20", until: "2027-01-03", tag: "휴무", title: "연말연시 휴무",
      text: "일주일 쉬고 올게요. 12월 마지막 영업은 12/26(토), 새해 첫 영업은 1/4(월).",
      when: "12.27(일) – 1.3(일)", url: "https://www.threads.com/@b_books2026/post/DgX2WRTkh7L" },
    { from: "2026-12-07", until: "2026-12-26", tag: "전시", title: "그릴고양 연말 전시",
      text: "0.1평 점주 다섯 명의 그림창작집단 그릴고양. 12월 한 달 비북스 곳곳에서 일러스트와 굿즈를 만나요.",
      when: "12.7(월) – 12.26(토) · 영업시간 중", url: "https://www.instagram.com/p/DgcOJ6JHyQK/" },
    { from: "2026-12-03", until: "2026-12-20", tag: "송년", title: "TO ME, MY b.books FANS",
      text: "올해 비북스를 함께 채워 준 0.1평 점주들과 한 해를 돌아보는 날.",
      when: "12.20(일)", url: "https://www.instagram.com/p/DggrGlfn953/" },
    { from: "2026-12-06", until: "2026-12-19", tag: "온라인", title: "AI 특공대 특별판 · 왜 내 AI는 멍청할까?",
      text: "10회 과정의 핵심만 90분에 담은 웨비나.",
      when: "12.19(토) 19:30 · 온라인 · 1만원", url: "/ai-class.html" },
    { from: "2026-11-24", until: "2027-01-31", tag: "팟캐스트", title: "원미동 SIDE B",
      text: "넘긴 대표와 이어받은 대표가 책방 일을 마치고 마주 앉아 나누는 비북스 팟캐스트.",
      when: "EP.03 공유책방이란 무엇인가? 연장전 · 비북스는 어떤 곳? · 12.11", url: "https://www.podbbang.com/channels/1795511" }
  ],

  sns: {
    instagram: "https://www.instagram.com/b_books2026/",
    threads: "https://www.threads.com/@b_books2026",
    youtube: "https://www.youtube.com/@bbooks-wonmi",
    podcast: "https://www.podbbang.com/channels/1795511"
  }
};
