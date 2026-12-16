# 0001 · 앱 스택은 React Native + Expo

- 상태: 확정
- 날짜: 2026-12-16 (집 PC)

## 맥락

곁은 청년이 하루를 털어놓는 앱이다. 캐릭터가 먼저 묻고, 지난 기록을 기억해 대화에 꺼낸다.

스택을 고를 때 걸린 조건은 넷이다.

- 1단계는 Android다. 개발 PC가 Windows라 iOS를 여기서 빌드할 수 없다.
- 청년 대상이라 iOS는 언젠가 낼 가능성이 크다. 한국 모바일 웹 트래픽에서 iOS가 44.33%다(StatCounter 2026-11, 민간 통계).
- 목적은 "쓸 앱을 만들면서 모바일 개발 배우기"다. 사용자는 웹(React · Angular)을 해 왔다.
- 기록은 폰 안에만 둔다. 암호화 저장 · 앱 잠금 · 알림 내용 숨기기 · 화면 캡처 막기가 필요하다.

후보는 stack-research `QUICK_PICK.md` "폰"과 `stacks/mobile.md` "고를 때"에서 추렸다.

## 결정

**React Native + Expo**로 만든다.

- 이유 1: Mac 없이 iOS까지 가는 길이 공식 문서로 확인되는 스택이 이것뿐이다(EAS 클라우드 빌드 · 제출, stack-research `mobile.md` "먼저 갈리는 질문").
- 이유 2: React를 이미 안다. 새 언어 대신 모바일 개념(화면 쌓기 · 앱 생명주기 · 권한)에 공부를 쓴다 *(판단)*.
- 이유 3: 곁에 필요한 보안 기능이 모두 Expo 공식 모듈에 있다(아래 표).

**확인한 버전** (npm 레지스트리, 2026-12-16)

| 패키지 | 최신 | Expo SDK 58이 묶은 값 |
|---|---|---|
| `expo` | 58.1.3 (2026-12-12) | — |
| `react-native` | 0.89.1 (2026-12-15) | **0.88.2** |
| `react` | 19.3.1 | 19.3.0 |

- react-native는 npm 최신(0.89)이 아니라 SDK가 묶은 값(0.88.2)을 쓴다. 출처는 `expo@58.1.3`의 `bundledNativeModules.json`이다.

**곁에 필요한 기능 — Expo SDK 58 공식 모듈** (expo/expo `docs/pages/versions/v58.0.0/sdk/*.mdx`, 2026-12-16)

| 필요한 것 | 모듈 (SDK 58 값) | 문서에서 본 것 |
|---|---|---|
| 기록 암호화 | `expo-sqlite` ~58.0.19 | config plugin `useSQLCipher`로 SQLCipher를 켠다. 열자마자 `PRAGMA key`를 건다 |
| 암호화 키 보관 | `expo-secure-store` ~58.0.4 | Android는 Keystore로 암호화한 SharedPreferences, iOS는 키체인 |
| 앱 잠금 | `expo-local-authentication` ~58.0.3 | 지문 · 얼굴 인증. Android 권한 `USE_BIOMETRIC` |
| 알림에 내용 숨기기 | `expo-notifications` ~58.1.11 | Android 채널의 `lockscreenVisibility`에 `PRIVATE` · `SECRET`이 있다(타입 정의로 확인) |
| 화면 캡처 막기 | `expo-screen-capture` ~58.0.6 | `usePreventScreenCapture()` |

## 검토한 대안

| 대안 | 안 고른 이유 |
|---|---|
| Flutter | iOS에 클라우드 Mac 빌더가 따로 필요하다. Dart를 새로 배워야 한다. 캐릭터 · 독자 디자인에는 더 강해서 2순위였다 *(판단)* |
| Kotlin + Compose | Android만 된다. iOS를 내려면 다시 짜야 한다 |
| Capacitor · PWA | 웹과 너무 같아 모바일을 배우는 의미가 약하다. Capacitor 공식 Secure Storage는 2027-12-31에 지원이 끝난다 |
| .NET MAUI | 해마다 메이저를 올려야 하고 자료가 적다 |

## 감수할 것

- **Expo Go로는 못 돌린다.** SQLCipher · Face ID가 Expo Go에서 안 된다. 처음부터 개발 빌드(development build)로 간다.
- **SQLCipher가 빠진 빌드는 조용히 평문으로 저장한다.** `PRAGMA key`가 오류 없이 무시된다(공식 문서 경고). 앱 시작 때 `PRAGMA cipher_version`으로 확인하고, 없으면 저장을 막는다.
- **Android 자동 백업과 키가 어긋날 수 있다** — 사전 검증에서 발견. SecureStore 값은 백업에서 자동으로 빠진다. DB 파일만 백업되면 복원 뒤 키가 없어 못 연다. 1단계는 DB도 백업에서 뺀다. 백업 · 내보내기는 따로 설계한다 *(판단)*.
- **생체 정보가 바뀌면 `requireAuthentication` 값을 못 읽는다**(공식 문서). 그래서 DB 키에는 이 옵션을 쓰지 않는다. 잠금은 `expo-local-authentication`으로 앱 입구에서 건다 *(판단)*.
- **iOS 키체인 값은 앱을 지웠다 깔아도 남을 수 있다**(공식 문서). iOS를 낼 때 첫 실행 처리를 다시 본다.
- **Windows 릴리스 빌드가 긴 경로에서 막힌다.** 기본 CMake 3.22.1의 ninja 1.10.2 때문이다. SDK Manager로 CMake 3.31.6을 받아 `local.properties`의 `cmake.dir`로 지정하면 풀린다(stack-research `mobile/app_size.md`, 2026-12-08 집 PC 겪음).
- RN은 두 달쯤마다 버전이 오른다. 빌드 · 서명은 Expo 클라우드(EAS)에 기댄다.
