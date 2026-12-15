#!/bin/bash
# PostToolUse 훅 (Edit|Write|MultiEdit): 에이전트가 고친 코드 파일을 Prettier 로 정리한다.
# 대상: ts, tsx, js, mjs, cjs, json, css. md, mdx 는 사람이 쓴 줄바꿈을 지키려고 건드리지 않는다.
# .prettierignore 에 든 파일(design-tokens 등)은 Prettier 가 스스로 건너뛴다. 실패해도 작업을 막지 않는다(항상 0).
set -uo pipefail

INPUT=$(cat)
PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
PRETTIER="$PROJECT_DIR/node_modules/.bin/prettier"

FILE_PATH=$(printf '%s' "$INPUT" | python3 -c '
import json, sys
try:
    data = json.loads(sys.stdin.read() or "{}")
except ValueError:
    sys.exit(0)
print((data.get("tool_input") or {}).get("file_path") or "")
' 2>/dev/null) || exit 0

[ -n "$FILE_PATH" ] && [ -f "$FILE_PATH" ] && [ -x "$PRETTIER" ] || exit 0
case "$FILE_PATH" in
  "$PROJECT_DIR"/*) ;;
  *) exit 0 ;;
esac
case "$FILE_PATH" in
  *.ts | *.tsx | *.js | *.mjs | *.cjs | *.json | *.css)
    (cd "$PROJECT_DIR" && "$PRETTIER" --write --log-level warn "$FILE_PATH") >&2 || true
    ;;
esac
exit 0
