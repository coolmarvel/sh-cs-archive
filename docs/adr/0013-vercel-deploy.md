---
title: ADR-0013 Vercel 운영 배포와 Git 자동 배포
created: 2026-12-16
status: accepted
---

# ADR-0013: 운영은 Vercel 정적 배포, main 푸시가 곧 운영 배포다

## 상태

Accepted (2026-12-16, 사용자 지시: "vercel에 배포해줄래? ... 다음부터는 일단 커밋이랑 푸시만 하면 좋겠는데")

## 맥락

- 사이트는 서버 기능 없는 정적 내보내기(`output: "export"`, ADR-0002)라 `out/` 만 있으면 어디서든 열린다. 지금까지는 로컬 Docker(nginx, 8084)로만 열었다.
- 사용자의 다른 정적 프로젝트인 sh-design-system 과 sh-web-editor 가 Vercel 에 있고, 같은 틀을 쓴다: `vercel.json` 에 `framework: null` 과 빌드, 출력 폴더, 보안 머리글, 루트 기준 `.vercelignore`, `deploy:site` 스크립트, 사용자가 한 번 로그인하고 에이전트가 `vercel link --yes --project <이름>`.
- 사용자는 이번만 직접 운영 배포를 하고, 다음부터는 커밋과 푸시만 하기를 바랐다. Vercel 은 GitHub 저장소를 프로젝트에 연결하면 기본 브랜치에 푸시할 때마다 운영 배포를, 다른 브랜치와 PR 에는 미리보기 배포를 만든다(Vercel 문서 Git 연동).

## 결정

1. Vercel 프로젝트 `sh-cs-archive`, 운영 주소 https://sh-cs-archive.vercel.app . GitHub 저장소 `coolmarvel/sh-cs-archive` 를 연결해 main 푸시마다 Vercel 이 원격으로 빌드해 운영에 올린다.
2. `vercel.json`: `framework: null`, `npm ci --no-audit --no-fund`, `npm run build`, 출력 `out`, `trailingSlash: true`(nginx 의 끝 슬래시 넘김과 같음, 확장자 있는 파일은 넘기지 않음), 모든 경로에 `X-Content-Type-Options: nosniff` 와 `Referrer-Policy: strict-origin-when-cross-origin`, `/_next/static/` 에 1년 immutable 캐시(nginx 와 같음. **2026-12-29 에 뺐다**: Vercel 은 404 에도 붙여서 없던 파일이 1년 기억된다, ADR-0020. v2.0.0 부터는 Next 가 해시 파일을 모은 폴더에 Vercel 이 스스로 붙인다, ADR-0023). 404 는 `out/404.html` 을 Vercel 이 자동으로 쓴다.
3. `package.json` 의 `engines.node` 를 `24.x` 로 고정한다. `>=24` 는 Vercel 에서 가장 새 주 버전인 26.x 로 빌드되어 Docker 의 node:24-slim 과 달라진다.
4. `.vercelignore` 는 `.dockerignore` 와 같은 범위를 모두 `/` 루트 기준으로 적는다. `.vercel/` 는 git 에서 뺀다. `vercel link` 가 `.gitignore` 끝에 덧붙인 `.vercel`, `.env*` 는 되돌린다(`.env*` 가 `!.env.example` 예외를 덮는다).
5. 에이전트의 평소 흐름은 바뀌지 않는다: 검증 통과 뒤 커밋, 푸시. 푸시가 곧 운영 배포이므로 검증을 통과하지 않은 커밋은 푸시하지 않는다는 규칙이 운영 품질을 지킨다. `npm run deploy:site` 는 CLI 의 `deploy --prod` 로, Git 연동이 막혔을 때의 예비 경로다.

## 근거

- 다른 프로젝트와 같은 틀이라 사용자가 한 가지 방식만 알면 된다. `framework: null` 로 두면 Vercel 의 Next.js 전용 처리 없이 Docker 와 같은 `out/` 이 그대로 나간다.
- Git 연동은 따로 CI 설정 파일 없이 푸시만으로 배포된다. 다만 Vercel 은 빌드만 하고 Vitest, Playwright 는 돌리지 않는다. 시험은 지금처럼 푸시 전에 로컬에서 `npm run verify` 로, 화면이 바뀌면 `verify:full` 로 돌린다.

## 결과

- CLI 로 한 첫 운영 배포를 밖에서 확인: 홈과 두 언어 레슨 200, `/learn/os` 는 308 로 `/learn/os/`, 없는 주소 404(`404 | sh-cs-archive`), `server: Vercel`, nosniff, Referrer-Policy, HSTS, 정적 파일 immutable 캐시. `E2E_BASE_URL` 을 운영 주소로 두고 e2e 일부, 곧 TCP 와 복제 재생기, 모든 페이지 스크롤 검사를 돌려 8 통과.
- Vercel 대시보드의 배포 목록에는 지금 운영에 걸린 배포와 지난 운영 배포, 미리보기 배포가 쌓인다. 지난 배포를 지우면 그 배포로 즉시 되돌리기, 곧 Instant Rollback 을 못 할 뿐 운영에는 영향이 없다. Hobby 는 바로 앞 운영 배포로만 되돌릴 수 있다.
- 사용자 도메인(2026-12-16 추가): 사용자가 Lightsail DNS 에 CNAME 을 더해 https://sh-cs-archive.coolmarvel.com 으로 연다. 인증서는 Vercel 이 발급했고, vercel.app 주소와 같은 배포를 가리킨다.
