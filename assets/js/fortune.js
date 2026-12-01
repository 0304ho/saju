import { dayIdx, SE, EN } from './saju.js';

const cache = {};
export async function load(name) {
  if (!cache[name]) {
    const res = await fetch(`data/${name}.json`);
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
  const f = F[rel], pick = (arr, k) => arr[(seed >> k) % arr.length];
  const luckEl = (SE[me.dm] + 4) % 5;
  const nums = [...new Set([1 + seed % 45, 1 + (seed >> 7) % 45, 1 + (seed >> 14) % 45])];
  return {
    score, ti, relName: f.name,
    text: { summary: pick(f.summary, 0), money: pick(f.money, 3), love: pick(f.love, 5), work: pick(f.work, 7), health: pick(f.health, 9) },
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
