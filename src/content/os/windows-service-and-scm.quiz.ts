import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICE_AND_SCM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "컴퓨터를 켜고 로그인 창만 떠 있다. 인쇄 서비스 Spooler 는?",
      en: "The computer is on and shows nothing but the logon window. What about the print service Spooler?",
    },
    choices: [
      { ko: "아직 없다. 로그인해야 뜬다", en: "It is not there yet. It starts at logon" },
      { ko: "내가 처음 인쇄할 때 뜬다", en: "It starts when I print for the first time" },
      { ko: "SCM 이 띄워서 이미 돌고 있다", en: "The SCM has started it, and it is running" },
      { ko: "로그인 창이 띄워서 돌고 있다", en: "The logon window has started it" },
    ],
    answer: 2,
    explanation: {
      ko: "자동으로 시작하는 서비스는 SCM 이 로그인을 기다리지 않고 띄운다.",
      en: "The SCM starts automatic services without waiting for a logon.",
    },
  },
  {
    prompt: {
      ko: "서비스의 실행 파일을 탐색기에서 더블클릭했다. 무슨 일이 생길까?",
      en: "You double-click the executable file of a service in File Explorer. What happens?",
    },
    choices: [
      { ko: "서비스가 하나 더 돈다", en: "A second copy of the service runs" },
      {
        ko: "SCM 이 띄운 것이 아니라서 연결이 1063 으로 거절된다",
        en: "The SCM did not start it, so the connection is refused with 1063",
      },
      { ko: "30초를 기다린 뒤 1053 이 된다", en: "After 30 seconds it ends in error 1053" },
      { ko: "서비스 창이 열린다", en: "The services window opens" },
    ],
    answer: 1,
    explanation: {
      ko: "같은 파일이라도 SCM 이 띄워야 서비스다. 직접 띄우면 기다리지 않고 바로 1063 이 돌아온다.",
      en: "Even the same file is a service only when the SCM starts it. Started by hand, it gets 1063 at once.",
    },
  },
  {
    prompt: {
      ko: "메모장을 서비스로 등록하고 시작했더니 1053 이 나왔다. 까닭은?",
      en: "Notepad was registered as a service, and starting it gave error 1053. Why?",
    },
    choices: [
      {
        ko: "메모장이 SCM 에 연결할 줄을 몰라서",
        en: "Notepad does not know how to connect to the SCM",
      },
      { ko: "메모장에 관리자 권한이 없어서", en: "Notepad has no administrator rights" },
      { ko: "아무도 로그인하지 않아서", en: "Nobody is logged on" },
      { ko: "메모장이 이미 열려 있어서", en: "Notepad is already open" },
    ],
    answer: 0,
    explanation: {
      ko: "SCM 은 띄운 프로그램이 30초 안에 연결해 오기를 기다린다. 보통 프로그램에는 그 일을 하는 코드가 없다.",
      en: "The SCM waits 30 seconds for the program to connect. An ordinary program has no code that does so.",
    },
  },
  {
    prompt: {
      ko: "프로그램을 서비스로 설치한다는 것은 무엇을 하는 일일까?",
      en: "What does it mean to install a program as a service?",
    },
    choices: [
      { ko: "실행 파일을 System32 에 베껴 넣는다", en: "To copy its file into System32" },
      {
        ko: "시작 프로그램 폴더에 바로 가기를 둔다",
        en: "To put a shortcut into the Startup folder",
      },
      { ko: "창을 숨기고 실행한다", en: "To run it with a hidden window" },
      {
        ko: "SCM 이 지키는 서비스 목록에 올린다",
        en: "To put it on the list of services kept by the SCM",
      },
    ],
    answer: 3,
    explanation: {
      ko: "목록은 레지스트리의 Services 키 아래에 있고 서비스마다 키가 하나씩 있다. SCM 은 이 목록을 보고 띄운다.",
      en: "The list is below the key Services in the registry, one key for each service. The SCM starts what is on it.",
    },
  },
];
