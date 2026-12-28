import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SVCHOST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "작업 관리자에 svchost.exe 가 70개 보인다. 어떻게 볼까?",
      en: "Task Manager shows 70 lines with svchost.exe. What does that mean?",
    },
    choices: [
      {
        ko: "같은 프로그램이 잘못해서 70번 떴다",
        en: "The same program was started 70 times by mistake",
      },
      { ko: "서비스마다 껍데기를 하나씩 쓰고 있다", en: "The services use a shell each" },
      { ko: "바이러스에 걸렸다", en: "The computer has a virus" },
      { ko: "사용자가 70명 로그인해 있다", en: "70 users are logged on" },
    ],
    answer: 1,
    explanation: {
      ko: "윈도우 10 은 메모리가 넉넉하면 서비스를 저마다의 프로세스로 나눈다. 공식 문서도 67 ~ 74개쯤이라고 적는다.",
      en: "With enough memory Windows 10 gives each service its own process. The documentation says about 67 to 74.",
    },
  },
  {
    prompt: {
      ko: "svchost.exe 하나가 CPU 를 많이 쓴다. 어느 서비스 때문인지 알려면?",
      en: "One svchost.exe uses a lot of CPU. How do you find out which service it is?",
    },
    choices: [
      { ko: "파일의 크기를 본다", en: "Look at the size of the file" },
      { ko: "컴퓨터를 다시 켜 본다", en: "Restart the computer" },
      { ko: "svchost.exe 를 하나씩 끝내 본다", en: "End one svchost.exe after another" },
      { ko: "그 PID 를 tasklist /svc 에서 찾는다", en: "Look up its PID in tasklist /svc" },
    ],
    answer: 3,
    explanation: {
      ko: "tasklist /svc 는 프로세스마다 담은 서비스의 이름을 보여 준다. 하나씩 끝내면 안에 든 서비스가 함께 죽는다.",
      en: "tasklist /svc lists the services in every process. Ending them one by one would kill the services inside.",
    },
  },
  {
    prompt: {
      ko: "한 svchost.exe 에 서비스 셋이 함께 산다. 그 가운데 하나가 메모리를 잘못 건드려 프로세스가 죽었다. 나머지 둘은?",
      en: "Three services share one svchost.exe. One of them corrupts memory and the process dies. What about the other two?",
    },
    choices: [
      { ko: "함께 멈춘다", en: "They stop as well" },
      { ko: "그대로 돈다", en: "They keep running" },
      { ko: "다른 svchost.exe 로 옮겨 간다", en: "They move to another svchost.exe" },
      { ko: "느려질 뿐이다", en: "They only get slower" },
    ],
    answer: 0,
    explanation: {
      ko: "프로세스가 사라지면 그 안에서 돌던 것이 모두 사라진다. 나누어 두면 잘못한 것만 죽는다.",
      en: "When a process is gone, everything in it is gone. If they are split, only the culprit dies.",
    },
  },
  {
    prompt: {
      ko: "가짜 svchost.exe 로 의심할 만한 것은?",
      en: "Which svchost.exe looks suspicious?",
    },
    choices: [
      { ko: "서비스를 하나만 담고 있다", en: "It holds only one service" },
      { ko: "LocalService 계정으로 돈다", en: "It runs as LocalService" },
      { ko: "내 다운로드 폴더에서 돌고 있다", en: "It runs from my Downloads folder" },
      { ko: "부모가 services.exe 다", en: "Its parent is services.exe" },
    ],
    answer: 2,
    explanation: {
      ko: "진짜는 윈도우 폴더에 있고 services.exe 가 띄운다. 자리나 이름이 다르면 확인해 본다.",
      en: "The real one is in the Windows folder and is started by services.exe. Check it if the place or the name differs.",
    },
  },
];
