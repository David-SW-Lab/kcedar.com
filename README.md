# 케이세다 홈페이지 개편 시안

빌드 없이 그대로 열리는 정적 사이트입니다. (GitHub Pages: main 브랜치, 루트 폴더)

- `index.html` 문구와 화면 순서
- `content.js` 제품 목록, 순위
- `main.js` 3D 장면 (three.js 0.170.0, `vendor/`에 포함)
- `style.css` 디자인

CSS나 JS를 고치면 `index.html`의 `?v=` 번호를 올려야 휴대폰에서 바로 바뀝니다.

## 정식 공개 전에 확인할 것
- 순위: 출처를 확인한 뒤 `content.js`의 `rankings`에 추가
- "가로줄이 먼저 끊어진다": 회사 시험 자료로 근거 확인
- 공정 장면: 실제 공장 설비 순서와 맞는지 확인
- 블레이드 모델별 단면
- `index.html`의 `noindex` 줄과 하단 시안 문구 삭제
