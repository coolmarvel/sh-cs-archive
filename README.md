# sh-cs-archive

CS 개념(운영체제, 네트워크, 자료구조와 알고리즘, 데이터베이스)을 글, 단계별 애니메이션, 퀴즈로 공부하는 개인 학습 아카이브입니다.
로그인과 저장이 없는 정적 사이트입니다.

운영 주소: https://sh-cs-archive.coolmarvel.com

## 열기

Docker 의 작업 컨테이너로 열기(빌드와 검사도 이 안에서 돌립니다):

```bash
npm run docker:up                    # 켜기. 처음에는 이미지와 의존성을 받습니다
npm run docker:run -- npm run build  # 빌드하면 http://localhost:8084 에 보입니다
npm run docker:down
```

Docker 없이 열기:

```bash
npm install
npm run build
npm run serve:out      # http://localhost:8084, nginx 와 같은 규칙
```

개발 서버:

```bash
npm install
npm run dev            # http://localhost:3000
```

## 검증

```bash
npm run docker:run -- npm run verify:full   # 아래 명령을 작업 컨테이너 안에서 돌리기

npm run verify         # 타입 검사, 린트, 포맷 검사, 단위 테스트, 훅 검사, 정적 빌드
npm run verify:full    # verify + Playwright(데스크톱, 모바일)
```

Docker 없이 e2e 를 처음 돌릴 때는 `npx playwright install chromium` 이 필요합니다.

## 구성

- Next.js 16 App Router 정적 내보내기, MDX, TypeScript
- SVG 단계 애니메이션(CSS 전환, Web Animations), Shiki 코드 강조
- sh-design-system (classic 라이트, 맑은 고딕)
- Vitest, Playwright, Docker(작업 컨테이너, nginx 이미지)

설계 문서는 `docs/` 에 있습니다: 브리프 `docs/brief.md`, 스택 결정 `docs/adr/0002-stack.md`, 계획 `docs/plans/0001-mvp.md`.

## 라이선스

이 저장소의 코드와 글은 이성현의 개인 저작물입니다(`LICENSE`, UNLICENSED). 오픈소스가 아닙니다.
단, 다음은 저마다의 라이선스를 따릅니다.

- `.claude/skills/omd-*`: [oh-my-design](https://github.com/kwakseongjae/oh-my-design) 의 스킬, MIT(`.claude/skills/LICENSE-oh-my-design.txt`)
- 장면의 장비 그림(`src/components/stage/art.ts`): Nodo Icons, MIT(`public/licenses/nodo-icons.txt`)
- 장면의 글꼴(`src/app/fonts/`): Pretendard 와 JetBrains Mono 를 줄인 것, SIL Open Font License 1.1(`public/licenses/pretendard.txt`, `jetbrains-mono.txt`)

## 저작자

이성현 (SeongHyun Lee)

---

© 2026 이성현 (SeongHyun Lee). All rights reserved.
