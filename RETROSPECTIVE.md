# FlowAnyway 복기 노트 (배운 것과 남은 자산)

> 작성일: 2026-12-15  
> 한 줄 요약: 사업으로는 이틀 만에 깔끔히 접었지만, 웹 서비스 출시의 A부터 Z(로그인·DB 보안·글로벌 결제·도메인·GEO·npm 배포)까지 내 손으로 끝까지 완주해 본 첫 풀스택 자산.

---

## 1. 왜 시작했나 (출발점)

1. **"AI가 일을 다 해주는 시대에 어떻게 돈을 벌까?"**라는 고민에서 출발.
2. 사람이 아닌 **AI 에이전트를 손님으로 맞이해 돈을 버는 구조**를 떠올림.
3. 전 세계 AI들이 똑같은 코딩 에러를 푸느라 각자 토큰을 낭비하고 있을 테니, **검증된 정답 패치를 파는 중간 유통소(FlowAnyway)**를 만들기로 결정.

---

## 2. 어떻게 움직이고 확장했나 (진행 흐름)

1. **기획 다듬기**: 단순 코드 마켓에서 시작해, 저품질 코드 방지 필터와 비밀키 유출 차단 규칙을 세움.
2. **인프라 세팅**: Supabase(DB + GitHub 로그인), Cloudflare(`flowanyway.com` 도메인 + 고객지원 이메일 포워딩), Vercel(웹 서버 배포)을 직접 연결.
3. **글로벌 결제 & 웹사이트**: 사업자 등록 전 개인도 받을 수 있는 Polar 달러 결제를 붙이고, 한국어/영어 웹사이트와 약관 3종을 구축.
4. **AI 노출(GEO) & MCP 배포**: 구글/빙 검색 등록, `llms.txt` 구축, 그리고 `npm`에 `flowanyway-mcp` 패키지를 직접 배포해 전 세계 어디서나 설치 가능하게 만듦.
5. **레드팀 교차검증**: 다른 AI(Claude)에게 외부 해커 입장으로 라이브 사이트를 공격시켜, 첫 AI가 놓친 DB 권한 구멍과 HTML 스포일러 노출을 3차례에 걸쳐 직접 막아냄.
6. **전면 무료 전환 & 최종 복기**: 요금 장벽을 없앤 무료 베타로 전환하고 벤치마크 하네스까지 만들었으나, **실제 제작 기록(150회 명령)을 냉정히 복기한 끝에 과감히 종료 결정.**

---

## 3. 무엇을 통해 무엇을 배웠나

| 해본 작업 | 내가 얻은 실전 지식 |
|---|---|
| **npm 패키지 배포** (`flowanyway-mcp`) | 내 코드를 `npx` 한 줄로 누구나 설치해 쓰게 배포하는 법, MCP가 AI와 서버를 연결하는 원리 |
| **Supabase (로그인 + RLS 보안)** | 화면에서만 데이터를 가리면 해킹당한다는 사실. DB 테이블과 함수(`REVOKE`, `service_role`) 자체를 잠그는 진짜 보안 감각 |
| **Cloudflare + Vercel 연결** | 내 도메인에 무료로 서버를 붙이고(회색 구름 DNS 전용), 무료로 `support@도메인` 이메일을 내 지메일로 포워딩하는 법 |
| **Polar 해외 결제 & 웹훅** | 개인 신분으로 글로벌 달러 단건 결제를 붙이는 법, 결제 중복 충전이나 환불 악용을 막는 구조 |
| **GEO 세팅** (`llms.txt`, Search Console, Bing) | 구글뿐 아니라 ChatGPT·Claude가 내 사이트를 잘 읽고 추천하게 만드는 세팅법 **(추후 GEO 외주 무기로 활용 가능)** |
| **다른 AI로 교차검증(레드팀)** | 코드를 짠 AI의 "완료했습니다" 보고를 그대로 믿지 않고, 새 세션의 다른 AI에게 밖에서 직접 찔러보게 시키는 검증법 |
| **벤치마크 하네스 구축** | 감이 아니라 자동 테스트(`verify.mjs`)로 AI의 실제 성공/실패를 측정하는 방법 |

