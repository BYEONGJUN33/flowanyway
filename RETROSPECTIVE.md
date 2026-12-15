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

## 4. 왜 접었나 (가장 값진 교훈)

1. **내 작업 로그를 뜯어보니 수요가 없었다**: 이 서비스를 직접 만드는 동안 실행한 명령 150회(에러 23건) 중, FlowAnyway가 막아줄 수 있었던 에러는 **0건**이었다.
2. **보이지 않는 고통에는 돈을 안 낸다**: 요즘 AI는 에러가 나도 백그라운드에서 혼자 재시도해 고친 뒤 결과만 보여준다. 사용자가 고통을 못 느끼니 지갑도 열리지 않는다.
3. **빅테크 옆자리는 개인에게 불리하다**: 코딩 에러 해결, 메모리, 보안 점검 같은 개발 도구는 AI 모델과 플랫폼이 빠르게 흡수한다.

> **다음 아이템 철칙**  
> 다 만든 뒤에 실험하지 말고, 만들기 전에 **"이 서비스가 팔리려면 반드시 사실이어야 하는 가정 1줄"**을 적은 뒤 내 기록이나 주변 사람으로 1시간 안에 먼저 확인한다.

---

## 5. 그대로 남은 내 재사용 자산 (`reusable-kit` 폴더에 정리 완료)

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

## 6. 나의 다음 행보

1. **하던 것 먼저 끝내기**: 제작 중이던 **채팅 Recap 서비스 마무리 + 이번에 배운 GEO 적용** (포트폴리오 완성 및 필요 시 GEO 세팅 외주 수익화).
2. **문제 탐색 습관 유지**: Reddit, X(트위터) 등 글로벌 커뮤니티에서 사람들이 실제로 겪는 불편함과 유행 계속 수집.
3. **재미·바이럴 서비스 도전**: 빅테크가 흡수하지 못하고 사람들의 반응(공유·캡처)이 하루 만에 눈에 보이는 가벼운 바이럴 웹 서비스 실험.
