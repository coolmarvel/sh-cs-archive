// "윈도우가 경로를 다듬는 다섯 단계" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_PATH_NORMALIZATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "지금 있는 폴더가 C:\\work\\site 일 때 ..\\img//a.png 는?",
      en: "The current folder is C:\\work\\site. What does ..\\img//a.png become?",
    },
    choices: [
      { ko: "C:\\work\\img\\a.png", en: "C:\\work\\img\\a.png" },
      { ko: "C:\\work\\site\\img\\a.png", en: "C:\\work\\site\\img\\a.png" },
      { ko: "C:\\img\\a.png", en: "C:\\img\\a.png" },
      { ko: "/ 가 섞여 오류가 난다", en: "An error, because of the /" },
    ],
    answer: 0,
    explanation: {
      ko: "앞에 C:\\work\\site 를 붙이고, // 를 \\ 하나로 바꾸고, .. 을 바로 앞의 site 와 함께 지운다.",
      en: "C:\\work\\site is put in front, // becomes a single \\, and .. is removed together with site, the part before it.",
    },
  },
  {
    prompt: {
      ko: "C:\\logs\\..\\..\\..\\a.txt 를 열면?",
      en: "What happens when C:\\logs\\..\\..\\..\\a.txt is opened?",
    },
    choices: [
      { ko: ".. 이 너무 많아 오류가 난다", en: "An error: too many .." },
      { ko: "D:\\a.txt 를 찾는다", en: "Windows looks for D:\\a.txt" },
      { ko: "C:\\a.txt 를 찾는다", en: "Windows looks for C:\\a.txt" },
      {
        ko: "지금 있는 폴더의 a.txt 를 찾는다",
        en: "Windows looks for a.txt in the current folder",
      },
    ],
    answer: 2,
    explanation: {
      ko: "뿌리만 남으면 .. 은 아무 일도 하지 않는다. 남는 .. 은 버려지고 C:\\a.txt 가 된다.",
      en: "When only the root is left, .. does nothing. The surplus is dropped, and C:\\a.txt remains.",
    },
  },
  {
    prompt: {
      ko: "받은 이름을 폴더에 이어 붙인 뒤, 그 글자가 폴더 이름으로 시작하는지 보고 연다. 무엇이 틀렸나?",
      en: "A program joins a received name to a folder, checks that the text begins with the folder, and opens it. What is wrong?",
    },
    choices: [
      { ko: "이름이 길면 느리다", en: "Long names make it slow" },
      {
        ko: "다듬기 전에 검사했다. .. 이 들어 있으면 폴더 밖이 열린다",
        en: "It checks before tidying; a name with .. opens something outside",
      },
      { ko: "윈도우에서는 이어 붙일 수 없다", en: "Paths cannot be joined on Windows" },
      { ko: "틀린 곳이 없다", en: "Nothing is wrong" },
    ],
    answer: 1,
    explanation: {
      ko: "이어 붙인 글자는 늘 그 폴더 이름으로 시작한다. 먼저 다듬고, 그 결과를 검사하고, 검사한 바로 그 경로를 연다.",
      en: "The joined text always begins with the folder. Tidy first, check the result, and open exactly the path you checked.",
    },
  },
  {
    prompt: {
      ko: "다듬기를 거치지 않고 그대로 파일 시스템으로 가는 경로는?",
      en: "Which path goes to the file system without being tidied?",
    },
    choices: [
      { ko: "C:\\temp\\hidden.", en: "C:\\temp\\hidden." },
      { ko: "\\\\.\\C:\\temp\\hidden.", en: "\\\\.\\C:\\temp\\hidden." },
      { ko: "\\\\server\\share\\hidden.", en: "\\\\server\\share\\hidden." },
      { ko: "\\\\?\\C:\\temp\\hidden.", en: "\\\\?\\C:\\temp\\hidden." },
    ],
    answer: 3,
    explanation: {
      ko: "정확히 \\\\?\\ 로 시작하는 경로만 건너뛴다. \\\\.\\ 로 시작하면 장치를 부르지만 다듬기는 거친다.",
      en: "Only a path that begins with exactly \\\\?\\ skips it. One that begins with \\\\.\\ addresses a device but is tidied all the same.",
    },
  },
];
