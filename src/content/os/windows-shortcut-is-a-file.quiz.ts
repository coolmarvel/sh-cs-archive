// "바로 가기는 링크가 아니라 파일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SHORTCUT_IS_A_FILE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "바탕 화면의 `보고서` 를 USB 에 담아 회사에서 열었더니 열리지 않는다. USB 안의 것은 1KB 짜리 `.lnk` 파일이다. 까닭은?",
      en: "You took `report` from your desktop to work on a USB stick, and it does not open there. What is on the stick is a `.lnk` file of 1 KB. Why?",
    },
    choices: [
      {
        ko: "USB 로 옮기는 동안 파일이 잘렸다",
        en: "The file was cut off while it was copied",
      },
      {
        ko: "경로가 적힌 바로 가기만 담았고, 그 경로의 파일이 회사 컴퓨터에는 없다",
        en: "Only the shortcut with a path in it was copied, and the computer at work has no file at that path",
      },
      {
        ko: "USB 에서는 바로 가기 기능이 꺼진다",
        en: "Shortcuts are switched off on USB sticks",
      },
      {
        ko: "파일의 권한이 집 컴퓨터의 사람에게만 있다",
        en: "Only the person at the home computer has permission",
      },
    ],
    answer: 1,
    explanation: {
      ko: "바로 가기는 대상의 경로가 적힌 작은 파일입니다. 베끼면 그 파일만 베껴지고, 다른 컴퓨터에서는 그 컴퓨터의 같은 경로를 찾습니다.",
      en: "A shortcut is a small file with the path of its target inside. Copying it copies only that file, and on another computer the same path is looked up over there.",
    },
  },
  {
    prompt: {
      ko: "이름으로 파일을 여는 프로그램에게 `note.lnk` 를 주었다. 셸의 도움은 받지 않는다. 프로그램이 읽게 되는 것은?",
      en: "A program that opens files by name is given `note.lnk`, without any help from the shell. What does it read?",
    },
    choices: [
      { ko: "`note.txt` 의 내용", en: "The contents of `note.txt`" },
      {
        ko: "아무것도 읽지 못하고 거절된다",
        en: "Nothing; it is refused",
      },
      {
        ko: "`note.txt` 가 든 폴더의 목록",
        en: "The list of the folder that holds `note.txt`",
      },
      {
        ko: "바로 가기 파일 자신의 내용",
        en: "The contents of the shortcut file itself",
      },
    ],
    answer: 3,
    explanation: {
      ko: "파일 시스템에게 `.lnk` 는 보통 파일입니다. 적힌 경로를 따라가는 것은 셸이 해 주는 일입니다.",
      en: "To the file system, a `.lnk` is an ordinary file. Following the path inside is something the shell does.",
    },
  },
  {
    prompt: {
      ko: "바로 가기의 대상 `note.txt` 를 같은 폴더에서 `memo.txt` 로 이름만 바꾸었다. 바로 가기를 두 번 누르면 어떻게 될 만한가?",
      en: "The target `note.txt` was renamed to `memo.txt` in the same folder. What is likely to happen when you double-click the shortcut?",
    },
    choices: [
      {
        ko: "셸이 적어 둔 다른 정보로 `memo.txt` 를 찾아 연다",
        en: "The shell uses the other details it noted, finds `memo.txt` and opens it",
      },
      {
        ko: "경로가 틀렸으니 반드시 오류가 난다",
        en: "The path is wrong, so it must fail",
      },
      {
        ko: "빈 `note.txt` 가 새로 만들어진다",
        en: "An empty `note.txt` is created",
      },
      {
        ko: "바로 가기도 함께 이름이 바뀐다",
        en: "The shortcut is renamed as well",
      },
    ],
    answer: 0,
    explanation: {
      ko: "바로 가기에는 만든 시각 같은 정보도 적혀 있어 셸이 대상을 찾아 나섭니다. 경로만 적힌 심볼릭 링크였다면 끊겼을 것입니다.",
      en: "A shortcut also holds details such as the creation time, so the shell goes looking. A symbolic link, which holds only a path, would be broken.",
    },
  },
  {
    prompt: {
      ko: "바탕 화면의 바로 가기를 지웠다. 대상인 프로그램은 어떻게 되나?",
      en: "You delete a shortcut from the desktop. What happens to the program it pointed to?",
    },
    choices: [
      { ko: "함께 지워진다", en: "It is deleted too" },
      {
        ko: "휴지통으로 옮겨진다",
        en: "It is moved to the Recycle Bin",
      },
      { ko: "아무 일도 없다", en: "Nothing" },
      {
        ko: "다음에 켤 때 지워진다",
        en: "It is deleted at the next start",
      },
    ],
    answer: 2,
    explanation: {
      ko: "지워진 것은 경로가 적힌 파일뿐입니다. 프로그램을 없애려면 설치를 지워야 합니다.",
      en: "Only the file with the path in it is gone. To remove the program, you uninstall it.",
    },
  },
];
