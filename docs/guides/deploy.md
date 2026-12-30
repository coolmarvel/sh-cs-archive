---
title: 배포 가이드 (Vercel 운영, 로컬 작업 컨테이너)
created: 2026-12-16
updated: 2026-12-30
status: current
---

# 배포 가이드

결정과 이유는 `docs/adr/0013-vercel-deploy.md`. 이 문서는 지금 동작과 명령만 적는다.

## 운영: Vercel

- 운영 주소: https://sh-cs-archive.coolmarvel.com (Vercel 프로젝트 `sh-cs-archive`). https://sh-cs-archive.vercel.app 도 같은 배포를 연다
- 도메인: 사용자가 Lightsail DNS 에 `sh-cs-archive` CNAME 을 Vercel 이 준 `vercel-dns-017.com` 아래 이름으로 걸었다(2026-12-16). 인증서는 Vercel 이 발급하고 갱신한다. sh-web-editor 와 sh-design-system 도 같은 방식
- 설정 파일: `vercel.json`(빌드 `npm run build`, 출력 `out`, 끝 슬래시, 보안 머리글. 캐시 규칙은 두지 않는다, ADR-0020, 0023), `.vercelignore`(업로드에서 뺄 것, 모두 `/` 루트 기준), `package.json` 의 `engines.node` `24.x`

### 평소: 푸시가 곧 배포

```bash
npm run verify        # 화면, 경로, 레슨을 바꿨으면 npm run verify:full
git push origin main  # Vercel 이 이 커밋을 빌드해 운영에 올린다
```

- main 이 아닌 브랜치나 PR 을 푸시하면 미리보기 배포가 임시 주소로 생기고 운영 주소는 그대로다.
- **푸시한 뒤 배포가 성공했는지 꼭 본다.** 로컬에서 빌드와 e2e 가 통과해도 배포만 실패할 수 있다(v2.0.0, ADR-0023). 실패하면 운영 주소에는 앞 판이 그대로 남는다.
  - 상태: `gh api repos/coolmarvel/sh-cs-archive/commits/$(git rev-parse HEAD)/status -q '.state, .statuses[0].description'`. `success` 여야 한다. 푸시하고 2 ~ 3분 걸린다.
  - 실패한 까닭: 위 답에 적힌 `npx vercel inspect <배포> --logs`(로그인 필요) 또는 Vercel 대시보드의 Deployments.
- Vercel 은 빌드만 한다. Vitest, Playwright 는 돌리지 않으므로 푸시 전에 로컬 검증을 통과해야 한다.

### 예비: CLI 로 직접 운영 배포

```bash
npm run deploy:site   # npx -y vercel@latest deploy --prod, 작업 트리를 올려 원격 빌드
```

출력 끝의 `Production URL` 로 확인한다. `--prod` 없이 `npx -y vercel@latest deploy` 는 미리보기만 만든다.

### 되돌리기

- `npx -y vercel@latest rollback` 은 바로 앞 운영 배포로 되돌린다(Hobby 는 바로 앞 배포만). 다시 빌드하지 않고 몇 초 안에 바뀐다.
- 대시보드 배포 목록의 지난 배포를 지워도 운영에는 영향이 없다. 그 배포로 되돌릴 수 없게 될 뿐이다.

### 운영 확인

```bash
B=https://sh-cs-archive.coolmarvel.com
curl -s -o /dev/null -w "%{http_code}\n" $B/                 # 200
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" $B/learn/os   # 308 -> /learn/os/
curl -sI $B/ | grep -i "server\|nosniff\|referrer"            # server: Vercel
F=$(curl -s $B/ | grep -oE '/_next/static/chunks/[^"]+\.js' | head -1)
curl -sI $B$F | grep -i cache-control                              # 있는 파일: max-age=0, must-revalidate
curl -sI $B/_next/static/chunks/none.js | grep -i "^HTTP\|cache-control"   # 없는 파일: 404, max-age=0. immutable 이면 안 된다 (ADR-0020)
E2E_BASE_URL=$B npx playwright test -g "<시험 이름>"            # e2e 를 운영 주소에
```

### 쪽은 200 인데 화면이 안 뜰 때

"화면을 불러오지 못했습니다" 나 "This page couldn't load" 는 서버가 아니라 브라우저 안의 스크립트가 멈춘 것이다. `curl` 의 200 만으로 멀쩡하다고 보지 않는다.

1. 배포가 바뀌는 몇 초 동안 생긴 것이면 쪽이 저절로 다시 열린다(ADR-0020). 그대로면 새로고침, 그래도 안 되면 강력 새로고침(Ctrl+Shift+R)을 한다.
2. 강력 새로고침에서만 풀리면 브라우저가 옛 답을 기억한 것이다. 위의 캐시 머리글을 확인한다.
3. 강력 새로고침으로도 안 풀리면 코드의 오류다. 개발자 도구의 콘솔에서 첫 오류를 본다.

### 처음 한 번 (이미 함, 다시 할 때만)

1. 사용자: Vercel 계정에 GitHub 로그인이 연결되어 있어야 한다(커밋 작성자와 Vercel 계정이 맞지 않으면 배포가 Blocked).
2. 사용자: `npx vercel login`(브라우저 인증). 에이전트가 `npx -y vercel@latest whoami` 로 확인.
3. 에이전트: `npx -y vercel@latest link --yes --project sh-cs-archive`. 저장소에 GitHub 원격이 있으면 이때 Git 연동도 함께 된다. 안 되었으면 `npx -y vercel@latest git connect`.
4. `link` 가 `.gitignore` 끝에 덧붙인 `.vercel`, `.env*` 는 되돌린다(이 저장소는 `/.vercel/` 와 `.env.*` 규칙이 이미 있다). `link` 가 만든 `.env.local` 은 VERCEL_OIDC_TOKEN 을 담고 `.env.*` 로 git 에서 빠지고 `.vercelignore` 로 업로드에서도 빠진다.

## 로컬: 작업 컨테이너

```bash
npm run docker:up                          # 켜기
npm run docker:run -- npm run build        # 빌드. 끝나면 http://localhost:8084 가 새것이다
npm run docker:run -- npm run verify:full  # 전체 검증
npm run docker:down
```

빌드, 시험, 서버가 모두 이 컨테이너 안에서 돈다(ADR-0021). e2e 는 기본으로 이 주소를 본다(`E2E_BASE_URL` 기본값).

nginx 로 띄운 모습을 볼 때는 작업 컨테이너를 내리고 `docker compose --profile nginx up -d --build web` 을 쓴다. 같은 포트를 쓴다.

## 로컬: Docker 없이

```bash
npm install
npm run build
npm run serve:out     # out/ 을 http://localhost:8084 에 띄운다. 멈추려면 Ctrl+C
```

`scripts/serve-out.mjs` 는 `deploy/nginx.conf` 와 같은 규칙으로 답한다. nginx 설정을 바꾸면 이 파일도 함께 바꾼다(ADR-0018).
