import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SESSION_0_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "내 컴퓨터에서 손으로 돌리면 잘 되는 프로그램을 서비스로 등록했더니 중간에 멎는다. 먼저 의심할 것은?",
      en: "A program works when you run it by hand. As a service it hangs halfway. What do you suspect first?",
    },
    choices: [
      { ko: "세션 0 은 메모리가 적다", en: "Session 0 has little memory" },
      { ko: "서비스는 한 시간만 돌 수 있다", en: "A service may run for one hour only" },
      {
        ko: "보이지 않는 창을 띄워 놓고 대답을 기다린다",
        en: "It has opened a window that nobody sees and waits for an answer",
      },
      { ko: "모니터가 꺼져 있다", en: "The monitor is switched off" },
    ],
    answer: 2,
    explanation: {
      ko: "세션 0 에 생긴 창은 아무도 누를 수 없다. 묻는 창을 없애거나 답을 설정에 적어 두게 고친다.",
      en: "Nobody can press a button in session 0. Remove the question, or let the program read the answer from its settings.",
    },
  },
  {
    prompt: {
      ko: "서비스가 로그인한 사람에게 진행 상황을 계속 보여 주려면?",
      en: "A service wants to show its progress to the person who is logged on. What is the way?",
    },
    choices: [
      {
        ko: "그 사람의 세션에서 도는 작은 프로그램을 두고 말을 전한다",
        en: "A small program in the session of that person, which the service talks to",
      },
      {
        ko: "서비스의 계정을 LocalSystem 으로 바꾼다",
        en: "Change the account of the service to LocalSystem",
      },
      { ko: "서비스가 직접 창을 띄운다", en: "The service opens a window itself" },
      { ko: "시작 유형을 자동으로 바꾼다", en: "Set the start type to automatic" },
    ],
    answer: 0,
    explanation: {
      ko: "권한이 아무리 높아도 세션 0 의 창은 모니터에 나오지 않는다. 보이는 세션에 있는 프로그램이 대신 그린다.",
      en: "No matter how many rights it has, a window in session 0 is not on the monitor. A program in the visible session has to draw it.",
    },
  },
  {
    prompt: {
      ko: "로그아웃해도 웹 서버가 계속 돌게 하고 싶다. 서비스로 만들면 되는 까닭은?",
      en: "A web server should keep running after you log off. Why does it help to make it a service?",
    },
    choices: [
      { ko: "서비스는 권한이 더 높아서", en: "Because services have more rights" },
      { ko: "서비스는 창이 없어서", en: "Because services have no window" },
      { ko: "서비스는 우선순위가 높아서", en: "Because services have a higher priority" },
      {
        ko: "로그아웃할 때 끝나는 것은 내 세션의 프로그램이라서",
        en: "Because a logoff ends the programs of my session, and a service is not in it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "서비스는 세션 0 에 있어서 누가 로그인하고 로그아웃하든 상관없이 돈다.",
      en: "A service is in session 0. It runs no matter who logs on or off.",
    },
  },
  {
    prompt: {
      ko: "서비스 목록에서 cbdhsvc_9e2f2 를 보았다. 이 서비스에 대해 맞는 말은?",
      en: "You see cbdhsvc_9e2f2 in the list of services. What is true about it?",
    },
    choices: [
      { ko: "세션 0 에서 돈다", en: "It runs in session 0" },
      {
        ko: "로그인할 때 그 사람 몫으로 만들어진 것이다",
        en: "It was created at logon for one person",
      },
      { ko: "이름을 바꾼 바이러스다", en: "It is a virus with a changed name" },
      { ko: "컴퓨터를 켤 때마다 이름이 같다", en: "Its name is the same after every restart" },
    ],
    answer: 1,
    explanation: {
      ko: "사용자별 서비스다. 그 사람의 세션에서 돌고 로그아웃하면 지워진다. 꼬리는 만들 때마다 정해진다.",
      en: "It is a per-user service. It runs in the session of that person and is deleted at logoff. The tail is made anew each time.",
    },
  },
];
