import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICE_START_TYPES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "시작 유형이 자동인 서비스가 멈춰 있고 종료 코드는 0 이다. 어떻게 볼까?",
      en: "An automatic service is stopped, and its exit code is 0. What does that mean?",
    },
    choices: [
      {
        ko: "자동이니 SCM 이 곧 다시 띄운다",
        en: "It is automatic, so the SCM will soon start it again",
      },
      { ko: "누군가 사용 안 함으로 바꿨다", en: "Somebody has disabled it" },
      { ko: "프로그램이 죽었다", en: "The program has crashed" },
      {
        ko: "오류를 남기지 않고 멈췄다",
        en: "It stopped without leaving an error",
      },
    ],
    answer: 3,
    explanation: {
      ko: "자동은 켤 때 띄운다는 뜻일 뿐, 늘 돌게 한다는 뜻이 아니다. 할 일을 마치면 스스로 멈추는 자동 서비스가 많다.",
      en: "Automatic only means that it is started with the computer, not that it is kept running. Many automatic services stop by themselves when their work is done.",
    },
  },
  {
    prompt: {
      ko: "수동 서비스가 저절로 뜨는 까닭이 될 수 없는 것은?",
      en: "Which of these cannot be the reason why a manual service starts?",
    },
    choices: [
      {
        ko: "트리거로 등록한 장치를 꽂았다",
        en: "A device registered as a trigger was plugged in",
      },
      {
        ko: "컴퓨터를 켤 때 SCM 이 수동 서비스를 모두 띄운다",
        en: "The SCM starts all manual services when the computer starts",
      },
      {
        ko: "이것이 있어야 하는 다른 서비스를 시작했다",
        en: "Another service that needs it was started",
      },
      { ko: "어떤 프로그램이 시작을 부탁했다", en: "A program asked for it" },
    ],
    answer: 1,
    explanation: {
      ko: "켤 때 SCM 은 수동 서비스를 그냥 지나친다. 트리거에 맞는 장치가 이미 꽂혀 있거나 자동 서비스가 필요로 할 때만 띄운다.",
      en: "When the computer starts, the SCM passes manual services by. It starts one only if its trigger already applies or an automatic service needs it.",
    },
  },
  {
    prompt: {
      ko: "지연된 자동 서비스가 아직 뜨지 않았는데 프로그램이 시작해 달라고 했다. 어떻게 될까?",
      en: "A delayed automatic service has not started yet, and a program asks for it. What happens?",
    },
    choices: [
      { ko: "기다리지 않고 바로 뜬다", en: "It starts at once" },
      { ko: "제 차례가 올 때까지 기다린다", en: "It waits for its turn" },
      { ko: "1058 로 거절된다", en: "The request is refused with 1058" },
      { ko: "다음에 컴퓨터를 켤 때 뜬다", en: "It starts with the next start of the computer" },
    ],
    answer: 0,
    explanation: {
      ko: "지연은 아무도 찾지 않을 때의 차례를 미룬 것이다. 부탁이 먼저 오면 그때 뜬다. 1058 은 사용 안 함일 때 나온다.",
      en: "The delay counts only while nobody asks. A request starts the service right away. 1058 is for disabled services.",
    },
  },
  {
    prompt: {
      ko: "무슨 일을 하는지 모르는 서비스가 켤 때마다 뜨는 것이 싫다. 덜 위험한 쪽은?",
      en: "You do not want an unknown service to start with the computer. Which change is safer?",
    },
    choices: [
      { ko: "실행 파일을 지운다", en: "Delete its file" },
      { ko: "사용 안 함으로 바꾼다", en: "Set it to disabled" },
      { ko: "수동으로 바꾼다", en: "Set it to manual" },
      { ko: "레지스트리에서 키를 지운다", en: "Delete its key in the registry" },
    ],
    answer: 2,
    explanation: {
      ko: "수동이면 켤 때는 뜨지 않으면서도 필요한 프로그램이나 서비스가 깨울 수 있다. 사용 안 함은 그 길까지 막는다.",
      en: "A manual service does not start with the computer, but whatever needs it can still wake it. Disabled blocks that too.",
    },
  },
];
