import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_PATH_AND_PATHEXT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PATH 가 C:\\two;C:\\three 이고, C:\\two 에 tool.cmd, C:\\three 에 tool.exe 가 있다. 지금 폴더에는 없다. 명령 프롬프트에서 tool 을 치면?",
      en: "PATH is C:\\two;C:\\three. There is a tool.cmd in C:\\two and a tool.exe in C:\\three, and none in the current folder. What does tool run in the Command Prompt?",
    },
    choices: [
      { ko: "C:\\three\\tool.exe", en: "C:\\three\\tool.exe" },
      { ko: "C:\\two\\tool.cmd", en: "C:\\two\\tool.cmd" },
      { ko: "둘 다 차례로", en: "Both, one after the other" },
      { ko: "둘이라서 오류가 난다", en: "Neither: two matches are an error" },
    ],
    answer: 1,
    explanation: {
      ko: "폴더가 먼저다. 앞 폴더에서 무엇이든 찾으면 뒤 폴더는 보지 않는다.",
      en: "Folders come first. Once anything is found in the earlier folder, the later one is not looked at.",
    },
  },
  {
    prompt: {
      ko: "한 폴더에 tool.bat 과 tool.exe 가 함께 있다. 그 폴더에서 배치 파일을 실행하려면?",
      en: "tool.bat and tool.exe are in the same folder. How do you run the batch file from that folder?",
    },
    choices: [
      { ko: "tool 이라고 친다", en: "Type tool" },
      { ko: "tool 을 두 번 친다", en: "Type tool twice" },
      { ko: "where tool 이라고 친다", en: "Type where tool" },
      { ko: "tool.bat 이라고 확장자까지 친다", en: "Type tool.bat, with the extension" },
    ],
    answer: 3,
    explanation: {
      ko: "확장자를 빼면 PATHEXT 에서 앞선 .EXE 가 이긴다. 확장자까지 치면 그 이름부터 찾는다.",
      en: "Without the extension, .EXE wins because it comes earlier in PATHEXT. With it, that very name is looked for first.",
    },
  },
  {
    prompt: {
      ko: "새 버전의 폴더를 PATH 의 맨 뒤에 더했는데 여전히 옛 버전이 실행된다. 창은 새로 열었다. 까닭은?",
      en: "The folder of a new version was added at the end of PATH, but the old version still runs. The window is a new one. Why?",
    },
    choices: [
      {
        ko: "옛 버전의 폴더가 목록에서 더 앞에 있다",
        en: "The folder of the old version is earlier on the list",
      },
      { ko: "PATH 에는 폴더를 하나만 적을 수 있다", en: "PATH can hold only one folder" },
      { ko: "새 버전은 PATHEXT 에도 적어야 한다", en: "The new version must be in PATHEXT too" },
      { ko: "윈도우는 늘 오래된 파일을 고른다", en: "Windows always picks the older file" },
    ],
    answer: 0,
    explanation: {
      ko: "앞 폴더에서 찾으면 멈춘다. 새 폴더를 앞으로 옮기거나 옛 폴더를 목록에서 뺀다.",
      en: "The search stops in the earlier folder. Move the new folder to the front or take the old one off the list.",
    },
  },
  {
    prompt: {
      ko: "명령 프롬프트에서 tool 을 치면 어느 파일이 실행될지 미리 알려면?",
      en: "How do you find out in the Command Prompt which file tool would run?",
    },
    choices: [
      { ko: "where tool 의 마지막 줄을 본다", en: "Look at the last line of where tool" },
      { ko: "dir tool 의 첫 줄을 본다", en: "Look at the first line of dir tool" },
      {
        ko: "where tool 에 맨 먼저 나온 폴더를 본다",
        en: "Look at the folder that where tool lists first",
      },
      { ko: "set tool 의 값을 본다", en: "Look at the value shown by set tool" },
    ],
    answer: 2,
    explanation: {
      ko: "where 는 지금 폴더부터 PATH 의 차례로 폴더마다 찾은 것을 보여 준다. 맨 앞 폴더의 파일이 실행되고, 거기 여럿 있으면 PATHEXT 에서 앞선 것이다.",
      en: "where goes from the current folder along PATH and lists what it finds in each. The file in the first folder runs; if there are several in it, the one earliest in PATHEXT.",
    },
  },
];
