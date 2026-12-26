/* 비북스 크루 페이지 · 일일지기 가이드 공용 동작. 설정은 config.js 에서 고쳐요. */
{
const { SHEET_URL, OPEN_ITEMS, CLOSE_ITEMS, NOTE_TAGS, LIST_NOTE, GUIDE_INFO, MSG } = window.BB_CREW;
const G = window.BB_MODE === 'guide';          // 일일지기 가이드면 true
const SUFFIX = ' · 일일지기';                    // 일일지기가 남긴 글 표시
const $ = id => document.getElementById(id);
const LIVE = !!SHEET_URL;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const lastPick = {};
const pick = (key, arr) => { let i; do { i = Math.floor(Math.random() * arr.length); } while (arr.length > 1 && i === lastPick[key]); lastPick[key] = i; return arr[i]; };

let mode = new Date().getHours() < 14 ? 'open' : 'close';
let soundOn = store.get('bb-sound', true);
let notes = [], logs = [], tag = NOTE_TAGS[0];

/* ---------- 소리 (파일 없이 브라우저에서 만들어요) ---------- */
let ac;
const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.5];
function tone(freq, start, len, type = 'sine', vol = .18) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, ac.currentTime + start + .01);
  g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + start + len);
  o.connect(g).connect(ac.destination); o.start(ac.currentTime + start); o.stop(ac.currentTime + start + len + .05);
}
function sfx(kind, step = 0) {
  if (!soundOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (kind === 'tick') { const f = SCALE[Math.min(step, SCALE.length - 1)]; tone(f, 0, .18, 'triangle', .22); tone(f * 2, .02, .12, 'sine', .06); }
    if (kind === 'undo') tone(330, 0, .12, 'sine', .12);
    if (kind === 'win') [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * .09, .5, 'triangle', .2));
    if (kind === 'send') { tone(784, 0, .12, 'sine', .15); tone(1175, .1, .25, 'sine', .15); }
  } catch (e) {}
}
function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

let tt;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 1500); }

/* ---------- 이름 ---------- */
$('name').value = store.get('bb-name', '');
$('name').addEventListener('input', e => store.set('bb-name', e.target.value.trim()));
const myName = () => $('name').value.trim();
const me = () => { const n = myName(); return n && G ? n + SUFFIX : n; };  // 시트에 남는 이름

/* ---------- 소리 버튼 ---------- */
function paintSound() { $('sound').textContent = soundOn ? '🔔 소리 켜짐' : '🔕 소리 꺼짐'; $('sound').setAttribute('aria-pressed', soundOn); }
$('sound').addEventListener('click', () => { soundOn = !soundOn; store.set('bb-sound', soundOn); paintSound(); if (soundOn) sfx('tick', 4); });
paintSound();

/* ---------- 체크리스트 ---------- */
const items = m => m === 'open' ? OPEN_ITEMS : CLOSE_ITEMS;
const ckey = m => 'bb-check-' + m + '-' + today();
const getChecks = m => store.get(ckey(m), []);

function renderList() {
  const list = items(mode), ch = getChecks(mode), n = ch.filter(Boolean).length;
  $('view').innerHTML =
    `<div class="prog"><div class="bar"><i id="bar" style="width:${list.length ? n / list.length * 100 : 0}%"></i></div><span class="count" id="count">${n} / ${list.length}</span></div>
    <ul class="list">${list.map((it, i) => `<li><div class="item${ch[i] ? ' done' : ''}" role="checkbox" tabindex="0" aria-checked="${!!ch[i]}" data-i="${i}">
      <span class="box"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
      <span><span class="t">${esc(G ? it.t.replace('인수인계', '인계사항') : it.t)}</span>${(G && it.dg ? it.dg : it.d) ? `<span class="d">${esc(G && it.dg ? it.dg : it.d)}</span>` : ''}${it.go ? `<button class="go" data-go="${esc(it.go)}">${(mode === 'open' ? '인수인계 읽으러 가기 →' : '인수인계 쓰러 가기 →').replace('인수인계', G ? '인계사항' : '인수인계')}</button>` : ''}</span>
    </div></li>`).join('')}</ul>
    <p class="lnote">💬 ${esc(LIST_NOTE)}</p>
    <button class="reset" id="reset">처음부터 다시 체크하기</button>`;
}

