import { load, todayFortune, zodiacFortune, luckyDraw, monthFortunes, hash, dateKey } from './fortune.js?v=5';
import { initPickers, fmtDate, needDate } from './datepicker.js?v=5';
import { calcSaju, summary, daewoon, setTerms, S, SH, B, BH, EN, EC, EH, ANIMALS, dayIdx, SE, BE } from './saju.js?v=5';
import { match, KINDS } from './compatibility.js?v=5';
import { getProfile, setProfile, clearProfile } from './storage.js?v=5';

const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const hourOpts = '<option value="-1">시간 모름</option>' + BH.split('').map((c, i) => {
  const a = String((i * 2 + 23) % 24).padStart(2, '0'), b = String((i * 2 + 1) % 24).padStart(2, '0');
  return `<option value="${i}">${B[i]}시 ${c} (${a}:30~${b}:30)</option>`;
}).join('');

function formHTML(id, p, btn, gender) {
  return `<form class="f" id="${id}">
    <div><label id="${id}-dl">생년월일 (양력)</label><input type="hidden" id="${id}-d" value="${p?.date || ''}"><button type="button" class="dp-btn${p?.date ? ' filled' : ''}" data-for="${id}-d" aria-labelledby="${id}-dl">${fmtDate(p?.date)}</button></div>
    <div><label for="${id}-h">태어난 시간</label><select id="${id}-h">${hourOpts}</select></div>
    ${gender ? `<div><label for="${id}-g">성별 (대운 계산에 사용)</label><select id="${id}-g"><option value="m">남</option><option value="f">여</option></select></div>` : ''}
    ${btn ? `<button class="btn" type="submit">${btn}</button>` : ''}</form>`;
}
function readForm(id) {
  const date = $(`#${id}-d`).value;
  return date ? { date, hour: +$(`#${id}-h`).value, gender: $(`#${id}-g`)?.value || getProfile()?.gender || 'm' } : null;
}
function setHour(id, p) { if (p) $(`#${id}-h`).value = p.hour; if (p && $(`#${id}-g`)) $(`#${id}-g`).value = p.gender || 'm'; }
const calc = p => { const [y, m, d] = p.date.split('-').map(Number); return calcSaju(y, m, d, p.hour); };

const stamp = (s, b) => `<div class="stamp ${EC[SE[s]]}">${SH[s]}</div><div class="stamp ${EC[BE[b]]}">${BH[b]}</div>`;
function pillarsHTML(r) {
  return `<div class="pil">${r.pillars.map((p, i) => p
    ? `<div class="c"><small>${p.n}${i === 2 ? ' (나)' : ''}</small>${stamp(p.s, p.b)}<small>${S[p.s]}${B[p.b]}</small></div>`
    : `<div class="c"><small>시주</small><div class="stamp" style="background:var(--line)">?</div><div class="stamp" style="background:var(--line)">?</div><small>미입력</small></div>`).join('')}</div>`;
}
function barHTML(r) {
  const t = r.cnt.reduce((a, b) => a + b, 0);
  return `<div class="bar">${r.cnt.map((c, i) => c ? `<div class="${EC[i]}" style="width:${c / t * 100}%"></div>` : '').join('')}</div>
  <div class="chips">${r.cnt.map((c, i) => `<span class="chip"><span class="dot ${EC[i]}"></span>${EH[i]} ${EN[i]} ${c}</span>`).join('')}</div>`;
}

