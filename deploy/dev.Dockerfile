# 개발과 검사를 돌리는 작업 컨테이너 (ADR-0021).
# 소스는 담지 않는다. 실행할 때 저장소 폴더를 /repo 에 연결한다 (docker-compose.yml 의 dev).
# 태그는 package.json 의 @playwright/test 와 같은 판으로 맞춘다. 그 판의 크로미움과 git 이 함께 들어 있다.
FROM node:24-slim AS node
FROM mcr.microsoft.com/playwright:v1.66.0-noble
# Playwright 이미지의 Node 는 26 이다. 운영(Vercel)과 package.json 의 engines 에 맞춰 24 로 바꾼다
RUN rm -rf /usr/local/lib/node_modules/npm
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
# 훅 검사(scripts/hooks)가 python3 을 쓴다
RUN apt-get update && apt-get install -y --no-install-recommends python3 && rm -rf /var/lib/apt/lists/*
# 저장소 폴더의 주인이 윈도우 사용자라, 믿는 폴더로 적어 두지 않으면 git 이 멈춘다 (e2e/scope.ts 가 git 을 쓴다)
RUN git config --system --add safe.directory /repo
WORKDIR /repo
COPY deploy/dev-start.sh /usr/local/bin/dev-start
RUN chmod +x /usr/local/bin/dev-start
CMD ["dev-start"]