function toggle(i) {
  const list = items(mode), ch = getChecks(mode);
  const before = ch.filter(Boolean).length;
  ch[i] = !ch[i]; store.set(ckey(mode), ch);
  const n = ch.filter(Boolean).length, total = list.length;
  const el = document.querySelector(`.item[data-i="${i}"]`);
  el.classList.toggle('done', !!ch[i]); el.setAttribute('aria-checked', !!ch[i]);
  $('bar').style.width = (n / total * 100) + '%'; $('count').textContent = n + ' / ' + total;
  if (!ch[i]) { sfx('undo'); return; }
  sfx('tick', n - 1); buzz(25);
  if (n === total) { setTimeout(() => finish(), 250); return; }
  if (before < total / 2 && n >= total / 2) toast(pick('half', MSG.half));
  else if (n === total - 1) toast(pick('last', MSG.last));
  else toast(pick('tap', MSG.tap));
}

function finish() {
  const [ico, h, p] = pick(mode + 'Done', mode === 'open' ? MSG.openDone : MSG.closeDone);
  const nm = myName(), who = me();
  $('done-ico').textContent = ico;
  $('done-h').textContent = nm ? `${nm}님, ${h}` : h;
  $('done-p').textContent = p;
  $('done-note').textContent = mode === 'open' ? (G ? '📝 인계사항 보러 가기' : '📝 인수인계 보러 가기') : (G ? '📝 인계사항 남기러 가기' : '📝 인수인계 남기러 가기');
  $('done').classList.add('show'); $('done-ok').focus();
  sfx('win'); buzz([30, 60, 30, 60, 80]); confetti();
  const at = new Date();
  logs.push({ type: mode, name: who || '이름 없음', at: at.toISOString() });
  paintLog();
  if (LIVE) post({ action: 'log', type: mode, name: who || '이름 없음' }).catch(() => {});
}
$('done-ok').addEventListener('click', () => $('done').classList.remove('show'));
$('done-note').addEventListener('click', () => { $('done').classList.remove('show'); setMode('note'); });

/* ---------- 꽃가루 ---------- */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('fx'), cx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
  const cols = ['#f6c445', '#e8553d', '#2f8f5b', '#6a5acd', '#ffffff', '#ff9ec7'];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 16 - 4, s: Math.random() * 8 + 5, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[Math.floor(Math.random() * cols.length)] }));
  let f = 0;
  (function step() {
    cx.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
    if (++f < 150) requestAnimationFrame(step); else cx.clearRect(0, 0, W, H);
  })();
}

