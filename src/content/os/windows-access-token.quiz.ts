// "관리자 권한으로 실행은 무엇을 바꾸나: 로그인할 때 받는 표" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_ACCESS_TOKEN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "관리자가 방금 kim 을 그룹 Team 에 넣었다. 아침부터 로그인해 있던 kim 이 Team 에게만 허락한 파일을 열면?",
      en: "An administrator has just added kim to the group Team. kim, signed in since the morning, opens a file that allows only Team. What happens?",
    },
    choices: [
      {
        ko: "계정 목록이 바뀌었으니 바로 열린다",
        en: "It opens at once, since the account list has changed",
      },
      { ko: "프로그램을 껐다 켜면 열린다", en: "It opens after the program is restarted" },
      {
        ko: "로그아웃했다가 다시 로그인해야 열린다",
        en: "It opens only after signing out and in again",
      },
      {
        ko: "컴퓨터를 잠갔다 풀면 열린다",
        en: "It opens after locking and unlocking the computer",
      },
    ],
    answer: 2,
    explanation: {
      ko: "파일의 명단은 로그인할 때 받은 표와 견줍니다. 껐다 켠 프로그램도 같은 표의 사본을 받으니, 새 표를 받으려면 다시 로그인해야 합니다.",
      en: "The list of a file is compared with the token from sign-in. A restarted program receives a copy of the same token, so only a new sign-in brings a new one.",
    },
  },
  {
    prompt: {
      ko: "kim 은 Administrators 에 들어 있다. 보통으로 띄운 명령 창에서 명단이 `BUILTIN\\Administrators:(F)` 한 줄뿐인 파일을 읽으면?",
      en: "kim is in Administrators. In a command window opened the normal way, kim reads a file whose list is the single line `BUILTIN\\Administrators:(F)`. What happens?",
    },
    choices: [
      {
        ko: "거절된다. 보통 표의 관리자 그룹은 허락하는 줄에 맞지 않는다",
        en: "It is refused. In the standard token, the administrators group does not match an allowing line",
      },
      { ko: "열린다. kim 은 관리자다", en: "It opens. kim is an administrator" },
      { ko: "윈도우가 허용할지 묻는다", en: "Windows asks whether to allow it" },
      { ko: "읽기는 되고 쓰기만 거절된다", en: "Reading works and only writing is refused" },
    ],
    answer: 0,
    explanation: {
      ko: "보통 표에서 그 그룹은 거부하는 줄에만 맞습니다. 묻는 창은 관리자 표로 프로그램을 띄울 때 뜨는 것이지, 떠 있는 프로그램이 파일을 열 때 뜨지 않습니다.",
      en: "In the standard token, that group matches only denying lines. The prompt appears when a program is started with the administrator token, not when a running program opens a file.",
    },
  },
  {
    prompt: {
      ko: "편집기를 보통으로 띄워 둔 채, 명령 창 하나를 관리자 권한으로 실행했다. 이제 관리자 표를 지닌 것은?",
      en: "With an editor running the normal way, you start one command window as administrator. Which programs carry the administrator token now?",
    },
    choices: [
      { ko: "떠 있는 모든 프로그램", en: "All running programs" },
      { ko: "편집기와 명령 창", en: "The editor and the command window" },
      {
        ko: "바탕 화면과 앞으로 띄울 모든 것",
        en: "The desktop and everything started from now on",
      },
      {
        ko: "새로 띄운 명령 창과 거기서 띄우는 것",
        en: "The new command window and what is started from it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "표는 프로그램마다 지닌 사본입니다. 새 창은 관리자 표를 받고, 그 창에서 띄운 프로그램은 그 사본을 물려받습니다. 먼저 떠 있던 것은 그대로입니다.",
      en: "Each program carries its own copy. The new window got the administrator token, and programs started from it receive a copy of that one. What was running before stays as it was.",
    },
  },
  {
    prompt: {
      ko: "관리자의 보통 표에는 Administrators 가 지워지지 않고 거부에만 쓰는 그룹으로 남아 있다. 지웠다면 무엇이 달라지나?",
      en: "In the standard token of an administrator, Administrators is not removed but kept as a group used only for denials. What would change if it were removed?",
    },
    choices: [
      { ko: "로그인이 되지 않는다", en: "Signing in would fail" },
      {
        ko: "관리자를 거부하는 줄을 비껴갈 수 있다",
        en: "Lines that deny administrators could be dodged",
      },
      { ko: "모든 파일을 열 수 있다", en: "Every file could be opened" },
      {
        ko: "관리자 권한으로 실행할 때 묻지 않는다",
        en: "Run as administrator would no longer ask",
      },
    ],
    answer: 1,
    explanation: {
      ko: "관리자를 거부하고 kim 을 허락한 파일을 생각하면 됩니다. 표에 그 그룹이 없으면 거부하는 줄이 맞지 않아 다음 줄로 열립니다. 힘을 덜어 낸 표가 오히려 더 많이 열면 안 됩니다.",
      en: "Think of a file that denies administrators and allows kim. Without the group in the token, the denying line would not match, and the next line would open the file. A token with less power must not open more.",
    },
  },
];
