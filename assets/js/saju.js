// 사주 계산 (연·월·일·시주) — 절기는 근사 날짜
export const S = '갑을병정무기경신임계', SH = '甲乙丙丁戊己庚辛壬癸';
export const B = '자축인묘진사오미신유술해', BH = '子丑寅卯辰巳午未申酉戌亥';
export const SE = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
export const BE = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
export const EN = ['목', '화', '토', '금', '수'];
export const EC = ['wood', 'fire', 'earth', 'metal', 'water'];
export const EH = ['木', '火', '土', '金', '水'];
export const ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
// 월별 절기(소한~대설) 근사 일자: 인덱스=월(1~12)
const TERM = [0, 6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];

export const DM = [
  '갑목(甲木): 큰 나무처럼 곧고 정직하며 리더십이 있어요. 한번 정한 길은 굽히지 않지만 고집이 될 수 있습니다.',
  '을목(乙木): 풀과 덩굴처럼 유연하고 적응력이 뛰어나요. 부드러운 친화력으로 사람을 얻습니다.',
  '병화(丙火): 태양처럼 밝고 열정적이에요. 솔직하고 표현력이 좋아 분위기를 이끕니다.',
  '정화(丁火): 촛불처럼 따뜻하고 섬세해요. 집중력과 배려심이 깊고 내면의 열정이 큽니다.',
  '무토(戊土): 큰 산처럼 듬직하고 믿음직해요. 중심을 잡고 포용하지만 변화에는 다소 느립니다.',
  '기토(己土): 논밭의 흙처럼 온화하고 실속 있어요. 꼼꼼히 챙기고 사람을 키우는 힘이 있습니다.',
  '경금(庚金): 바위와 쇠처럼 강직하고 결단력이 있어요. 의리가 강하고 추진력이 좋습니다.',
  '신금(辛金): 보석처럼 예민하고 깔끔해요. 완성도를 추구하며 심미안이 뛰어납니다.',
  '임수(壬水): 큰 강과 바다처럼 스케일이 크고 지혜로워요. 자유로운 사고와 포용력이 강점입니다.',
  '계수(癸水): 이슬과 빗물처럼 차분하고 총명해요. 직관이 좋고 깊이 파고드는 타입입니다.'
];
export const ADV = [
  '목(성장·시작)이 부족해요. 새로운 배움, 산책, 초록 식물이 도움이 됩니다.',
  '화(열정·표현)가 부족해요. 사람들과 어울리고 적극적으로 표현해 보세요.',
  '토(안정·신뢰)가 부족해요. 규칙적인 생활과 꾸준한 루틴이 힘이 됩니다.',
  '금(결단·마무리)이 부족해요. 정리정돈과 분명한 선택이 도움이 됩니다.',
  '수(지혜·유연)가 부족해요. 휴식, 독서, 물가에서의 시간이 균형을 줍니다.'
];

export const dayIdx = (y, m, d) =>
  (((Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 1)) / 864e5) + 10) % 60) + 60) % 60;

let TERMS = null;
export const setTerms = t => { TERMS = t; };

// 절(節) 시각(KST, ms). 정밀 테이블(data/terms.json)이 있으면 사용하고 없으면 근사값. i: 0=소한 … 11=대설
export function termTs(Y, i) {
  const n = TERMS && TERMS[Y] && TERMS[Y][i];
  if (n) return Date.UTC(Y, Math.floor(n / 1e6) - 1, Math.floor(n / 1e4) % 100, Math.floor(n / 100) % 100, n % 100);
  return Date.UTC(Y, i, TERM[i + 1]);
}
// 시간 모름이면 정오, 아니면 해당 시(時)의 중간 시각으로 계산
export const birthTs = (y, m, d, hb) => Date.UTC(y, m - 1, d) + (hb >= 0 ? hb * 120 + 30 : 720) * 60000;

// hb: 시지 인덱스(0~11), 모르면 -1
export function calcSaju(y, m, d, hb = -1) {
  const bt = birthTs(y, m, d, hb);
  const sy = bt >= termTs(y, 1) ? y : y - 1;                 // 입춘 기준 연주
  const yi = (((sy - 4) % 60) + 60) % 60, ys = yi % 10, yb = yi % 12;
  let mb = 0, best = -Infinity;                               // 직전 절기로 월주 결정
  for (let Y = y - 1; Y <= y + 1; Y++) for (let i = 0; i < 12; i++) {
    const t = termTs(Y, i);
    if (t <= bt && t > best) { best = t; mb = (i + 1) % 12; }
  }
  const ms = (((ys % 5) * 2 + 2) % 10 + (mb - 2 + 12) % 12) % 10;
  const di = dayIdx(y, m, d), ds = di % 10, db = di % 12;
  const pillars = [
    { n: '연주', s: ys, b: yb }, { n: '월주', s: ms, b: mb }, { n: '일주', s: ds, b: db },
    hb >= 0 ? { n: '시주', s: ((ds % 5) * 2 + hb) % 10, b: hb } : null
  ];
  const cnt = [0, 0, 0, 0, 0];
  pillars.forEach(p => { if (p) { cnt[SE[p.s]]++; cnt[BE[p.b]]++; } });
  return { pillars, cnt, dm: ds, animal: yb, bt };
}

export function tenGods(r) {
  const c = [0, 0, 0, 0, 0], me = SE[r.dm];
  r.pillars.forEach((p, i) => {
    if (!p) return;
    if (i !== 2) c[(SE[p.s] - me + 5) % 5]++;
    c[(BE[p.b] - me + 5) % 5]++;
  });
  return c;
}

// T: data/saju.json
export function summary(r, T) {
  const mx = r.cnt.indexOf(Math.max(...r.cnt));
  const lack = r.cnt.map((c, i) => (c === 0 ? i : -1)).filter(i => i >= 0);
  const gods = tenGods(r), top = gods.indexOf(Math.max(...gods));
  const mb = r.pillars[1].b;
  const se = mb >= 2 && mb <= 4 ? 0 : mb >= 5 && mb <= 7 ? 1 : mb >= 8 && mb <= 10 ? 2 : 3;
  return {
    dm: T.dm[r.dm], strong: T.strong[mx],
    lack: lack.length ? lack.map(i => T.lack[i]) : [T.balance],
    gods, godText: T.gods[top], godNames: T.godNames, season: T.season[se]
  };
}

const idx60 = (s, b) => { for (let i = s; i < 60; i += 10) if (i % 12 === b) return i; return 0; };

// 대운: 양년생 남자·음년생 여자는 순행, 그 반대는 역행. 시작 나이는 절기까지 일수÷3
export function daewoon(y, m, d, gender, r) {
  const forward = (r.pillars[0].s % 2 === 0) === (gender === 'm');
  const birth = r.bt, cands = [];
  for (let Y = y - 1; Y <= y + 1; Y++) for (let i = 0; i < 12; i++) cands.push(termTs(Y, i));
  const next = Math.min(...cands.filter(t => t > birth)), prev = Math.max(...cands.filter(t => t <= birth));
  const days = (forward ? next - birth : birth - prev) / 864e5;
  const start = Math.max(1, Math.round(days / 3));
  const mi = idx60(r.pillars[1].s, r.pillars[1].b), list = [];
  for (let k = 1; k <= 8; k++) {
    const i = (((mi + (forward ? k : -k)) % 60) + 60) % 60;
    list.push({ age: start + (k - 1) * 10, s: i % 10, b: i % 12 });
  }
  return { forward, start, list };
}
