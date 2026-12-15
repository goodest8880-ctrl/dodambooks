# 도담북스 홈페이지

2026년 학생 맞춤형 자기주도 독서교육 연구회 ‘도담북스’ 공식 홈페이지입니다. 빌드 도구 없이 바로 실행되는 정적 사이트입니다.

## 파일 구조
| 파일 | 역할 |
|---|---|
| `index.html` | 레이아웃 골격 |
| `style.css` | 디자인 (`:root` 변수에서 색·폰트를 한 번에 수정) |
| `data.js` | 보고서 전문, 회원 명단, 사진 경로와 캡션 (`const SITE_DATA`) |
| `app.js` | 화면 렌더링, 탭, 필터, 검색, 라이트박스 |
| `images/` | 사진과 로고 (학생 얼굴·이름은 모자이크 처리됨) |
| `.nojekyll` | GitHub Pages가 파일을 빠뜨리지 않도록 하는 빈 파일 |

## 내 컴퓨터에서 보기
`index.html`을 더블클릭하면 브라우저에서 열립니다.

## GitHub Pages 배포
1. GitHub에서 새 저장소 `dodambooks`를 만듭니다 (Public).
2. 저장소 화면에서 **Add file → Upload files**를 누르고, 이 폴더 안의 파일과 `images` 폴더를 모두 끌어다 놓은 뒤 **Commit changes**를 누릅니다.
   - `.nojekyll`은 숨김 파일이라 안 보일 수 있습니다. 안 보이면 **Add file → Create new file**에서 이름을 `.nojekyll`로 하고 내용 없이 커밋합니다.
3. **Settings → Pages**에서 Source를 **Deploy from a branch**, Branch를 **main / (root)**로 두고 **Save**를 누릅니다.
4. 1~2분 뒤 `https://goodest8880-ctrl.github.io/dodambooks/`에서 열립니다.

## 자주 하는 수정
- 문구 수정: `data.js`에서 해당 문장을 찾아 고칩니다.
- 사진 추가: `images/`에 파일을 넣고 `data.js`의 `gallery` 배열에 `{ src: "./images/파일명.jpg", group: "분류", caption: "설명" }`을 한 줄 추가합니다.
- 색 변경: `style.css` 맨 위 `--primary`, `--accent` 값을 바꿉니다.
- 웹앱 추가·수정: `data.js`의 `webApps.items`에 이름, 주소(`url`), 미리보기 이미지(`shotDesktop`, `shotMobile`), QR(`qr`)을 적습니다. 메뉴의 ‘연구회 웹앱’ 화면, 홈 바로 실행 카드, 푸터 링크, 검색에 자동으로 반영됩니다.
