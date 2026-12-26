import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_WRONG_PROGRAM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "압축을 푼 폴더에 git.exe 라는 낯선 파일이 있다. 그 폴더에서 git 을 쳤을 때 그 파일이 실행되는 것은?",
      en: "A folder with an unpacked archive contains a strange file named git.exe. Where does typing git in that folder run it?",
    },
    choices: [
      { ko: "PowerShell", en: "In PowerShell" },
      { ko: "명령 프롬프트와 PowerShell 모두", en: "In both the Command Prompt and PowerShell" },
      { ko: "명령 프롬프트", en: "In the Command Prompt" },
      { ko: "어느 쪽도 아니다", en: "In neither" },
    ],
    answer: 2,
    explanation: {
      ko: "명령 프롬프트는 지금 폴더를 PATH 보다 먼저 본다. PowerShell 은 지금 폴더를 보지 않는다.",
      en: "The Command Prompt looks in the current folder before PATH. PowerShell does not look there at all.",
    },
  },
  {
    prompt: {
      ko: "프로그램이 CreateProcess 에 C:\\my app\\tool.exe 를 따옴표 없이 주었다. 여태 잘 됐다. 언제 문제가 될까?",
      en: "A program passes C:\\my app\\tool.exe to CreateProcess without quotes. It has always worked. When does it become a problem?",
    },
    choices: [
      { ko: "C:\\my.exe 라는 파일이 생겼을 때", en: "When a file named C:\\my.exe appears" },
      { ko: "컴퓨터를 다시 켰을 때", en: "After a restart" },
      {
        ko: "tool.exe 를 새 버전으로 바꿨을 때",
        en: "When tool.exe is replaced by a newer version",
      },
      { ko: "PATH 가 길어졌을 때", en: "When PATH becomes longer" },
    ],
    answer: 0,
    explanation: {
      ko: "빈칸마다 끊어 본 첫 후보가 C:\\my.exe 다. 그 파일이 생기면 그것이 대신 실행된다.",
      en: "Cut at the blanks, the first candidate is C:\\my.exe. Once that file exists, it runs instead.",
    },
  },
  {
    prompt: {
      ko: "NoDefaultCurrentDirectoryInExePath 변수의 값을 0 으로 정했다. 명령 프롬프트는?",
      en: "The variable NoDefaultCurrentDirectoryInExePath was given the value 0. What does the Command Prompt do?",
    },
    choices: [
      {
        ko: "0 이니 예전처럼 지금 폴더를 먼저 본다",
        en: "It is 0, so the current folder comes first as before",
      },
      {
        ko: "변수가 있으니 지금 폴더를 건너뛴다",
        en: "The variable exists, so the current folder is skipped",
      },
      { ko: "아무 명령도 실행하지 않는다", en: "It runs no commands at all" },
      { ko: "PATH 를 보지 않는다", en: "It does not look at PATH" },
    ],
    answer: 1,
    explanation: {
      ko: "값은 보지 않고 있는지만 본다. 되돌리려면 변수를 지운다.",
      en: "Only its existence counts, not its value. To go back, remove the variable.",
    },
  },
  {
    prompt: {
      ko: "PowerShell 에서 빈칸이 든 경로의 프로그램을 실행하려면?",
      en: "How do you run a program whose path contains a blank in PowerShell?",
    },
    choices: [
      { ko: "C:\\my app\\tool.exe 라고 그대로 친다", en: "Type C:\\my app\\tool.exe as it is" },
      { ko: "빈칸을 밑줄로 바꿔 친다", en: "Replace the blank with an underscore" },
      { ko: '"C:\\my app\\tool.exe" 라고만 친다', en: 'Type just "C:\\my app\\tool.exe"' },
      { ko: '& "C:\\my app\\tool.exe" 라고 친다', en: 'Type & "C:\\my app\\tool.exe"' },
    ],
    answer: 3,
    explanation: {
      ko: "따옴표만 쓰면 글자로 보고 그대로 보여 준다. & 가 그것을 실행하라는 뜻이다.",
      en: "Quotes alone make it text, which is simply shown. The & says that it is to be run.",
    },
  },
];
