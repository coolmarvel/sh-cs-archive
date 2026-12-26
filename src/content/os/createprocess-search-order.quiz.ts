import type { QuizQuestion } from "@/lib/quiz";

export const CREATEPROCESS_SEARCH_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "System32 와 PATH 의 첫 폴더에 이름이 같은 .exe 가 하나씩 있다. 프로그램이 CreateProcess 에 이름만 주면?",
      en: "There is an .exe of the same name in System32 and in the first folder of PATH. A program gives only the name to CreateProcess. Which one runs?",
    },
    choices: [
      { ko: "PATH 의 것", en: "The one in PATH" },
      { ko: "System32 의 것", en: "The one in System32" },
      { ko: "더 새로운 것", en: "The newer one" },
      { ko: "둘이라서 오류", en: "Neither: two matches are an error" },
    ],
    answer: 1,
    explanation: {
      ko: "윈도우의 폴더 셋이 PATH 보다 먼저다. 명령 프롬프트는 지금 폴더를 본 뒤 PATH 에 적힌 차례만 따진다.",
      en: "The three folders of Windows come before PATH. The Command Prompt looks in the current folder first, and after that only the order written in PATH counts.",
    },
  },
  {
    prompt: {
      ko: "PATH 의 폴더에 lint.cmd 가 있다. 명령 창에서는 lint 가 되는데, 편집기가 lint 라는 이름으로 띄우면 없다고 한다. 까닭은?",
      en: "A folder of PATH holds lint.cmd. lint works in a command window, but when an editor starts it by the name lint, it is not found. Why?",
    },
    choices: [
      { ko: "편집기는 PATH 를 받지 못한다", en: "Editors do not receive PATH" },
      { ko: ".cmd 는 관리자만 실행할 수 있다", en: "Only administrators can run a .cmd" },
      { ko: "이름이 너무 짧다", en: "The name is too short" },
      {
        ko: "이름에 .exe 만 붙여 lint.exe 를 찾는다",
        en: "Only .exe is added, so lint.exe is searched for",
      },
    ],
    answer: 3,
    explanation: {
      ko: "PATHEXT 의 확장자를 붙여 보는 것은 셸이다. 배치 파일은 cmd.exe /c 로 맡긴다.",
      en: "Trying the extensions of PATHEXT is what a shell does. Leave batch files to cmd.exe /c.",
    },
  },
  {
    prompt: {
      ko: "실행 창에 excel 을 치면 열리는데 명령 프롬프트에 치면 찾을 수 없다고 나온다. 명령 프롬프트에서 이름만으로 열려면?",
      en: "excel opens from the Run box but is not recognized in the Command Prompt. How do you open it by name from the Command Prompt?",
    },
    choices: [
      { ko: "start excel", en: "start excel" },
      { ko: "where excel", en: "where excel" },
      { ko: "call excel", en: "call excel" },
      { ko: "set excel", en: "set excel" },
    ],
    answer: 0,
    explanation: {
      ko: "start 는 실행 창처럼 App Paths 등록표를 본다. 거기에 엑셀의 자리가 적혀 있다.",
      en: "Like the Run box, start reads the App Paths register, where the place of Excel is written.",
    },
  },
  {
    prompt: {
      ko: "main.exe 가 helper.exe 를 이름만으로 띄운다. PATH 를 고치지 않고 늘 찾게 하려면 어디에 두면 될까?",
      en: "main.exe starts helper.exe by its bare name. Where do you put it so that it is always found without changing PATH?",
    },
    choices: [
      { ko: "바탕 화면", en: "On the desktop" },
      { ko: "내려받기 폴더", en: "In the Downloads folder" },
      { ko: "main.exe 와 같은 폴더", en: "In the same folder as main.exe" },
      { ko: "아무 데나, 어차피 모두 찾는다", en: "Anywhere, since everything is searched" },
    ],
    answer: 2,
    explanation: {
      ko: "띄우는 프로그램이 든 폴더를 맨 먼저 본다. 지금 폴더가 어디든 상관이 없다.",
      en: "The folder of the program that asks is looked at first, whatever the current folder is.",
    },
  },
];
