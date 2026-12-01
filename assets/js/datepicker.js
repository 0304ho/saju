// 가벼운 커스텀 날짜 선택기 (생년월일용). 연·월은 드롭다운으로 빠르게 이동
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const pad = n => String(n).padStart(2, '0');
export const fmtDate = v => {
  if (!v) return '날짜를 선택해 주세요';
  const [y, m, d] = v.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일 (${WD[new Date(y, m - 1, d).getDay()]})`;
};

export function pickDate(value, minY = 1900, maxD = new Date()) {
  return new Promise(resolve => {
    const maxY = maxD.getFullYear(), todayV = `${maxY}-${pad(maxD.getMonth() + 1)}-${pad(maxD.getDate())}`;
    let [y, m] = (value || '1990-01-01').split('-').map(Number), sel = value || '';
    const last = document.activeElement;
    const ov = document.createElement('div');
    ov.className = 'dp-ov';
    ov.innerHTML = '<div class="dp" role="dialog" aria-modal="true" aria-label="생년월일 선택"></div>';
    const box = ov.firstChild;
    const close = v => { document.removeEventListener('keydown', onKey); ov.remove(); last?.focus?.(); resolve(v); };
    const onKey = e => { if (e.key === 'Escape') close(null); };

    function draw() {
      const first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
      const yo = Array.from({ length: maxY - minY + 1 }, (_, i) => maxY - i).map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('');
      const mo = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i + 1 === m ? 'selected' : ''}>${i + 1}월</option>`).join('');
      let cells = '<i></i>'.repeat(first);
      for (let d = 1; d <= days; d++) {
        const v = `${y}-${pad(m)}-${pad(d)}`, dis = v > todayV, dow = (first + d - 1) % 7;
        cells += `<button type="button" class="dp-d${v === sel ? ' on' : ''}${v === todayV ? ' td' : ''}${dow === 0 ? ' su' : dow === 6 ? ' sa' : ''}" data-v="${v}" ${dis ? 'disabled' : ''}>${d}</button>`;
      }
      box.innerHTML = `<div class="dp-h"><button type="button" class="dp-n" data-n="-1" aria-label="이전 달">‹</button>
        <select class="dp-y" aria-label="연도">${yo}</select><select class="dp-m" aria-label="월">${mo}</select>
        <button type="button" class="dp-n" data-n="1" aria-label="다음 달">›</button></div>
        <div class="dp-w">${WD.map((w, i) => `<span class="${i === 0 ? 'su' : i === 6 ? 'sa' : ''}">${w}</span>`).join('')}</div>
        <div class="dp-g">${cells}</div>
        <div class="dp-f"><span class="dp-s">${sel ? fmtDate(sel) : '날짜를 눌러 선택하세요'}</span>
        <button type="button" class="btn ghost dp-c">취소</button><button type="button" class="btn dp-ok" ${sel ? '' : 'disabled'}>확인</button></div>`;
      box.querySelector('.dp-y').onchange = e => { y = +e.target.value; draw(); box.querySelector('.dp-y').focus(); };
      box.querySelector('.dp-m').onchange = e => { m = +e.target.value; draw(); box.querySelector('.dp-m').focus(); };
      box.querySelectorAll('.dp-n').forEach(b => b.onclick = () => {
        m += +b.dataset.n; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
        y = Math.max(minY, Math.min(maxY, y)); draw();
      });
      box.querySelectorAll('.dp-d').forEach(b => b.onclick = () => { sel = b.dataset.v; draw(); box.querySelector('.dp-d.on')?.focus(); });
      box.querySelector('.dp-c').onclick = () => close(null);
      box.querySelector('.dp-ok').onclick = () => close(sel);
    }
    ov.addEventListener('click', e => { if (e.target === ov) close(null); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    draw();
    (box.querySelector('.dp-d.on') || box.querySelector('.dp-y')).focus();
  });
}

// root 안의 .dp-btn 버튼을 날짜 선택기에 연결
export function initPickers(root = document) {
  root.querySelectorAll('.dp-btn').forEach(btn => {
    const input = document.getElementById(btn.dataset.for);
    btn.onclick = async () => {
      const v = await pickDate(input.value);
      if (v) { input.value = v; btn.textContent = fmtDate(v); btn.classList.add('filled'); btn.classList.remove('err'); }
    };
  });
}
export function needDate(id) {
  const b = document.querySelector(`.dp-btn[data-for="${id}-d"]`);
  if (b) { b.classList.add('err'); b.focus(); }
}
