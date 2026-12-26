import type { QuizQuestion } from "@/lib/quiz";

export const POWERSHELL_COMMAND_LOOKUP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PowerShell 5.1 에서 where git 을 쳤더니 아무것도 나오지 않고 끝났다. 까닭은?",
      en: "In PowerShell 5.1, where git ended without showing anything. Why?",
    },
    choices: [
      { ko: "git 이 설치되어 있지 않다", en: "git is not installed" },
      { ko: "PATH 가 비어 있다", en: "PATH is empty" },
      {
        ko: "where 는 Where-Object 의 별칭이라 파일을 찾지 않았다",
        en: "where is an alias of Where-Object, so no file was searched for",
      },
      { ko: "관리자 권한이 필요하다", en: "It needs administrator rights" },
    ],
    answer: 2,
    explanation: {
      ko: "별칭이 바깥 프로그램보다 먼저다. where.exe git 이라고 치면 파일을 찾는다.",
      en: "Aliases come before outside programs. where.exe git searches for the file.",
    },
  },
  {
    prompt: {
      ko: "build 라는 함수를 만들었고, PATH 의 폴더에는 build.exe 가 있다. build 라고 치면?",
      en: "You have made a function named build, and a folder of PATH holds a build.exe. What does build run?",
    },
    choices: [
      { ko: "함수가 실행된다", en: "The function" },
      { ko: "build.exe 가 실행된다", en: "build.exe" },
      { ko: "둘 다 실행된다", en: "Both" },
      { ko: "이름이 겹친다는 오류가 난다", en: "Neither: the clash is an error" },
    ],
    answer: 0,
    explanation: {
      ko: "종류의 차례는 별칭, 함수, cmdlet, 바깥 프로그램이다. 함수에서 멈춘다.",
      en: "The order of kinds is alias, function, cmdlet, outside program. The search stops at the function.",
    },
  },
  {
    prompt: {
      ko: "지금 폴더에 tool.bat 이 있고 PATH 에는 없다. PowerShell 에서 실행하려면?",
      en: "tool.bat is in the current folder and in no folder of PATH. How do you run it in PowerShell?",
    },
    choices: [
      { ko: "tool", en: "tool" },
      { ko: "tool.bat", en: "tool.bat" },
      { ko: "where tool", en: "where tool" },
      { ko: ".\\tool", en: ".\\tool" },
    ],
    answer: 3,
    explanation: {
      ko: "이름만 치면 확장자를 붙여도 지금 폴더는 보지 않는다. .\\ 로 자리를 적는다.",
      en: "With a bare name, even with its extension, the current folder is not searched. .\\ writes down the place.",
    },
  },
  {
    prompt: {
      ko: "같은 이름의 명령이 여럿인지, 어느 것이 실행되는지 PowerShell 에서 보려면?",
      en: "How do you see in PowerShell whether several commands share a name and which one runs?",
    },
    choices: [
      { ko: "Get-Alias 만 본다", en: "Look only at Get-Alias" },
      { ko: "Get-Command 이름 -All", en: "Get-Command name -All" },
      { ko: "echo %PATH%", en: "echo %PATH%" },
      { ko: "이름을 두 번 친다", en: "Type the name twice" },
    ],
    answer: 1,
    explanation: {
      ko: "차례대로 모두 나오고 맨 위가 실행되는 것이다. -All 을 빼면 그 하나만 나온다.",
      en: "All of them appear in order, and the top one is the one that runs. Without -All only that one is shown.",
    },
  },
];
