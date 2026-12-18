// 위젯: 배경, 이름 뽑기, 소음 측정(실제 마이크), 경고(예전 신호등)
import { $, ic, esc, toast, confetti, openWin, closeWin, isWinOpen, timerSvg, confirmBox } from './ui.js';
import { FX, BELLS, ringBell, stopSounds } from './sound.js';

let ctx = null; // app.js가 넘겨주는 { cfg(), save(), soundOn(), roster(), warnCells(), bindWarn(), drawWarn(), bgImage(), setBgImage() }
export function initWidgets(c) { ctx = c; }
const fx = (name, ...a) => { if (ctx.soundOn()) FX[name](...a); };

/* ---------- 배경 ---------- */
const PATTERNS = [
  { id: 'sunset', name: '노을' }, { id: 'grid', name: '모눈' }, { id: 'notebook', name: '공책' }, { id: 'chalk', name: '칠판' },
  { id: 'dots', name: '물방울' }, { id: 'solid', name: '단색' },
];
const svgUrl = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
function starSvg() {
  let st = ''; let x = 7;
  for (let i = 0; i < 90; i++) { x = (x * 9301 + 49297) % 233280; const a = x / 233280; x = (x * 9301 + 49297) % 233280; const b = x / 233280; st += `<circle cx='${(a * 1600).toFixed(0)}' cy='${(b * 600).toFixed(0)}' r='${(1 + (i % 3)).toFixed(1)}' fill='#fff' opacity='${(0.4 + (i % 5) / 8).toFixed(2)}'/>`; }
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1B2350'/><stop offset='1' stop-color='#3B3F8F'/></linearGradient></defs><rect width='1600' height='900' fill='url(#g)'/>${st}<circle cx='1330' cy='170' r='70' fill='#FFF3C4'/><circle cx='1360' cy='150' r='62' fill='#252C63'/><path d='M0 760 Q400 680 800 740 T1600 720 V900 H0Z' fill='#262B5E'/></svg>`;
}
function booksSvg() {
  const cols = ['#E57373', '#64B5F6', '#81C784', '#FFD54F', '#BA68C8', '#4DB6AC', '#FF8A65', '#7986CB'];
  let b = ''; let x = 3;
  for (let row = 0; row < 4; row++) {
    let px = 40; const y = 60 + row * 210;
    while (px < 1560) { x = (x * 9301 + 49297) % 233280; const r = x / 233280; const w = 26 + Math.round(r * 30), h = 120 + Math.round(r * 50); b += `<rect x='${px}' y='${y + 170 - h}' width='${w}' height='${h}' rx='4' fill='${cols[Math.floor(r * 8)]}'/><rect x='${px + 5}' y='${y + 190 - h}' width='${w - 10}' height='6' rx='3' fill='#fff' opacity='.5'/>`; px += w + 4; }
    b += `<rect x='20' y='${y + 170}' width='1560' height='18' rx='4' fill='#A47148'/>`;
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900' preserveAspectRatio='xMidYMid slice'><rect width='1600' height='900' fill='#F4E6D3'/>${b}</svg>`;
}
const ILLUST = {
  hills: { name: '언덕과 구름', css: () => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#8EC5FF'/><stop offset='1' stop-color='#E6F3FF'/></linearGradient></defs><rect width='1600' height='900' fill='url(#s)'/><g fill='#fff' opacity='.9'><ellipse cx='260' cy='170' rx='120' ry='40'/><ellipse cx='330' cy='150' rx='80' ry='45'/><ellipse cx='1180' cy='120' rx='140' ry='42'/><ellipse cx='1260' cy='100' rx='90' ry='48'/></g><circle cx='1400' cy='190' r='70' fill='#FFD54F'/><path d='M0 640 Q400 520 800 620 T1600 600 V900 H0Z' fill='#9BD47A'/><path d='M0 720 Q500 620 1000 720 T1600 700 V900 H0Z' fill='#6FBF5E'/></svg>`) },
  night: { name: '밤하늘', css: () => svgUrl(starSvg()) },
  books: { name: '책장', css: () => svgUrl(booksSvg()) },
  sea: { name: '바다', css: () => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='k' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFE0B2'/><stop offset='1' stop-color='#FFF8E1'/></linearGradient></defs><rect width='1600' height='900' fill='url(#k)'/><circle cx='800' cy='470' r='120' fill='#FFB74D'/><rect y='470' width='1600' height='430' fill='#4FC3F7'/><path d='M0 520 Q100 500 200 520 T400 520 T600 520 T800 520 T1000 520 T1200 520 T1400 520 T1600 520 V900 H0Z' fill='#29B6F6'/><path d='M0 760 Q400 700 800 760 T1600 750 V900 H0Z' fill='#FFE082'/></svg>`) },
};
const ILLUST_CREDIT = '그림: 우리 반 교실 보드 직접 제작 (자유 이용)';

function autoBg() {
  const h = new Date().getHours();
  if (h < 11) return 'linear-gradient(160deg,#CFE6FF,#F2F8FF)';
  if (h < 15) return 'linear-gradient(160deg,#D9F2E6,#F4FBF7)';
  return 'linear-gradient(160deg,#FFE3C7,#FFF6EC)';
}

/** 화면 색 테마: 노을(기본값) / 기본(파랑) */
export function applyTheme() { document.body.classList.toggle('theme-sunset', ctx.cfg().theme !== 'classic'); }

export function applyBg() {
  const b = ctx.cfg().bg, el = $('#bg');
  el.className = ''; el.style.cssText = '';
  let credit = '';
  if (b.kind === 'pattern') {
    el.className = 'pat' + (b.value !== 'grid' ? ' bg-' + b.value : '');
    if (b.value === 'solid' || b.value === 'grid') el.style.backgroundColor = b.color || '#DCE8FB';
  } else if (b.kind === 'auto') {
    el.style.background = autoBg();
  } else if (b.kind === 'illust' && ILLUST[b.value]) {
    el.className = 'img'; el.style.backgroundImage = ILLUST[b.value].css(); credit = ILLUST_CREDIT;
  } else if (b.kind === 'url' && b.value) {
    el.className = 'img'; el.style.backgroundImage = `url("${encodeURI(b.value)}")`; credit = '사진: 선생님이 넣은 이미지 주소';
  } else if (b.kind === 'photo' && ctx.bgImage()) {
    el.className = 'img'; el.style.backgroundImage = `url("${ctx.bgImage()}")`; credit = '사진: 선생님이 올린 사진';
  } else { el.className = 'pat'; }
  $('#bgDim').style.opacity = (b.dim || 0) / 100;
  $('#credit').textContent = credit;
}

/** 올린 사진을 1920px 이하 JPEG로 줄여서 저장 공간을 아낌 */
function shrinkImage(file) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, 1920 / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let q = 0.82, d = c.toDataURL('image/jpeg', q);
      while (d.length > 900000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
      res(d);
    };
    im.onerror = rej; im.src = URL.createObjectURL(file);
  });
}

