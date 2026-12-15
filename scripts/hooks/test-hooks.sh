#!/bin/bash
# 보호 훅 검증: Claude Code 가 보내는 것과 같은 모양의 stdin JSON 을 흘려 넣고 종료 코드를 확인한다.
# 2 = 차단, 0 = 허용. 실제 세션에서 훅이 불리는지는 이 스크립트가 아니라 Claude Code 에서 확인해야 한다.
set -uo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
PASS=0
FAIL=0

json_escape() {
  python3 -c 'import json, sys; print(json.dumps(sys.argv[1]))' "$1"
}

expect() {
  local want="$1" hook="$2" key="$3" value="$4"
  local payload
  payload="{\"tool_name\":\"test\",\"tool_input\":{\"$key\":$(json_escape "$value")}}"
  printf '%s' "$payload" | bash "$DIR/$hook" >/dev/null 2>&1
  local got=$?
  if [ "$got" -eq "$want" ]; then
    PASS=$((PASS + 1))
  else
    FAIL=$((FAIL + 1))
    echo "FAIL [$hook] 기대 $want, 실제 $got: $value"
  fi
}

# env-guard: 파일 경로
expect 2 env-guard.sh file_path "/repo/.env"
expect 2 env-guard.sh file_path "/repo/.env.local"
expect 2 env-guard.sh file_path "/repo/deploy/.env.production"
expect 0 env-guard.sh file_path "/repo/.env.example"
expect 0 env-guard.sh file_path "/repo/src/app/page.tsx"
expect 0 env-guard.sh file_path "/repo/docs/env-guide.md"
expect 0 env-guard.sh file_path "/repo/.envrc"

# git-add-guard: 넓은 staging
expect 2 git-add-guard.sh command "git add -A"
expect 2 git-add-guard.sh command "git add --all"
expect 2 git-add-guard.sh command "git add ."
expect 2 git-add-guard.sh command "git add ./"
expect 2 git-add-guard.sh command "git add -- ."
expect 2 git-add-guard.sh command "git add -Av"
expect 2 git-add-guard.sh command "git add :/"
expect 2 git-add-guard.sh command "git -C ../other add ."
expect 2 git-add-guard.sh command "cd /repo && git add -A && git commit -m wip"
expect 2 git-add-guard.sh command "npm test; git add ."
expect 2 git-add-guard.sh command "bash -c \"git add .\""
expect 2 git-add-guard.sh command "GIT_TRACE=1 git add --all"
# git-add-guard: .env staging
expect 2 git-add-guard.sh command "git add .env"
expect 2 git-add-guard.sh command "git add src/a.ts config/.env.local"
# git-add-guard: 허용
expect 0 git-add-guard.sh command "git add src/app/page.tsx docs/brief.md"
expect 0 git-add-guard.sh command "git add .env.example"
expect 0 git-add-guard.sh command "git add -u"
expect 0 git-add-guard.sh command "git status"
expect 0 git-add-guard.sh command "git commit -m \"docs: git add . 대신 파일을 지정하는 규칙\""
expect 0 git-add-guard.sh command "echo 'git add -A 는 막힌다'"
expect 0 git-add-guard.sh command "npm run verify"

# 입력이 깨졌을 때는 막지 않는다
for hook in env-guard.sh git-add-guard.sh format.sh; do
  printf 'not json' | bash "$DIR/$hook" >/dev/null 2>&1
  if [ $? -eq 0 ]; then PASS=$((PASS + 1)); else FAIL=$((FAIL + 1)); echo "FAIL [$hook] 깨진 입력에서 0 이 아님"; fi
done

echo "hooks: $PASS 통과, $FAIL 실패"
[ "$FAIL" -eq 0 ]