const routes = {
  async today() {
    const F = await load('fortune'), p = getProfile(), now = new Date();
    const ti = dayIdx(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const hero = `<div class="hero"><div class="date">${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 오늘의 일진</div>
      <div class="stamps">${stamp(ti % 10, ti % 12)}</div><div class="name">${S[ti % 10]}${B[ti % 12]}일</div></div>`;
    if (!p) {
      view.innerHTML = hero + `<section class="blk"><h2>내 운세 보기</h2><p class="sub">생년월일을 한 번 입력하면 이 기기에 저장돼요.</p>${formHTML('pf', null, '오늘의 운세 보기')}</section>`;
      $('#pf').onsubmit = e => { e.preventDefault(); const q = readForm('pf'); if (!q) return needDate('pf'); setProfile(q); routes.today(); };
      return;
    }
    const f = todayFortune(calc(p), F, now), t = f.text;
    view.innerHTML = hero + `<section class="blk"><div class="score"><b>${f.score}</b><span>점 · ${esc(f.relName)}</span></div><p>${esc(t.summary)}</p>${f.note ? `<p class="sub">${esc(f.note)}</p>` : ''}</section>
      <section class="blk"><dl class="cat"><dt>재물</dt><dd>${esc(t.money)}</dd><dt>애정</dt><dd>${esc(t.love)}</dd><dt>일·학업</dt><dd>${esc(t.work)}</dd><dt>건강</dt><dd>${esc(t.health)}</dd></dl></section>
      <section class="blk"><h3>오늘의 조언</h3><p>${esc(f.tip)}</p><h3 style="margin-top:14px">오늘의 행운</h3><div class="chips"><span class="chip"><span class="dot" style="background:${f.hex}"></span>${f.color}색</span><span class="chip">숫자 ${f.nums.join(', ')}</span></div>
      <div class="row"><button class="btn ghost" id="chg">생년월일 바꾸기</button></div></section>`;
    $('#chg').onclick = () => { clearProfile(); routes.today(); };
  },

  async month() {
    const T = await load('saju'), p = getProfile();
    if (!p) {
      view.innerHTML = `<h2>월별 운세</h2><p class="sub">생년월일을 입력하면 올해와 내년의 월별 운세를 볼 수 있어요.</p>${formHTML('pf', null, '월별 운세 보기')}`;
      $('#pf').onsubmit = e => { e.preventDefault(); const q = readForm('pf'); if (!q) return needDate('pf'); setProfile(q); routes.month(); };
      return;
    }
    const me = calc(p), now = new Date(), cy = now.getFullYear();
    let Y = cy;
    const draw = () => {
      const L = monthFortunes(me, Y, T);
      const best = L.reduce((a, x) => (x.score > a.score ? x : a)), worst = L.reduce((a, x) => (x.score < a.score ? x : a));
      view.innerHTML = `<h2>월별 운세</h2>
        <div class="row" style="margin:0 0 12px">${[cy, cy + 1].map(v => `<button class="btn ${v === Y ? '' : 'ghost'}" data-y="${v}">${v}년</button>`).join('')}</div>
        <p>가장 좋은 달은 <b>${best.m}월</b>(${best.score}점), 조심할 달은 <b>${worst.m}월</b>(${worst.score}점)이에요.</p>
        <p class="sub">월은 절기(월주) 기준으로 각 달 중순을 봅니다.</p>` +
        L.map(x => `<div class="mrow${Y === cy && x.m === now.getMonth() + 1 ? ' now' : ''}"><div class="mh"><b>${x.m}월</b><span class="chip">${S[x.s]}${B[x.b]}월</span><span class="chip">${T.godNames[x.rs].split('(')[0]}운</span><span class="mscore">${x.score}점</span></div><div class="mbar"><i style="width:${x.score}%"></i></div><p>${esc(x.text)}</p>${x.note ? `<p class="sub">${esc(x.note)}</p>` : ''}</div>`).join('');
      view.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { Y = +b.dataset.y; draw(); });
    };
    draw();
  },

  async zodiac() {
    const Z = await load('zodiac'), p = getProfile();
    let sel = p ? calc(p).animal : 0;
    const draw = () => {
      const z = Z[sel], f = zodiacFortune(sel, Z);
      const years = []; for (let y = 1960 + ((sel - (1960 - 4) % 12 + 12) % 12); y <= new Date().getFullYear(); y += 12) years.push(y);
      view.innerHTML = `<h2>띠별 오늘의 운세</h2><div class="grid">${Z.map((x, i) => `<button class="zb ${i === sel ? 'on' : ''}" data-i="${i}"><i>${x.emoji}</i>${x.name}</button>`).join('')}</div>
      <section class="blk"><h3>${z.emoji} ${z.name}띠 · ${f.score}점</h3><p class="sub">${esc(z.trait)} (${years.slice(-6).join(', ')}년생)</p><p>${esc(f.text)}</p>
      <div class="chips"><span class="chip"><span class="dot" style="background:${f.hex}"></span>행운의 색 ${f.color}</span></div></section>`;
      view.querySelectorAll('.zb').forEach(b => b.onclick = () => { sel = +b.dataset.i; draw(); });
    };
    draw();
  },

  async saju() {
    const T = await load('saju'), p = getProfile();
    view.innerHTML = `<h2>나의 사주</h2>${formHTML('sf', p, '사주 보기', true)}<div id="res"></div>`;
    setHour('sf', p);
    const sec = (h, body) => `<section class="blk"><h3>${h}</h3>${body}</section>`;
    const chips = a => `<div class="chips">${a.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>`;
    const gn = i => T.godNames[i].split('(')[0];
    const small = (s_, b_) => `<span class="chip"><b style="color:var(--${EC[SE[s_]]})">${SH[s_]}</b><b style="color:var(--${EC[BE[b_]]})">${BH[b_]}</b>${S[s_]}${B[b_]}</span>`;
    const show = q => {
      const [y, m, d] = q.date.split('-').map(Number);
      const r = calc(q), s = summary(r, T), dx = s.dm, dw = daewoon(y, m, d, q.gender || 'm', r), el = SE[r.dm];
      const now = new Date(), nm = now.getMonth() + 1;
      const age = now.getFullYear() - y - ((nm < m || (nm === m && now.getDate() < d)) ? 1 : 0);
      const cur = dw.list.reduce((acc, x, i) => (age >= x.age ? i : acc), -1);
      const dwHTML = `<p class="sub">${dw.forward ? '순행' : '역행'} 대운 · ${dw.start}세부터 10년마다 바뀌어요. 앞 5년은 천간, 뒤 5년은 지지의 영향이 커요.</p>` + dw.list.map((x, i) => {
        const rs = (SE[x.s] - el + 5) % 5, rb = (BE[x.b] - el + 5) % 5;
        return `<div style="padding:8px 0 8px ${i === cur ? 8 : 0}px;border-top:1px solid var(--line);${i === cur ? 'background:color-mix(in srgb,var(--ac) 12%,transparent)' : ''}"><div class="chips" style="margin:0 0 4px">${small(x.s, x.b)}<span class="chip">${x.age}~${x.age + 9}세</span>${i === cur ? '<span class="chip">지금</span>' : ''}</div><p style="margin:0"><b>${gn(rs)}운(앞)·${gn(rb)}운(뒤)</b> ${esc(T.daewoon[rs])}</p></div>`;
      }).join('');
      const yrHTML = [now.getFullYear(), now.getFullYear() + 1].map(Y => {
        const i = (((Y - 4) % 60) + 60) % 60, s_ = i % 10, b_ = i % 12, rs = (SE[s_] - el + 5) % 5;
        return `<div style="margin-bottom:10px"><div class="chips" style="margin:0 0 4px"><span class="chip">${Y}년</span>${small(s_, b_)}<span class="chip">${gn(rs)}운</span></div><p>${esc(T.yearly[rs])}</p></div>`;
      }).join('');
      const lk = r.cnt.indexOf(0) >= 0 ? r.cnt.indexOf(0) : r.cnt.indexOf(Math.min(...r.cnt)), L = T.lucky[lk];
      $('#res').innerHTML =
        sec('사주 팔자', `${pillarsHTML(r)}<p class="sub" style="margin-top:8px">${ANIMALS[r.animal]}띠 · ${s.season.name}</p>`) +
        sec(dx.title, `<p>${esc(dx.trait)}</p>`) +
        sec('강점과 약점', `<p class="sub" style="margin:0">강점</p>${chips(dx.strengths)}<p class="sub" style="margin:10px 0 0">약점</p>${chips(dx.weaknesses)}<p style="margin-top:10px"><b>조언</b> ${esc(dx.advice)}</p>`) +
        sec('분야별 풀이', `<dl class="cat"><dt>연애</dt><dd>${esc(dx.love)}</dd><dt>직업</dt><dd>${esc(dx.work)}</dd><dt>재물</dt><dd>${esc(dx.money)}</dd><dt>건강</dt><dd>${esc(dx.health)}</dd></dl>`) +
        sec('연애·배우자 자리 (일지)', `<p>${esc(T.spouse[r.pillars[2].b])}</p>`) +
        sec('오행 분포', `${barHTML(r)}<p style="margin-top:8px">${esc(s.strong)}</p>${s.lack.map(t => `<p>${esc(t)}</p>`).join('')}`) +
        sec('십성으로 본 성향', `<div class="chips">${s.gods.map((c, i) => `<span class="chip">${s.godNames[i]} ${c}</span>`).join('')}</div><p style="margin-top:8px">${esc(s.godText)}</p>`) +
        sec('태어난 계절 · ' + s.season.name, `<p>${esc(s.season.text)}</p>`) +
        sec('대운 흐름 (인생 10년 주기)', dwHTML) +
        sec('올해와 내년의 운 (세운)', yrHTML) +
        sec(`나를 보완하는 행운 요소 · ${EH[lk]} ${EN[lk]}`, `<div class="chips"><span class="chip">색 ${L.color}</span><span class="chip">방향 ${L.dir}</span><span class="chip">숫자 ${L.num}</span><span class="chip">음식 ${L.food}</span></div><p style="margin-top:8px">어울리는 분야: ${L.job}</p>`);
    };
    $('#sf').onsubmit = e => { e.preventDefault(); const q = readForm('sf'); if (!q) return needDate('sf'); setProfile(q); show(q); };
    if (p) show(p);
  },

  async match() {
    const p = getProfile();
    view.innerHTML = `<h2>궁합 보기</h2><div class="pair"><div><h3>나</h3>${formHTML('ma', p)}</div><div><h3>상대</h3>${formHTML('mb', null)}</div>
      <div><label for="kind">관계</label><select id="kind">${KINDS.map(k => `<option>${k}</option>`).join('')}</select></div>
      <button class="btn" id="go">궁합 보기</button></div><div id="res"></div>`;
    setHour('ma', p);
    $('#go').onclick = () => {
      const a = readForm('ma'), b = readForm('mb');
      if (!a || !b) { needDate(a ? 'mb' : 'ma'); $('#res').innerHTML = '<p class="sub" style="margin-top:12px">두 사람의 생년월일을 모두 입력해 주세요.</p>'; return; }
      const ra = calc(a), rb = calc(b), m = match(ra, rb, $('#kind').value);
      $('#res').innerHTML = `<section class="blk"><div class="big">${m.score}점</div><h3 style="margin-top:8px">${m.tier}</h3>
        <ul class="notes">${m.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul><p><b>${esc($('#kind').value)} 팁:</b> ${esc(m.tip)}</p></section>`;
    };
  },

  async lucky() {
    const D = await load('sayings');
    const draw = () => {
      const r = luckyDraw(D);
      view.innerHTML = `<h2>행운 뽑기</h2><section class="blk"><h3>행운의 번호</h3><div class="balls">${r.nums.map(n => `<span class="ball">${n}</span>`).join('')}</div><p class="sub">오늘의 한 자리 숫자: ${r.number}</p></section>
      <section class="blk"><h3>행운의 색</h3><div class="chips"><span class="chip"><span class="dot" style="background:${r.color.hex}"></span>${r.color.name}</span></div></section>
      <section class="blk"><h3>행운의 아이템</h3><p>${esc(r.item)}</p><button class="btn" id="again">다시 뽑기</button></section>`;
      $('#again').onclick = draw;
    };
    draw();
  },

  async fun() {
    const D = await load('sayings');
    let q = Math.floor(Math.random() * D.balance.length), s = hash(dateKey()) % D.sayings.length;
    const draw = (picked) => {
      const [a, b] = D.balance[q];
      view.innerHTML = `<h2>오늘의 명언</h2><section class="blk"><p class="quote">“${esc(D.sayings[s])}”</p><button class="btn ghost" id="ns">다른 속담 보기</button></section>
      <h2 style="margin-top:20px">밸런스 게임</h2><section class="blk"><div class="opts"><button class="btn" data-c="a">A. ${esc(a)}</button><button class="btn" data-c="b">B. ${esc(b)}</button></div>
      <p class="sub">${picked ? `${picked === 'a' ? 'A' : 'B'}를 고르셨네요! 다음 질문도 풀어 보세요.` : '둘 중 하나를 골라 보세요.'}</p><button class="btn ghost" id="nq">다음 질문</button></section>`;
      $('#ns').onclick = () => { s = (s + 1) % D.sayings.length; draw(); };
      $('#nq').onclick = () => { q = (q + 1) % D.balance.length; draw(); };
      view.querySelectorAll('[data-c]').forEach(x => x.onclick = () => draw(x.dataset.c));
    };
    draw();
  }
};

async function render() {
  try { setTerms(await load('terms')); } catch (e) { /* 근사 절기 사용 */ }
  const name = location.hash.slice(1) in routes ? location.hash.slice(1) : 'today';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + name));
  try { await routes[name](); window.scrollTo(0, 0); }
  catch (e) { view.innerHTML = `<p>페이지를 불러오지 못했어요. 로컬에서는 파일을 직접 열지 말고 서버(예: npx serve)로 실행해 주세요.<br><span class="sub">${esc(e.message)}</span></p>`; }
}
new MutationObserver(() => initPickers(view)).observe(view, { childList: true });
addEventListener('hashchange', render);
render();
