# 복습 (Bokseup)

Expo와 React Native로 만든 오프라인 한국어 단어 복습 앱입니다. 간격 반복(spaced repetition)으로
외운 단어를 잊어버리기 전에 다시 보여 줍니다.

서울에 살면서 서강대학교에서 한국어를 공부하고 있습니다. 매일 단어를 복습하려고, 그리고
React Native 앱을 처음부터 끝까지 직접 만들어 보려고 이 앱을 만들었습니다.

[English README](README.md)

<p>
  <img src="docs/screenshots/decks.jpg" width="200" alt="단어장 목록" />
  <img src="docs/screenshots/review-back.jpg" width="200" alt="복습 카드와 네 개의 답 버튼" />
  <img src="docs/screenshots/typing.jpg" width="200" alt="틀린 모음을 알려 주는 받아쓰기" />
  <img src="docs/screenshots/stats-dark.jpg" width="200" alt="다크 모드 통계" />
</p>

## 기능

- **간격 반복**: Anki에도 들어 있는 FSRS 알고리즘을 씁니다. 답(다시, 어려움, 좋음, 쉬움)에 따라
  다음 복습 날짜가 정해지고, 버튼마다 언제 다시 나오는지 보여 줍니다.
- **카드 뒤집기**와 좌우로 밀어서 답하기
- **받아쓰기**: 초성, 중성, 받침 단위로 틀린 곳을 알려 줍니다. 학교를 학고로 쓰면 모음이
  ㅗ가 아니라 ㅛ라고 알려 줍니다.
- **발음 듣기** (휴대폰 음성 합성)
- **오프라인**: 모든 데이터는 휴대폰의 SQLite에 저장됩니다. 추가 단어장은 한 번만 받으면 됩니다.
- **내 단어 추가**, 통계와 연속 학습일, 매일 알림
- **한국어, 영어, 프랑스어** 화면, 라이트와 다크 모드, 스크린 리더 지원

계정이 없고 개인 정보를 수집하지 않습니다.

## 기술 스택

Expo SDK 58, React Native 0.88, TypeScript, Expo Router, NativeWind, expo-sqlite와 Drizzle ORM,
Zustand와 MMKV, TanStack Query, React Hook Form과 Zod, FlashList, Reanimated와 Gesture Handler,
ts-fsrs, i18next, Sentry, Jest와 React Native Testing Library, Maestro, GitHub Actions, EAS.

각 선택의 이유는 [docs/decisions](docs/decisions)에 있습니다 (영어).

## 실행 방법

Node.js 24 이상이 필요합니다.

```bash
git clone https://github.com/mayday-sama/bokseub.git
cd bokseub
npm install
cp .env.example .env
npx expo run:ios      # 또는 npx expo run:android
```

네이티브 모듈을 쓰기 때문에 Expo Go가 아니라 개발 빌드에서 실행됩니다. 자세한 내용은
[영어 README](README.md#run-it-locally)를 참고해 주세요.

## 단어 데이터

단어 80개와 예문은 TOPIK I 수준 어휘를 바탕으로 이 프로젝트를 위해 직접 썼습니다. 로마자 표기는
국립국어원의 로마자 표기법을 따릅니다. 코드와 같은 MIT 라이선스입니다. 틀린 곳이 있으면
알려 주세요.

## 라이선스

[MIT](LICENSE)