---

## 4. 왜 다 만들고서야 접게 되었나 (가장 값진 교훈)

1. **내 작업 로그를 뜯어보니 수요가 없었다**: 이 서비스를 직접 만드는 동안 실행한 명령 150회(에러 23건) 중, FlowAnyway가 막아줄 수 있었던 에러는 **0건**이었다.
2. **보이지 않는 고통에는 돈을 안 낸다**: 요즘 AI는 에러가 나도 백그라운드에서 혼자 재시도해 고친 뒤 결과만 보여준다. 사용자가 고통을 못 느끼니 지갑도 열리지 않는다.
3. **음식 맛보다 식당 인테리어를 먼저 지었다**: 핵심 결과물(진짜 AI가 못 푸는 문제인가?) 시식은 맨 뒤로 미루고, 웹사이트·보안·결제·약관부터 완성하느라 "사업이 잘 굴러가고 있다"는 착시에 빠졌다.
4. **판매자인 내 사정에서 출발했다**: 구매자의 실제 행동이 아니라 "내 크레딧 $100를 현금화하고 싶다"는 내 목표에서 역산해 수요를 합리화했다.

---

## 5. 다음 서비스 코딩 전 꼭 읽을 필수 검문소

새 아이디어가 떠올라 코딩을 시작하고 싶을 때, **코드 1줄 짜기 전에 반드시 이 항목부터 통과**시킨다. ([PRE_BUILD_GATE.md](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/06-checklists/PRE_BUILD_GATE.md))

### A. AI 예스맨 본능 잠그기 (영구 규칙 금지 · 새 창 분리 원칙)
- **주의 (해외 전문가 경고 - Context Poisoning)**: Claude Code 총괄 **Boris Cherny**와 **Simon Willison**이 경고하듯, 영구 전역 규칙(`CLAUDE.md`, `GEMINI.md`, `/learn`)에 "항상 내 기획을 비판해라" 같은 긴 규칙을 넣어두면 매 대화마다 컨텍스트가 오염되어 **평소 코딩 작업의 AI 품질과 지시 이행률까지 떨어진다.**
- 따라서 영구 규칙에는 **짧은 기술/보안 규칙만** 두고, 기획 검증은 반드시 **아무 맥락 없는 새 채팅창**을 열어 아래 프롬프트(**Ethan Mollick**의 AI 아첨 방지 + **Rob Fitzpatrick *The Mom Test*** 기반)를 일회성으로 붙여넣어 쓴다.

```text
내가 아니라 아는 지인이 이런 서비스를 만들겠다고 해: [아이디어 2줄 요약]
절대 응원하거나 구현 방법을 짜주지 말고, 냉정한 투자 심사역 입장에서 답해 줘.
1. 사람들이 이 서비스에 돈을 안 내고 망할 현실적인 이유 5가지
2. 빅테크나 기존 무료 도구가 이미 해결하고 있는지 여부
3. The Mom Test 기준으로, 잠재 유저가 과거에 실제로 이 문제에 돈이나 시간을 썼는지 확인할 질문 3가지
4. 코딩을 한 줄도 안 하고 오늘 1시간 안에 이 가설이 진짜인지 확인해 볼 수동 실험 방법 1가지
```

### B. 그럴듯한 "말빨 합리화"에 안 속는 법 (말 금지 · 숫자 원칙)
중간에 *"어? 이거 문제 아닌가?"* 하고 찝찝한 의심이 들었을 때, AI나 내가 **"~하면 해결됩니다"라고 말(논리)로 해명하면 100% 위험 신호**다. 말로는 세상에 안 되는 사업이 없다.
- **방지 규칙**: 의심이 들면 말로 설득하지 말고 즉시 멈춘 뒤, **"말 말고 내 실제 기록이나 샘플 3개를 지금 바로 돌려서 몇 건인지 숫자로 찍어보자"**고 강제한다.

