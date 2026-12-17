# sh-cs-archive 정적 사이트 이미지.
# 1단계: Next.js 정적 내보내기(output: "export")로 out/ 를 만든다.
#   빌드는 glibc 기반 node:24-slim 에서 한다. package-lock.json 이 linux-x64-gnu 네이티브 패키지(Next SWC,
#   Tailwind oxide, lightningcss)로 잡혀 있어 alpine(musl)에서는 빠질 수 있다.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# 빌드하는 동안 PC 가 느려지지 않게 코어 3개, 낮은 우선순위로 (scripts/light.sh 와 같은 까닭)
RUN taskset -c 0-2 nice -n 19 npm run build

# 2단계: nginx 가 out/ 만 서빙한다. 서버 코드는 없다.
FROM nginx:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
