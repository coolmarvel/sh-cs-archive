// ".bashrc 와 .profile: 셸을 띄우는 길마다 읽는 파일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SHELL_STARTUP_FILES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "우분투에서 `~/.bashrc` 의 맨 아래에 함수 `gs` 를 적었다. 새로 접속한 셸에서는 되는데 `ssh server gs` 는 `command not found` 다. 까닭은?",
      en: "In Ubuntu you write a function `gs` at the bottom of `~/.bashrc`. It works in a newly connected shell, but `ssh server gs` says `command not found`. Why?",
    },
    choices: [
      {
        ko: "대화형이 아니라 `~/.bashrc` 의 첫머리에서 돌아갔다",
        en: "The shell is not interactive, so it turned back at the top of `~/.bashrc`",
      },
      { ko: "ssh 는 함수를 암호화하지 못한다", en: "ssh cannot encrypt functions" },
      {
        ko: "서버의 `~/.bashrc` 는 관리자만 읽는다",
        en: "Only the administrator can read `~/.bashrc` on a server",
      },
      { ko: "`gs` 를 `export` 하지 않았다", en: "`gs` was not exported" },
    ],
    answer: 0,
    explanation: {
      ko: "명령 하나만 시키면 대화형이 아닌 셸이 뜹니다. 첫머리의 `case $- in ... return` 에서 돌아가므로 아래의 함수는 읽히지 않습니다. 별칭이라면 그 위에 적어도 안 됩니다. 대화형이 아닌 bash 는 별칭을 펴지 않습니다.",
      en: "With a single command, a shell starts that is not interactive. It returns at `case $- in ... return` near the top, so the function below is never read. An alias would fail even above that line, because a bash that is not interactive does not expand aliases.",
    },
  },
  {
    prompt: {
      ko: "로그인할 때 한 번 정하면 그 아래의 모든 프로그램이 물려받기를 바라는 환경 변수가 있다. 우분투에서 알맞은 곳은?",
      en: "You want an environment variable to be set once at login and inherited by every program below. Where does it belong in Ubuntu?",
    },
    choices: [
      { ko: "`~/.bash_history`", en: "`~/.bash_history`" },
      { ko: "`~/.profile`", en: "`~/.profile`" },
      { ko: "`~/.bash_logout`", en: "`~/.bash_logout`" },
      { ko: "스크립트마다 첫 줄", en: "The first line of every script" },
    ],
    answer: 1,
    explanation: {
      ko: "환경 변수는 자식에게 이어지므로 로그인할 때 한 번이면 됩니다. 이어지지 않는 별칭과 함수는 셸마다 읽는 `~/.bashrc` 에 둡니다.",
      en: "Environment variables are passed on to children, so once at login is enough. Aliases and functions are not, so they go into `~/.bashrc`, which every such shell reads.",
    },
  },
  {
    prompt: {
      ko: "`echo 'export A=1' >> ~/.bash_profile` 을 치고 다시 로그인했더니 별칭과 `~/bin` 이 사라졌다. 전에는 `~/.bash_profile` 이 없었다. 까닭은?",
      en: "You typed `echo 'export A=1' >> ~/.bash_profile` and logged in again. Your aliases and `~/bin` are gone. There was no `~/.bash_profile` before. Why?",
    },
    choices: [
      { ko: "`>>` 가 `~/.bashrc` 를 비웠다", en: "`>>` emptied `~/.bashrc`" },
      { ko: "`A` 라는 이름이 별칭과 겹쳤다", en: "The name `A` clashed with an alias" },
      {
        ko: "새로 생긴 파일을 읽느라 `~/.profile` 을 읽지 않는다",
        en: "The new file is read, and `~/.profile` no longer is",
      },
      {
        ko: "`export` 는 로그인 셸에서 쓸 수 없다",
        en: "`export` cannot be used in a login shell",
      },
    ],
    answer: 2,
    explanation: {
      ko: "bash 는 셋 가운데 처음 나온 하나만 읽습니다. `~/.profile` 이 빠지자 그것이 부르던 `~/.bashrc` 도 함께 빠졌습니다. `. ~/.profile` 한 줄을 더하면 됩니다.",
      en: "bash reads only the first of the three it finds. With `~/.profile` left out, `~/.bashrc`, which it used to call, is left out too. Add the line `. ~/.profile`.",
    },
  },
  {
    prompt: {
      ko: "터미널에서 `./job.sh` 로 bash 스크립트를 돌렸다. `BASH_ENV` 는 정하지 않았다. 스크립트를 읽는 셸이 가진 것은?",
      en: "From a terminal you run a bash script with `./job.sh`. `BASH_ENV` is not set. What does the shell that reads the script have?",
    },
    choices: [
      { ko: "내 셸의 별칭과 함수 모두", en: "All aliases and functions of my shell" },
      { ko: "`~/.bashrc` 에 적힌 것 모두", en: "Everything written in `~/.bashrc`" },
      { ko: "아무것도 없다. `PATH` 도 비어 있다", en: "Nothing. Even `PATH` is empty" },
      {
        ko: "내 셸이 건넨 환경 변수. 시작 파일은 읽지 않는다",
        en: "The environment variables my shell handed over. No startup file is read",
      },
    ],
    answer: 3,
    explanation: {
      ko: "스크립트를 돌리는 셸은 시작 파일을 읽지 않고 환경만 물려받습니다. 그래서 `PATH` 는 그대로이고 별칭은 없습니다.",
      en: "The shell that runs a script reads no startup file and only inherits the environment. So `PATH` is the same as before, and there are no aliases.",
    },
  },
];
