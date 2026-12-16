# 곁 — 개발 기록

> **겪은 일 · 막힌 일 · 배운 것을 날짜순(최신이 위)으로 적는 문서다.**
> 진행 상황은 [PLAN](PLAN.md), 왜 그렇게 정했는지는 [decisions/](decisions/README.md).

## 현재 상태

- **지금 단계**: M0 · 기틀.
- **진행 중**: M0 완료 기준은 넘었다(폰에서 "SQLCipher 켜짐 · 4.17.0 community"). 닫기 점검 전이다.
- **다음에 할 일**: 회사 PC에서 `milestone-close`로 M0 닫기 점검(사용자 결정). 그다음 M1(캐릭터 · 화면 시안).
- **회사 PC에서 확인할 것**: 저장소 clone · CLAUDE.md "기기" 표 채우기. Android SDK · CMake 3.31.6 · NDK 27.1이 있는지 본다(DEVTOOLS 11-23판은 "SDK 없음", stack-research는 12-07에 깔았다고 적음).
- **기기별**: 집 PC는 개발 빌드가 돈다(README "실행"). 노트북은 세팅 전.

## 2026-12-16 (2) · 프로젝트 뼈대 · 첫 개발 빌드 (집 PC)

**한 일** — 명령 · 파일은 전부 사용자가 직접 쳤다(타이핑 학습 모드).
- `.editorconfig` · `.gitattributes` · `.gitignore`를 썼다. `git check-attr` · `check-ignore`로 동작을 봤다.
- `create-expo-app` 5.0.0 + `expo-template-blank-typescript@sdk-58`로 뼈대를 만들었다. expo 58.1.3 · react-native 0.88.2 · react 19.3.0 · typescript 6.0.3.
- `npx expo install expo-sqlite expo-dev-client`(58.0.19 · 58.0.23). `app.json`에 `android.package` `com.sagming.gyeot`, plugins에 `useSQLCipher: true`.
- `App.tsx`: 시작 때 `PRAGMA cipher_version`을 읽어 화면에 보여 준다. `tsc --noEmit` 통과.
- `npx expo prebuild` → `npx expo run:android`: `BUILD SUCCESSFUL in 5m 52s`, debug APK 70.5MB. 폰(SM-S937N)에 `com.sagming.gyeot` 설치.
- **M0 완료 기준 관찰값**: 폰 화면 "SQLCipher 켜짐 · 4.17.0 community".

**[설계]**
- 템플릿은 Default가 아니라 Blank(TypeScript)로 했다. 화면 이동(Expo Router)은 M2에서 사용자가 직접 붙인다.
- `npm audit`의 moderate 3건(빌드 도구 `@expo/fingerprint` → `minimatch`)은 두었다. 제안된 fix가 expo를 52로 내린다.

**막힌 것**
- **사전 검증에서 발견** — `create-expo`는 `README.md` · `CLAUDE.md` · `.editorconfig`가 있는 폴더에서 멈춘다(소스 `utils/dir.ts`의 허용 목록). `D:\x\gyeot`에 만든 뒤 `robocopy`로 옮겼다. 임시 폴더는 사용자가 지웠다(드라이브 바로 아래 폴더라 Claude의 `rm`은 안전 장치에 막힘).
- **겪음** — `git diff --no-index .gitignore …`가 "Could not access"로 실패. 원인: 터미널이 stack-research 폴더에 있어 상대 경로가 거기서 풀렸다. 해결: `cd D:\_dev\gyeot`.
- **겪음** — 앱이 뜨자 `java.net.ConnectException: Failed to connect to /192.168.219.105:8081`(`ECONNREFUSED`). 원인: 폰이 LTE라 PC의 Metro에 닿지 않았다. 해결: `adb reverse tcp:8081 tcp:8081` + `npx expo start --localhost`. 다시 빌드할 필요는 없었다. 배운 것: 개발 빌드는 네이티브 껍데기(APK)와 JS(Metro)가 따로 오간다.
- 긴 경로 오류는 나지 않았다. 빌드 전에 `cmake.dir`을 CMake 3.31.6으로 미리 지정했고 `JAVA_HOME`을 JBR 21로 잡았다. 지정 없이도 debug 빌드가 되는지는 확인하지 않았다.
- `npx expo run:android`가 `package.json` 스크립트를 `expo run:android` · `expo run:ios`로 바꿨다(개발 빌드용). 그대로 커밋했다.

**이번 세션 커밋** (main)
- `eac4b66` 문서 · 설정(squash) → `19aafab` 뼈대 → `30f4403` SQLCipher · dev-client → `68d0735` 점검 화면 → `63b4226` 빌드 기록 · README 실행법.

