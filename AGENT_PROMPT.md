# 한끼핏 Pro (오프라인 알파) — 코딩 에이전트 빌드·배포 지시서

아래 저장소 파일(`www/index.html`, `www/manifest.webmanifest`, `www/sw.js`, `www/icons/*`, `package.json`, `capacitor.config.json`, `.github/workflows/build-apk.yml`)을 사용해 **Android 오프라인 Debug APK**와 **iOS/웹 PWA 알파 배포**를 완료하고, 모든 검증 항목을 통과시켜 주세요.

## 0. 절대 원칙
- **서버 운영 0:** 백엔드 API, DB, 로그인, Supabase, VPS(Vultr) 등을 추가하지 마세요.
- **100% 오프라인 동작:** `www/index.html`은 외부 CDN(Tailwind, Chart.js, 폰트 등)에 의존하지 않는 단일 자급형 파일입니다. 외부 CDN을 다시 넣지 마세요.
- **기존 기능/디자인 보존:** Warm Stone(`#F6F6F3`) / Dark Slate(`#101316`) 톤, 4단계 풀스크린 온보딩, 일반인/전문가 듀얼 트랙, 48종 한식 DB, 11종 미량영양소, 영양제 알람(`.ics` + 차임 + 스누즈), 18일 적응형 TDEE, JSON 백업/복원을 임의로 삭제하지 마세요.

## 1. 작업 순서 (순차 실행)

### Step 1. 프로젝트 의존성 설치 및 점검
1. Node.js 20+ 환경에서 루트 폴더 기준으로 아래를 실행해 `package-lock.json`을 생성하세요.
   ```bash
   npm install
   ```
   - `package.json`의 `"latest"`를 설치된 구체적인 호환 버전 범위(caret)로 고정해 재현 가능한 빌드로 커밋하세요.
2. `www/index.html`, `www/manifest.webmanifest`, `www/sw.js`, `www/icons/*.png` 경로가 모두 일치하는지 확인하세요.
3. 로컬 Node 문법 체크(`node -e ...`)로 `www/index.html`의 `<script>` 본문을 `new Function(...)` 또는 `vm.Script`로 파싱해 SyntaxError가 0건인지 확인하세요.

### Step 2. Android Capacitor 플랫폼 생성 및 플러그인 검증
1. Android 플랫폼 추가 및 동기화:
   ```bash
   npx cap add android
   npx cap sync android
   ```
2. 설치된 `@capacitor/filesystem` 및 `@capacitor/share` 버전을 확인하고, `www/index.html`의 `StorageAdapter` 호출부를 대조 검증하세요.
   - `Filesystem.readFile` / `writeFile` / `deleteFile`의 `directory: 'DATA'`, `encoding: 'utf8'` 호환 여부
   - `Filesystem.writeFile`(`directory: 'CACHE'`) → `Filesystem.getUri` → `Share.share({ url })` 흐름이 최신 Android FileProvider 정책에서 오류 없이 동작하는지 확인 (필요 시 `AndroidManifest.xml` 권한·provider 자동 생성 상태 확인)
   - `window.Capacitor.isNativePlatform()`이 Android WebView에서 `true`를 반환하는지 확인
3. `android/`의 `compileSdkVersion`, `targetSdkVersion`, `minSdkVersion` 및 Gradle Wrapper가 요구하는 JDK 버전(`17` 또는 `21`)을 확인하고, `.github/workflows/build-apk.yml`의 `java-version` 자동 감지 로직을 정확히 맞추세요.
4. 알파 배포 전 `android/app/src/main/AndroidManifest.xml`에 앱 표시 이름(`한끼핏`)과 아이콘(`www/icons/icon-512.png` 기반 launcher mipmap 교체 권장)을 정리하세요.

### Step 3. GitHub Actions Android Debug APK 빌드 & 검증
1. `.github/workflows/build-apk.yml`을 실행하거나 동일 커맨드를 로컬/클라우드 컨테이너에서 실행하세요.
   ```bash
   cd android && chmod +x gradlew && ./gradlew assembleDebug --no-daemon
   ```
2. 빌드 실패 시 Gradle/JDK/Android SDK 에러 로그를 읽고 해결한 뒤 재실행하세요.
3. 산출물 `android/app/build/outputs/apk/debug/app-debug.apk`가 생성되었는지, 파일 크기와 SHA-256 해시를 확인해 보고하세요.
4. GitHub Actions Artifact(`hankkifit-alpha-debug-apk`)로 업로드되는지 확인하세요. (보안을 위해 저장소 자체에는 키스토어·서명 비밀키를 절대 커밋하지 마세요.)

### Step 4. iOS/웹 PWA 알파 정적 배포
1. **Cloudflare Pages** 또는 **GitHub Pages** 중 환경에 맞는 곳으로 `www/` 디렉터리만 정적 배포하세요. (HTTPS 필수)
   - Cloudflare Pages: Build output directory = `www`, Build command = 비움
   - GitHub Pages: `www/` 내용을 배포하는 GitHub Actions (`actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4`) 추가 가능
2. 배포 URL에서 아래를 확인하세요:
   - `manifest.webmanifest`가 HTTP 200 및 올바른 `application/manifest+json` (또는 JSON)으로 응답
   - `sw.js`가 HTTPS 루트 스코프에서 에러 없이 등록·활성화
   - `icons/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` 모두 HTTP 200

## 2. 필수 검증 체크리스트 (모두 확인 후 보고)
- [ ] `<script>` 문법 에러 0건 & 콘솔 런타임 에러 0건
- [ ] **온보딩 4단계:** 웰컴(오프라인/복원) → 미니 프리뷰 트랙 선택(일반인/전문가) → 3스텝 위저드 → 맞춤 구성 전환 연출 → 메인 진입
- [ ] **일반인 모드:** 공식명·전문 용어 미노출, 빠른 테스트 버튼 4종(`잘 먹음` / `조금 오바` / `너무 적게` / `비타민 부족`) 정상 동작
- [ ] **전문가 모드:** 5종 RMR 비교 SVG 차트, TDEE 분해, 에너지 보상 슬라이더, Hall 16주 예측 차트, 직접 식단 입력 → 남은 끼니 자동 보정(분량/교체), 18일 EWMA 적응형 TDEE 정상 동작
- [ ] **영양제 알람 탭:** 등록/수정/토글/삭제, 차임 테스트, `.ics` 다운로드 파일 생성 확인
- [ ] **iOS Safe Area:** `viewport-fit=cover`, `env(safe-area-inset-*)`, `100dvh` 적용으로 상단 노치/하단 홈 바 가림 없음
- [ ] **오프라인 저장 & 백업:** 비행기 모드(네트워크 차단)에서 앱 재실행 시 기록 유지, JSON 백업 내보내기 → 초기화 → JSON 복원 시 동일 상태 복구
- [ ] **최종 산출물 보고:** ① Android APK Artifact/경로 ② PWA 배포 HTTPS URL ③ 수정한 파일 목록과 알려진 제약 사항