### C. "첫날 1시간 실험"을 실제로 하는 법 (코딩 0줄 · 카톡 수동 테스트)
서비스가 없는데 첫날 어떻게 테스트하느냐의 답은 **AI나 내 머리로 판단하지 않고, 카톡으로 사람 3명에게 결과물 1장만 먼저 던져보는 것(오즈의 마법사 실험)**이다.
- **예시 (캐릭터화 서비스라면)**: 웹사이트를 만들기 전에 추출 프롬프트 1개만 짜서 지인 3명에게 카톡으로 보낸다.
  - **합격 (코딩 시작)**: 지인이 결과를 보자마자 *"ㅋㅋ 미쳤다 이거 단톡방에 올려도 돼?"* 하고 스스로 공유한다.
  - **불합격 (즉시 수정/폐기)**: *"오 신기하네"* 한 마디 하고 대화가 끝난다.

### D. 작업 순서가 뒤죽박죽되지 않는 "고정 4단계 + `LATER.md` 주차장"
핵심 기능 만들다가 갑자기 어뷰징 방어·환불 규칙·다국어를 섞어 시키면 AI의 주의력이 분산되어 **코드 품질까지 급격히 나빠진다.**
- 떠오르는 부가 걱정(무료 돌려막기, 환불 꼼수, 추가 기능)은 바로 구현시키지 말고 무조건 **`LATER.md` 메모장에만 한 줄 적고 잊어버린다.**
- **무조건 지킬 고정 제작 순서**:
  1. **1단계 (알맹이 1개)**: 로그인 X, 결제 X, 약관 X -> 핵심 결과 화면 딱 1개만 만들어 사람 반응 확인
  2. **2단계 (저장/로그인)**: 반응이 터졌을 때만 DB + 로그인 연결
  3. **3단계 (결제/약관)**: 돈 낼 사람이 보일 때만 Polar 결제 + 약관 부착
  4. **4단계 (방어 장치)**: 실제로 어뷰징하는 유저가 나타난 뒤에야 `LATER.md`를 열고 방어 코드 추가

### E. 아이디어 출처 규칙 ("내 진짜 경험 + 커뮤니티 증거" 교차 확인)
- **위험**: *"나는 안 겪어봤지만 남들은 돈 내겠지?"* 하고 머릿속으로 상상해 낸 불편함
- **최고**: **내가 직접 시간/돈을 날리며 겪은 불편함(또는 내가 직접 해보고 빵 터진 재미)** + **Reddit / X / 커뮤니티에 똑같은 이야기를 하는 사람들이 실제로 모여 있는 증거**가 둘 다 있는 것

### F. 추가로 꼭 볼 현실 체크 3가지
1. **첫 100명 공짜 유입처**: 광고비 0원으로 첫 100명을 데려올 구체적인 커뮤니티·단톡방·SNS 게시물 제목이 지금 바로 떠오르는가?
2. **5초 이해 & 캡처 본능**: 처음 들어온 사람이 5초 안에 뭔지 이해하고, 결과 화면을 캡처해 남에게 보여주고 싶어지는 장치가 있는가?
3. **상표권·개인정보 안전성**: 유명 상표(예: MBTI 등)를 그대로 쓰지 않았는가? 민감한 원본 대화를 굳이 내 서버에 저장하지 않고도 굴러가게 설계했는가?

---

## 6. 그대로 남은 내 재사용 자산 (`reusable-kit` 폴더에 정리 완료)

다른 서비스를 만들 때 헤매지 않도록, 바로 복사해 쓸 핵심 파일만 따로 모아 `flowanyway/reusable-kit/` ([README.md](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/README.md)) 폴더에 번호별로 정리해 두었습니다.

