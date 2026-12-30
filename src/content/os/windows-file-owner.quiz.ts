// "관리자로 열어도 거부될 때: 주인과 소유권 가져오기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_FILE_OWNER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`diary.txt` 의 주인은 kim 이고, 명단에는 lee 의 줄만 있다. kim 이 보통 창에서 할 수 있는 것은?",
      en: "The owner of `diary.txt` is kim, and its list only has a line for lee. What can kim do in an ordinary window?",
    },
    choices: [
      { ko: "파일의 내용을 바로 읽는다", en: "Read the contents right away" },
      {
        ko: "아무것도 못 한다. 관리자가 풀어 주어야 한다",
        en: "Nothing: an administrator has to help",
      },
      { ko: "명단에 제 줄을 더한 다음 읽는다", en: "Add a line to the list, then read" },
      { ko: "내용을 바꿀 수는 있지만 읽지는 못한다", en: "Change the contents, but not read them" },
    ],
    answer: 2,
    explanation: {
      ko: "주인에게 늘 있는 것은 명단을 보고 고칠 권한뿐입니다. 읽기는 명단에 허락하는 줄이 있어야 하니, `icacls diary.txt /grant kim:F` 로 먼저 더합니다.",
      en: "All an owner always has is the right to see and edit the list. Reading needs a line that allows it, so `icacls diary.txt /grant kim:F` comes first.",
    },
  },
  {
    prompt: {
      ko: "관리자 창에서 `takeown /f old.txt` 가 성공했다. 그런데 파일이 여전히 열리지 않고, 명단에는 지운 계정의 번호만 있다. 다음에 할 일은?",
      en: "In an administrator window, `takeown /f old.txt` succeeded. The file still does not open, and its list only has the number of a deleted account. What comes next?",
    },
    choices: [
      {
        ko: "`icacls old.txt /grant` 로 내 계정의 줄을 더한다",
        en: "Add a line for your account with `icacls old.txt /grant`",
      },
      { ko: "`takeown` 을 한 번 더 한다", en: "Run `takeown` once more" },
      {
        ko: "지운 계정을 같은 이름으로 다시 만든다",
        en: "Make the deleted account again under the same name",
      },
      { ko: "로그아웃했다가 다시 로그인한다", en: "Sign out and in again" },
    ],
    answer: 0,
    explanation: {
      ko: "`takeown` 은 주인만 바꾸고 명단은 그대로 둡니다. 주인이 되었으니 이제 명단을 고칠 수 있습니다. 같은 이름으로 계정을 만들어도 번호가 달라 옛 줄에 맞지 않습니다.",
      en: "`takeown` changes only the owner and leaves the list alone. As the owner you can edit the list now. An account made under the same name gets another number and does not match the old line.",
    },
  },
  {
    prompt: {
      ko: "폴더 `box` 에서 lee 의 권한은 `F` 이고, 그 안의 `a.txt` 에서는 `R` 뿐이다. 거부하는 줄은 없다. lee 가 `a.txt` 를 지우면?",
      en: "lee has `F` on the folder `box`, but only `R` on `a.txt` inside it. There are no denying lines. What happens when lee deletes `a.txt`?",
    },
    choices: [
      {
        ko: "거절된다. 파일에 지우기 권한이 없다",
        en: "Refused: there is no right to delete on the file",
      },
      { ko: "주인이 아니면 언제나 거절된다", en: "Always refused unless lee is the owner" },
      { ko: "내용만 비워지고 파일은 남는다", en: "The contents are emptied, and the file stays" },
      {
        ko: "지워진다. 폴더의 `F` 에 안에 든 것 지우기가 있다",
        en: "It is deleted: `F` on the folder includes deleting what is inside",
      },
    ],
    answer: 3,
    explanation: {
      ko: "지우기는 파일의 명단이나 폴더의 명단, 한 곳만 허락하면 됩니다. 폴더의 권한이 `M` 이었다면 이 권한이 없어 거절됩니다.",
      en: "Deleting has to be allowed in one place only, the file's list or the folder's. With `M` on the folder instead, that right would be missing, and it would be refused.",
    },
  },
  {
    prompt: {
      ko: "관리자 창에서 `C:\\Windows\\System32\\notepad.exe` 를 다른 파일로 덮어쓰려 하자 거절되었다. 까닭은?",
      en: "In an administrator window, someone tries to overwrite `C:\\Windows\\System32\\notepad.exe` and is refused. Why?",
    },
    choices: [
      {
        ko: "관리자 창에서는 파일을 덮어쓸 수 없다",
        en: "Files cannot be overwritten in an administrator window",
      },
      {
        ko: "명단이 `Administrators` 에게 읽기와 실행만 허락한다",
        en: "The list allows `Administrators` only to read and run it",
      },
      {
        ko: "`Administrators` 를 거부하는 줄이 있다",
        en: "There is a line that denies `Administrators`",
      },
      {
        ko: "`System32` 는 윈도우가 켜져 있는 동안 늘 잠겨 있다",
        en: "`System32` is always locked while Windows is running",
      },
    ],
    answer: 1,
    explanation: {
      ko: "모든 권한은 `TrustedInstaller` 에게만 있고 주인도 그 서비스입니다. 관리자도 명단을 지키므로 거절됩니다. 윈도우를 지키려고 그렇게 해 둔 것입니다.",
      en: "Only `TrustedInstaller` has full control, and that service is the owner too. Administrators are bound by the list, so they are refused. It is set up that way to protect Windows.",
    },
  },
];
