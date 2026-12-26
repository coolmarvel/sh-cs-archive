// "윈도우 경로의 종류" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_PATH_KINDS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "D: 에서 마지막으로 있던 폴더가 D:\\data 다. D:report.txt 는 어느 파일인가?",
      en: "The last folder used on D: is D:\\data. Which file is D:report.txt?",
    },
    choices: [
      { ko: "D:\\report.txt", en: "D:\\report.txt" },
      { ko: "C:\\data\\report.txt", en: "C:\\data\\report.txt" },
      { ko: "D:\\data\\report.txt", en: "D:\\data\\report.txt" },
      {
        ko: "올바르지 않은 경로라 오류가 난다",
        en: "None, the path is invalid and gives an error",
      },
    ],
    answer: 2,
    explanation: {
      ko: "D: 뒤에 \\ 가 없으면 뿌리가 아니라 D: 에서 마지막으로 있던 폴더가 기준이다.",
      en: "Without a \\ after D:, the path does not start from the root but from the last folder used on D:.",
    },
  },
  {
    prompt: {
      ko: "지금 있는 폴더나 드라이브가 달라져도 같은 곳을 가리키는 경로는?",
      en: "Which path names the same place whatever the current folder and drive are?",
    },
    choices: [
      { ko: "\\temp\\log.txt", en: "\\temp\\log.txt" },
      { ko: "C:temp\\log.txt", en: "C:temp\\log.txt" },
      { ko: "..\\temp\\log.txt", en: "..\\temp\\log.txt" },
      { ko: "\\\\server\\share\\log.txt", en: "\\\\server\\share\\log.txt" },
    ],
    answer: 3,
    explanation: {
      ko: "공유 폴더의 경로에는 아무것도 붙지 않는다. 첫째는 지금 있는 드라이브, 둘째는 C: 의 자리, 셋째는 지금 있는 폴더에 따라 달라진다.",
      en: "Nothing is put in front of the path of a shared folder. The first depends on the current drive, the second on the place kept for C:, the third on the current folder.",
    },
  },
  {
    prompt: {
      ko: "C:\\Windows 에서 cd D:\\data 를 쳤다. 오류 메시지는 없는데 줄 앞이 여전히 C:\\Windows> 다. 무슨 일인가?",
      en: "In C:\\Windows you type cd D:\\data. There is no error message, yet the line still begins with C:\\Windows>. What happened?",
    },
    choices: [
      { ko: "D:\\data 폴더가 없다", en: "There is no folder D:\\data" },
      {
        ko: "D: 의 자리만 바뀌었다. 창은 C: 에 있다",
        en: "Only the place on D: changed; the window is on C:",
      },
      { ko: "권한이 없어 옮기지 못했다", en: "You lack the right to go there" },
      { ko: "아무 일도 하지 않는 명령이다", en: "The command does nothing" },
    ],
    answer: 1,
    explanation: {
      ko: "cd 는 드라이브를 옮기지 않는다. D: 를 치면 방금 정한 D:\\data 로 간다. 한 번에 하려면 cd /d D:\\data 다.",
      en: "cd does not change the drive. Type D: and you arrive in D:\\data, the place just set. cd /d D:\\data does both at once.",
    },
  },
  {
    prompt: {
      ko: "설정에서 읽은 경로가 완전한 경로인지 가리려 한다. 맞는 것은?",
      en: "You want to tell whether a path from a settings file is fully qualified. Which test is right?",
    },
    choices: [
      {
        ko: "글자와 콜론으로 시작하면 완전하다",
        en: "It is if it begins with a letter and a colon",
      },
      { ko: "\\ 가 하나라도 들어 있으면 완전하다", en: "It is if it contains any \\" },
      {
        ko: "C:\\ 처럼 콜론 뒤의 \\ 까지 있거나 \\\\ 로 시작하면 완전하다",
        en: "It is if a \\ follows the colon, as in C:\\, or if it begins with \\\\",
      },
      { ko: ".. 이 없으면 완전하다", en: "It is if it contains no .." },
    ],
    answer: 2,
    explanation: {
      ko: "C:temp 는 글자와 콜론으로 시작하지만 C: 에서 마지막으로 있던 폴더에 따라 달라진다. C:\\a\\..\\b 는 .. 이 있어도 늘 같은 곳이다.",
      en: "C:temp begins with a letter and a colon, yet it depends on the last folder used on C:. C:\\a\\..\\b contains .. and is still always the same place.",
    },
  },
];