**다음에 할 일**
- M0 닫기 점검은 회사 PC에서 한다(사용자, 사용량 · 확인이 많이 드는 일이라서). `milestone-close` → 사용자가 본 뒤 ✅.

## 2026-12-16 (1) · 스택 결정 · PLAN · 메인 문구 (집 PC)

**한 일**
- stack-research `QUICK_PICK.md` "폰" · `stacks/mobile.md`로 후보 셋(React Native + Expo · Flutter · Kotlin + Compose)을 비교했다. 사용자가 React Native + Expo로 확정했다([decisions/0001](decisions/0001-react-native-expo.md)).
- npm 레지스트리로 버전을 다시 봤다. `expo` 58.1.3이 최신이다. `react-native`는 0.89.1이 나왔지만 SDK 58은 0.88.2를 묶는다.
- stack-research에 없던 칸(로컬 기록 보안)을 Expo SDK 58 문서로 조사했다. 결과는 decisions/0001과 stack-research `stacks/mobile/stacks_native_ui.md`에 넣었다.
- PLAN을 썼다: 목표, 1단계 범위, M0 ~ M5, 배우는 몫.
- 메인 문구를 정했다: "지친 하루 끝에, 당신의 마음 속 깊은 곳의 이야기를 곁에서 들어줄게요"(사용자).
- README · CLAUDE.md를 썼다. 상담 번호(109 · 1577-0199 · 119)는 정책브리핑(korea.kr)으로 확인했다.
- 이 저장소의 기본을 타이핑 학습 모드로 정했다(사용자). 전역과 다른 점이라 CLAUDE.md "작업 방식"에 이유와 함께 적었다.

**[설계]**
- 1단계는 서버 없이 폰 안에만 저장한다. 대화는 AI가 아니라 대본형이다. AI 대화 · iOS · 백업은 M5에서 다시 정한다.
- 위기 안내는 M2(핵심 기능)에 넣었다. 사생활 기능(M4)보다 앞이다.
- 캐릭터 · 앱 이름은 M1에서 코드보다 먼저 정한다. 캐릭터가 대본 말투를 정하기 때문이다.

**사전 검증에서 발견**
- SQLCipher가 빠진 빌드에서는 `PRAGMA key`가 오류 없이 무시돼 평문으로 저장된다(Expo 문서 경고). 앱 시작 때 `PRAGMA cipher_version`으로 확인하고, M0 완료 기준에 넣었다.
- Android 자동 백업은 SecureStore 값을 빼고 DB 파일만 백업할 수 있다. 그러면 복원 뒤 키가 없어 DB를 못 연다. 1단계는 DB도 백업에서 빼기로 했다.

**이번 세션 커밋**
- `docs/stack-decision` 브랜치에서 다섯 번 나눠 커밋했다. main에는 squash merge로 커밋 하나로 합쳤다(사용자 요청): decisions/0001 · PLAN · DEVLOG · README · CLAUDE.md · 설정 파일 세 개.
- stack-research main `930e4ed` — RN + Expo 로컬 기록 보안 칸

**확인 못 한 것**
- 실제 빌드에서 SQLCipher가 켜지는지는 아직 안 돌려 봤다.

## 2026-12-08 (1) · 아이디어와 방향 (집 PC)

**한 일**
- 모바일 앱 프로젝트를 시작하기로 했다. 사용자는 웹만 해 왔고, 쓸 앱을 만들면서 모바일을 배우고 싶어 한다.
- 주제: 청년 자살률 · 고독사 뉴스에서 출발했다. 감정을 털어놓을 곳이 있으면 덜 힘들지 않을까 하는 생각이다. 대상은 청년으로 정했다.
- 참고한 앱은 무디(Moodee)다. 사용자가 좋았던 점은 "캐릭터랑 옆에서 대화하는 느낌"이다. 구조만 참고하고 캐릭터 · 이름 · 말투는 새로 만든다.
- 이름은 "곁"(`gyeot`)으로 정했다. 저장소는 사용자가 만들고 원격 연결 · 첫 커밋까지 했다(`9199a48`).

**[설계]**
- "옆에 누가 있다"는 느낌은 셋에서 온다고 봤다 *(판단)*: 먼저 말을 건다, 답에 따라 반응한다, 지난 이야기를 기억한다.
- 셋 다 AI 없이 대본 + 기록 끼워 넣기로 할 수 있다. 그래서 1단계는 대본형이다.
- 위기 표현에 상담 전화로 이어 주는 장치는 처음부터 넣는다. 앱이 상담을 대신한다고 말하지 않는다.
