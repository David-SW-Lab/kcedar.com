// 제품 정보는 여기서만 고치면 제품 페이지, 회사 페이지에 같이 반영됩니다.
// cut: 단면(0 원형, 숫자는 각), color: 줄 색, label: 라벨 왼쪽 색, bg: 화면 배경색
export const products = [
  { id: 'm-1-pro', name: 'M-1 Pro', ko: '블레이드 M-1 Pro', cut: 0, gauge: ['1.20', '1.25'], tone: '민트', color: '#2fc4ab', label: '#174f78', bg: '#0d3a37', img: 1, good: '컨트롤, 텐션 안정성', text: '원형 폴리 스트링. 장력이 쉽게 풀리지 않아 원하는 곳에 보내기 좋은 줄입니다.' },
  { id: 'm-4-pro', name: 'M-4 Pro', ko: '블레이드 M-4 Pro', cut: 4, gauge: ['1.18'], tone: '화이트', color: '#f3e3c8', label: '#2c2e31', bg: '#26343a', img: 1, good: '스핀, 탄성', text: '4각 폴리 스트링. 높은 탄성에 모서리의 회전을 더했습니다.' },
  { id: 'm-6-pro', name: 'M-6 Pro', ko: '블레이드 M-6 Pro', cut: 6, gauge: ['1.10', '1.15', '1.18'], tone: '레드', color: '#c3122f', label: '#d3191f', bg: '#3b0d18', img: 1, good: '컨트롤, 스핀', text: '6각 폴리 스트링. 1.10mm부터 고를 수 있어 가는 줄을 찾는 분께 맞습니다.' },
  { id: 'm-1', name: 'M-1', ko: '블레이드 M-1', cut: 0, gauge: ['1.20', '1.25'], tone: '그레이', color: '#b9b2aa', label: '#13294a', bg: '#1d2c40', img: 1, good: '파워, 컨트롤', text: '원형 폴리 스트링. 하이브리드 세트의 가로줄로도 쓰입니다.' },
  { id: 'm-4', name: 'M-4', ko: '블레이드 M-4', cut: 4, gauge: ['1.15', '1.18'], tone: '블랙', color: '#23262a', label: '#5a80a3', bg: '#47606f', img: 1, good: '파워, 스핀', text: '묵직하면서 부드러운 느낌의 톱스핀형 4각 스트링.' },
  { id: 'm-6', name: 'M-6', ko: '블레이드 M-6', cut: 6, gauge: ['1.18', '1.23'], tone: '블루', color: '#0f4fd0', label: '#1558bd', bg: '#0c2450', img: 1, good: '스핀, 탄성', text: '부드러운 타구감과 스핀을 함께 노린 6각 스트링.' },
  { id: 'm-7', name: 'M-7', ko: '블레이드 M-7', cut: 7, gauge: ['1.20', '1.25'], tone: '형광 오렌지', color: '#ff4a14', label: '#cf6417', bg: '#4d1c0c', img: 1, good: '스핀', text: '날카로운 일곱 모서리로 회전에 집중한 스트링.' },
  { id: 'x-1', name: 'X-1', ko: '블레이드 X-1', cut: 0, gauge: ['1.20', '1.24', '1.28'], tone: '스카이 블루', color: '#0f9fdc', label: '#4a5364', bg: '#0b3a52', img: 1, good: '타구감, 반발력', text: '부드러우면서 반발이 살아 있는 원형 스트링.' },
  { id: 'x-6', name: 'X-6', ko: '블레이드 X-6', cut: 6, gauge: ['1.15', '1.18', '1.23'], tone: '오일 블루', color: '#1c3cab', label: '#9a7420', bg: '#152147', img: 1, good: '스핀, 컨트롤', text: '단단하면서 탄성이 좋은 6각 스트링.' },
  { id: 'x-7', name: 'X-7', ko: '블레이드 X-7', cut: 7, gauge: ['1.25'], tone: '블랙', color: '#2a2d30', label: '#a01d22', bg: '#5b3034', img: 1, good: '스핀, 편안한 타구감', text: '부드러우면서 반발력이 좋고 스핀이 잘 걸리는 7각 스트링.' },
];
export const more = [
  { id: 'h-7', ko: '블레이드 H-7', kind: '하이브리드 세트', img: 1, spec: [['세로줄', 'X-7, 1.25mm, 7각, 블랙, 6.8m'], ['가로줄', 'M-1, 1.25mm, 원형, 그레이, 6.3m']] },
  { id: 'h-6', ko: '블레이드 H-6', kind: '하이브리드 세트', cut: 6, spec: [['세로줄', 'M-6, 1.18mm, 6각, 블루'], ['가로줄', 'M-1, 1.25mm, 원형, 그레이']] },
  { id: 'miracle', ko: '미라클', kind: '폴리', cut: 0, spec: [['단면', '원형'], ['굵기', '1.20, 1.25, 1.30mm'], ['색상', '그레이']] },
  { id: 'shadow', ko: '쉐도우', kind: '폴리', cut: 6, spec: [['단면', '6각'], ['굵기', '1.18, 1.23mm'], ['색상', '그린, 블랙']] },
  { id: 'dolpung', ko: '돌풍', kind: '나일론', cut: 0, spec: [['굵기', '1.30mm'], ['색상', '화이트']] },
];
export const cutName = n => n ? n + '각' : '원형';
export const section = n => { const m = n || 60, p = Array.from({ length: m }, (_, i) => { const a = (i + .5) / m * Math.PI * 2 + Math.PI / 2; return (22 * Math.cos(a)).toFixed(1) + ',' + (22 * Math.sin(a)).toFixed(1); }).join(' '); return `<svg viewBox="-25 -25 50 50" aria-hidden="true"><polygon points="${p}"/></svg>`; };
