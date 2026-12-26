// "긴 경로" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_LONG_PATHS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "위쪽 폴더의 이름을 길게 바꿨더니 안쪽 깊은 곳의 파일이 열리지 않는다. 파일은 어떻게 되었나?",
      en: "After a folder further up was given a longer name, a file deep inside no longer opens. What happened to the file?",
    },
    choices: [
      { ko: "이름을 바꿀 때 지워졌다", en: "It was deleted by the renaming" },
      {
        ko: "디스크에 그대로 있다. 경로가 한도보다 길어졌을 뿐이다",
        en: "It is still on the disk; its path has become longer than the limit",
      },
      { ko: "휴지통으로 옮겨졌다", en: "It was moved to the recycle bin" },
      { ko: "이름의 뒤쪽이 잘렸다", en: "The end of its name was cut off" },
    ],
    answer: 1,
    explanation: {
      ko: "이름을 바꿀 때 윈도우는 안쪽 파일의 경로 길이를 살피지 않는다. 한도를 넘은 파일은 멀쩡하지만, 260칸에 적는 프로그램은 닿지 못한다.",
      en: "Renaming does not check how long the paths inside become. The file is unharmed, but programs that write paths into 260 boxes cannot reach it.",
    },
  },
  {
    prompt: {
      ko: "레지스트리의 LongPathsEnabled 를 1 로 바꾸고 다시 켰는데, 어떤 프로그램은 여전히 긴 경로를 열지 못한다. 까닭은?",
      en: "LongPathsEnabled is 1 and the computer was restarted, yet one program still cannot open long paths. Why?",
    },
    choices: [
      {
        ko: "그 프로그램이 longPathAware 를 선언하지 않았다",
        en: "That program does not declare longPathAware",
      },
      { ko: "디스크가 NTFS 라서 그렇다", en: "Because the disk uses NTFS" },
      { ko: "값을 260 보다 크게 적어야 한다", en: "The value must be larger than 260" },
      { ko: "관리자로 실행하지 않아서 그렇다", en: "Because it is not run as administrator" },
    ],
    answer: 0,
    explanation: {
      ko: "스위치는 둘이다. 컴퓨터가 허락하고, 프로그램도 준비되었다고 밝혀야 한다. 하나만으로는 달라지지 않는다.",
      en: "There are two switches. The computer has to allow it, and the program has to say that it is ready. One alone changes nothing.",
    },
  },
  {
    prompt: {
      ko: "C:\\ 로 시작하는 경로가 있다. 예전 방식의 프로그램이 만들 수 있는 가장 긴 파일 경로는 몇 자인가?",
      en: "A path begins with C:\\. How long can the path of a file be at most for a program of the old kind?",
    },
    choices: [
      { ko: "260자", en: "260 characters" },
      { ko: "259자", en: "259 characters" },
      { ko: "255자", en: "255 characters" },
      { ko: "247자", en: "247 characters" },
    ],
    answer: 1,
    explanation: {
      ko: "260칸 가운데 하나는 글자가 끝났다는 표시가 쓴다. 247자는 폴더의 한도이고, 255자는 이름 하나의 한도다.",
      en: "One of the 260 boxes is taken by the mark that ends the text. 247 is the limit for a folder, and 255 the limit for a single name.",
    },
  },
  {
    prompt: {
      ko: "깊은 폴더가 든 자료를 매일 밤 xcopy 로 백업한다. 종료 코드는 늘 0 이다. 무엇을 확인해야 할까?",
      en: "Every night xcopy backs up data with deep folders, and the exit code is always 0. What should be checked?",
    },
    choices: [
      {
        ko: "0 이면 빠진 것이 없으니 확인할 것이 없다",
        en: "Nothing, because 0 means nothing is missing",
      },
      {
        ko: "경로가 긴 파일이 빠지지 않았는지 파일의 수를 견준다",
        en: "Compare the number of files, in case those with long paths were left out",
      },
      { ko: "이름이 대문자로 바뀌지 않았는지 본다", en: "Whether names were turned into capitals" },
      { ko: "디스크 문자가 바뀌지 않았는지 본다", en: "Whether the drive letter has changed" },
    ],
    answer: 1,
    explanation: {
      ko: "xcopy 는 한도를 넘은 파일을 건너뛰고도 성공으로 끝날 수 있다. robocopy 처럼 긴 경로를 다루는 도구를 쓰고 결과를 견줘 본다.",
      en: "xcopy can skip files beyond the limit and still end with success. Use a tool that handles long paths, such as robocopy, and compare the result.",
    },
  },
];
