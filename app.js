/*! (c) 2026 @normalization4 (Threads). 인용할 때는 계정 이름과 페이지 주소를 밝혀 주세요. 통째로 옮겨 싣는 것은 허락하지 않습니다. */
'use strict';
const GOAT = "normalization4";
const CONTACT = "";
const ASOF = { count: "12월 29일 10시 30분", page: "2026-12-29" };

const $ = id => document.getElementById(id);
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs) { const v = attrs[k]; if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); }
  e.append(...kids);
  return e;
}
function sv(tag, attrs, ...kids) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.append(...kids);
  return e;
}
const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); });
const num = n => n.toLocaleString('ko-KR');
const isWeb = u => /^https?:\/\//i.test(u);
const korDay = d => { const [, m, day] = d.split('-').map(Number); return m + '월 ' + day + '일'; };
const narrow = matchMedia('(max-width:899.98px)');
addEventListener('copy', e => {
  const t = String(getSelection());
  if (t.length < 80 || !e.clipboardData || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  e.clipboardData.setData('text/plain', t + '\n\n출처: 2024년과 2026년 학생총회 전격 비교, 스레드 @normalization4\n' + location.origin + location.pathname);
  e.preventDefault();
});
const waiting = [];
function count(name) {
  if (!GOAT) return;
  const send = () => window.goatcounter.count({ path: name, title: name, event: true });
  if (window.goatcounter && window.goatcounter.count) send(); else waiting.push(send);
}
if (GOAT) {
  window.goatcounter = { path: location.pathname };
  const s = el('script', { src: 'https://gc.zgo.at/count.v5.js', crossorigin: 'anonymous',
    integrity: 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ', 'data-goatcounter': 'https://' + GOAT + '.goatcounter.com/count' });
  s.async = true;
  s.onload = () => waiting.splice(0).forEach(f => f());
  document.head.append(s);
  $('counted').hidden = false;
}
if (CONTACT) {
  const href = isWeb(CONTACT) ? CONTACT : /^[^\s:\/]+@[^\s\/]+$/.test(CONTACT) ? 'mailto:' + CONTACT : '';
  $('contact').append('오류 제보: ', href ? el('a', { href, text: CONTACT }) : CONTACT);
  $('contact').hidden = false;
}
$('updated').textContent = ASOF.page.slice(0, 4) + '년 ' + korDay(ASOF.page);
function points(svg, items, { show, leave, pick, focus = show }) {
  const shown = () => items.filter(i => !i.node.classList.contains('off'));
  const near = e => {
    const m = svg.getScreenCTM(); let best = null, gap = 16;
    for (const i of shown()) {
      const d = Math.hypot(i.x * m.a + m.e - e.clientX, i.y * m.d + m.f - e.clientY);
      if (d < gap) { gap = d; best = i; }
    }
    return best;
  };
  let over = null;
  const hover = i => {
    if (i === over) return;
    if (over) over.node.classList.remove('hov');
    over = i; svg.classList.toggle('over', !!i);
    if (i) { i.node.classList.add('hov'); show(i); } else leave();
  };
  svg.onpointermove = e => { if (e.pointerType === 'mouse') hover(near(e)); };
  svg.onpointerleave = e => { if (e.pointerType === 'mouse') hover(null); };
  svg.onclick = e => { const i = near(e); if (i) pick(i); };
  items.forEach(i => {
    i.node.setAttribute('tabindex', -1);
    i.node.onfocus = () => { items.forEach(o => o.node.setAttribute('tabindex', o === i ? 0 : -1)); focus(i); };
    i.node.onkeydown = e => {
      const list = shown(), at = list.indexOf(i);
      const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); list[(to + list.length) % list.length].node.focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); }
    };
  });
  const first = shown()[0];
  if (first) first.node.setAttribute('tabindex', 0);
}
const C = { ink: '#1A1E1D', y: '#E6BE3C', white: '#F8F8F4', green: '#1D5B49', land: '#F3D982' };
const CAP = [126.45, 37.78, 127.42, 36.98];
const RANK = { statement: 0, planned: 1, failed: 2, held: 3 };
const LAB = { held: '총회 개최', failed: '총회 무산', statement: '시국선언·성명만 발표', planned: '총회 예정', unknown: '자료 없음' };
let M, S, selected = null, primary = '2026', opener = null, quiet = false;
const filters = { 2024: null, 2026: null };
const yr = (s, y) => s['y' + y];
const xy = (lon, lat) => [(lon - M.lon0) * M.k * M.cos, (M.lat1 - lat) * M.k];
const lab = d => d.label || LAB[d.status];
const tally = (y, st) => S.filter(s => yr(s, y).status === st && !yr(s, y).joint).length;
const inCap = s => CAP[0] < s.lon && s.lon < CAP[2] && CAP[3] < s.lat && s.lat < CAP[1];
function spread(P, gap) {
  P = P.map(p => [...p]);
  for (let n = 0; n < 400; n++)
    for (let i = 0; i < P.length; i++)
      for (let j = 0; j < i; j++) {
        const dx = P[i][0] - P[j][0] + .01 * (i - j), dy = P[i][1] - P[j][1] + .013 * (j - i), d = Math.hypot(dx, dy) || .01;
        if (d < gap) { const k = (gap - d) / 2 / d; P[i][0] += dx * k; P[i][1] += dy * k; P[j][0] -= dx * k; P[j][1] -= dy * k; }
      }
  return P;
}
function mark(st, x, y, r) {
  if (st === 'held') return [sv('circle', { cx: x, cy: y, r, fill: C.ink, stroke: C.y, 'stroke-width': r * .22 })];
  if (st === 'failed') {
    const a = r * .5;
    return [sv('circle', { cx: x, cy: y, r: r * .92, fill: C.white, stroke: C.ink, 'stroke-width': r * .26 }),
      sv('path', { d: `M${x - a} ${y - a}L${x + a} ${y + a}M${x + a} ${y - a}L${x - a} ${y + a}`, stroke: C.ink, 'stroke-width': r * .3 })];
  }
  if (st === 'planned') return [sv('path', { d: `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, fill: C.green, stroke: C.white, 'stroke-width': r * .24 })];
  return [sv('circle', { cx: x, cy: y, r: r * .55, fill: C.y, stroke: C.ink, 'stroke-width': r * .26 })];
}
function drawMap(svg, year, cap) {
  const [x0, y0] = xy(CAP[0], CAP[1]), [x1, y1] = xy(CAP[2], CAP[3]);
  svg.setAttribute('viewBox', cap ? `${x0} ${y0} ${x1 - x0} ${y1 - y0}` : `0 20 ${M.w} 990`);
  const land = sv('g', { fill: C.land, stroke: C.y, 'stroke-width': cap ? .8 : 2.5 }, ...M.paths.map(p => sv('path', { d: p.d })));
  const r = cap ? 2.7 : 12;
  const L = S.filter(s => yr(s, year).status in RANK && inCap(s) === cap);
  const P = spread(L.map(s => xy(s.lon, s.lat)), cap ? 5.7 : 25);
  const items = L.map((s, i) => ({ s, x: P[i][0], y: P[i][1] }));
  for (const i of items) {
    const st = yr(i.s, year).status;
    i.node = sv('g', { class: 'dot', role: 'button', 'aria-label': i.s.name + ', ' + year + '년 ' + lab(yr(i.s, year)), 'data-id': i.s.id, 'data-st': st },
      ...mark(st, i.x, i.y, r),
      sv('circle', { class: 'ring', cx: i.x, cy: i.y, r: r * 1.55, 'stroke-width': r * .5 }),
      sv('circle', { class: 'ring in', cx: i.x, cy: i.y, r: r * 1.2, 'stroke-width': r * .2 }));
  }
  for (const i of items) i.node.onblur = () => showTip(null);
  const paint = [...items].sort((a, b) => RANK[yr(a.s, year).status] - RANK[yr(b.s, year).status]);
  const by = sv('text', { x: cap ? x1 - 2 : M.w - 8, y: cap ? y0 + 6.5 : 1000, 'text-anchor': 'end', 'font-size': cap ? 4.6 : 25, 'font-weight': 700, fill: C.ink, 'fill-opacity': .7 });
  by.textContent = '@normalization4';
  svg.replaceChildren(land, ...(cap ? [] : [sv('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: 'none', stroke: C.ink, 'stroke-width': 5 })]), by, ...paint.map(i => i.node));
  points(svg, [...items].sort((a, b) => a.y - b.y || a.x - b.x), {
    show: i => showTip(i.s, year, i.node), leave: () => showTip(null), focus: i => { if (!quiet) showTip(i.s, year, i.node); },
    pick: i => { select(i.s, year, i.node); reveal(i.node); toDetail(); }
  });
}
function record(s, y) {
  const d = yr(s, y), out = [el('h4', { text: y + '년 ' + lab(d) })];
  if (d.date) out.push(el('p', { text: (d.status === 'planned' ? '소집 ' : '날짜 ') + korDay(d.date) + (d.time ? ' ' + d.time : '') }));
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  if (d.status === 'planned' && d.date && today > d.date) out.push(el('p', { class: 'warn', text: '예정일이 지났지만 아직 결과를 반영하지 못했습니다.' }));
  const has = v => typeof v === 'number';
  const people = [has(d.people) && '모인 인원 ' + num(d.people) + '명', has(d.quorum) && '정족수 ' + num(d.quorum) + '명'].filter(Boolean);
  if (people.length) out.push(el('p', { text: people.join(', ') }));
  const vote = [['찬성', d.yes], ['반대', d.no], ['기권', d.abstain]].filter(v => has(v[1])).map(([k, v]) => k + ' ' + num(v));
  if (vote.length) out.push(el('p', { text: vote.join(', ') }));
  if (d.note) out.push(el('p', { text: d.note }));
  if (d.src && d.src.length) out.push(el('p', { class: 'srcs' }, el('span', { text: '출처' }),
    ...d.src.map(x => isWeb(x.u) ? el('a', { href: x.u, target: '_blank', rel: 'noopener noreferrer', text: x.t }) : el('span', { text: x.t }))));
  return el('div', { class: y === primary ? 'primary' : '' }, ...out);
}
function fillDetail(s) {
  $('detailbody').replaceChildren(...(s ? [el('h3', { text: s.name }), el('div', { class: 'years' }, record(s, '2024'), record(s, '2026'))]
    : [el('p', { text: '학교를 누르면 날짜와 인원, 표결 결과가 나옵니다.' })]));
}
function lightUp(cls, id) {
  document.querySelectorAll('.mapbox .dot').forEach(n => n.classList.toggle(cls, n.dataset.id === id));
}
function showTip(s, y, node) {
  const t = $('tip');
  lightUp('hov', s && s.id);
  t.hidden = !s;
  if (!s) return;
  const d = yr(s, y), r = node.getBoundingClientRect();
  t.replaceChildren(el('b', { text: s.name }), el('span', { text: lab(d) }), d.date ? el('span', { text: korDay(d.date) }) : '');
  t.style.left = Math.max(8, Math.min(r.left + r.width / 2 - t.offsetWidth / 2, document.documentElement.clientWidth - t.offsetWidth - 8)) + scrollX + 'px';
  t.style.top = (r.top > t.offsetHeight + 8 ? r.top - t.offsetHeight - 4 : r.bottom + 4) + scrollY + 'px';
}
function select(s, y, from) {
  if (from) opener = from;
  selected = s; primary = y;
  fillDetail(s);
  lightUp('sel', s && s.id);
  $('detail').classList.toggle('open', !!s);
  document.body.classList.toggle('sheet', !!s);
  if (s) $('detail').scrollTop = 0;
  document.querySelectorAll('.names button[data-id]').forEach(b => b.setAttribute('aria-pressed', !!s && b.dataset.id === s.id));
}
function reveal(node) {
  if (!narrow.matches) return $('detail').scrollIntoView({ block: 'nearest' });
  const under = node.getBoundingClientRect().bottom + 24 - $('detail').getBoundingClientRect().top;
  if (under > 0) scrollBy(0, under);
}
const toDetail = () => $('detailbody').focus({ preventScroll: true });
function close() {
  const id = selected.id, visible = n => n && n.isConnected && n.getClientRects().length;
  const back = visible(opener) ? opener : [...document.querySelectorAll(`[data-id="${id}"]`)].find(visible);
  select(null, primary);
  if (!back) return;
  quiet = true;
  back.focus({ preventScroll: true });
  quiet = false;
}
$('close').onclick = close;
addEventListener('keydown', e => { if (e.key === 'Escape' && selected && e.target.type !== 'search') close(); });
function applyFilter(year) {
  const f = filters[year];
  document.querySelectorAll(`.mapbox[data-year="${year}"] .dot`).forEach(n => n.classList.toggle('off', !!f && n.dataset.st !== f));
  document.querySelectorAll(`.mapbox[data-year="${year}"] svg`).forEach(svg => {
    const dots = [...svg.querySelectorAll('.dot')], on = dots.filter(n => !n.classList.contains('off'));
    dots.forEach(n => n.setAttribute('tabindex', -1));
    if (on[0]) on[0].setAttribute('tabindex', 0);
  });
}
function drawRows(year) {
  const rows = ['held', 'failed', 'statement', 'planned'].map(st => {
    const list = S.filter(s => yr(s, year).status === st);
    if (!list.length) return '';
    const icon = sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, ...mark(st, 12, 12, 10));
    const head = el('button', { type: 'button', class: 'filter', 'aria-pressed': 'false', onclick: () => {
      filters[year] = filters[year] === st ? null : st;
      document.querySelectorAll(`#rows-${year} .filter`).forEach(b => b.setAttribute('aria-pressed', b.dataset.st === filters[year]));
      applyFilter(year);
    } }, icon, el('span', { text: LAB[st] }), el('b', { text: tally(year, st) + '곳' }));
    head.dataset.st = st;
    const box = el('div', { class: 'names' });
    const fill = all => {
      const long = list.length > 32;
      box.replaceChildren(...(long && !all ? list.slice(0, 14) : list).map(s => el('button', { type: 'button', 'data-id': s.id, 'aria-pressed': selected === s, text: s.name, onclick: e => {
        select(s, year, e.currentTarget);
        if (!narrow.matches) $('detail').scrollIntoView({ block: 'nearest' });
        toDetail();
      } })));
      if (long) box.append(el('button', { type: 'button', class: 'all', 'aria-expanded': all, text: all ? '접기' : '모두 보기 ' + tally(year, st) + '곳', onclick: () => { fill(!all); box.querySelector('.all').focus(); } }));
    };
    fill(false);
    return el('div', { class: 'row' }, el('h3', {}, head), box);
  });
  const unknown = S.filter(s => yr(s, year).status === 'unknown').length;
  $('rows-' + year).replaceChildren(...rows, unknown ? el('p', { class: 'unknown', text: year + '년 총회나 성명 자료를 확인하지 못한 ' + unknown + '곳은 지도에서 뺐습니다.' }) : '');
}
function drawIntro() {
  $('intro').textContent = `2024년 12월 비상계엄 이후 학생총회가 열린 곳은 ${tally(2024, 'held')}곳이었습니다. 2026년 12월 대법원장 탄핵소추 이후에는 ${ASOF.count}까지 ${tally(2026, 'held')}곳에서 학생총회가 열렸습니다. 이 가운데 강원대 춘천캠퍼스, 경북대, 경성대, 경희대 국제캠퍼스, 광운대, 광주교대, 금오공대, 대구대, 부경대, 삼육대, 세종대, 영남대, 용인대, 인천대, 전북대, 총신대, 한국공학대, 한국교원대, 한국기술교육대, 한국외대 글로벌캠퍼스, 한성대, KAIST 스물두 곳은 28일에 개회했고, 명지대 자연캠퍼스, 한림대, 강원대 삼척·⁠도계캠퍼스는 28일에 소집해 29일 0시 50분, 1시 44분, 2시 38분에 차례로 개회했습니다. 28일에 정족수를 기다리던 학교를 포함해 ${tally(2026, 'planned')}곳에서 더 열릴 예정입니다. 캠퍼스마다 총회를 따로 연 대학은 캠퍼스별로 셌고, 단국대처럼 두 캠퍼스가 함께 연 총회는 한 번으로 셌습니다.`;
}
document.querySelectorAll('.yearpick button').forEach(b => b.onclick = () => {
  const y = b.dataset.year;
  document.querySelectorAll('.yearpick button').forEach(o => o.setAttribute('aria-pressed', o === b));
  $('maps').dataset.show = y;
  if (selected) select(selected, y); else primary = y;
});
const mapsReady = Promise.all([getJSON('data/map.json'), getJSON('data/schools.json')]).then(([m, s]) => {
  M = m; S = s;
  drawIntro();
  for (const year of ['2024', '2026']) {
    for (const svg of document.querySelectorAll(`.mapbox[data-year="${year}"] svg`)) drawMap(svg, year, svg.dataset.map === 'cap');
    drawRows(year);
  }
}).catch(e => { console.warn(e); $('maperror').hidden = false; $('maps').hidden = true; document.querySelector('.yearpick').hidden = true; });
let W;
const span = m => (m >= 60 ? Math.floor(m / 60) + '시간 ' : '') + m % 60 + '분';
function median(a) { const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h - 1] + s[h]) / 2); }
let stripWidth = 0;
function drawStrip() {
  const width = $('strip').clientWidth;
  if (!W || width === stripWidth) return;
  stripWidth = width;
  const wide = width >= 700, L = 50, R = 28, hours = Math.max(9, Math.ceil(Math.max(...W.map(w => w.min)) / 60));
  const X = m => L + m / (hours * 60) * (width - L - R);
  const rows = ['2024', '2026'].map(year => {
    const put = [], list = W.filter(w => w.year === year).sort((a, b) => a.min - b.min).map(w => {
      const x = X(w.min); let k = 0;
      for (let n = 1; put.some(p => p.k === k && Math.abs(p.x - x) < 18); n++) k = n % 2 ? (n + 1) / 2 : -n / 2;
      const p = { w, x, k }; put.push(p); return p;
    });
    return { year, list, up: Math.max(0, ...list.map(p => -p.k)), down: Math.max(0, ...list.map(p => p.k)), med: median(list.map(p => p.w.min)) };
  });
  let top = 0;
  for (const r of rows) { r.label = top + 20; r.y = top + 46 + r.up * 19; top = r.y + r.down * 19 + 30; }
  const svg = sv('svg', { viewBox: `0 0 ${width} ${top + 30}`, height: top + 30, role: 'group',
    'aria-label': '총회 예정 시각부터 개회까지 걸린 시간. ' + rows.map(r => r.year + '년 가운데값 ' + span(r.med)).join(', ') + '. 화살표 키로 이동할 수 있습니다' });
  for (let h = 0; h <= hours; h++) {
    svg.append(sv('path', { class: 'grid', d: `M${X(h * 60)} 8V${top}` }));
    if (wide || h % 3 === 0) svg.append(sv('text', { class: 'axis', x: X(h * 60), y: top + 22, 'text-anchor': 'middle' }, h + '시간'));
  }
  const all = [];
  for (const r of rows) {
    const items = r.list.map(p => {
      const y = r.y + p.k * 19, node = sv('g', { class: 'dot', role: 'button', 'aria-label': r.year + '년 ' + p.w.school + ', ' + span(p.w.min) },
        sv('circle', { class: r.year === '2024' ? 'old' : 'new', cx: p.x, cy: y, r: 8.5 }));
      svg.append(node);
      return { node, x: p.x, y, w: p.w };
    });
    const x = X(r.med), last = items.reduce((a, b) => b.w.min > a.w.min ? b : a);
    svg.append(sv('path', { class: 'median', d: `M${x} ${r.label - 8}V${r.y + r.down * 19 + 18}` }),
      sv('text', { class: 'y', x: x + 9 + 170 > width ? x - 9 : x + 9, y: r.label, 'text-anchor': x + 9 + 170 > width ? 'end' : 'start' }, '가운데값 ' + span(r.med)),
      sv('text', { class: 'y', x: 0, y: r.y + 6 }, r.year));
    if (wide && r.year === '2026') svg.append(sv('text', { x: last.x, y: last.y - 16, 'text-anchor': 'middle' }, last.w.school));
    all.push(...items);
  }
  const say = i => { $('stripinfo').textContent = i.w.year + '년 ' + i.w.school + ', 예정 시각부터 ' + span(i.w.min) + ' 만에 개회'; };
  points(svg, all, { show: say, leave: () => {}, pick: say });
  $('strip').replaceChildren(svg);
}
getJSON('data/wait.json').then(w => { W = w; drawStrip(); }).catch(e => { console.warn(e); $('strip').textContent = '자료를 불러오지 못했습니다.'; });
const KIND = { free: '자유발언', yes: '찬성토론', no: '반대토론', etc: '기타토론', ask: '질의', res: '결의문', doc: '안건설명', proc: '의사진행' };
const STEP = 30;
let INDEX = null, readYear = '2026', school = null, current = '', kind = 'all', q = '', entries = [], drawn = 0, request = 0;
const lc = t => t.toLowerCase();
const has = d => d.s.some(x => lc(x[0]).includes(lc(q)));
const slug = entry => entry.file.replace(/^\d{4}_|\.json$/g, '');
const href = (y, entry) => '#' + y + '-' + slug(entry);
function drawSchools() {
  $('readyears').replaceChildren(...['2026', '2024'].map(y => el('button', { type: 'button', 'aria-pressed': y === readYear, text: y + '년', onclick: () => {
    readYear = y; drawSchools(); $('readyears').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  } })));
  $('schools').replaceChildren(...INDEX[readYear].map(s => el('a', readYear + '/' + s.name === current
    ? { href: href(readYear, s), 'aria-current': 'page', text: s.name } : { href: href(readYear, s), text: s.name })));
}
function sentences(list) {
  const out = [];
  list.forEach(([t, low, fixes], i) => {
    const s = low ? el('span', { class: 'low' }) : new DocumentFragment(), found = [];
    if (q) for (let w = lc(q), u = lc(t), h = u.indexOf(w); h >= 0; h = u.indexOf(w, h + w.length)) found.push(h);
    const put = (node, from, to) => {
      for (const h of found) { const a = Math.max(h, from), b = Math.min(h + q.length, to); if (a < b) { node.append(t.slice(from, a), el('mark', { text: t.slice(a, b) })); from = b; } }
      node.append(t.slice(from, to));
    };
    let at = 0;
    for (const [a, b, was] of fixes || []) { put(s, at, a); const f = el('span', { class: 'fix' }); put(f, a, b); f.append(el('s', { text: was })); s.append(f); at = b; }
    put(s, at, t.length);
    if (i) out.push(' ');
    out.push(s);
  });
  return out;
}
function article({ d, i }) {
  const video = isWeb(d.url) ? el('a', { href: d.url, target: '_blank', rel: 'noreferrer', text: '영상 ' + d.at }) : el('span', { text: d.at });
  const meta = el('div', { class: 'meta' }, el('b', { text: KIND[d.k] || d.k }), el('span', { text: d.n ? '발언자 ' + d.n : '발언자 모름' }), video);
  if (q) meta.append(el('button', { type: 'button', class: 'read', text: '앞뒤 함께 읽기', onclick: () => {
    q = ''; $('q').value = ''; kind = 'all'; drawKinds(); drawList(i);
  } }));
  return el('article', { id: 's' + i, tabindex: -1 }, meta, el('p', { class: 'body' }, ...sentences(d.s)));
}
function hostBox(host) {
  const lines = host.flatMap(d => d.s), misc = host.filter(d => d.m).length;
  const label = !misc ? '사회자 말과 안내 ' : misc === host.length ? '방송 해설, 인터뷰, 현장 소리 ' : '사회자 말, 방송 해설 ';
  const box = el('details', {}, el('summary', { text: label + lines.length + '줄' }), el('p', {}, ...sentences(lines)));
  box.open = $('opens').checked || !!q;
  return box;
}
function drawMore(upto = drawn + STEP) {
  const part = entries.slice(drawn, upto);
  $('list').append(...part.map(e => e.host ? hostBox(e.host) : article(e)));
  drawn += part.length;
  $('more').hidden = drawn >= entries.length;
}
function drawList(goto) {
  const plain = kind === 'all';
  entries = [];
  let host = [], speeches = 0, places = 0;
  const flush = () => { if (host.length) entries.push({ host }); host = []; };
  school.items.forEach((d, i) => {
    if (q && !has(d)) { if (d.k !== 'host') flush(); return; }
    if (d.k === 'host') { if (plain) host.push(d); return; }
    if (!plain && kind !== d.k) return;
    flush(); entries.push({ d, i });
  });
  flush();
  if (q) {
    const w = lc(q);
    for (const e of entries) {
      if (!e.host) speeches++;
      for (const x of e.host ? e.host.flatMap(d => d.s) : e.d.s) places += lc(x[0]).split(w).length - 1;
    }
    const rest = entries.length - speeches;
    $('found').textContent = entries.length ? `‘${q}’: 발언 ${num(speeches)}건${rest ? `과 진행 발언 ${rest}묶음` : ''}에서 모두 ${num(places)}번 나옵니다.` : `‘${q}’: 찾는 말이 없습니다. 받아쓰는 과정에서 다르게 적혔을 수 있습니다.`;
  } else $('found').textContent = '';
  $('opens').disabled = !plain || !!q;
  $('order').textContent = q ? '찾는 말이 나온 발언만 보입니다.' : school.place ? school.place.join(' 발언 다음에 ') + ' 발언이 나옵니다.' : '총회 진행 순서입니다.';
  $('list').replaceChildren();
  drawn = 0;
  const at = goto === undefined ? -1 : entries.findIndex(e => e.i === goto);
  drawMore(at >= 0 ? at + STEP : undefined);
  if (at >= 0) { const a = $('s' + goto); a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'start' }); }
}
function drawKinds() {
  const list = school.items.filter(d => d.k !== 'host');
  const button = (k, label, n) => el('button', { type: 'button', 'data-k': k, 'aria-pressed': kind === k, text: label + ' ' + n, onclick: () => {
    kind = k;
    [...$('kinds').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    drawList();
  } });
  $('kinds').replaceChildren(button('all', '전체', list.length), ...Object.keys(KIND).map(k => { const n = list.filter(d => d.k === k).length; return n ? button(k, KIND[k], n) : ''; }));
}
new IntersectionObserver(e => { if (e[0].isIntersecting && !$('more').hidden) drawMore(); }, { rootMargin: '600px' }).observe($('more'));
$('more').onclick = () => drawMore();
let timer;
const search = () => { clearTimeout(timer); const v = $('q').value.trim(); if (school && v !== q) { q = v; drawList(); } };
$('q').oninput = () => { clearTimeout(timer); timer = setTimeout(search, 300); };
$('find').onsubmit = e => { e.preventDefault(); search(); };
$('opens').onchange = e => document.querySelectorAll('#list details').forEach(d => { d.open = e.target.checked; });
$('both').onchange = e => { document.documentElement.classList.toggle('both', e.target.checked); $('was').hidden = true; };
function showWas(f) {
  if (document.documentElement.classList.contains('both')) return;
  const w = $('was'), r = f.getClientRects()[0];
  w.textContent = '받아쓴 말: ' + f.querySelector('s').textContent;
  w.hidden = false;
  w.style.left = Math.max(12, Math.min(r.left, document.documentElement.clientWidth - w.offsetWidth - 12)) + scrollX + 'px';
  w.style.top = (r.top > w.offsetHeight + 12 ? r.top - w.offsetHeight - 6 : r.bottom + 8) + scrollY + 'px';
}
for (const type of ['mouseover', 'click']) document.addEventListener(type, e => {
  const f = e.target.closest && e.target.closest('.fix');
  if (f) showWas(f); else $('was').hidden = true;
});
function readError(text) { $('readerror').textContent = text; $('readerror').hidden = !text; }
async function open(year, entry) {
  const mine = ++request;
  current = year + '/' + entry.name; readYear = year; school = null;
  drawSchools();
  readError('');
  $('reader').hidden = false; $('body').hidden = true; $('loading').hidden = false;
  $('name').textContent = year + '년 ' + entry.name;
  $('note').textContent = entry.note || '';
  const otherYear = year === '2026' ? '2024' : '2026';
  const twin = INDEX[otherYear].find(s => s.name === entry.name);
  $('other').hidden = !twin;
  if (twin) $('other').href = href(otherYear, twin);
  $('other').textContent = otherYear + '년 ' + entry.name + ' 발언 보기';
  $('list').replaceChildren(); $('more').hidden = true;
  $('name').focus({ preventScroll: true });
  $('reader').scrollIntoView({ block: 'start' });
  try {
    const data = await getJSON('data/' + encodeURIComponent(entry.file));
    if (mine !== request) return;
    school = data;
  } catch (e) {
    if (mine !== request) return;
    console.warn(e);
    $('loading').hidden = true;
    current = '';
    readError('발언을 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.');
    return;
  }
  kind = 'all'; q = ''; $('q').value = ''; $('opens').checked = false;
  $('loading').hidden = true; $('body').hidden = false;
  drawKinds(); drawList();
  count('read/' + year + '-' + slug(entry));
}
function route() {
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch (e) { /* 풀 수 없는 주소는 그대로 둔다 */ }
  const m = h.match(/^(2024|2026)-(.+)$/);
  if (!INDEX) return;
  readError('');
  if (!h) {
    request++; current = ''; school = null;
    $('reader').hidden = true; $('was').hidden = true;
    drawSchools();
  }
  if (!m) return;
  const entry = INDEX[m[1]].find(s => slug(s) === m[2] || s.name === m[2]);
  if (!entry) { readError('주소에 맞는 학교가 없습니다. 아래에서 골라 주세요.'); $('read').scrollIntoView(); return; }
  if (current !== m[1] + '/' + entry.name) open(m[1], entry);
  else $('reader').scrollIntoView({ block: 'start' });
}
$('schools').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) route(); });
Promise.all([getJSON('data/index.json'), mapsReady]).then(([index]) => {
  INDEX = index;
  drawSchools();
  addEventListener('hashchange', route);
  route();
  const part = marks.find(([a]) => a.hash === location.hash);
  if (part && !moved) { part[1].scrollIntoView(); picked = part[0]; here(); }
}).catch(e => { console.warn(e); readError('발언 목록을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.'); });
const toc = $('toc'), marks = [...toc.querySelectorAll('a')].map(a => [a, $(a.hash.slice(1))]);
let picked = null, spot = null, moved = false;
const tocOpen = () => toc.classList.contains('open');
function openToc(on) { toc.classList.toggle('open', on); $('tocbtn').setAttribute('aria-expanded', on); if (on) showSpot(); }
function showSpot() {
  const box = $('toclist'), a = spot.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (a.top < b.top) box.scrollTop -= b.top - a.top + 12; else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom + 12;
}
function here() {
  let now = marks[0][0];
  for (const [a, part] of marks) if (part.getBoundingClientRect().top <= innerHeight * .3) now = a;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) now = picked || marks[marks.length - 1][0]; else picked = null;
  if (now === spot) return;
  if (spot) spot.removeAttribute('aria-current');
  now.setAttribute('aria-current', 'true');
  spot = now;
  showSpot();
}
$('tocbtn').onclick = () => openToc(!tocOpen());
$('toclist').onclick = e => { const a = e.target.closest('a'); if (a) { openToc(false); setTimeout(() => { picked = a; here(); }); } };
document.addEventListener('pointerdown', e => { if (!toc.contains(e.target)) openToc(false); }, true);
toc.addEventListener('focusout', e => { if (e.relatedTarget && !toc.contains(e.relatedTarget)) openToc(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tocOpen()) { openToc(false); $('tocbtn').focus(); e.stopPropagation(); } });
for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(type, () => { moved = true; }, { passive: true, once: true });
addEventListener('scroll', here, { passive: true });
addEventListener('resize', here);
new ResizeObserver(here).observe(document.body);

let resize;
addEventListener('resize', () => { clearTimeout(resize); resize = setTimeout(drawStrip, 150); });