let bgTab = null;
export function openBg() {
  const cfg = ctx.cfg();
  bgTab = bgTab || ({ pattern: 'pattern', auto: 'auto', illust: 'illust', url: 'mine', photo: 'mine' }[cfg.bg.kind] || 'pattern');
  openWin('bg', '배경', 'image', '<div class="bgw"></div>', (w) => drawBg(w));
}
function drawBg(w) {
  const box = w.querySelector('.bgw'), b = ctx.cfg().bg;
  const tabs = [['auto', '자동'], ['nature', '자연'], ['class', '교실·책'], ['illust', '일러스트'], ['pattern', '단색·패턴'], ['mine', '내 사진·주소']];
  let body = '';
  if (bgTab === 'auto') body = `<p class="hint">시간에 따라 아침·낮·오후 색이 바뀌어요.</p><button class="btn" data-k="auto">자동 배경 쓰기</button>`;
  else if (bgTab === 'nature' || bgTab === 'class') body = `<p class="hint">저작권 걱정 없는 사진 모음은 다음 단계에서 추가될 예정이에요. 지금은 '일러스트'나 '내 사진·주소'를 써 주세요.</p>`;
  else if (bgTab === 'illust') body = `<div class="grid">${Object.entries(ILLUST).map(([k, v]) => `<button data-il="${k}" class="${b.kind === 'illust' && b.value === k ? 'sel' : ''}" style="background-image:${v.css().replace(/"/g, '&quot;')};color:#fff;text-shadow:0 1px 3px #000">${v.name}</button>`).join('')}</div><p class="hint">${ILLUST_CREDIT}</p>`;
  else if (bgTab === 'pattern') body = `<div class="grid">${PATTERNS.map((p) => `<button data-pt="${p.id}" class="${b.kind === 'pattern' && b.value === p.id ? 'sel' : ''}" style="${patPreview(p.id, b.color)}">${p.name}</button>`).join('')}</div>
      <label>색 고르기 (모눈·단색) <input type="color" data-r="color" value="${b.color || '#DCE8FB'}"></label>`;
  else body = `<label>내 컴퓨터 사진 <input type="file" accept="image/*" data-r="file"></label>
      <label>이미지 주소 <input type="url" data-r="url" placeholder="https://…" value="${b.kind === 'url' ? esc(b.value) : ''}"><button class="btn ghost" data-r="useurl">넣기</button></label>
      <p class="hint">사진은 로그인한 선생님 기록에만 저장돼요. 다른 사람이 만든 사진은 저작권을 확인하고 써 주세요.</p>`;
  const th = ctx.cfg().theme === 'classic' ? 'classic' : 'sunset';
  box.innerHTML = `<div class="themes"><span>화면 색</span>${[['sunset', '노을'], ['classic', '기본 (파랑)']].map(([k, n]) => `<button data-th="${k}" class="${th === k ? 'sel' : ''} th-${k}"><i></i>${n}</button>`).join('')}</div>
    <div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${bgTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body}
    <label>배경 어둡게 <input type="range" min="0" max="70" value="${b.dim || 0}" data-r="dim"> <span class="num">${b.dim || 0}%</span></label>`;
  const set = (patch) => { Object.assign(ctx.cfg().bg, patch); ctx.save(); applyBg(); drawBg(w); };
  box.querySelectorAll('[data-th]').forEach((t) => {
    t.onclick = () => {
      const c = ctx.cfg(); c.theme = t.dataset.th;
      // 테마에 어울리는 바탕으로 같이 바꿈 (사진·일러스트를 쓰고 있으면 그대로)
      if (c.bg.kind === 'pattern' || c.bg.kind === 'auto') Object.assign(c.bg, c.theme === 'sunset' ? { kind: 'pattern', value: 'sunset', color: '#FFF4E0' } : { kind: 'pattern', value: 'grid', color: '#DCE8FB' });
      ctx.save(); applyTheme(); applyBg(); drawBg(w);
    };
  });
  box.querySelectorAll('[data-tab]').forEach((t) => { t.onclick = () => { bgTab = t.dataset.tab; drawBg(w); }; });
  box.querySelectorAll('[data-pt]').forEach((t) => { t.onclick = () => set({ kind: 'pattern', value: t.dataset.pt }); });
  box.querySelectorAll('[data-il]').forEach((t) => { t.onclick = () => set({ kind: 'illust', value: t.dataset.il }); });
  const a = box.querySelector('[data-k=auto]'); if (a) a.onclick = () => set({ kind: 'auto' });
  const col = box.querySelector('[data-r=color]'); if (col) col.onchange = () => set({ color: col.value, kind: 'pattern', value: ['grid', 'solid'].includes(b.value) && b.kind === 'pattern' ? b.value : 'solid' });
  const dim = box.querySelector('[data-r=dim]');
  dim.oninput = () => { ctx.cfg().bg.dim = +dim.value; $('#bgDim').style.opacity = dim.value / 100; dim.nextElementSibling.textContent = dim.value + '%'; };
  dim.onchange = () => ctx.save();
  const f = box.querySelector('[data-r=file]');
  if (f) f.onchange = async () => {
    const file = f.files[0]; if (!file) return;
    try { const d = await shrinkImage(file); ctx.setBgImage(d); set({ kind: 'photo' }); } catch (e) { toast('사진을 열지 못했어요. 다른 사진으로 해 주세요'); }
  };
  const u = box.querySelector('[data-r=useurl]');
  if (u) u.onclick = () => {
    const v = box.querySelector('[data-r=url]').value.trim();
    if (!/^https?:\/\//.test(v)) { toast('https:// 로 시작하는 이미지 주소를 넣어 주세요'); return; }
    const im = new Image(); im.onload = () => set({ kind: 'url', value: v }); im.onerror = () => toast('이미지를 불러오지 못했어요. 주소를 확인해 주세요'); im.src = v;
  };
}
function patPreview(id, color) {
  const c = color || '#DCE8FB';
  return {
    grid: `background:${c} linear-gradient(rgba(43,108,230,.15) 1px,transparent 1px) 0 0/12px 12px`,
    notebook: 'background:#FBFAF4 linear-gradient(transparent 11px,rgba(43,108,230,.3) 12px) 0 0/100% 12px',
    chalk: 'background:#2F4F43;color:#fff',
    dots: 'background:#EFE9FF radial-gradient(rgba(123,92,250,.35) 3px,transparent 4px) 0 0/14px 14px',
    solid: `background:${c}`,
    sunset: 'background:linear-gradient(135deg,#FFF6C9,#FFD9C2 45%,#F2C9DD 80%,#D9CDEA);color:#5F4B8B',
  }[id];
}