/* ---------- 인수인계 ---------- */
const DEMO_KEY = 'bb-demo-notes';
function demoNotes() {
  const saved = store.get(DEMO_KEY, null); if (saved) return saved;
  if (/bbooks\.co\.kr$/.test(location.hostname)) return [];
  return [
    { id: 'd2', at: new Date(Date.now() - 3600e3 * 18).toISOString(), name: '써든리', tag: '손님 문의', important: true, text: '오후에 오신 손님이 『원미동 사람들』 주문하셨어요. 내일 입고되면 연락드리기로 했어요. 연락처는 포스 메모에 있어요.', acks: '' },
    { id: 'd1', at: new Date(Date.now() - 3600e3 * 20).toISOString(), name: '호세', tag: '재고·비품', important: false, text: '영수증 용지가 두 롤 남았어요. 작업실 서랍 두 번째 칸에 있어요.', acks: '써든리' }
  ];
}
async function post(body) {
  const r = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  const j = await r.json(); if (!j.ok) throw new Error(j.error || 'fail'); return j;
}
async function load() {
  if (!LIVE) { notes = demoNotes(); paintDot(); return; }
  try {
    const r = await fetch(SHEET_URL + '?t=' + Date.now()); const j = await r.json();
    notes = j.notes || []; logs = (j.logs || []); paintLog(); paintDot();
    if (mode === 'note') renderNotes();
  } catch (e) { if (mode === 'note') $('nmsg') && ($('nmsg').textContent = '불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); }
}
function ago(iso) {
  const d = new Date(iso), m = Math.round((Date.now() - d) / 60000);
  if (m < 1) return '방금'; if (m < 60) return m + '분 전'; if (m < 60 * 24) return Math.round(m / 60) + '시간 전';
  return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hhmm(d);
}
function unseen() { const nm = me(); return notes.filter(n => !String(n.acks || '').split(',').map(s => s.trim()).includes(nm) && n.name !== nm); }
function paintDot() { $('dot').classList.toggle('on', unseen().length > 0); }

function renderNotes() {
  $('view').innerHTML = (LIVE ? '' : `<div class="demo">지금은 <b>미리보기</b>예요. 남긴 글은 이 휴대폰에만 저장돼요. 시트를 연결하면 크루 모두에게 보여요.</div>`) +
    `<section class="form"><h2>${G ? '인계사항 남기기' : '다음 비북스 크루에게'}</h2><p class="hint">${G ? '특이사항, 다음 날 참고할 일, 손님 문의를 짧게 남겨 주세요. 매니저와 크루가 함께 봐요.' : '특이사항, 내일 할 일, 손님 문의를 짧게 남겨 주세요.'}</p>
      <div class="chips" id="chips">${NOTE_TAGS.map(t => `<button class="chip" aria-pressed="${t === tag}" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <textarea id="ntext" maxlength="1000" placeholder="예) 오후 3시에 독서모임 대관 있어요. 테이블 두 개 붙여 주세요."></textarea>
      <div class="row"><label class="imp"><input type="checkbox" id="nimp"> 꼭 봐 주세요</label><button class="send" id="nsend">남기기</button></div>
      <div class="msg" id="nmsg"></div></section>
    <p class="sec">최근 ${G ? '인계사항' : '인수인계'}</p>
    <div class="notes">${notes.length ? notes.map(n => {
      const acks = String(n.acks || '').split(',').map(s => s.trim()).filter(Boolean), who = me(), did = who && acks.includes(who);
      const isG = String(n.name).endsWith(SUFFIX), nm = isG ? String(n.name).slice(0, -SUFFIX.length) : n.name;
      return `<article class="n${n.important ? ' imp-on' : ''}"><div class="h"><b>${esc(nm)}</b>${isG ? '<span class="tag g">일일지기</span>' : ''}<span>${esc(ago(n.at))}</span><span class="tag">${esc(n.tag)}</span>${n.important ? '<span class="tag red">꼭 봐 주세요</span>' : ''}</div>
        <div class="body">${esc(n.text)}</div>
        <div class="f"><button class="ack${did ? ' did' : ''}" data-ack="${esc(n.id)}" ${did ? 'disabled' : ''}>${did ? '✓ 확인했어요' : '확인했어요'}</button><span>${acks.length ? '확인: ' + esc(acks.join(', ')) : '아직 아무도 확인하지 않았어요'}</span></div></article>`;
    }).join('') : `<div class="empty">아직 남겨진 ${G ? '인계사항이' : '인수인계가'} 없어요.</div>`}</div>`;
}

async function sendNote() {
  const text = $('ntext').value.trim(), nm = myName(), msg = $('nmsg');
  if (!nm) { msg.textContent = '맨 위에 이름을 먼저 적어 주세요.'; $('name').focus(); return; }
  if (!text) { msg.textContent = '남길 내용을 적어 주세요.'; $('ntext').focus(); return; }
  const btn = $('nsend'); btn.disabled = true; msg.textContent = '보내는 중…';
  const note = { name: me(), tag, important: $('nimp').checked, text };
  try {
    if (LIVE) { await post({ action: 'note', ...note }); await load(); }
    else { notes.unshift({ id: 'l' + Date.now(), at: new Date().toISOString(), acks: '', ...note }); store.set(DEMO_KEY, notes); }
    sfx('send'); buzz(30);
    renderNotes(); $('nmsg').textContent = G ? '남겼어요! 매니저와 크루가 이어 받을게요 💌' : '남겼어요! 다음 비북스 크루가 꼭 볼 거예요 💌';
  } catch (e) { btn.disabled = false; msg.textContent = '보내지 못했어요. 잠시 뒤 다시 눌러 주세요.'; }
}
async function ack(id) {
  const nm = me();
  if (!nm) { toast('맨 위에 이름을 먼저 적어 주세요'); $('name').focus(); return; }
  const n = notes.find(x => String(x.id) === String(id)); if (!n) return;
  n.acks = [String(n.acks || ''), nm].filter(Boolean).join(', ');
  renderNotes(); paintDot(); sfx('tick', 6); toast('확인 고마워요!');
  try { if (LIVE) await post({ action: 'ack', id, name: nm }); else store.set(DEMO_KEY, notes); } catch (e) { toast('확인 표시를 저장하지 못했어요'); }
}

/* ---------- 오늘 기록 ---------- */
function paintLog() {
  const t = today(), mine = logs.filter(l => { const d = new Date(l.at); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') === t; });
  const o = mine.filter(l => l.type === 'open').pop(), c = mine.filter(l => l.type === 'close').pop();
  const parts = [];
  if (o) parts.push(`오늘 오픈 ✓ ${o.name} ${hhmm(new Date(o.at))}`);
  if (c) parts.push(`마감 ✓ ${c.name} ${hhmm(new Date(c.at))}`);
  $('todaylog').textContent = parts.join('  ·  ');
}

/* ---------- 계산·기타 (일일지기 가이드) ---------- */
function renderInfo() {
  $('view').innerHTML = (GUIDE_INFO || []).map(sec => `<section class="card"><h2>${esc(sec.title)}</h2>
    <ul>${sec.items.map(it => `<li><span class="t">${esc(it.t)}</span>${it.d ? `<span class="d">${esc(it.d)}</span>` : ''}</li>`).join('')}</ul>
    ${sec.tips && sec.tips.length ? `<div class="tips">${sec.tips.map(t => `<p>📌 ${esc(t)}</p>`).join('')}</div>` : ''}
    ${sec.call ? `<a class="call" href="tel:${esc(sec.call.tel.replace(/[^0-9+]/g, ''))}">📞 ${esc(sec.call.label)} <b>${esc(sec.call.tel)}</b></a>` : ''}</section>`).join('');
}

/* ---------- 오늘 영업시간 (/data/hub.js 의 hours 를 그대로 씀) ---------- */
function todayHours() {
  const H = window.BB_HUB && window.BB_HUB.hours; if (!H) return undefined;
  const t = today(), wd = new Date().getDay();
  const p = (H.periods || []).find(x => t >= x.from && t <= x.until);
  const days = p ? p.days : H.regular;
  return days ? (days[wd] === undefined ? null : days[wd]) : undefined;   // [열기, 닫기] / null=휴무
}
const HOURS = todayHours();
if (HOURS) $('hours').textContent = `오늘 영업 ${HOURS[0]} – ${HOURS[1]}`;
else if (HOURS === null) $('hours').textContent = '오늘은 휴무일이에요';

/* ---------- 탭 ---------- */
const TITLES = { open: '오늘의 오픈', close: '오늘의 마감', note: G ? '인계사항' : '인수인계', info: '계산·기타' };
function setMode(m) {
  mode = m;
  document.body.className = m;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m));
  $('title').textContent = TITLES[m];
  const pool = m === 'open' ? MSG.greetOpen : m === 'close' ? MSG.greetClose : m === 'info' ? MSG.greetInfo : (G ? MSG.greetNoteGuide : MSG.greetNote);
  let g = pick('g' + m, pool);
  if ((m === 'open' || m === 'close') && HOURS === null) g = '오늘은 원래 휴무일이에요. 행사로 문을 연다면 그대로 써 주세요.';
  $('greet').textContent = g;
  if (m === 'note') { renderNotes(); if (LIVE) load(); } else if (m === 'info') renderInfo(); else renderList();
  scrollTo({ top: 0 });
}

document.querySelector('nav').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
$('view').addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) { e.stopPropagation(); setMode(go.dataset.go); return; }
  const it = e.target.closest('.item'); if (it) { toggle(+it.dataset.i); return; }
  if (e.target.id === 'reset') { store.set(ckey(mode), []); renderList(); toast('새로 시작해요'); return; }
  const c = e.target.closest('.chip'); if (c) { tag = c.dataset.tag; document.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c)); return; }
  if (e.target.id === 'nsend') { sendNote(); return; }
  const a = e.target.closest('[data-ack]'); if (a) ack(a.dataset.ack);
});
$('view').addEventListener('keydown', e => { const it = e.target.closest('.item'); if (it && (e.key === ' ' || e.key === 'Enter') && e.target === it) { e.preventDefault(); toggle(+it.dataset.i); } });
$('name').addEventListener('change', paintDot);
document.addEventListener('visibilitychange', () => { if (!document.hidden && LIVE) load(); });

setMode(mode);
load();
}
