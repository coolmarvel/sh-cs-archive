#!/bin/bash
# PreToolUse 훅 (Bash): 넓은 범위 staging 과 .env 파일 staging 을 막는다 (ADR-0001).
# 막는 것: git add -A / --all / . / ./ / :/ / * , 그리고 .env, .env.* 경로 (.env.example 은 허용).
# 명령을 셸 토큰으로 나눠 ; && || | 로 이어진 각 구간의 git 호출을 본다. git -C <dir>, -c k=v 같은 전역 옵션도 건너뛴다.
# bash -c "..." 와 eval 안의 문자열은 다시 검사하고, 커밋 메시지 같은 일반 인자 안의 글자는 검사하지 않는다.
set -uo pipefail

INPUT=$(cat)

read -r -d '' PY <<'PYEOF'
import json, os, shlex, sys

try:
    data = json.loads(sys.stdin.read() or "{}")
except ValueError:
    sys.exit(0)
command = (data.get("tool_input") or {}).get("command") or ""

SEPARATORS = {";", "&&", "||", "|", "&", "\n", "(", ")"}
SHELLS = {"bash", "sh", "zsh", "dash"}
GIT_OPTS_WITH_VALUE = {"-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path"}
BROAD = {".", "./", ":/", ":/.", "*", "-A", "--all", "--no-ignore-removal"}

def tokens_of(cmd):
    lexer = shlex.shlex(cmd.replace("\n", " ; "), posix=True, punctuation_chars=";&|()")
    lexer.whitespace_split = True
    try:
        return list(lexer)
    except ValueError:
        return cmd.split()

def segments(tokens):
    seg = []
    for tok in tokens:
        if tok in SEPARATORS or set(tok) <= set(";&|()"):
            if seg:
                yield seg
            seg = []
        else:
            seg.append(tok)
    if seg:
        yield seg

def is_env_path(arg):
    name = os.path.basename(arg.rstrip("/"))
    return name != ".env.example" and (name == ".env" or name.startswith(".env."))

def check_git(args):
    i = 0
    while i < len(args) and args[i].startswith("-"):
        opt = args[i]
        i += 2 if opt in GIT_OPTS_WITH_VALUE else 1
    if i >= len(args) or args[i] != "add":
        return None
    for arg in args[i + 1:]:
        if arg in BROAD:
            return "broad"
        if arg.startswith("-") and not arg.startswith("--") and "A" in arg[1:]:
            return "broad"
        if is_env_path(arg):
            return "env"
    return None

def check(cmd, depth=0):
    if depth > 3:
        return None
    for seg in segments(tokens_of(cmd)):
        j = 0
        while j < len(seg) and "=" in seg[j] and not seg[j].startswith("-"):
            j += 1  # FOO=bar git add ... 형태의 환경변수 대입 건너뛰기
        words = seg[j:]
        if not words:
            continue
        head = os.path.basename(words[0])
        if head == "git":
            found = check_git(words[1:])
            if found:
                return found
        elif head in SHELLS and "-c" in words[1:-1]:
            found = check(words[words.index("-c") + 1], depth + 1)
            if found:
                return found
        elif head == "eval":
            found = check(" ".join(words[1:]), depth + 1)
            if found:
                return found
    return None

result = check(command)
if result == "broad":
    sys.exit(3)
if result == "env":
    sys.exit(4)
sys.exit(0)
PYEOF

printf '%s' "$INPUT" | python3 -c "$PY"
STATUS=$?
if [ "$STATUS" -eq 3 ]; then
  echo "BLOCKED: git add -A, --all, . 같은 넓은 staging 대신 파일을 하나씩 지정하세요. .env, 시크릿, 빌드 산출물이 섞일 수 있습니다." >&2
  exit 2
fi
if [ "$STATUS" -eq 4 ]; then
  echo "BLOCKED: .env 파일은 git 에 추가하지 않습니다. 예시 값은 .env.example 에 두세요." >&2
  exit 2
fi
exit 0
