import { load, todayFortune, zodiacFortune, luckyDraw, hash, dateKey } from './fortune.js';
import { calcSaju, summary, S, SH, B, BH, EN, EC, EH, ANIMALS, dayIdx, SE, BE } from './saju.js';
import { match, KINDS } from './compatibility.js';
import { getProfile, setProfile, clearProfile } from './storage.js';

const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const hourOpts = '<option value="-1">시간 모름</option>' + BH.split('').map((c, i) => {
  const a = String((i * 2 + 23) % 24).padStart(2, '0'), b = String((i * 2 + 1) % 24).padStart(2, '0');
  return `<option value="${i}">${B[i]}시 ${c} (${a}:30~${b}:30)</option>`;
}).join('');

function formHTML(id, p, btn) {
  return `<form class="f" id="${id}">
    <div><label for="${id}-d">생년월일 (양력)</label><input type="date" id="${id}-d" value="${p?.date || ''}" min="1900-01-01" max="${dateKey().length ? new Date().toISOString().slice(0, 10) : ''}" required></div>
    <div><label for="${id}-h">태어난 시간</label><select id="${id}-h">${hourOpts}</select></div>
    ${btn ? `<button class="btn" type="submit">${btn}</button>` : ''}</form>`;
}
function readForm(id) {
  const date = $(`#${id}-d`).value;
  return date ? { date, hour: +$(`#${id}-h`).value } : null;
}
function setHour(id, p) { if (p) $(`#${id}-h`).value = p.hour; }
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
      $('#pf').onsubmit = e => { e.preventDefault(); setProfile(readForm('pf')); routes.today(); };
      return;
    }
    const f = todayFortune(calc(p), F, now), t = f.text;
    view.innerHTML = hero + `<section class="blk"><div class="score"><b>${f.score}</b><span>점 · ${esc(f.relName)}</span></div><p>${esc(t.summary)}</p></section>
      <section class="blk"><dl class="cat"><dt>재물</dt><dd>${esc(t.money)}</dd><dt>애정</dt><dd>${esc(t.love)}</dd><dt>일·학업</dt><dd>${esc(t.work)}</dd><dt>건강</dt><dd>${esc(t.health)}</dd></dl></section>
      <section class="blk"><h3>오늘의 행운</h3><div class="chips"><span class="chip"><span class="dot" style="background:${f.hex}"></span>${f.color}색</span><span class="chip">숫자 ${f.nums.join(', ')}</span></div>
      <div class="row"><button class="btn ghost" id="chg">생년월일 바꾸기</button></div></section>`;
    $('#chg').onclick = () => { clearProfile(); routes.today(); };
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
    const p = getProfile();
    view.innerHTML = `<h2>나의 사주</h2>${formHTML('sf', p, '사주 보기')}<div id="res"></div>`;
    setHour('sf', p);
    const show = q => {
      const r = calc(q), s = summary(r);
      $('#res').innerHTML = `<section class="blk"><h3>사주 팔자</h3>${pillarsHTML(r)}<p class="sub" style="margin-top:8px">${ANIMALS[r.animal]}띠</p></section>
      <section class="blk"><h3>오행 분포</h3>${barHTML(r)}<p style="margin-top:8px">${esc(s.lackText)} 가장 강한 기운은 ${s.strong}입니다.</p></section>
      <section class="blk"><h3>일간 풀이</h3><p>${esc(s.dmText)}</p></section>`;
    };
    $('#sf').onsubmit = e => { e.preventDefault(); const q = readForm('sf'); setProfile(q); show(q); };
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
      if (!a || !b) { $('#res').innerHTML = '<p class="sub" style="margin-top:12px">두 사람의 생년월일을 모두 입력해 주세요.</p>'; return; }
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
  const name = location.hash.slice(1) in routes ? location.hash.slice(1) : 'today';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + name));
  try { await routes[name](); window.scrollTo(0, 0); }
  catch (e) { view.innerHTML = `<p>페이지를 불러오지 못했어요. 로컬에서는 파일을 직접 열지 말고 서버(예: npx serve)로 실행해 주세요.<br><span class="sub">${esc(e.message)}</span></p>`; }
}
addEventListener('hashchange', render);
render();
