# 곁 (gyeot)

> 지친 하루 끝에, 당신의 마음 속 깊은 곳의 이야기를 곁에서 들어줄게요

곁은 하루를 털어놓는 모바일 앱이다. 캐릭터가 먼저 오늘 어땠는지 묻는다. 사용자가 답하면 캐릭터는 그 이야기를 기억했다가 다음에 다시 꺼낸다. 혼자 벽에 쓰는 일기가 아니라, 누가 옆에서 들어 주는 느낌을 목표로 한다.

- 대상: 청년
- 기록은 폰 안에만 암호화해 저장한다. 서버로 보내지 않는다.
- 1단계는 Android다.

## 지금 상태

개발 중이다(M0 · 기틀). 아직 설치해 쓸 수 있는 판이 없다. 단계와 진행 상황은 [docs/PLAN.md](docs/PLAN.md).

## 이 앱이 아닌 것

곁은 상담이나 치료를 대신하지 않는다. 지금 많이 힘들다면 전문 상담을 받을 수 있다.

- **자살예방상담전화 109** — 24시간, 비밀 보장(보건복지부)
- **정신건강상담전화 1577-0199** — 24시간
- 위급하면 **119**

번호는 2026-12-16 정책브리핑(korea.kr)으로 확인했다.

## 스택

React Native + Expo(SDK 58), 기록은 SQLCipher로 암호화한 SQLite. 왜 이걸 골랐는지는 [docs/decisions/0001](docs/decisions/0001-react-native-expo.md).

## 실행

Expo Go가 아니라 개발 빌드(development build)로 돌린다. SQLCipher가 Expo Go에서 안 되기 때문이다. Windows · Android 폰(USB 디버깅 허용) 기준이다.

```powershell
npm install
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"   # 이 터미널에서만 JDK 21
npx expo prebuild --platform android                              # android/ 생성 (커밋하지 않는다)
```

`android\local.properties`에 CMake 3.31.6을 지정한다(Windows 긴 경로 오류 방지).

```properties
cmake.dir=C\:\\Users\\Windows\\AppData\\Local\\Android\\Sdk\\cmake\\3.31.6
```

```powershell
npx expo run:android          # 빌드 · 폰 설치 · Metro 시작 (첫 빌드 약 6분)
```

폰이 PC와 다른 망(LTE 등)이면 USB로 Metro를 잇는다. JS만 바꿨을 때도 이 방법으로 다시 띄우면 된다.

```powershell
adb reverse tcp:8081 tcp:8081
npx expo start --localhost    # 뜨면 a
```

## 문서

| 무엇 | 어디 |
|---|---|
| 목표 · 범위 · 단계 · 진행 상황 | [docs/PLAN.md](docs/PLAN.md) |
| 겪은 일 · 지금 어디까지 | [docs/DEVLOG.md](docs/DEVLOG.md) |
| 왜 이렇게 정했나 | [docs/decisions/](docs/decisions/README.md) |
