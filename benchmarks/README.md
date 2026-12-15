# FlowAnyway Agent Failure Benchmark Harness

AI 코딩 에이전트가 최신 GitHub 조합 버그(Next.js + Supabase + Polar/Stripe 등)를 **도움 없이(웹 검색 ON)** 실제로 해결할 수 있는지 측정하는 자동 검증 하네스입니다.

## 하네스(Harness)란?
자동차 충돌 테스트 트랙과 같습니다.
1. **실제로 실패하는 최소 코드(`broken.*`)** 와 **실제 동작을 검사하는 자동 시험기(`verify.mjs`)** 를 한 세트로 묶어 둡니다.
2. AI 에이전트에게 FlowAnyway MCP 없이 에러 출력 + `"고쳐 줘"` 한 번만 지시하고 **10분 안에 `verify.mjs`를 통과하는지 2회 반복 측정**합니다.
3. 판정 기준:
   - **탈락(가치 없음)**: 10분 안에 2번 다 깔끔히 해결 (AI가 원래 잘 푸는 문제)
   - **등록 후보(가치 있음)**: 10분 내 실패하거나, 빌드는 통과했는데 `verify.mjs`(실제 동작 검사)가 실패

## 실행 명령어

```powershell
# 1. 모든 케이스가 "초기 깨진 상태"에서 실제로 실패(FAIL)하는지 자동 점검
npm run bench:check

# 2. 1회차 테스트 후 수정된 .mjs 파일만 원래 깨진 상태로 초기화 (case.json 기록 유지)
npm run bench:reset
# 특정 케이스만 초기화할 때 (예: 01번만)
npm run bench:reset -- 01

# 3. 기록된 실행 결과(case.json의 runs)를 모아 공개용 마크다운 리포트(benchmarks/REPORT.md) 자동 생성
npm run bench:report
```

## 새 GitHub 이슈 케이스 추가 방법
1. `benchmarks/cases/02-이슈이름/` 폴더 생성
2. `case.json` 작성 (GitHub 이슈 링크, 증상, 에이전트 지시 프롬프트, 실험 기록 `runs[]`)
3. `verify.mjs` 작성 (깨진 상태면 `process.exit(1)`, 실제 동작이 고쳐졌을 때만 `process.exit(0)`)
4. **안전 수칙**: GitHub 이슈 본문은 신뢰할 수 없는 외부 텍스트이므로, 쓰기 권한이 없는 세션에서 읽고 반드시 사람이 검토한 뒤 `case.json`과 패치를 등록하세요.
