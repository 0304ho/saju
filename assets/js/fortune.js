import { dayIdx, calcSaju, SE, BE, EN } from './saju.js?v=5';

const cache = {};
export async function load(name) {
  if (!cache[name]) {
    const res = await fetch(`data/${name}.json?v=5`);
    if (!res.ok) throw new Error(`${name}.json을 불러오지 못했어요`);
    cache[name] = await res.json();
  }
  return cache[name];
}

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

const BASE = [70, 74, 78, 62, 80];          // 비겁·식상·재성·관성·인성
const COLORS = ['초록', '빨강', '노랑', '흰색', '파랑'];
const HEX = ['#3f8a54', '#d4493c', '#b98a2c', '#cfd5e1', '#2f64ad'];
const HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];

// 오늘의 일진과 내 일간의 관계로 운세를 고른다
export function todayFortune(me, F, now = new Date()) {
  const ti = dayIdx(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const ts = ti % 10, tb = ti % 12;
  const rel = (SE[ts] - SE[me.dm] + 5) % 5;
  const myB = me.pillars[2].b;
  const hap = HAP.some(([a, b]) => (a === myB && b === tb) || (a === tb && b === myB));
  const chung = (myB - tb + 12) % 12 === 6;
  const seed = hash(dateKey(now) + me.pillars.map(p => p ? p.s + '' + p.b : '').join(''));
  let score = BASE[rel] + (hap ? 8 : 0) - (chung ? 10 : 0) + (seed % 13) - 4;
  score = Math.max(35, Math.min(99, score));
  const f = F[rel], pick = (arr, k) => arr[(seed >>> k) % arr.length];
  const luckEl = (SE[me.dm] + 4) % 5;
  const nums = [...new Set([1 + seed % 45, 1 + (seed >>> 7) % 45, 1 + (seed >>> 14) % 45])];
  return {
    score, ti, relName: f.name,
    text: { summary: pick(f.summary, 0), money: pick(f.money, 3), love: pick(f.love, 5), work: pick(f.work, 7), health: pick(f.health, 9) },
    tip: pick(f.tip, 11),
    note: hap ? '오늘의 일진이 내 일지와 합을 이뤄 사람 운과 마음의 안정이 따르는 날이에요.' : chung ? '오늘의 일진이 내 일지와 충돌해 계획이 흔들리기 쉬워요. 서두르지 말고 한 박자 쉬어 가세요.' : '',
    color: COLORS[luckEl], hex: HEX[luckEl], el: EN[luckEl], nums
  };
}

export function zodiacFortune(i, Z, now = new Date()) {
  const seed = hash(dateKey(now) + 'z' + i);
  return { text: Z[i].fortunes[seed % 3], score: 55 + seed % 45, color: COLORS[seed % 5], hex: HEX[seed % 5] };
}

export function luckyDraw(D) {
  const pool = Array.from({ length: 45 }, (_, i) => i + 1);
  const nums = [];
  while (nums.length < 6) nums.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  const r = a => a[Math.floor(Math.random() * a.length)];
  return { nums: nums.sort((a, b) => a - b), color: r(D.colors), item: r(D.items), number: 1 + Math.floor(Math.random() * 9) };
}

const isChung = (x, y) => (x - y + 12) % 12 === 6;
const isHap = (x, y) => HAP.some(([a, b]) => (a === x && b === y) || (a === y && b === x));

// 월별 운세: 해당 연도 각 달 중순의 월주(절기 기준)와 내 일간·일지의 관계
export function monthFortunes(me, Y, T) {
  const el = SE[me.dm], myB = me.pillars[2].b, sig = me.pillars.map(p => p ? p.s + '' + p.b : '').join('');
  return Array.from({ length: 12 }, (_, k) => {
    const m = k + 1, p = calcSaju(Y, m, 16, 6).pillars[1];
    const rs = (SE[p.s] - el + 5) % 5, hap = isHap(p.b, myB), chung = isChung(p.b, myB);
    const seed = hash(`${Y}-${m}-${sig}`);
    const score = Math.max(40, Math.min(98, BASE[rs] + (hap ? 7 : 0) - (chung ? 9 : 0) + (seed % 11) - 3));
    return {
      m, s: p.s, b: p.b, rs, score, text: T.monthly[rs][seed % 2],
      note: hap ? '이 달의 지지가 내 일지와 합이라 사람 운과 마음의 안정이 따라요.' : chung ? '이 달의 지지가 내 일지와 충이라 계획이 흔들리기 쉬우니 여유를 두세요.' : ''
    };
  });
}
