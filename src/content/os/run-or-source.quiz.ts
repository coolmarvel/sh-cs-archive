// "실행과 source: 값이 남는 곳이 다른 까닭" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RUN_OR_SOURCE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`/opt/go.sh` 에는 `cd /srv` 한 줄만 있다. 홈 폴더에서 `/opt/go.sh` 를 돌린 뒤 내 셸의 자리는?",
      en: "`/opt/go.sh` has a single line, `cd /srv`. You run `/opt/go.sh` from your home folder. Where is your shell afterward?",
    },
    choices: [
      { ko: "`/srv`", en: "`/srv`" },
      { ko: "`/`", en: "`/`" },
      { ko: "홈 폴더", en: "The home folder" },
      { ko: "`go.sh` 가 있는 폴더", en: "The folder that holds `go.sh`" },
    ],
    answer: 2,
    explanation: {
      ko: "자리를 옮긴 것은 새로 뜬 셸이고, 그 셸은 끝났습니다. 내 셸을 옮기려면 `. /opt/go.sh` 로 읽습니다.",
      en: "The one that moved was the new shell, and it has ended. To move your own shell, read the file with `. /opt/go.sh`.",
    },
  },
  {
    prompt: {
      ko: "`set.sh` 에 `export TOKEN=abc` 가 있다. 내 셸에 `TOKEN` 이 생기는 것은?",
      en: "`set.sh` contains `export TOKEN=abc`. Which one creates `TOKEN` in your shell?",
    },
    choices: [
      { ko: "`source ./set.sh`", en: "`source ./set.sh`" },
      { ko: "`./set.sh`", en: "`./set.sh`" },
      { ko: "`bash ./set.sh`", en: "`bash ./set.sh`" },
      { ko: "`(source ./set.sh)`", en: "`(source ./set.sh)`" },
    ],
    answer: 0,
    explanation: {
      ko: "`source` 만 내 셸이 직접 읽습니다. 가운데 둘은 새 셸이 읽고, 마지막은 괄호 때문에 하나 더 뜬 셸이 읽습니다.",
      en: "Only with `source` does your own shell read the file. In the middle two a new shell does, and in the last one the parentheses start one more shell.",
    },
  },
  {
    prompt: {
      ko: "bash 에서 `n=0; cat list | while read x; do n=$((n+1)); done` 을 돌린 뒤 `$n` 은? `list` 는 세 줄이고 설정은 처음 그대로다.",
      en: "In bash, after `n=0; cat list | while read x; do n=$((n+1)); done`, what is `$n`? `list` has three lines and all settings are the defaults.",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "0", en: "0" },
      { ko: "1", en: "1" },
      { ko: "빈 값", en: "Empty" },
    ],
    answer: 1,
    explanation: {
      ko: "파이프 뒤의 반복은 자식 셸이 돌렸습니다. 거기의 `n` 은 3까지 올라갔지만 그 셸과 함께 사라졌습니다.",
      en: "The loop after the pipe ran in a child shell. Its `n` did reach 3, but it vanished together with that shell.",
    },
  },
  {
    prompt: {
      ko: "남이 읽어 쓰라고 만든 설정 파일의 끝에 `exit 0` 을 적었다. 누군가 터미널에서 `source` 로 읽으면?",
      en: "You put `exit 0` at the end of a settings file meant to be read by others. What happens when someone reads it with `source` in a terminal?",
    },
    choices: [
      { ko: "아무 일도 없다", en: "Nothing" },
      {
        ko: "파일 읽기만 멈추고 설정은 남는다",
        en: "Only the reading stops, and the settings stay",
      },
      {
        ko: "`exit` 는 파일 안에서 쓸 수 없다는 오류가 난다",
        en: "An error says `exit` cannot be used in a file",
      },
      { ko: "그 사람의 셸이 끝난다", en: "That person's shell ends" },
    ],
    answer: 3,
    explanation: {
      ko: "손으로 `exit 0` 을 친 것과 같아서 셸이 끝나고 창이 닫힙니다. 읽기만 멈추려면 `return` 을 씁니다.",
      en: "It is the same as typing `exit 0` by hand, so the shell ends and the window closes. To stop only the reading, use `return`.",
    },
  },
];