/* ---------- 이름 뽑기 ---------- */
export function openPick() {
  const out = new Set();
  openWin('pick', '이름 뽑기', 'dice', `<div class="pick-name" data-r="pn">누구일까?</div>
     <div class="row"><button class="btn" data-r="go">뽑기</button><label class="chk"><input type="checkbox" data-r="ex" checked> 뽑힌 학생 빼고 뽑기</label><button class="btn ghost" data-r="rs">다시 시작</button></div>
     <div class="note" data-r="left"></div>`, (w) => {
    const q = (r) => w.querySelector(`[data-r=${r}]`);
    const names = () => ctx.roster();
    const upd = () => { q('left').textContent = `남은 학생 ${names().filter((x) => x).length - out.size}명`; };
    upd();
    let spinning = false;
    q('rs').onclick = () => { out.clear(); upd(); q('pn').textContent = '누구일까?'; q('pn').classList.remove('hit'); };
    q('go').onclick = () => {
      if (spinning) return;
      const n = names();
      const pool = n.map((_, i) => i).filter((i) => n[i] && (!q('ex').checked || !out.has(i)));
      if (!n.some((x) => x)) { toast('시간표 설정에서 학생 명단을 먼저 넣어 주세요'); return; }
      if (!pool.length) { toast('모두 뽑혔어요. 다시 시작을 눌러 주세요'); return; }
      const pn = q('pn'); pn.classList.remove('hit'); spinning = true;
      const target = pool[Math.floor(Math.random() * pool.length)];
      // 1초 만에 결과: 처음엔 빠르게, 끝으로 갈수록 천천히 (예전에는 약 3.2초)
      const TOTAL = 1000, t0 = performance.now(); let steps = 0;
      const spin = () => {
        pn.textContent = n[pool[steps % pool.length]]; fx('tick', steps); steps++;
        const el = performance.now() - t0, delay = 30 + 170 * (el / TOTAL) ** 2;
        if (el + delay < TOTAL) setTimeout(spin, delay);
        else setTimeout(() => { pn.textContent = `${target + 1}번 ${n[target]}`; pn.classList.add('hit'); out.add(target); upd(); confetti(); fx('win'); spinning = false; }, Math.max(0, TOTAL - el));
      };
      spin();
    };
  });
}

