// "PATH: 이름만 친 명령을 찾는 차례" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PATH_LOOKUP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`PATH=/a:/b:/usr/bin` 이고 실행 파일 `run` 이 `/b` 와 `/usr/bin` 에 있다. `run` 을 치면?",
      en: "`PATH=/a:/b:/usr/bin`, and an executable file `run` is in both `/b` and `/usr/bin`. What happens when you type `run`?",
    },
    choices: [
      { ko: "둘 다 차례로 뜬다", en: "Both start, one after the other" },
      {
        ko: "`/usr/bin` 의 것이 뜬다. 시스템의 것이 먼저다",
        en: "The one in `/usr/bin`, since the system comes first",
      },
      { ko: "`/a` 에 없으니 멈춘다", en: "It stops, because `/a` does not have it" },
      { ko: "`/b` 의 것이 뜬다", en: "The one in `/b` starts" },
    ],
    answer: 3,
    explanation: {
      ko: "앞에서부터 뒤져 처음 나온 것을 띄웁니다. `/a` 에 없으면 다음으로 넘어가고, `/b` 에서 찾았으니 더 보지 않습니다.",
      en: "The search goes from the front and starts the first one found. `/a` does not have it, so it moves on, and after finding it in `/b` it looks no further.",
    },
  },
  {
    prompt: {
      ko: "실행 권한이 있는 `tool` 을 지금 폴더에 두고 `tool` 이라고 쳤더니 `command not found` 가 나왔다. 가장 알맞은 까닭은?",
      en: "You put `tool`, with execute permission, into the current folder and type `tool`. It says `command not found`. What is the best explanation?",
    },
    choices: [
      {
        ko: "지금 폴더가 `PATH` 에 없어 뒤지지 않았다",
        en: "The current folder is not in `PATH`, so it was not searched",
      },
      { ko: "파일 이름에 확장자가 없다", en: "The file name has no extension" },
      { ko: "실행 권한이 모자란다", en: "It lacks execute permission" },
      { ko: "컴퓨터를 다시 켜야 알아본다", en: "The computer has to be restarted to notice it" },
    ],
    answer: 0,
    explanation: {
      ko: "`./tool` 이라고 적으면 찾지 않고 그 자리의 파일을 띄웁니다. 그 파일의 권한이 모자라면 `./tool` 이 `Permission denied` 라고 합니다.",
      en: "Write `./tool` and the file at that place is started without a search. If that file lacked permission, `./tool` would say `Permission denied`.",
    },
  },
  {
    prompt: {
      ko: "`PATH=/opt/tool/bin` 을 친 뒤로 `ls` 가 `command not found` 다. 지금 이 셸에서 바로 되는 것은?",
      en: "After typing `PATH=/opt/tool/bin`, `ls` gives `command not found`. What works right away in this shell?",
    },
    choices: [
      { ko: "`./ls`", en: "`./ls`" },
      { ko: "`sudo ls` 뿐이다", en: "Only `sudo ls`" },
      { ko: "`/usr/bin/ls`", en: "`/usr/bin/ls`" },
      { ko: "아무것도 안 된다. `ls` 가 지워졌다", en: "Nothing. `ls` has been deleted" },
    ],
    answer: 2,
    explanation: {
      ko: "파일은 그대로 있고 찾을 곳만 잃었습니다. 전체 경로에는 `/` 가 있으니 찾지 않고 바로 띄웁니다. `sudo` 도 이름만으로는 찾지 못합니다.",
      en: "The file is still there; only the place to look is lost. A full path has a `/` in it, so it is started without a search. The name `sudo` cannot be found either.",
    },
  },
  {
    prompt: {
      ko: "`PATH` 의 값이 `:/usr/bin:/bin` 이다. 맨 앞의 빈 칸이 뜻하는 것은?",
      en: "The value of `PATH` is `:/usr/bin:/bin`. What does the empty entry in front mean?",
    },
    choices: [
      { ko: "아무 뜻도 없다", en: "Nothing at all" },
      { ko: "지금 폴더를 가장 먼저 뒤진다", en: "The current folder is searched first" },
      { ko: "홈 폴더를 뒤진다", en: "The home folder is searched" },
      { ko: "최상위 디렉터리(`/`)를 뒤진다", en: "The top directory (`/`) is searched" },
    ],
    answer: 1,
    explanation: {
      ko: "길이가 0인 칸은 지금 폴더입니다. 남이 `ls` 라는 파일을 둔 폴더에서 `ls` 를 치면 그것이 뜰 수 있습니다.",
      en: "A zero-length entry is the current folder. In a folder where someone has left a file called `ls`, typing `ls` may start that one.",
    },
  },
];
