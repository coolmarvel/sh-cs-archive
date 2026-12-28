import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICE_DEPENDENCIES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "Report 는 Web 이, Web 은 DB 가 있어야 한다. 셋 다 멈춰 있을 때 Report 를 시작하면 뜨는 차례는?",
      en: "Report needs Web, and Web needs DB. All three are stopped. In which order do they start when you start Report?",
    },
    choices: [
      { ko: "Report, Web, DB", en: "Report, Web, DB" },
      { ko: "DB, Web, Report", en: "DB, Web, Report" },
      { ko: "셋이 한꺼번에", en: "All three at once" },
      { ko: "Report 만 뜬다", en: "Only Report starts" },
    ],
    answer: 1,
    explanation: {
      ko: "SCM 은 먼저 떠야 하는 것부터 띄운다. 부탁받은 Report 가 마지막이다.",
      en: "The SCM starts first what has to run first. Report, the one that was requested, comes last.",
    },
  },
  {
    prompt: {
      ko: "Web 이 돌고 있을 때 sc.exe stop DB 를 했다. 무슨 일이 생길까?",
      en: "Web is running, and you enter sc.exe stop DB. What happens?",
    },
    choices: [
      { ko: "Web 이 먼저 멈추고 DB 가 멈춘다", en: "Web stops first, and then DB" },
      { ko: "DB 가 멈추고 Web 은 오류로 죽는다", en: "DB stops, and Web crashes" },
      { ko: "Web 이 멈출 때까지 기다렸다가 멈춘다", en: "It waits until Web has stopped" },
      {
        ko: "1051 로 거절되고 아무것도 멈추지 않는다",
        en: "It is refused with 1051, and nothing stops",
      },
    ],
    answer: 3,
    explanation: {
      ko: "SCM 은 거절할 뿐 Web 을 대신 멈춰 주지 않는다. Web 을 먼저 멈추고 다시 부탁한다.",
      en: "The SCM only refuses. It does not stop Web for you. Stop Web first and ask again.",
    },
  },
  {
    prompt: {
      ko: "서비스를 시작했더니 1068 이 나왔다. 어느 서비스 때문인지 알려면?",
      en: "Starting a service gives error 1068. How do you find out which service is the cause?",
    },
    choices: [
      {
        ko: "이벤트 뷰어의 시스템 로그에서 7001 을 찾는다",
        en: "Look for 7001 in the System log of the Event Viewer",
      },
      { ko: "컴퓨터를 다시 켠다", en: "Restart the computer" },
      {
        ko: "sc.exe enumdepend 로 기대는 쪽을 본다",
        en: "List what relies on it with sc.exe enumdepend",
      },
      { ko: "서비스를 한 번 더 시작한다", en: "Start the service once more" },
    ],
    answer: 0,
    explanation: {
      ko: "7001 에는 시작하지 못한 서비스의 이름과 까닭이 적힌다. enumdepend 는 반대 방향을 보여 준다.",
      en: "Event 7001 names the service that could not start, and the reason. enumdepend shows the other direction.",
    },
  },
  {
    prompt: {
      ko: "Web 은 DB 가 있어야 한다고 적어 두었다. 이것으로 막을 수 없는 것은?",
      en: "Web names DB as a dependency. What does this not protect against?",
    },
    choices: [
      { ko: "DB 가 멈춰 있을 때 Web 만 뜨는 것", en: "Web starting alone while DB is stopped" },
      {
        ko: "Web 이 도는 동안 DB 를 sc.exe stop 으로 멈추는 것",
        en: "Stopping DB with sc.exe stop while Web is running",
      },
      {
        ko: "컴퓨터를 끌 때 DB 가 Web 보다 먼저 끝나는 것",
        en: "DB ending before Web when the computer shuts down",
      },
      {
        ko: "켤 때 Web 이 DB 보다 먼저 뜨는 것",
        en: "Web starting before DB when the computer starts",
      },
    ],
    answer: 2,
    explanation: {
      ko: "끌 때 SCM 은 기본으로 의존 관계를 보지 않는다. 그래서 Web 은 DB 가 먼저 사라져도 괜찮게 만들어야 한다.",
      en: "At shutdown the SCM ignores dependencies by default. Web has to be built to survive when DB is gone first.",
    },
  },
];