/* ---------- 빠른 체크 (저장됨 · 여러 개 동시에) ---------- */
// 노트 정리·설문 참여처럼 그때그때 확인할 것을 개인별 또는 모둠별로 체크.
// 기본은 저장하지 않아요(새로고침하면 사라짐). '저장'을 누른 체크만 '끝내기' 전까지 남고, 같은 계정의 다른 화면과도 맞춰져요.
// 여러 개를 동시에 띄울 수 있고, 체크마다 색 조합이 달라요.
const lsNum = (k, d) => { try { const v = +localStorage.getItem(k); return v || d; } catch (e) { return d; } };
// 색 조합: [아직 칸 배경, 아직 칸 글자, 했어요 칸 배경, 이름]
const QC_COLORS = [
  ['#FFD60A', '#3B2F00', '#1B4965', '노랑·남색'],
  ['#FF4FB8', '#fff', '#4A2C6D', '분홍·보라'],
  ['#39E58C', '#0B3B22', '#1F5F5D', '초록·청록'],
  ['#FF8A1F', '#fff', '#5B3A29', '주황·밤색'],
  ['#2EC8FF', '#06324A', '#2D3A8C', '하늘·남보라'],
];
let QCS = []; // [{ id, title, mode:'p'|'g', done:[], gdone:[], ex:[], gex:[], groups, color, at, saved }] — ex: 예외(결석 등), saved: 저장한 체크만 남김
const qcDraw = new Map(); // 열려 있는 창 → 다시 그리기
const qcSeen = new Set(); // 이 화면이 이미 본 체크 (✕로 닫은 것은 다시 띄우지 않게)
const qcKey = (id) => 'qc:' + id;
const qcMobile = () => matchMedia('(max-width:760px)').matches;
let qcTimer = 0;
let qcPending = false;
function qcFlush() { clearTimeout(qcTimer); if (qcPending) { qcPending = false; ctx.qcSync(QCS.filter((c) => c.saved).map((c) => ({ ...c }))); } } // 저장한 체크만 보냄
function qcSave() { qcPending = true; clearTimeout(qcTimer); qcTimer = setTimeout(qcFlush, 250); }
addEventListener('pagehide', qcFlush); // 바로 새로고침·닫기 해도 마지막 체크까지 저장
function qcNew() {
  const used = new Set(QCS.map((c) => c.color));
  const color = [0, 1, 2, 3, 4].find((k) => !used.has(k)) ?? QCS.length % QC_COLORS.length;
  const c = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: '', mode: 'p', done: [], gdone: [], ex: [], gex: [], groups: lsNum('cb:qcGroups', 6), color, at: Date.now() };
  QCS.push(c); qcSeen.add(c.id); return c; // 새 체크는 '저장'을 누르기 전까지 이 화면에만
}
/** 다른 화면(또는 처음 불러올 때) 받은 체크 목록 적용 */
export function applyRemoteQc(list) {
  const mine = QCS.filter((c) => !c.saved); // 이 화면에서 만든, 아직 저장하지 않은 체크는 그대로 둠
  QCS = [...(list || []).map((c) => ({ title: '', mode: 'p', done: [], gdone: [], ex: [], gex: [], groups: 6, color: 0, ...c, saved: true })), ...mine];
  const ids = new Set(QCS.map((c) => c.id));
  [...qcDraw.keys()].forEach((id) => { if (!ids.has(id)) closeWin(qcKey(id)); }); // 다른 화면에서 끝낸 체크는 닫기
  QCS.forEach((c) => {
    if (qcDraw.has(c.id)) qcDraw.get(c.id)();
    else if (!qcMobile() && !qcSeen.has(c.id)) openOne(c); // 노트북·TV: 처음 보는 체크는 바로 띄움
    qcSeen.add(c.id);
  });
}
/** 판서·위젯 바의 '빠른 체크' 버튼: 이 화면에 안 열린 체크가 있으면 다시 띄우고, 없으면 새 체크 */
export function openCheck() {
  const closed = QCS.filter((c) => !qcDraw.has(c.id));
  if (closed.length) { closed.forEach(openOne); return; }
  openOne(qcNew());
}
function openOne(c) {
  const col = QC_COLORS[c.color % QC_COLORS.length];
  openWin(qcKey(c.id), '빠른 체크', 'tasks', `<input class="qc-title" data-r="t" maxlength="30" placeholder="무엇을 확인할까요? 예: 노트 정리, 설문 참여">
     <div class="qc-mode"><div class="seg" data-r="mode"><button data-m="p">개인별</button><button data-m="g">모둠별</button></div>
       <label class="qc-gn" data-r="gnw">모둠 수 <select data-r="gn">${[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option value="${n}">${n}모둠</option>`).join('')}</select></label></div>
     <div class="qc-cnt" data-r="c"></div>
     <div class="qc-sec todo"><b>아직</b><div class="qc-tags" data-r="todo"></div></div>
     <div class="qc-sec done"><b>했어요 <small>먼저 한 순서</small></b><div class="qc-tags" data-r="done"></div></div>
     <div class="qc-sec ex"><b>예외 <small>결석·기타</small></b><div class="qc-tags" data-r="ex"></div></div>
     <div class="row"><button class="btn qc-all-b" data-r="all">${ic('check2')}모두 했어요</button><button class="btn ghost" data-r="add">${ic('plus')}체크 하나 더</button><button class="btn ghost" data-r="rs">${ic('reset')}새로 시작</button><button class="btn ghost qc-save" data-r="sv">${ic('save')}<span>저장</span></button><button class="btn qc-fin" data-r="fin">${ic('flag')}끝내기</button>
       <span class="note" data-r="nt"></span></div>`, (w) => {
    w.classList.add('qc');
    w.style.setProperty('--qt', col[0]); w.style.setProperty('--qtf', col[1]); w.style.setProperty('--qd', col[2]);
    const cur = () => QCS.find((x) => x.id === c.id) || c;
    const q = (r) => w.querySelector(`[data-r=${r}]`);
    const t = q('t');
    t.oninput = () => { cur().title = t.value; w.querySelector('.win-h span').textContent = t.value ? `빠른 체크 · ${t.value}` : '빠른 체크'; qcSave(); };
    t.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') t.blur(); }; // 판서 단축키로 새지 않게
    const gn = q('gn');
    // 한 번 누르면 했어요(했어요 칸에서는 아직으로), 두 번 빠르게 누르면 예외(결석 등), 예외 칸에서 한 번 누르면 아직으로
    let tapK = null, tapT = 0;
    gn.onchange = () => { const x = cur(); x.groups = +gn.value; x.gdone = x.gdone.filter((k) => k < x.groups); x.gex = (x.gex || []).filter((k) => k < x.groups); try { localStorage.setItem('cb:qcGroups', gn.value); } catch (e) { /* 저장 막힘 */ } qcSave(); draw(); };
    w.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { cur().mode = b.dataset.m; qcSave(); draw(); }; });
    // 개인: 작은 번호 + 이름 / 모둠: 'n모둠'. 했어요 칸은 순서 동그라미만
    const tag = (k, n, i, small) => `<button class="qc-tag" data-k="${k}">${i != null ? `<em>${i}</em>` : small ? `<span>${small}</span>` : ''}${esc(n)}</button>`;
    const draw = () => {
      const x = cur(), g = x.mode === 'g';
      if (document.activeElement !== t) t.value = x.title || '';
      w.querySelector('.win-h span').textContent = x.title ? `빠른 체크 · ${x.title}` : '빠른 체크';
      gn.value = String(x.groups);
      w.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('sel', b.dataset.m === x.mode));
      q('gnw').hidden = !g; w.classList.toggle('qc-g', g);
      let all, label;
      if (g) { all = Array.from({ length: x.groups }, (_, k) => [`${k + 1}모둠`, k]); label = (k) => `${k + 1}모둠`; }
      else {
        const names = ctx.roster(); all = names.map((n, k) => [n, k]).filter(([n]) => n); label = (k) => names[k];
        if (!all.length) { q('todo').innerHTML = '<div class="note">시간표 설정에서 학생 명단을 먼저 넣어 주세요</div>'; q('done').innerHTML = ''; q('c').textContent = ''; return; }
      }
      const has = (k) => all.some(([, kk]) => kk === k);
      const E = ((g ? x.gex : x.ex) || []).filter(has);
      const D = (g ? x.gdone : x.done).filter((k) => has(k) && !E.includes(k));
      const total = all.length - E.length; // 예외는 인원 수에서 빠짐
      q('todo').innerHTML = all.filter(([, k]) => !D.includes(k) && !E.includes(k)).map(([n, k]) => tag(k, n, null, g ? 0 : k + 1)).join('') || '<div class="qc-all">모두 했어요! 🎉</div>';
      q('done').innerHTML = D.map((k, i) => tag(k, label(k), i + 1)).join('');
      q('ex').innerHTML = E.map((k) => tag(k, label(k), null, g ? 0 : k + 1)).join('');

      q('todo').parentElement.classList.toggle('empty', D.length === total); // 모두 하면 아직 칸도 차분하게
      const sv = q('sv'); sv.classList.toggle('on', !!x.saved); sv.querySelector('span').textContent = x.saved ? '저장됨' : '저장';
      sv.title = x.saved ? '눌러서 저장 그만하기 (새로고침하면 사라져요)' : '눌러서 저장 (끝내기 전까지 남고 폰·TV와 맞춰져요)';
      q('nt').textContent = `한 번 누르면 했어요 · 두 번 누르면 예외 · ${x.saved ? '저장됨: 끝내기 전까지 남아요' : '저장하지 않으면 새로고침할 때 사라져요'}`;
      q('all').disabled = !all.some(([, k]) => !D.includes(k) && !E.includes(k));
      q('c').innerHTML = `<b>${D.length}</b> / ${total}${g ? '모둠' : '명'} 했어요${E.length ? ` <small>· 예외 ${E.length}${g ? '모둠' : '명'}</small>` : ''}`;
      w.querySelectorAll('.qc-tag').forEach((b) => {
        b.onclick = () => {
          const k = +b.dataset.k, now = performance.now();
          if (tapK === k && now - tapT < 350) { tapK = null; move(k, 'ex'); return; } // 두 번 누름 → 예외
          tapK = k; tapT = now;
          // 한 번 누름은 잠깐 기다렸다가 (두 번 누름인지 보려고) 바로 실행 — 기다리는 동안 살짝 눌린 모양
          b.classList.add('tap');
          setTimeout(() => { if (tapK === k && tapT === now) { tapK = null; move(k, 'one'); } }, 300);
        };
      });
    };
    const move = (k, how) => {
      const y = cur(), gg = y.mode === 'g', dk = gg ? 'gdone' : 'done', ek = gg ? 'gex' : 'ex';
      y[ek] = y[ek] || [];
      const inEx = y[ek].includes(k), inDone = y[dk].includes(k);
      if (how === 'ex') { if (!inEx) { y[ek] = [...y[ek], k]; y[dk] = y[dk].filter((v) => v !== k); fx('move', false); } }
      else if (inEx) y[ek] = y[ek].filter((v) => v !== k);      // 예외 → 아직
      else if (inDone) y[dk] = y[dk].filter((v) => v !== k);    // 했어요 → 아직 (잘못 눌렀을 때)
      else {                                                      // 아직 → 했어요
        y[dk] = [...y[dk], k]; fx('tick', 3);
        const names = gg ? null : ctx.roster();
        const n = gg ? y.groups : names.filter((x) => x).length;
        if (y[dk].length >= n - y[ek].length) { confetti(); fx('win'); }
      }
      qcSave(); draw();
    };
    qcDraw.set(c.id, draw);
    q('add').onclick = () => openOne(qcNew());
    // 모두 했어요: 아직 칸 전체를 번호 순서대로 했어요로 (안 한 아이만 다시 눌러 되돌리기)
    q('all').onclick = () => {
      const y = cur(), gg = y.mode === 'g', dk = gg ? 'gdone' : 'done', ek = gg ? 'gex' : 'ex';
      const keys = gg ? Array.from({ length: y.groups }, (_, k) => k) : ctx.roster().map((n, k) => (n ? k : -1)).filter((k) => k >= 0);
      const add = keys.filter((k) => !y[dk].includes(k) && !(y[ek] || []).includes(k));
      if (!add.length) return;
      y[dk] = [...y[dk], ...add]; confetti(); fx('win'); qcSave(); draw();
    };
    // 저장: 누르면 이 체크를 계정에 남김(끝내기 전까지, 폰·TV와 맞춤). 다시 누르면 저장 그만
    q('sv').onclick = () => {
      const y = cur(); y.saved = !y.saved; qcPending = true; qcFlush();
      toast(y.saved ? '저장했어요. 끝내기를 누르기 전까지 남고 폰·TV와 맞춰져요' : '저장을 그만했어요. 새로고침하면 사라져요', 2600); draw();
    };
    q('rs').onclick = () => { const x = cur(); x.title = ''; x.done = []; x.gdone = []; x.ex = []; x.gex = []; t.value = ''; qcSave(); draw(); t.focus(); };
    q('fin').onclick = async () => {
      const x = cur();
      if (x.saved && !(await confirmBox('이 체크를 끝낼까요?', `${x.title || '빠른 체크'} 창을 닫고 저장한 기록을 지워요.`, '끝내기', false))) return;
      QCS = QCS.filter((y) => y.id !== c.id); if (x.saved) { qcPending = true; qcFlush(); } closeWin(qcKey(c.id));
    };
    draw();
    if (!cur().title) setTimeout(() => t.focus(), 50);
  }, () => { qcDraw.delete(c.id); }); // ✕는 이 화면에서만 잠깐 닫기 (기록은 남음, 빠른 체크 버튼으로 다시 열기)
}
/** 학생 명단이 바뀌면 열린 체크 창도 다시 그림 */
export function redrawChecks() { qcDraw.forEach((f) => f()); }

/* ---------- 경고 (예전 신호등) ---------- */
// 5칸이 점점 커지는(크레센도) 모양. 누른 칸까지 불이 켜지고, 켜진 칸을 다시 누르면 꺼져요. 5번은 경보가 한 번 크게 울려요.
export function openLight() {
  openWin('light', '경고', 'warn', `<div class="warns">${ctx.warnCells(true)}</div>
     <div class="row warn-row"><button class="btn ghost" data-r="off">${ic('reset')}모두 끄기</button><span class="note">칸을 누르면 그 칸까지 불이 켜지고, 켜진 칸을 다시 누르면 꺼져요. 5번은 경보가 한 번 크게 울려요.</span></div>`, (w) => {
    ctx.bindWarn(w); ctx.drawWarn();
    w.querySelector('[data-r=off]').onclick = () => { const L = ctx.cfg().light; L.warn = 0; L.warnAt = Date.now(); ctx.drawWarn(); ctx.save(); };
  });
}

/* ---------- 소음 측정 (브라우저에서 직접 마이크) ---------- */
let mic = null; // { stream, ac, raf }
function stopMic() {
  if (!mic) return;
  cancelAnimationFrame(mic.raf);
  mic.stream.getTracks().forEach((t) => t.stop());
  mic.ac.close().catch(() => {});
  mic = null;
}
const MIC_ERR = {
  NotAllowedError: '마이크 사용을 허락하지 않았어요. 주소창 왼쪽 자물쇠(또는 설정) 아이콘을 눌러 마이크를 "허용"으로 바꾼 뒤 다시 켜 주세요.',
  NotFoundError: '마이크를 찾지 못했어요. 노트북 마이크나 연결한 마이크가 있는지 확인해 주세요.',
  NotReadableError: '다른 프로그램이 마이크를 쓰고 있어요. 화상 수업 프로그램 등을 끈 뒤 다시 켜 주세요.',
  SecurityError: '이 주소에서는 마이크를 쓸 수 없어요. https 주소로 열어 주세요.',
};

export function openNoise() {
  const L = ctx.cfg().light;
  openWin('noise', '소음 측정', 'mic', `<div class="meter" data-r="mt">
       <div class="meter-bar"><div class="fill" data-r="mf"></div><div class="ln" data-r="ly" style="border-color:#E0A800"></div><div class="ln" data-r="lr" style="border-color:#E5484D"></div><div class="pk" data-r="mp"></div></div>
       <div class="meter-side"><div><b class="num" data-r="mv" style="font-size:34px">–</b> <span style="color:var(--muted)">/ 100</span></div>
         <label>노란불 기준 <span class="num" data-r="yv">${L.yellow}</span><input type="range" data-r="sy" min="5" max="95" value="${L.yellow}"></label>
         <label>빨간불 기준 <span class="num" data-r="rv">${L.red}</span><input type="range" data-r="sr" min="10" max="100" value="${L.red}"></label>
         <div style="color:var(--muted)">최근 최고값 <b class="num" data-r="mpk">–</b></div></div></div>
     <div class="note" data-r="msg">마이크를 켜는 중이에요…</div>
     <div class="note">숫자는 교정된 소음계가 아니라 이 노트북 마이크로 잰 <b>상대적인 소리 크기</b>예요. 박수 한 번에는 바뀌지 않고, 1.5초 넘게 이어질 때 막대 색이 바뀌어요.</div>`, (w) => startMic(w), stopMic);
}

async function startMic(w) {
  const q = (r) => w.querySelector(`[data-r=${r}]`);
  const L = ctx.cfg().light;
  const lines = () => { q('ly').style.bottom = L.yellow + '%'; q('lr').style.bottom = L.red + '%'; q('yv').textContent = L.yellow; q('rv').textContent = L.red; };
  lines();
  q('sy').oninput = () => { L.yellow = Math.min(+q('sy').value, L.red - 5); q('sy').value = L.yellow; lines(); };
  q('sr').oninput = () => { L.red = Math.max(+q('sr').value, L.yellow + 5); q('sr').value = L.red; lines(); };
  q('sy').onchange = q('sr').onchange = () => ctx.save();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { q('msg').textContent = MIC_ERR.SecurityError; return; }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) { q('msg').textContent = MIC_ERR[e.name] || `마이크를 켜지 못했어요. (${e.name})`; return; }
  if (!w.isConnected) { stream.getTracks().forEach((t) => t.stop()); return; }
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const an = ac.createAnalyser(); an.fftSize = 1024;
  ac.createMediaStreamSource(stream).connect(an);
  const buf = new Float32Array(an.fftSize);
  mic = { stream, ac, raf: 0 };
  q('msg').textContent = '마이크가 켜졌어요. 창을 닫으면 마이크도 꺼져요.';
  let sm = 0, peak = 0, peakAt = 0, pending = null, since = 0, last = performance.now();
  const loop = (t) => {
    const dt = (t - last) / 1000; last = t;
    an.getFloatTimeDomainData(buf);
    let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    const rms = Math.sqrt(s / buf.length);
    const level = Math.max(0, Math.min(100, ((20 * Math.log10(rms + 1e-9)) + 60) / 50 * 100)); // -60dB → 0, -10dB → 100
    sm += (level - sm) * Math.min(1, dt * 2.5); // 부드럽게 (약 0.4초)
    if (sm > peak || t - peakAt > 4000) { peak = sm; peakAt = t; }
    const c = sm >= L.red ? 'r' : sm >= L.yellow ? 'y' : 'g';
    q('mf').style.height = sm + '%';
    q('mf').style.background = c === 'r' ? 'var(--red)' : c === 'y' ? 'var(--yellow)' : 'var(--green)';
    q('mp').style.bottom = peak + '%';
    q('mv').textContent = Math.round(sm); q('mpk').textContent = Math.round(peak);
    if (c !== pending) { pending = c; since = 0; } else since += dt;
    q('mt').classList.toggle('alarm', pending === 'r' && since >= 1.5); // 시끄러운 소리가 잠깐 이어지면 측정기 테두리로 알림
    mic.raf = requestAnimationFrame(loop);
  };
  mic.raf = requestAnimationFrame(loop);
}

/* ---------- 타이머 (떠 있는 창, 크기 자유) ---------- */
// 타이머 상태는 창을 닫아도 남아 있고(돌던 타이머는 계속 감), 같은 선생님 계정의 다른 화면과 연동돼요.
// endAt은 실제 시각(ms)이라 휴대폰에서 시작해도 TV에서 같은 시각에 끝나요.
const fmt = (sec) => { sec = Math.max(0, Math.ceil(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0'); };
let T = { total: 0, left: 0, running: false, endAt: 0, iv: 0, ringing: 0, done: false };
let TW = null; // 열린 타이머 창
const tnow = () => Date.now();
export function openTimer() {
  const c = ctx.cfg();
  c.timer = { type: 'hour', bell: 0, h: 0, m: 5, s: 0, ...(c.timer || {}) };
  openWin('timer', '타이머', 'clock', `<div class="tmr">
      <div class="tmr-vis" data-r="vis"></div>
      <div class="tmr-set" data-r="set">
        <label><input type="number" min="0" max="23" data-u="h" value="${c.timer.h}" inputmode="numeric"><span>시</span></label>
        <label><input type="number" min="0" max="59" data-u="m" value="${c.timer.m}" inputmode="numeric"><span>분</span></label>
        <label><input type="number" min="0" max="59" data-u="s" value="${c.timer.s}" inputmode="numeric"><span>초</span></label>
      </div>
      <div class="row tmr-pre" data-r="pre">${[[30, '30초'], [60, '1분'], [180, '3분'], [300, '5분'], [600, '10분']].map(([v, n]) => `<button class="btn ghost" data-p="${v}">${n}</button>`).join('')}</div>
      <div class="row tmr-adj" data-r="adj">${[[-300, '−5분'], [-60, '−1분'], [-30, '−30초'], [30, '+30초'], [60, '+1분'], [300, '+5분']].map(([v, n]) => `<button class="btn ghost ${v < 0 ? 'minus' : ''}" data-adj="${v}">${n}</button>`).join('')}</div>
      <div class="row tmr-go"><button class="btn" data-a="go">시작</button><button class="btn ghost" data-a="reset">다시</button><span class="sp"></span>
        <div class="seg sm">${[['hour', '모래시계'], ['pie', '부채꼴'], ['num', '숫자만']].map(([k, n]) => `<button data-t="${k}" class="${c.timer.type === k ? 'sel' : ''}">${n}</button>`).join('')}</div></div>
      <label class="chk tmr-bell">끝날 때 소리 <select data-r="bell">${BELLS.map((b, i) => `<option value="${i}" ${i === c.timer.bell ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select><button class="btn ghost" data-a="test">들어 보기</button></label>
    </div>`, (w) => bindTimer(w), () => { TW = null; });
}
function setSec() { const t = ctx.cfg().timer || {}; return (+t.h || 0) * 3600 + (+t.m || 0) * 60 + (+t.s || 0); }
const share = () => { if (ctx.timerSync) ctx.timerSync({ total: T.total, left: T.left, running: T.running, endAt: T.endAt, done: T.done, type: ctx.cfg().timer.type, bell: ctx.cfg().timer.bell, alarm: !!T.alarm, v: tnow() }); };
function tDraw() {
  if (!TW) return;
  const w = TW, q = (r) => w.querySelector(`[data-r=${r}]`), a = (r) => w.querySelector(`[data-a=${r}]`), c = ctx.cfg();
  const f = T.total ? T.left / T.total : 0, type = c.timer.type, done = T.done;
  q('vis').className = 'tmr-vis t-' + type + (done ? ' done' : '');
  q('vis').innerHTML = (type === 'num' ? '' : `<div class="tmr-svg">${timerSvg(type, f)}</div>`) + `<div class="tmr-num num">${done ? '종료' : fmt(T.left)}</div>`
    + (T.alarm ? `<button class="tmr-stop" data-a="stopal">${ic('mute')}알람 멈추기</button>` : '');
  const st = q('vis').querySelector('[data-a=stopal]'); if (st) st.onclick = () => { tStopAlarm(); share(); };
  a('go').textContent = T.running ? '일시 정지' : done ? (T.alarm ? '알람 멈추기' : '처음으로') : T.left < T.total ? '계속' : '시작';
  a('go').classList.toggle('alarm', !!(done && T.alarm));
  q('set').classList.toggle('lock', T.running);
  // 시간 더하기·빼기 버튼은 언제나 보임. 시작 전에는 시간 고르기 버튼도 함께
  const busy = T.running || done || (T.total && T.left < T.total);
  q('pre').hidden = !!busy;
  w.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('sel', x.dataset.t === type));
}
function tLoop() {
  if (!T.running) return;
  T.left = Math.max(0, (T.endAt - tnow()) / 1000);
  tDraw();
  if (T.left <= 0) { T.running = false; clearInterval(T.iv); tFinish(); }
}
function tRun() { clearInterval(T.iv); if (T.running) { T.iv = setInterval(tLoop, 200); tLoop(); } else tDraw(); }
function tFinish() {
  T.done = true; T.alarm = true; tDraw();
  const c = ctx.cfg(); const ring = () => { if (T.alarm) ringBell(c.timer.bell, []); };
  // 알람은 3번 울리고 저절로 멈춤. 중간에 '알람 멈추기'로 바로 끌 수 있음
  clearInterval(T.ringing); clearTimeout(T.alarmEnd); ring(); let n = 1;
  T.ringing = setInterval(() => { if (n++ >= 3) clearInterval(T.ringing); ring(); }, 2600);
  T.alarmEnd = setTimeout(() => { T.alarm = false; tDraw(); }, 2600 * 2 + 2500);
  toast('타이머 시간이 끝났어요');
  if (!TW) openTimer(); // 창을 닫아 두었어도 끝나면 다시 띄움
}
/** 알람만 멈춤 (화면은 '종료' 그대로) */
function tStopAlarm() { clearInterval(T.ringing); clearTimeout(T.alarmEnd); T.alarm = false; stopSounds(); tDraw(); }
function tReset() { if (T.alarm) tStopAlarm(); clearInterval(T.ringing); clearInterval(T.iv); T.running = false; T.done = false; T.total = T.left = setSec(); tDraw(); }
function tStart(sec) { if (T.alarm) tStopAlarm(); clearInterval(T.ringing); T.done = false; if (sec) T.total = T.left = sec; T.running = true; T.endAt = tnow() + T.left * 1000; tRun(); }

