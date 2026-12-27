// 제품, 순위 문구는 여기서만 고치면 됩니다.
{
  // 순위: 출처를 확인한 것만 넣으세요. 비어 있으면 화면에 아무것도 나오지 않습니다.
  // 예) { rank: '3위', what: '평가 항목과 제품명', who: '평가한 곳, 2026년 5월', url: 'https://...' }
  const rankings = [];

  const products = [
    { name: 'MIRACLE', ko: '미라클', shape: '원형', cut: [0], text: '모서리 없이 둥근 폴리 스트링. 남성, 초보, 시니어까지 폭넓게 맞는 줄로 소개됩니다.' },
    { name: 'SHADOW', ko: '쉐도우', shape: '6각', cut: [6], text: '여섯 모서리로 공을 긁어 주는 폴리 스트링.' },
    { name: 'BLADE M', ko: '블레이드 M-1, M-4, M-6, M-7', shape: '여러 단면', cut: [4, 6, 7], text: '묵직하면서 부드러운 톱스핀형 M-1을 중심으로 한 시리즈. M-1 PRO는 1.25mm, 200m 릴로도 나옵니다.' },
    { name: 'BLADE X', ko: '블레이드 X-1, X-6, X-7', shape: '여러 단면', cut: [4, 6, 7], text: '블레이드의 또 다른 폴리 시리즈.' },
    { name: 'DOLPUNG', ko: '돌풍', shape: '1.30mm', cut: [0], text: '흰색 나일론 스트링.' },
  ];

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  // 단면 그림: 0은 원, 숫자는 각의 수
  const section = cut => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', '-25 -25 50 50'); s.setAttribute('aria-hidden', 'true');
    cut.forEach((n, k) => { const e = document.createElementNS(N, 'polygon'), m = n || 60, r = 23 - k * 6; e.setAttribute('points', Array.from({ length: m }, (_, i) => { const a = (i + .5) / m * Math.PI * 2 + Math.PI / 2; return (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1); }).join(' ')); s.append(e); }); return s; };
  const list = document.querySelector('.list');
  for (const p of products) {
    const a = el('article'), i = section(p.cut);
    const t = el('div'); t.append(el('h3', '', p.name), el('span', '', p.ko));
    a.append(i, t, el('p', '', p.text), el('em', '', p.shape)); list.append(a);
  }
  const box = document.getElementById('rankings');
  for (const r of rankings) {
    const a = el('a'); a.href = r.url; a.append(el('b', '', r.rank), el('span', '', r.what), el('small', '', r.who)); box.append(a);
  }
}
