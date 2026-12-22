# 한끼핏 Pro — 오프라인 알파 핸드오프 패키지

태블릿 브라우저나 GitHub 연동 코딩 에이전트에서 **서버 없이** Android Debug APK와 iOS/웹 PWA를 빌드·배포하기 위한 패키지입니다.

## 폴더 구성
- `www/index.html` — 최종 통합 단일 파일 (100% 오프라인 자급형, 4단계 온보딩 · iOS Safe Area · 저장소 어댑터 · JSON 백업 · 일반인/전문가 듀얼 트랙 · 영양제 알람 포함)
- `www/manifest.webmanifest` — PWA 매니페스트
- `www/sw.js` — 웹/iOS PWA 전용 서비스 워커 (Capacitor 네이티브 앱 안에서는 자동 비활성화)
- `www/icons/` — 앱/PWA 아이콘 (`180`, `192`, `512`, `maskable 512`)
- `package.json`, `capacitor.config.json` — Capacitor Android 래퍼 설정
- `.github/workflows/build-apk.yml` — 클라우드 자동 Android Debug APK 빌드 워크플로
- `AGENT_PROMPT.md` — GitHub 연동 코딩 에이전트에 그대로 복사·붙여넣기 할 빌드·검증 지시서

## 주의사항 (모바일/태블릿 GitHub 웹 업로드 시)
모바일·태블릿 브라우저 파일 업로더에서는 `.github/` 같은 점(`.`)으로 시작하는 폴더가 누락되는 경우가 많습니다. 웹으로 직접 올리실 경우, GitHub에서 **`Add file → Create new file`**로 경로에 `.github/workflows/build-apk.yml`을 직접 입력하고 파일 내용을 붙여넣는 방식이 가장 안정적입니다.
