# 2026 공대야구부 어워즈 투표

| 파일 | 어디에 | 역할 |
|---|---|---|
| `index.html` | GitHub Pages | 투표 화면. 맨 아래 스크립트의 `API_URL`이 Apps Script 웹 앱 주소 |
| `Code.gs` | Apps Script 프로젝트 "2026 공대야구부 어워즈 투표" | 투표 저장(구글 시트), 결과 집계, 마감 |
| `logo.png` | GitHub Pages | 팀 로고 |

- 투표 주소: https://albert0213.github.io/awards-2026/
- 결과(관리자): 투표 주소 뒤에 `?admin=관리자키` (관리자 키는 Apps Script 실행 로그 / 스크립트 속성 `ADMIN_KEY`)
- 투표 화면을 깃허브 페이지에 둔 이유: Apps Script 주소를 직접 열면 구글 계정 여러 개에 로그인된 브라우저에서 "현재 파일을 열 수 없습니다"가 뜨기 때문. 화면은 쿠키 없이 서버에 요청해서 로그인 상태와 상관없이 동작해요.

## 코드를 고쳤을 때
- `Code.gs`: Apps Script에 붙여넣고 **배포 → 배포 관리 → ✏️ → 새 버전 → 배포** (새 배포 X, 주소가 바뀜)
- `index.html`: 이 저장소에 다시 올리면 1~2분 뒤 반영