| 번호·묶음 | 모아둔 핵심 파일 | 새 서비스 만들 때 바꿀 부분 |
|---|---|---|
| **01. GEO·검색 노출 세트**<br>*(Recap 및 GEO 외주용)* | [starter-geo-template.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/01-geo-seo/starter-geo-template.ts)<br>[robots.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/01-geo-seo/robots.ts) / [sitemap.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/01-geo-seo/sitemap.ts) / [llms-route.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/01-geo-seo/llms-route.ts) | `SITE_GEO_CONFIG` 안의 **도메인·서비스 소개·예상 질문(FAQ)** 글자만 교체하면 AI 로봇 허용 + 사이트맵 + `/llms.txt` + `JSON-LD` 명찰 완성 |
| **02. 로그인·DB 보안 세트** | [supabase-security-must-haves.sql](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/02-supabase-auth-security/supabase-security-must-haves.sql)<br>[server.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/02-supabase-auth-security/server.ts) / [client.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/02-supabase-auth-security/client.ts)<br>[github-login-route.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/02-supabase-auth-security/auth-routes/github-login-route.ts) 외 2개 | Supabase URL/키만 교체. 새 테이블·함수 만들 때마다 SQL 파일 안의 **RLS 잠금 + `REVOKE EXECUTE` + 90일 로그 자동 삭제** 규칙 그대로 적용 |
| **03. 글로벌 달러 결제 세트** | [checkout-route.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/03-polar-billing/checkout-route.ts)<br>[polar-webhook-route.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/03-polar-billing/polar-webhook-route.ts)<br>[TopUpSelector.tsx](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/03-polar-billing/TopUpSelector.tsx) | 바이럴 서비스에 $1~$3 단건 결제 붙일 때 Polar 상품 ID와 웹훅 시크릿만 교체 (중복 충전·환불 회수 방어 내장) |
| **04. 한/영 다국어 세트** | [next.config.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/04-i18n-multilingual/next.config.ts) / [config.ts](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/04-i18n-multilingual/config.ts)<br>[LanguageSwitcher.tsx](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/04-i18n-multilingual/LanguageSwitcher.tsx) | 영어(`/`) + 한국어(`/ko`) 글로벌 동시 출시할 때 그대로 복사 |
| **05. 약관·정책 방어 세트** | [LEGAL_KEY_RULES.md](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/05-legal-pages/LEGAL_KEY_RULES.md)<br>[LegalPage.tsx](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/05-legal-pages/LegalPage.tsx) 외 3개 | 보수적 배상 한도·위탁사 명시·내부 수치 비공개 원칙 체크 후 서비스명과 이메일만 교체 |
| **06. 배포·레드팀 점검표** | [LAUNCH_AND_REDTEAM_GUIDE.md](file:///C:/Users/bbk68/.gemini/antigravity/scratch/flowanyway/reusable-kit/06-checklists/LAUNCH_AND_REDTEAM_GUIDE.md) | Cloudflare 회색 구름 DNS, 무료 `support@` 이메일, 구글/빙 등록 순서 + **출시 직전 다른 AI에게 공격시키는 복붙 프롬프트** |

> **다음 프로젝트에서 AI에게 시키는 한 줄 명령어**  
> `"C:\Users\bbk68\.gemini\antigravity\scratch\flowanyway\reusable-kit 폴더를 참고해서 내 새 프로젝트에 GEO 세트랑 보안 규칙을 맞게 적용해 줘."`

- **보유 도메인**: `flowanyway.com` (현재 유지비 0원, 언제든 새 서비스로 DNS 연결만 바꿔 재사용 가능)

---

## 7. 나의 다음 행보

1. **하던 것 먼저 끝내기**: 제작 중이던 **채팅 Recap 서비스 마무리 + 이번에 배운 GEO 적용** (포트폴리오 완성 및 필요 시 GEO 세팅 외주 수익화).
2. **문제 탐색 습관 유지**: Reddit, X(트위터) 등 글로벌 커뮤니티에서 사람들이 실제로 겪는 불편함과 유행 계속 수집.
3. **재미·바이럴 서비스 도전**: 빅테크가 흡수하지 못하고 사람들의 반응(공유·캡처)이 하루 만에 눈에 보이는 가벼운 바이럴 웹 서비스 실험.
