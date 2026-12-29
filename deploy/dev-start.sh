#!/bin/bash
# 작업 컨테이너가 켜질 때 하는 일: 의존성을 맞추고, 빌드한 out/ 을 8084 에 띄운다 (ADR-0021).
set -euo pipefail

# 의존성이 바뀌었을 때만 다시 설치한다. 버전 숫자만 바뀐 것은 치지 않는다
want="$(node -e '
  const { packages } = require("./package-lock.json");
  delete packages[""].version;
  console.log(require("node:crypto").createHash("sha256").update(JSON.stringify(packages)).digest("hex"));
')"
if [ "$(cat node_modules/.installed 2>/dev/null || true)" != "$want" ]; then
  npm ci --no-audit --no-fund
  echo "$want" > node_modules/.installed
fi
echo "준비됨: $(node -v)"

# 처음에는 out/ 이 없다. 첫 빌드가 끝나면 띄운다. 그 뒤의 빌드는 새로 고치면 바로 보인다
until [ -f "${SITE_DIR:-out}/index.html" ]; do sleep 2; done
exec node scripts/serve-out.mjs
