# 내 서비스 재사용 스타터 키트 (Reusable Kit)

새 서비스(Recap, 바이럴 웹, GEO 외주 등)를 만들 때 처음부터 다시 짜지 않고 그대로 가져다 쓰는 검증된 부품 모음입니다.

## 폴더 구성

1. `01-geo-seo/` : AI 검색(ChatGPT, Claude, Perplexity) + 구글/빙 노출 세트
   - `starter-geo-template.ts` : 소개 글과 질문지만 바꾸면 `/llms.txt`와 `JSON-LD` 명찰을 찍어내는 범용 틀
   - `robots.ts`, `sitemap.ts`, `llms-route.ts` : 실제 Next.js 라우트 코드
2. `02-supabase-auth-security/` : 로그인 + 실전 DB 보안 세트
   - `client.ts`, `server.ts`, `auth-routes/` : GitHub 로그인 / 콜백 / 로그아웃
   - `supabase-security-must-haves.sql` : 잔액 조작 차단, RPC 익명 호출 차단, 웹훅 중복 방지, 90일 로그 자동 삭제 SQL
3. `03-polar-billing/` : 개인용 글로벌 달러 결제 세트
   - `checkout-route.ts`, `polar-webhook-route.ts`, `TopUpSelector.tsx`
4. `04-i18n-multilingual/` : 영어(`/`) + 한국어(`/ko`) 다국어 웹사이트 라우팅 세트
5. `05-legal-pages/` : 보수적 책임 한도를 적용한 이용약관·개인정보처리방침·환불정책 페이지 틀
6. `06-checklists/` : 도메인·이메일·검색엔진 등록 순서 + 출시 직전 다른 AI에게 공격시키는 레드팀 프롬프트

## 새 프로젝트에서 AI에게 시키는 한 줄 명령어 예시

```text
C:\Users\bbk68\.gemini\antigravity\scratch\flowanyway\reusable-kit 폴더 안의 코드를 참고해서,
지금 내 프로젝트에 01-geo-seo(GEO 세트)랑 02-supabase-auth-security(보안 규칙)를 서비스 주제에 맞게 적용해 줘.
```
