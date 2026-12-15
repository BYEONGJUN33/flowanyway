# 새 서비스 배포 & 외부 AI 레드팀 점검 체크리스트

새 웹 서비스를 다 만든 뒤 출시 직전에 위에서 아래로 체크만 하면 되는 1장 요약본입니다.

---

## 1. 도메인 & 무료 고객지원 이메일 (Cloudflare + Vercel)

1. **Vercel에 프로젝트 연결 후 도메인 추가**
2. **Cloudflare DNS 설정**:
   - Vercel이 알려주는 `A` 레코드(`@`) 또는 `CNAME` 입력
   - **핵심**: 프록시 구름을 **회색(DNS 전용)**으로 꺼야 Vercel SSL 인증서가 꼬이지 않고 바로 발급됨
   - 안 쓰는 중복 Vercel 프로젝트는 즉시 삭제
3. **무료 고객지원 이메일 (`support@내도메인.com`)**:
   - Cloudflare `이메일 -> 이메일 라우팅`에서 `support@내도메인.com`을 내 개인 지메일로 포워딩 (약관·결제 문의처 해결, 비용 0원)

---

## 2. 검색엔진 & AI 노출 등록 (GEO 기본 세트)

1. 배포 후 브라우저에서 아래 3개 주소가 잘 열리는지 확인:
   - `https://내도메인/robots.txt` (`GPTBot`, `ClaudeBot`, `PerplexityBot` 허용 확인)
   - `https://내도메인/sitemap.xml`
   - `https://내도메인/llms.txt`
2. **Google Search Console**:
   - `도메인` 방식으로 등록 -> Cloudflare DNS 인증(1분 컷) -> `Sitemaps` 메뉴에 `sitemap.xml` 제출
3. **Bing Webmaster Tools** *(ChatGPT 검색이 빙 인덱스를 많이 참고함)*:
   - 가입 후 `Google Search Console에서 가져오기` 버튼 1번 클릭하면 자동 연동 끝

---

## 3. 출시 직전 "다른 AI 레드팀 교차검증" 복붙 프롬프트

코드를 짠 AI의 *"보안 점검 통과했습니다"* 보고는 절대 그대로 믿지 말고, **아무 맥락 없는 새 AI 채팅창**을 열어 아래 문장을 붙여넣어 공격시켜 봅니다.

```text
내가 새로 배포한 웹 서비스 주소는 https://내도메인 이야.
코드를 작성한 AI의 말을 믿지 말고, 외부 익명 공격자 입장에서 실제 라이브 사이트를 확인해 줘.

1. 브라우저 번들이나 페이지 원본 HTML 소스(RSC payload 포함)에 비밀키나 숨겨야 할 내부 데이터가 실려 나가는지 확인해 줘.
2. 공개된 Supabase anon 키로 DB 테이블이나 RPC 함수를 직접 호출했을 때 읽히거나 실행되는 구멍이 있는지 확인해 줘.
3. API 엔드포인트에 과도한 요청(rate limit 우회)이나 잘못된 입력을 보냈을 때 뚫리는 곳이 있는지 확인해 줘.
4. 약관/개인정보처리방침에 실제 수집 항목, 보관 기간, 위탁사(Vercel, Supabase, Polar 등)가 빠진 게 없는지 봐 줘.
```
