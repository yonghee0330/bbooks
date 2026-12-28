/* 비북스 일본판 — 손으로 고치는 정보 (index.html 이 읽어서 그립니다)
 *
 * 영업시간은 여기서 고치지 않습니다. 한글 메인의 data/hub.js(hours.periods)를 그대로 읽어 일본어로 바꿔 보여줍니다.
 *
 * notices  첫 화면 아래 'お知らせ'. until 이 지나면 자동으로 사라짐
 * history  '日本の本屋さんへ'의 연재 목록. 비북스가 실제로 올린 글만 (url = 원문)
 * slips    비북스의 상상 4가지. t=제목 d=설명(세로쓰기) state=아래 글자 href=눌렀을 때 갈 곳
 * ashiato  本屋の足あと帳(방문 기록). api=구글 시트 웹 앱 주소, first=늘 보이는 비북스의 첫 기록
 * letters  책방지기 편지 연재. 비어 있으면 화면에 안 보임.
 *          예: { date: "2027-02-01", place: "神保町", title: "…", text: "…", url: "" }
 * editions 맨 아래 奥付(판권)의 판 기록. 크게 고칠 때마다 한 줄 추가
 */
window.JP = {
  hub: "https://bbooks.co.kr/data/hub.js",

  notices: [
    { date: "2026-12-28", until: "2027-02-28", text: "日本語のページをひらきました。少しずつ書き足していきます。" },
    { date: "2026-12-28", until: "2027-01-16", text: "2027年1月13日（水）から16日（土）まで、神保町をはじめ、日本の本屋さんを訪ねます。「うちにも寄って」という方は、足あと帳で教えてください。", href: "#ashiato", more: "本屋の足あと帳へ" }
  ],

  history: [
    { when: "2026年3月", shop: "ブックマンション", place: "吉祥寺", text: "着想をもらった、棚ごとに店主がいる本屋。b.books のはじまりを知らせた投稿で紹介しました。", url: "https://www.instagram.com/p/DVdZF_rEdiE/", first: true },
    { when: "2026年3月", shop: "cuebooks", place: "ジュンク堂書店", text: "大きな書店のなかに生まれた、304の小さな本屋の話。", url: "https://www.instagram.com/p/DWNqrSBEUV9/" },
    { when: "2026年3月", shop: "BOOK AND BED TOKYO", place: "新宿", text: "本を読みながら、そのまま眠れる場所の話。", url: "https://www.instagram.com/p/DWSj3StCU6g/" },
    { when: "2026年3月", shop: "神保町にゃんこ堂", place: "神保町", text: "娘さんのひとことと猫が救った、町の本屋の話。", url: "https://www.instagram.com/p/DWVkz3zEVws/" },
    { when: "2026年4月", shop: "一箱古本市", place: "谷根千", text: "箱ひとつが、路地ににぎわいを連れてきた話。", url: "https://www.instagram.com/p/DWrKgDICQ4k/" },
    { when: "2026年4月", shop: "森岡書店", place: "銀座", text: "一週間に、一冊の本だけを売る店の話。", url: "https://www.instagram.com/p/DXDoh1PkRPr/" },
    { when: "2026年4月", shop: "紀伊國屋書店", place: "新宿", text: "はじめてのオールナイト、「KINOFES」の夜の話。", url: "https://www.instagram.com/p/DXj_aSZiUy4/" },
    { when: "2026年11月", shop: "遠美洞 SIDE B", place: "ポッドキャスト第1回", text: "神保町の「PASSAGE」をはじめ、日本のシェア型書店のことを一回まるごと語りました。", url: "https://www.podbbang.com/channels/1795511" }
  ],

  slips: [
    { t: "本屋の足あとを残す", d: "あなたの店や、だれかに教えたい本屋のことを、文と写真とリンクで。日本の本屋の足あとが、ここに増えていきます。", state: "いま、残せます", href: "#ashiato" },
    { t: "神保町 in b.books", d: "展示スペースの片すみに、ちいさな神保町をつくります。日本の本屋の、いろいろな文化を紹介する展示です。", state: "想像中" },
    { t: "日韓、海ごしの読書会", d: "『ウォンミドンの人々』を、韓国と日本で読む。ふたつの国で訳されている本を選んで、いっしょに読む。", state: "想像中" },
    { t: "手紙のリレー", d: "韓国の本屋が書いて、日本の本屋が返す。また次の本屋へ。手紙をつないで、このページに連載していきます。", state: "想像中" }
  ],

  ashiato: {
    api: "https://script.google.com/macros/s/AKfycbxlLpu2UFzk6MK17ubyTFOjFBVU5fdhAuRmOpSL0GYqE6jcpX8u3hFZE-FAMRdWgcaY2w/exec",
    first: [
      { kind: "mine", shop: "b.books", town: "韓国・富川 遠美洞", text: "はじめの足あとは、わたしたちから。地下にある、105の棚の本屋です。棚ごとに店主がいて、並ぶ本もみんなちがいます。つぎは、あなたの町の本屋のことを教えてください。", link: "https://bbooks.co.kr/", by: "b.books", ts: "2026-12-28", photos: ["images/table.jpg"] }
    ]
  },

  letters: [],

  editions: [
    { date: "二〇二六年十二月二十八日", label: "試し刷り" }
  ]
};
