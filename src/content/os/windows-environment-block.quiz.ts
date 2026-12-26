import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_ENVIRONMENT_BLOCK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "COLOR 가 blue 인 창에서 프로그램을 띄웠다. 그 뒤 창에서 set COLOR=green 을 쳤다. 아직 돌고 있는 그 프로그램의 COLOR 는?",
      en: "A program was started from a window where COLOR is blue. Then set COLOR=green was typed in the window. What is COLOR in the program, which is still running?",
    },
    choices: [
      { ko: "green 으로 바뀐다", en: "It changes to green" },
      { ko: "그대로 blue 다", en: "It is still blue" },
      { ko: "사라진다", en: "It disappears" },
      { ko: "창을 닫을 때 green 이 된다", en: "It becomes green when the window closes" },
    ],
    answer: 1,
    explanation: {
      ko: "목록은 태어날 때 한 번 베껴 받는다. 그 뒤에 부모가 바꾼 값은 자식에게 가지 않는다.",
      en: "The list is copied once, at birth. What the parent changes later does not reach the child.",
    },
  },
  {
    prompt: {
      ko: "작은 프로그램이 제 COLOR 를 red 로 바꾸고 끝났다. 그것을 띄운 창의 COLOR 는?",
      en: "A small program set its COLOR to red and ended. What about COLOR in the window that started it?",
    },
    choices: [
      { ko: "red 가 된다", en: "It becomes red" },
      { ko: "비워진다", en: "It is emptied" },
      { ko: "바뀌지 않는다", en: "It does not change" },
      { ko: "새 창에서만 red 다", en: "It is red only in new windows" },
    ],
    answer: 2,
    explanation: {
      ko: "프로그램이 바꾼 것은 제 사본이다. 프로그램이 끝나면 사본도 함께 사라진다.",
      en: "The program changed its own copy, and that copy went away with the program.",
    },
  },
  {
    prompt: {
      ko: "PowerShell 에서 변수를 정하는 배치 파일을 실행했다. 오류는 없었는데 변수가 보이지 않는다. 까닭은?",
      en: "A batch file that sets a variable was run in PowerShell. There was no error, but the variable is not there. Why?",
    },
    choices: [
      {
        ko: "배치 파일은 자식으로 뜬 명령 프롬프트가 읽었다",
        en: "The batch file was read by a Command Prompt started as a child",
      },
      { ko: "PowerShell 에는 환경 변수가 없다", en: "PowerShell has no environment variables" },
      { ko: "이름의 대소문자가 달랐다", en: "Upper and lower case differed in the name" },
      { ko: "컴퓨터를 다시 켜야 한다", en: "The computer has to be restarted" },
    ],
    answer: 0,
    explanation: {
      ko: "바뀐 것은 자식의 목록이고, 자식이 끝나면서 사라졌다. PowerShell 의 목록은 그대로다.",
      en: "The list of the child was changed, and it went away with the child. The list of PowerShell is as before.",
    },
  },
  {
    prompt: {
      ko: "명령 프롬프트에서 실행할 배치 파일이 창의 변수를 바꾸지 않게 하려면?",
      en: "How do you keep a batch file run in the Command Prompt from changing the window's variables?",
    },
    choices: [
      { ko: "파일 이름을 대문자로 한다", en: "Give the file a name in capitals" },
      { ko: "변수 이름을 길게 짓는다", en: "Use long variable names" },
      { ko: "파일을 두 번 실행한다", en: "Run the file twice" },
      { ko: "파일의 첫 줄에 setlocal 을 둔다", en: "Put setlocal on the first line of the file" },
    ],
    answer: 3,
    explanation: {
      ko: "setlocal 뒤에 바꾼 값은 파일이 끝날 때 원래대로 돌아간다.",
      en: "Values changed after setlocal are put back when the file ends.",
    },
  },
];
