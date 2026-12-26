import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_PERSISTENT_VARIABLES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "명령 창에서 setx TOOL_HOME C:\\Tools 를 치고, 바로 그 창에서 echo %TOOL_HOME% 을 쳤다. 결과는?",
      en: "In a command window, setx TOOL_HOME C:\\Tools was typed, and then echo %TOOL_HOME% in the same window. What is the result?",
    },
    choices: [
      { ko: "C:\\Tools 가 나온다", en: "It shows C:\\Tools" },
      { ko: "빈 줄이 나온다", en: "It shows an empty line" },
      {
        ko: "값이 없어 친 글자가 그대로 나온다",
        en: "There is no value, so the text appears as it was typed",
      },
      { ko: "권한이 없다는 오류가 나온다", en: "It reports that access is denied" },
    ],
    answer: 2,
    explanation: {
      ko: "setx 는 레지스트리에 적는다. 이 창의 목록은 그대로라서 바꿔 넣을 값이 없다.",
      en: "setx writes to the registry. The list of this window is as before, so there is no value to put in.",
    },
  },
  {
    prompt: {
      ko: "TEMP 가 시스템 변수와 사용자 변수에 모두 있다. 새 창의 TEMP 는?",
      en: "TEMP exists both as a system variable and as a user variable. What is TEMP in a new window?",
    },
    choices: [
      { ko: "사용자 변수의 값", en: "The value of the user variable" },
      { ko: "시스템 변수의 값", en: "The value of the system variable" },
      { ko: "두 값을 이어 붙인 것", en: "Both values joined together" },
      { ko: "먼저 만든 쪽의 값", en: "The value that was created first" },
    ],
    answer: 0,
    explanation: {
      ko: "이름이 같으면 사용자 변수가 이긴다. 둘을 이어 붙이는 것은 Path 다.",
      en: "If the names are the same, the user variable wins. Path is the one where both are joined.",
    },
  },
  {
    prompt: {
      ko: "값을 바꾼 뒤 편집기 안에서 터미널을 새로 열었는데 새 값이 없다. 맞는 설명은?",
      en: "After changing a value, you open a new terminal inside your editor, and the new value is missing. Which explanation is right?",
    },
    choices: [
      {
        ko: "편집기 안에서는 환경 변수를 쓸 수 없다",
        en: "Environment variables cannot be used inside an editor",
      },
      { ko: "컴퓨터를 다시 켜야만 값이 저장된다", en: "Values are stored only after a restart" },
      {
        ko: "터미널은 열린 시각이 늦을수록 옛 값을 받는다",
        en: "The later a terminal is opened, the older its values",
      },
      {
        ko: "터미널은 편집기의 자식이라 편집기가 가진 옛 목록을 받는다",
        en: "The terminal is a child of the editor and receives the old list the editor has",
      },
    ],
    answer: 3,
    explanation: {
      ko: "언제 열었는지가 아니라 누가 띄웠는지가 중요하다. 편집기를 모두 닫고 다시 열면 된다.",
      en: "What matters is who started it, not when. Close the editor completely and open it again.",
    },
  },
  {
    prompt: {
      ko: "Path 가 1,500자인 컴퓨터에서 setx 로 Path 를 고치면?",
      en: "What happens if Path is changed with setx on a computer where it is 1,500 characters long?",
    },
    choices: [
      { ko: "아무것도 저장하지 않고 멈춘다", en: "It stops and stores nothing" },
      {
        ko: "1,024자에서 잘린 값이 저장되고 성공했다고 나온다",
        en: "The value is cut at 1,024 characters and stored, and success is reported",
      },
      { ko: "긴 값은 둘로 나뉘어 저장된다", en: "The long value is stored in two parts" },
      {
        ko: "사용자 변수 대신 시스템 변수에 저장된다",
        en: "It goes to the system variables instead",
      },
    ],
    answer: 1,
    explanation: {
      ko: "경고가 한 줄 나오지만 잘린 값이 저장된다. 뒤쪽 폴더들이 사라지니 환경 변수 창에서 고친다.",
      en: "One line of warning appears, but the shortened value is stored. The folders at the end are lost, so use the environment variables window.",
    },
  },
];