/** 다른 화면에서 바뀐 타이머를 그대로 따라감 (창이 닫혀 있으면 엶) */
export function applyRemoteTimer(st) {
  const c = ctx.cfg(); c.timer = { type: 'hour', bell: 0, h: 0, m: 5, s: 0, ...(c.timer || {}), type: st.type || 'hour', bell: st.bell ?? 0 };
  const wasDone = T.done;
  T.total = st.total; T.running = !!st.running; T.endAt = st.endAt; T.done = !!st.done;
  T.left = T.running ? Math.max(0, (T.endAt - tnow()) / 1000) : st.left;
  if (!T.done) clearInterval(T.ringing);
  if (T.alarm && (!T.done || st.alarm === false)) tStopAlarm(); // 다른 화면에서 알람을 멈추면 여기도 멈춤
  if (!TW && (T.running || T.done)) openTimer();
  tRun();
  if (T.done && !wasDone && !st.running) { /* 저쪽에서 끝남: 이쪽도 이미 끝났거나 곧 끝남 */ }
}
function bindTimer(w) {
  TW = w;
  const c = ctx.cfg(), q = (r) => w.querySelector(`[data-r=${r}]`), a = (r) => w.querySelector(`[data-a=${r}]`);
  if (!T.total && !T.running) { T.total = T.left = setSec(); }
  w.querySelectorAll('[data-u]').forEach((inp) => {
    inp.oninput = () => { const max = inp.dataset.u === 'h' ? 23 : 59; c.timer[inp.dataset.u] = Math.max(0, Math.min(max, Math.floor(+inp.value || 0))); if (!T.running) tReset(); };
    inp.onchange = () => { inp.value = c.timer[inp.dataset.u]; ctx.save(); share(); };
  });
  w.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { const v = +b.dataset.p; c.timer.h = Math.floor(v / 3600); c.timer.m = Math.floor(v / 60) % 60; c.timer.s = v % 60; w.querySelectorAll('[data-u]').forEach((i) => { i.value = c.timer[i.dataset.u]; }); ctx.save(); tReset(); share(); }; });
  w.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { c.timer.type = b.dataset.t; ctx.save(); tDraw(); share(); }; });
  q('bell').onchange = () => { c.timer.bell = +q('bell').value; ctx.save(); };
  a('test').onclick = () => import('./sound.js').then((m) => m.ringBell(c.timer.bell, []));
  a('reset').onclick = () => { tReset(); share(); };
  // 진행 중에 시간 더하기·빼기: 남은 시간과 전체 시간을 같이 바꿔서 모래시계·부채꼴 양도 따라 바뀜
  w.querySelectorAll('[data-adj]').forEach((b) => {
    b.onclick = () => {
      const v = +b.dataset.adj;
      if (T.done) { if (v > 0) { tStart(v); share(); } return; } // 끝난 뒤 더하면 그 시간만큼 다시 시작
      if (!T.running && T.left >= T.total) { // 시작 전: 맞춰 둔 시간을 늘리고 줄임
        const nv = Math.max(0, Math.min(23 * 3600 + 59 * 60 + 59, setSec() + v));
        c.timer.h = Math.floor(nv / 3600); c.timer.m = Math.floor(nv / 60) % 60; c.timer.s = nv % 60;
        w.querySelectorAll('[data-u]').forEach((i) => { i.value = c.timer[i.dataset.u]; });
        ctx.save(); tReset(); share();
        b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
        return;
      }
      const left = T.running ? Math.max(0, (T.endAt - tnow()) / 1000) : T.left;
      if (v < 0 && left <= 1) return;
      const nl = Math.max(1, left + v);
      T.total = Math.max(nl, T.total + (nl - left));
      T.left = nl;
      if (T.running) T.endAt = tnow() + nl * 1000;
      b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
      tDraw(); share();
    };
  });
  a('go').onclick = () => {
    if (T.done && T.alarm) { tStopAlarm(); share(); return; }
    if (T.done) { tReset(); share(); return; }
    if (T.running) { T.left = Math.max(0, (T.endAt - tnow()) / 1000); T.running = false; tRun(); share(); return; }
    if (!T.total) { toast('시간을 먼저 정해 주세요'); return; }
    tStart(); share();
  };
  tRun();
}
