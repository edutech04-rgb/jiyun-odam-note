# 🐤 세음이의 오답노트

중학교 국어, 영어, 수학, 과학, 역사 문제 사진을 업로드하면 GPT-4o가 분석하여
- 주제 해석 + 관련 단원 핵심 개념 요약
- 유사한 유형의 문제(개수 선택 가능)
- 빈칸 뚫기 10문제

를 자동으로 만들어주는 학습 도우미 앱이에요. 💛 병아리가 도와줍니다!

## Tech Stack
- **Language:** TypeScript
- **Framework:** Next.js 14 (App Router) + React 18
- **Style:** Tailwind CSS (하늘색 + 병아리 테마)
- **AI:** OpenAI GPT-4o (vision)
- **Database:** 없음 (서버 메모리만 사용)

## Project Structure
```
src/
├── app/
│   ├── page.tsx         # 메인 화면
│   ├── layout.tsx
│   ├── globals.css
│   └── api/analyze/route.ts  # GPT-4o 호출 API
├── components/          # UI 컴포넌트
│   ├── ChickMascot.tsx
│   ├── SubjectSelector.tsx
│   ├── ImageUploader.tsx
│   ├── ProblemCount.tsx
│   ├── GeneratedProblems.tsx
│   └── FillInBlanks.tsx
├── types/               # 타입 정의
└── utils/               # logger 등
```

## Commands
- `npm run dev` - 개발 서버 실행 (기본 http://localhost:3000)
- `npm run build` - 빌드
- `npm run test` - 테스트 (placeholder)

## 환경 변수
프로젝트 루트에 `.env.local` 파일을 만들고:

```
OPENAI_API_KEY=sk-...
```

## Important Notes
- 문제생성하기 버튼과 생성하는 문제 개수를 선택할 수 있어요 (3 / 5 / 7 / 10 / 15개).
- 바탕은 하늘색 그라데이션이고 둥실둥실 떠다니는 병아리가 함께 있어요.
- 과목 선택 버튼 5개: 국어 · 영어 · 수학 · 과학 · 역사.
- 업로드한 문제는 주제별 해석 + 관련 단원 핵심 개념 요약을 받아볼 수 있어요.
- 같은 주제로 빈칸 뚫기 10문제가 자동 생성돼서 채점까지 가능해요.
