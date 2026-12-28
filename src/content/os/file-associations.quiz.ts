import type { QuizQuestion } from "@/lib/quiz";

export const FILE_ASSOCIATIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HKCR\\.abc 의 기본값에 적혀 있는 것은?",
      en: "What does the default value of HKCR\\.abc hold?",
    },
    choices: [
      { ko: "여는 프로그램의 경로", en: "The path of the program that opens the file" },
      { ko: "마지막으로 연 파일의 경로", en: "The path of the file opened last" },
      { ko: "파일 종류의 이름", en: "The name of a file type" },
      { ko: "확장자의 설명", en: "A description of the extension" },
    ],
    answer: 2,
    explanation: {
      ko: "그 이름의 키로 한 번 더 가야 shell\\open\\command 에서 명령을 만난다.",
      en: "The command is one step further, in shell\\open\\command of the key with that name.",
    },
  },
  {
    prompt: {
      ko: ".abc 와 .abcx 가 모두 Abc.File 을 가리킨다. 프로그램을 다른 폴더로 옮겼다면 여는 명령을 몇 곳에서 고쳐야 할까?",
      en: "Both .abc and .abcx point to Abc.File. The program moved to another folder. In how many places must the command be changed?",
    },
    choices: [
      { ko: "한 곳. Abc.File 의 명령", en: "One: the command of Abc.File" },
      { ko: "두 곳. 확장자마다 하나씩", en: "Two: one for each extension" },
      { ko: "세 곳. 확장자 둘과 종류 하나", en: "Three: two extensions and one type" },
      { ko: "파일마다 하나씩", en: "One for every file" },
    ],
    answer: 0,
    explanation: {
      ko: "확장자에는 종류의 이름만 있다. 명령은 종류의 shell\\open\\command 한 곳에 있다.",
      en: "The extensions hold only the name of the type. The command exists once, in shell\\open\\command of the type.",
    },
  },
  {
    prompt: {
      ko: '여는 명령이 "C:\\App\\abc.exe" %1 이다. 이름에 빈칸이 있는 파일만 열리지 않는다. 까닭은?',
      en: 'The command is "C:\\App\\abc.exe" %1. Only files with a space in the name fail to open. Why?',
    },
    choices: [
      { ko: "윈도우는 빈칸이 든 이름을 못 쓴다", en: "Windows does not allow spaces in names" },
      { ko: "확장자가 빈칸 앞에서 끝난다", en: "The extension ends before the space" },
      { ko: "빈칸이 든 파일은 관리자만 연다", en: "Only administrators can open such files" },
      {
        ko: "%1 에 따옴표가 없어 경로가 갈라진다",
        en: "%1 has no quotes, so the path is split",
      },
    ],
    answer: 3,
    explanation: {
      ko: '프로그램은 경로 하나 대신 조각 둘을 받는다. "%1" 처럼 따옴표를 씌운다.',
      en: 'The program receives two pieces instead of one path. Write "%1" with quotes.',
    },
  },
  {
    prompt: {
      ko: "HKCR\\.html 에는 htmlfile 이라고 적혀 있다. 그런데 더블클릭하면 그 종류의 프로그램이 아닌 다른 브라우저가 열린다. 까닭은?",
      en: "HKCR\\.html says htmlfile, yet a double-click opens a different browser than the one of that type. Why?",
    },
    choices: [
      { ko: "레지스트리가 망가졌다", en: "The registry is damaged" },
      {
        ko: "내가 고른 앱이 UserChoice 에 있고, 그것이 먼저다",
        en: "The app I picked is in UserChoice, and that comes first",
      },
      { ko: "더블클릭은 레지스트리를 보지 않는다", en: "A double-click does not use the registry" },
      { ko: "나중에 설치한 브라우저가 늘 이긴다", en: "The browser installed last always wins" },
    ],
    answer: 1,
    explanation: {
      ko: "연결 프로그램 창에서 고른 앱은 HKCR 이 아니라 내 쪽의 FileExts 아래에 따로 적힌다.",
      en: 'The app picked in the "Open with" window is kept below FileExts on my side, not in HKCR.',
    },
  },
];
