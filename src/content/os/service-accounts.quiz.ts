// "로그인하지 않는 사용자: 서비스마다 하나씩 두는 까닭" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SERVICE_ACCOUNTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서비스를 root 대신 제 계정으로 띄우면 무엇이 달라지나?",
      en: "What changes when a service runs under its own account instead of root?",
    },
    choices: [
      { ko: "프로그램의 구멍이 없어진다", en: "The holes in the program disappear" },
      { ko: "뚫렸을 때 닿는 범위가 줄어든다", en: "An intruder can reach less" },
      { ko: "밖에서 접속할 수 없게 된다", en: "It can no longer be reached from outside" },
      { ko: "프로그램이 더 빨라진다", en: "The program gets faster" },
    ],
    answer: 1,
    explanation: {
      ko: "구멍은 그대로입니다. 뚫은 사람이 쓰는 번호가 0 이 아니게 되어, 남의 파일과 다른 서비스가 거절됩니다.",
      en: "The hole is still there. But the number the intruder works under is no longer 0, so other people's files and other services refuse.",
    },
  },
  {
    prompt: {
      ko: "시스템 서비스의 유닛 파일에 `User=` 를 적지 않았다. 이 서비스는 누구로 도나?",
      en: "The unit file of a system service has no `User=`. As whom does the service run?",
    },
    choices: [
      { ko: "유닛 파일을 만든 사람", en: "Whoever wrote the unit file" },
      { ko: "nobody", en: "nobody" },
      { ko: "서비스 이름과 같은 사용자", en: "The user with the same name as the service" },
      { ko: "root", en: "root" },
    ],
    answer: 3,
    explanation: {
      ko: "처음 값이 root 입니다. 그래서 직접 만든 서비스에는 계정을 만들고 `User=` 를 적는 일을 빼먹지 않아야 합니다.",
      en: "root is the default. So for a service you write yourself, do not forget to create an account and set `User=`.",
    },
  },
  {
    prompt: {
      ko: "서비스 셋을 모두 `nobody` 로 띄웠다. 그 가운데 하나가 뚫리면?",
      en: "Three services all run as `nobody`. What if one of them is broken into?",
    },
    choices: [
      {
        ko: "나머지 둘도 읽히고 꺼질 수 있다",
        en: "The other two can be read and stopped as well",
      },
      { ko: "nobody 는 권한이 없어 아무 일도 없다", en: "Nothing, since nobody has no rights" },
      { ko: "root 의 파일까지 열린다", en: "Even root's files open" },
      { ko: "커널이 셋을 모두 끝낸다", en: "The kernel ends all three" },
    ],
    answer: 0,
    explanation: {
      ko: "커널에게 셋은 같은 사용자입니다. 같은 번호끼리는 신호를 보내고 환경 변수를 읽을 수 있습니다.",
      en: "To the kernel the three are one user. Programs with the same number can send each other signals and read each other's environment.",
    },
  },
  {
    prompt: {
      ko: "shop 의 셸이 `/usr/sbin/nologin` 이다. 유닛 파일에 `User=shop` 을 적으면 서비스는?",
      en: "shop's shell is `/usr/sbin/nologin`. What does a service with `User=shop` in its unit file do?",
    },
    choices: [
      { ko: "셸이 없어 시작하지 못한다", en: "It cannot start, as there is no shell" },
      { ko: "root 로 바뀌어 돈다", en: "It switches to root" },
      { ko: "shop 의 번호로 잘 돈다", en: "It runs fine under shop's number" },
      { ko: "로그인 창을 띄운다", en: "It shows a login prompt" },
    ],
    answer: 2,
    explanation: {
      ko: "서비스는 로그인하지 않습니다. systemd 가 번호를 바꾸고 프로그램을 바로 띄우니 셸을 거치지 않습니다.",
      en: "A service does not log in. systemd changes the number and starts the program directly, without going through a shell.",
    },
  },
];
