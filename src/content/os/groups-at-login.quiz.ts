// "그룹에 넣었는데 왜 안 되나: 로그인할 때 받는 번호들" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const GROUPS_AT_LOGIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`sudo usermod -aG dev kim` 을 돌린 바로 그 터미널에서 kim 이 dev 의 폴더를 열었더니 `Permission denied` 다. 까닭은?",
      en: "kim runs `sudo usermod -aG dev kim` and then, in the very same terminal, opens dev's folder: `Permission denied`. Why?",
    },
    choices: [
      {
        ko: "이 셸은 로그인할 때 받은 번호를 그대로 지니고 있다",
        en: "This shell still carries the numbers it got at login",
      },
      {
        ko: "`usermod` 는 컴퓨터를 껐다 켜야 적힌다",
        en: "`usermod` writes nothing until the computer is rebooted",
      },
      {
        ko: "sudo 로 돌린 명령은 kim 에게 적용되지 않는다",
        en: "Commands run with sudo do not apply to kim",
      },
      { ko: "폴더의 임자가 kim 이어야 한다", en: "kim has to be the owner of the folder" },
    ],
    answer: 0,
    explanation: {
      ko: "파일에는 이미 적혔습니다. 새로 로그인하면 그 파일을 읽어 dev 의 번호까지 받습니다. 급하면 `newgrp dev` 로 이 창에서만 씁니다.",
      en: "The file is already updated. A new login reads it and receives dev's number too. If you are in a hurry, `newgrp dev` gives it to this window only.",
    },
  },
  {
    prompt: {
      ko: "`id` 에는 dev 가 없는데 `id lee` 에는 dev 가 있다. 지금 이 셸의 사용자는 lee 다. 어떤 상태인가?",
      en: "`id` does not show dev, but `id lee` does. The user of this shell is lee. What is going on?",
    },
    choices: [
      { ko: "dev 그룹이 지워졌다", en: "The group dev has been deleted" },
      { ko: "lee 가 dev 의 비밀번호를 틀렸다", en: "lee mistyped the password of dev" },
      { ko: "`id` 가 고장 났다", en: "`id` is broken" },
      {
        ko: "이 로그인 뒤에 lee 가 dev 에 들어갔다",
        en: "lee was added to dev after this login",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이름 없이 부르면 지금 지닌 번호를, 이름을 주면 파일에 적힌 것을 보여 줍니다. 다시 로그인하면 둘이 같아집니다.",
      en: "Without a name it shows the numbers being carried, with a name it shows what the file says. After logging in again the two agree.",
    },
  },
  {
    prompt: {
      ko: "kim 은 sudo 그룹에 들어 있다. 관리자가 `usermod -G dev kim` 을 돌렸다. kim 이 새로 로그인하면?",
      en: "kim is in the group sudo. The administrator runs `usermod -G dev kim`. What happens when kim logs in anew?",
    },
    choices: [
      { ko: "sudo 와 dev 를 모두 지닌다", en: "kim carries both sudo and dev" },
      { ko: "dev 만 더해지고 나머지는 그대로다", en: "dev is added and the rest stays" },
      {
        ko: "dev 는 지니지만 sudo 를 쓸 수 없다",
        en: "kim carries dev but can no longer use sudo",
      },
      {
        ko: "명령이 틀려 아무것도 바뀌지 않았다",
        en: "The command was wrong, so nothing has changed",
      },
    ],
    answer: 2,
    explanation: {
      ko: "`-G` 는 딸린 그룹을 적은 것으로 갈아 끼웁니다. 더하려면 `-a` 를 붙여 `usermod -aG dev kim` 이라고 씁니다.",
      en: "`-G` replaces the extra groups with the ones listed. To add one, write `-a` as well: `usermod -aG dev kim`.",
    },
  },
  {
    prompt: {
      ko: "lee 를 dev 에서 뺐다. lee 가 어제부터 띄워 둔 프로그램이 dev 의 파일을 계속 열려고 한다. 어떻게 되나?",
      en: "lee has been removed from dev. A program lee started yesterday keeps opening dev's files. What happens?",
    },
    choices: [
      { ko: "바로 다음 번부터 거절된다", en: "It is refused from the very next attempt" },
      { ko: "프로그램이 끝날 때까지 계속 열린다", en: "It keeps working until the program ends" },
      { ko: "커널이 그 프로그램을 끝낸다", en: "The kernel ends the program" },
      { ko: "읽기는 되고 쓰기만 거절된다", en: "Reading works, only writing is refused" },
    ],
    answer: 1,
    explanation: {
      ko: "프로그램이 지닌 번호는 파일을 고쳐도 거두어지지 않습니다. 당장 막으려면 `pkill -KILL -u lee` 로 떠 있는 것까지 끝냅니다.",
      en: "Editing the file does not take back the numbers a program carries. To stop it at once, end what is running too, with `pkill -KILL -u lee`.",
    },
  },
];
