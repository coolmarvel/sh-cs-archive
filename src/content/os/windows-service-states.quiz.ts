import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICE_STATES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서비스 창에 실행 중이라고 나온다. 이 말은 어디서 왔을까?",
      en: "The services window says that a service is running. Where does this come from?",
    },
    choices: [
      {
        ko: "서비스가 SCM 에 보고한 값이다",
        en: "It is what the service reported to the SCM",
      },
      { ko: "SCM 이 1초마다 살펴본 결과다", en: "The SCM checks the service every second" },
      { ko: "프로세스가 CPU 를 쓰고 있다는 뜻이다", en: "The process is using the CPU" },
      { ko: "서비스 창이 프로그램에 직접 물었다", en: "The window asked the program directly" },
    ],
    answer: 0,
    explanation: {
      ko: "상태는 서비스가 스스로 보고하고 SCM 이 적어 둔 값이다. 보고가 없으면 바뀌지 않는다.",
      en: "A service reports its own state, and the SCM writes it down. Without a report it does not change.",
    },
  },
  {
    prompt: {
      ko: "스크립트가 데이터베이스 서비스를 시작했고 성공이라는 답을 받았다. 바로 접속했더니 실패했다. 고칠 곳은?",
      en: "A script starts a database service and is told that it succeeded. Connecting right away fails. What should change?",
    },
    choices: [
      { ko: "시작을 한 번 더 부탁한다", en: "Ask for the start a second time" },
      { ko: "검사점을 0 으로 되돌린다", en: "Set the checkpoint back to 0" },
      {
        ko: "RUNNING 이 되었는지 보고, 안 되면 조금 뒤 다시 접속한다",
        en: "Check for RUNNING, and if it still fails, connect again a little later",
      },
      { ko: "관리자 권한으로 접속한다", en: "Connect with administrator rights" },
    ],
    answer: 2,
    explanation: {
      ko: "시작 성공은 프로그램이 일을 시작했다는 뜻일 뿐이다. RUNNING 을 먼저 보고하고 준비하는 서비스도 있어, 다시 접속해 보는 것까지 있어야 한다.",
      en: "Success means only that the program has begun its work. Some services report RUNNING before they are ready, so trying again is needed too.",
    },
  },
  {
    prompt: {
      ko: "RUNNING 을 보고한 서비스가 잠시 뒤 멎었다. SCM 의 표는 어떻게 될까?",
      en: "A service reports RUNNING and freezes a little later. What happens to the table of the SCM?",
    },
    choices: [
      { ko: "30초 뒤 STOPPED 로 바뀐다", en: "After 30 seconds it changes to STOPPED" },
      { ko: "RUNNING 그대로 남는다", en: "It still says RUNNING" },
      { ko: "START_PENDING 으로 돌아간다", en: "It goes back to START_PENDING" },
      { ko: "줄이 지워진다", en: "The row is removed" },
    ],
    answer: 1,
    explanation: {
      ko: "고쳐 줄 보고가 없으니 그대로다. 멈추라고 했을 때에야 답이 없거나 멈추지 못해 드러나기도 한다.",
      en: "No report comes to correct it. Often the freeze shows only when a request to stop gets no answer or is never finished.",
    },
  },
  {
    prompt: {
      ko: "준비에 5분이 걸리는 서비스가 멎은 것으로 몰리지 않으려면?",
      en: "A service needs five minutes to get ready. How does it avoid being taken for frozen?",
    },
    choices: [
      {
        ko: "STOPPED 를 보고해 두고 준비한다",
        en: "Report STOPPED and prepare in the meantime",
      },
      { ko: "아무것도 보고하지 않고 서두른다", en: "Report nothing and hurry up" },
      {
        ko: "다른 스레드가 검사점을 무조건 올리게 한다",
        en: "Let another thread raise the checkpoint no matter what",
      },
      {
        ko: "일이 나아갈 때마다 검사점을 올려 다시 보고한다",
        en: "Raise the checkpoint with every bit of progress and report again",
      },
    ],
    answer: 3,
    explanation: {
      ko: "80초에 마지막 대기 힌트를 더한 시간 안에 새 보고가 있으면 된다. 나아가지 않는데 올리면 멎어도 아무도 모른다.",
      en: "A new report has to come within 80 seconds plus the last wait hint. Raising it without progress hides a freeze.",
    },
  },
];
