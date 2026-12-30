// "이름 하나에 후보가 여럿일 때" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHAT_THE_SHELL_RUNS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "터미널에서 잘 되는 `ll` 을 bash 스크립트에 적었더니 `ll: command not found` 가 나왔다. 까닭은?",
      en: "`ll` works in your terminal, but in a bash script it gives `ll: command not found`. Why?",
    },
    choices: [
      { ko: "스크립트에는 `PATH` 가 없다", en: "A script has no `PATH`" },
      {
        ko: "`ll` 은 별칭이고, 대화형이 아닌 bash 는 별칭을 펴지 않는다",
        en: "`ll` is an alias, and a bash that is not interactive does not expand aliases",
      },
      { ko: "스크립트에 실행 권한이 없다", en: "The script has no execute permission" },
      {
        ko: "`ll` 을 쓰려면 관리자 권한이 필요하다",
        en: "Using `ll` requires administrator rights",
      },
    ],
    answer: 1,
    explanation: {
      ko: "우분투의 `ll` 은 `ls -alF` 로 바뀌는 별칭입니다. 스크립트에는 본래의 말을 적습니다. `PATH` 는 스크립트도 물려받습니다.",
      en: "In Ubuntu `ll` is an alias that turns into `ls -alF`. In a script, write the original words. `PATH` is inherited by scripts too.",
    },
  },
  {
    prompt: {
      ko: "별칭 `rm='rm -i'` 가 있는 bash 에서 이번 한 번만 묻지 않고 지우고 싶다. 맞는 것은?",
      en: "Your bash has the alias `rm='rm -i'`. Just this once you want to delete without being asked. Which one does it?",
    },
    choices: [
      { ko: "`rm old.log`", en: "`rm old.log`" },
      { ko: "`hash -r rm old.log`", en: "`hash -r rm old.log`" },
      { ko: "`\\rm old.log`", en: "`\\rm old.log`" },
      { ko: "`type rm old.log`", en: "`type rm old.log`" },
    ],
    answer: 2,
    explanation: {
      ko: "역슬래시나 따옴표가 붙은 이름은 별칭으로 바꾸지 않습니다. 함수나 내장에 `rm` 이 없으면 `PATH` 의 `rm` 이 뜹니다.",
      en: "A name with a backslash or quotes is not replaced by an alias. Unless there is a function or built-in called `rm`, the one on `PATH` starts.",
    },
  },
  {
    prompt: {
      ko: "bash 에서 `which cd` 가 아무것도 찍지 않고 끝났다. 바르게 읽은 것은?",
      en: "In bash, `which cd` ended without printing anything. What does it tell you?",
    },
    choices: [
      { ko: "`cd` 가 이 컴퓨터에 없다", en: "This computer has no `cd`" },
      { ko: "`PATH` 가 잘못되었다", en: "`PATH` is broken" },
      { ko: "`cd` 를 아직 한 번도 쓰지 않았다", en: "`cd` has never been used yet" },
      {
        ko: "`PATH` 에 `cd` 라는 파일이 없다는 뜻일 뿐이다",
        en: "Only that there is no file called `cd` on `PATH`",
      },
    ],
    answer: 3,
    explanation: {
      ko: "우분투에는 `cd` 라는 파일이 없고 셸의 내장 명령만 있습니다. `which` 는 따로 뜬 프로그램이라 내장을 모릅니다. `type cd` 는 `cd is a shell builtin` 이라고 답합니다.",
      en: "Ubuntu has no file called `cd`, only the shell's built-in. `which` is a separate program and does not know about built-ins. `type cd` answers `cd is a shell builtin`.",
    },
  },
  {
    prompt: {
      ko: "`/usr/local/bin/tool` 을 쓰던 bash 에서 `tool` 이 `/usr/bin` 으로 옮겨진 뒤 `/usr/local/bin/tool: No such file or directory` 가 나온다. 두 곳 모두 `PATH` 에 있다. 이 셸에서 할 일은?",
      en: "Your bash has been using `/usr/local/bin/tool`. After `tool` moved to `/usr/bin`, it says `/usr/local/bin/tool: No such file or directory`. Both directories are on `PATH`. What should you do in this shell?",
    },
    choices: [
      { ko: "`hash -r` 로 기억한 자리를 지운다", en: "Clear the remembered places with `hash -r`" },
      {
        ko: "조금 뒤에 `tool` 을 다시 친다",
        en: "Type `tool` again a little later",
      },
      { ko: "`tool` 에 실행 권한을 준다", en: "Give `tool` execute permission" },
      { ko: "`tool` 의 별칭을 지운다", en: "Remove the alias for `tool`" },
    ],
    answer: 0,
    explanation: {
      ko: "bash 가 전에 찾은 자리를 기억하고 그곳만 열어 본 것입니다. 기억을 지우면 `PATH` 를 다시 뒤져 새 자리를 찾습니다.",
      en: "bash remembered the place found earlier and tried only that one. Once the memory is cleared, it searches `PATH` again and finds the new place.",
    },
  },
];
