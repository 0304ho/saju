import { SE, EN } from './saju.js?v=5';

const HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const SAM = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
const isHap = (x, y) => HAP.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
const isChung = (x, y) => (x - y + 12) % 12 === 6;
const isSam = (x, y) => x !== y && SAM.some(g => g.includes(x) && g.includes(y));

const KIND = {
  부부: '오래 함께할수록 생활 리듬을 맞추는 대화가 중요해요.',
  연인: '서운함은 쌓아 두지 말고 그날 가볍게 풀어 보세요.',
  부모자식: '기대를 줄이고 인정하는 말을 늘리면 사이가 한결 편해져요.',
  형제: '비교하는 말만 피해도 든든한 편이 되어 줄 거예요.',
  친구: '적당한 거리와 꾸준한 연락이 인연을 오래 가게 합니다.'
};
export const KINDS = Object.keys(KIND);

export function match(a, b, kind) {
  let sc = 50; const notes = [];
  const diff = (SE[b.dm] - SE[a.dm] + 5) % 5;
  if (diff === 0) { sc += 8; notes.push('일간의 오행이 같아 서로를 빨리 이해해요. 다만 부딪히면 양보가 필요합니다.'); }
  else if (diff === 1 || diff === 4) { sc += 14; notes.push('일간이 서로를 북돋는 상생 관계예요. 한쪽이 다른 쪽에게 힘이 되어 줍니다.'); }
  else { sc += 4; notes.push('일간이 서로 극하는 관계예요. 긴장감은 있지만 서로에게 배울 점이 많습니다.'); }

  const da = a.pillars[2].b, db = b.pillars[2].b;
  if (isHap(da, db)) { sc += 16; notes.push('일지끼리 합이 있어 마음이 잘 통하고 편안한 사이예요.'); }
  else if (isSam(da, db)) { sc += 10; notes.push('일지가 삼합 관계라 함께하면 시너지가 나요.'); }
  if (isChung(da, db)) { sc -= 12; notes.push('일지가 충 관계라 사소한 일로 부딪히기 쉬워요. 말투를 부드럽게 하세요.'); }

  const ya = a.pillars[0].b, yb = b.pillars[0].b;
  if (isHap(ya, yb)) { sc += 8; notes.push('띠가 육합이라 첫인상부터 호감이 가요.'); }
  else if (isSam(ya, yb)) { sc += 6; notes.push('띠가 삼합이라 서로 도움이 되는 편이에요.'); }
  if (isChung(ya, yb)) { sc -= 6; notes.push('띠가 충이라 생각 차이가 드러나기 쉬워요.'); }

  let comp = 0;
  [[a, b], [b, a]].forEach(([x, y]) => x.cnt.forEach((c, i) => {
    if (c === 0 && y.cnt[i] >= 2) { comp += 4; notes.push(`${EN[i]} 기운을 서로 채워 줘요.`); }
  }));
  sc += Math.min(comp, 12);

  sc = Math.max(35, Math.min(98, sc));
  const tier = sc >= 85 ? '천생연분에 가까운 궁합이에요.' : sc >= 70 ? '서로 잘 맞는 좋은 궁합이에요.' : sc >= 55 ? '노력하면 충분히 좋아지는 무난한 궁합이에요.' : '다름을 인정할수록 깊어지는 궁합이에요.';
  return { score: sc, tier, notes: [...new Set(notes)], tip: KIND[kind] };
}
