---
title: ADR-0018 윈도우에서 Docker 와 WSL 없이 검사하기
created: 2026-12-26
updated: 2026-12-29
status: accepted
---

# ADR-0018: 윈도우에서 Docker 와 WSL 없이 검사하기

> 2026-12-29 부터 이 PC 에서는 작업 컨테이너 안에서 돌린다(ADR-0021). 아래는 Docker 가 없는 PC 에서 쓰는 방법으로 남는다.

## 배경

2026-12-24 에 PC 를 포맷하면서 개발 환경이 WSL 에서 윈도우(`D:\develop`, Git Bash)로 바뀌었다. 사용자 지시(2026-12-26): "wsl에서 실행되던 거 윈도우용으로 바꿀 수 있으면 바꿔줘. 그치만 우리 서버가 또 ubuntu(lightsail)이니까 그것도 고려해서 진행해주고."

걸린 것은 셋이다.

1. `scripts/light.sh` 가 `systemd-run`, `taskset`, `nice` 를 쓴다. 윈도우에는 없다.
2. `package.json` 의 `E2E_SCOPE=changed playwright test` 같은 줄은 윈도우 npm 의 기본 셸(`cmd.exe`)이 읽지 못한다.
3. e2e 가 보는 http://localhost:8084 는 Docker 컨테이너다. Docker Desktop 의 엔진은 WSL2 나 Hyper-V 가 있어야 켜진다.

## 결정

같은 명령이 리눅스와 윈도우 양쪽에서 돌게 한다. 윈도우 전용 명령을 따로 만들지 않는다.

1. `scripts/light.sh` 는 Git Bash 이면 이 셸의 코어를 3개로, 우선순위를 유휴로 낮춘 다음 명령을 돌린다. 코어 셋은 논리 프로세서 0 ~ 3번과 5번이다(아래 결과). 자식 프로세스가 둘 다 물려받는다. 이때 npm 이 스크립트를 이 bash 로 돌리게 `npm_config_script_shell` 도 넘긴다. 리눅스 쪽 줄은 그대로다.
2. `npm run serve:out`(`scripts/serve-out.mjs`)을 더한다. 빌드한 `out/` 을 같은 주소 http://localhost:8084 에 띄우는 Node 표준 모듈만 쓴 작은 서버이고, 응답 규칙은 `deploy/nginx.conf` 와 같다(파일, 끝 슬래시로 보내기, `.html`, `404.html`, 산출물 캐시 머리글).
3. Docker 가 켜져 있으면 전처럼 `npm run docker:up` 을 쓴다. 꺼져 있으면 `npm run serve:out` 으로 대신하고, session-log 의 검증 줄에 **Docker 는 돌리지 않았다**고 적는다.

## 결과

- e2e 는 주소만 보므로 시험과 설정을 고치지 않았다.
- 운영은 Vercel 이 리눅스에서 빌드하므로 이 결정과 상관없다. `deploy/web.Dockerfile` 과 `deploy/nginx.conf` 도 그대로다.
- 윈도우에서 빌드한 `out/` 은 화면을 미리 읽는 파일의 이름이 다르다. Next 16.5 의 내보내기가 역슬래시 경로를 점으로 바꾸지 못해 `__next.a.b.txt` 를 `__next.a/b.txt` 로 쓴다. `serve-out.mjs` 가 두 자리를 모두 찾아본다. 리눅스에서 빌드하는 운영과 Docker 에는 없는 일이다. **윈도우에서 만든 `out/` 을 다른 서버에 그대로 올리지 않는다.**
- `deploy/nginx.conf` 의 규칙을 바꾸면 `scripts/serve-out.mjs` 도 함께 바꾼다.
- 처음에는 논리 프로세서 0, 1, 2번을 주었는데 개발 PC(i5-14400)에서는 두 번호가 코어 하나라 실제로는 코어 둘이었다. 2026-12-28 에 0 ~ 3번과 5번(P 코어 셋)으로 바꿨다. 전체 e2e 의 같은 시험 495건을 견주어 걸린 시간의 합이 1.16배(가운데 값으로는 1.28배) 빨라졌다. 5번의 짝인 4번은 다른 프로그램 몫으로 비운다. **E 코어(12 ~ 15번)는 넣지 않는다**: 하나를 넣어 보니 윈도우 10 이 우선순위가 유휴인 일을 그 코어 하나에 몰아넣어 같은 시험이 세 배쯤 느려졌다. 논리 프로세서가 16개보다 적은 PC 에서는 전처럼 0, 1, 2번을 쓴다.
- 윈도우의 `light.sh` 는 메모리 상한을 걸지 못한다. 메모리가 모자라면 무거운 명령을 미룬다.

## 버린 안

- `python -m http.server` 로 띄우기: `404.html` 과 `.html` 찾기가 없어 없는 주소의 화면이 nginx 와 다르다.
- `cross-env` 같은 의존성 더하기: 셸을 bash 로 맞추면 필요 없다.
