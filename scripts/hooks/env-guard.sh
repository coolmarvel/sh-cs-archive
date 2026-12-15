#!/bin/bash
# PreToolUse 훅 (Edit|Write|MultiEdit|NotebookEdit): .env 와 .env.* 직접 수정을 막는다. .env.example 은 허용 (ADR-0001).
# Claude Code 는 도구 입력을 stdin JSON 으로 넘긴다: {"tool_name": "...", "tool_input": {"file_path": "..."}}
# 종료 코드 2 는 도구 호출을 막고 stderr 를 에이전트에게 보여 준다. 입력을 읽지 못하면 막지 않는다(0).
set -uo pipefail

INPUT=$(cat)

read -r -d '' PY <<'PYEOF'
import json, os, sys
try:
    data = json.loads(sys.stdin.read() or "{}")
except ValueError:
    sys.exit(0)
tool_input = data.get("tool_input") or {}
path = tool_input.get("file_path") or tool_input.get("notebook_path") or ""
name = os.path.basename(path.rstrip("/"))
if name == ".env.example":
    sys.exit(0)
if name == ".env" or name.startswith(".env."):
    sys.exit(2)
sys.exit(0)
PYEOF

printf '%s' "$INPUT" | python3 -c "$PY"
STATUS=$?
if [ "$STATUS" -eq 2 ]; then
  echo "BLOCKED: .env 파일은 직접 수정하지 않습니다. .env.example 을 고치거나 사용자에게 수동 변경을 요청하세요." >&2
  exit 2
fi
exit 0
