# 케이세다 홈페이지 개편 시안

빌드 없이 그대로 열리는 정적 사이트입니다. (GitHub Pages: main 브랜치, 루트 폴더)

- `index.html` 문구와 화면 순서
- `products.html`, `company.html` 제품, 회사 페이지
- `products-data.js` 제품 정보 (여기만 고치면 됨)
- `img/` 기존 홈페이지 화면에서 가져온 사진. 원본을 받으면 같은 이름으로 교체
- `kit.js` 여러 페이지가 같이 쓰는 3D 부품
- `main.js`, `products.js`, `company.js` 페이지별 3D 장면 (three.js 0.170.0, `vendor/`에 포함)
- `style.css` 디자인

CSS나 JS를 고치면 `index.html`의 `?v=` 번호를 올려야 휴대폰에서 바로 바뀝니다.

## 정식 공개 전에 확인할 것
- 순위: 출처를 확인한 뒤 `index.html` 아래쪽 `rankings`에 추가
- "가로줄이 먼저 끊어진다": 회사 시험 자료로 근거 확인
- 공정 장면: 실제 공장 설비 순서와 맞는지 확인
- `index.html`의 `noindex` 줄과 하단 시안 문구 삭제
