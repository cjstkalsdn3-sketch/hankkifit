# 한끼핏 Pro — 오프라인 알파 핸드오프 패키지

태블릿 브라우저나 GitHub 연동 코딩 에이전트에서 **서버 없이** Android Debug APK와 iOS/웹 PWA를 빌드·배포하기 위한 패키지입니다.

## 폴더 구성
- `www/index.html` — 최종 통합 단일 파일 (100% 오프라인 자급형, 4단계 온보딩 · iOS Safe Area · 저장소 어댑터 · JSON 백업 · 일반인/전문가 듀얼 트랙 · 영양제 알람 포함)
- `www/manifest.webmanifest` — PWA 매니페스트
- `www/sw.js` — 웹/iOS PWA 전용 서비스 워커 (Capacitor 네이티브 앱 안에서는 자동 비활성화)
- `www/fonts/` — 오프라인용 글꼴: Alata, Instrument Sans, Red Hat Mono, Pretendard (모두 SIL OFL 1.1, `LICENSES.md` 참고)
- `www/icons/` — 앱/PWA 아이콘 (`180`, `192`, `512`, `maskable 512`)
- `package.json`, `capacitor.config.json` — Capacitor Android 래퍼 설정
- `android/` — Capacitor Android 프로젝트 (앱 이름·아이콘 적용 완료, `node_modules` 설치 후 빌드)
- `.github/workflows/build-apk.yml` — 클라우드 자동 Android Debug APK 빌드 워크플로
- `.github/workflows/deploy-pwa.yml` — GitHub Pages 예비 배포 (수동 실행 전용)
- `AGENT_PROMPT.md` — GitHub 연동 코딩 에이전트에 그대로 복사·붙여넣기 할 빌드·검증 지시서

## 주의사항 (모바일/태블릿 GitHub 웹 업로드 시)
모바일·태블릿 브라우저 파일 업로더에서는 `.github/` 같은 점(`.`)으로 시작하는 폴더가 누락되는 경우가 많습니다. 웹으로 직접 올리실 경우, GitHub에서 **`Add file → Create new file`**로 경로에 `.github/workflows/build-apk.yml`을 직접 입력하고 파일 내용을 붙여넣는 방식이 가장 안정적입니다.

## 빌드 환경
- Node.js 24 이상 (Capacitor CLI 9 요구사항), JDK 21, Android SDK Platform 37, `minSdk` 26 (Android 8.0 이상)
- 로컬 빌드: `npm ci && npx cap sync android && cd android && ./gradlew assembleDebug`

## GitHub에서 실행하기
1. `main` 브랜치에 올리면 APK 빌드가 자동 실행됩니다. 결과는 Actions 실행 화면의 `hankkifit-alpha-debug-apk`에서 받습니다.
2. 웹 앱은 Cloudflare Pages가 `main` 푸시마다 자동 배포합니다: https://hankkifit.pages.dev (Build command 없음, Output directory `www`)

## 알아둘 점
- Debug APK는 빌드한 컴퓨터마다 서명이 달라, 다른 곳에서 빌드한 APK는 덮어쓰기 설치가 안 될 수 있습니다. 삭제 후 재설치하면 기록이 지워지므로 먼저 JSON 백업을 내보내세요.
- `www/sw.js`를 포함해 웹 파일을 바꿔 배포할 때는 `CACHE_NAME`의 번호를 올려 주세요.

## 쿠팡 링크
- 재료 옆 `쿠팡` 버튼은 누를 때만 쿠팡 검색을 엽니다. 앱이 먼저 외부로 요청을 보내지는 않습니다.
- 파트너스 수익 링크는 `www/index.html`의 `PARTNER_LINKS`에 `'계란': 'https://link.coupang.com/a/...'` 형식으로 넣습니다. 하나라도 들어가면 표시 문구가 자동으로 나옵니다.
- 파트너스 API의 Access Key·Secret Key는 저장소나 앱에 넣지 마세요.
