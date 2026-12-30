// "rm * 이 실패하는 까닭" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ARGUMENT_LIST_TOO_LONG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "파일 20만 개가 든 폴더에서 `rm *.log` 가 `Argument list too long` 으로 끝났다. 지워진 파일은?",
      en: "In a folder with 200,000 files, `rm *.log` ended with `Argument list too long`. How many files were deleted?",
    },
    choices: [
      { ko: "하나도 없다. `rm` 이 뜨지 못했다", en: "None. `rm` never started" },
      { ko: "한도까지의 91,000개쯤", en: "About 91,000, up to the limit" },
      { ko: "마지막 하나만 빼고 모두", en: "All but the last one" },
      { ko: "모두 지워지고 경고만 나왔다", en: "All of them; it was only a warning" },
    ],
    answer: 0,
    explanation: {
      ko: "셸이 편 이름의 합이 커널의 한도를 넘어, 프로그램을 띄우는 일 자체가 거절됐습니다. 말도 `rm` 이 아니라 셸이 적은 것입니다.",
      en: "The names expanded by the shell exceeded the kernel's limit, so starting the program was refused. Even the message came from the shell, not from `rm`.",
    },
  },
  {
    prompt: {
      ko: "같은 폴더에서 `echo *.log` 는 20만 개를 모두 찍는다. `rm` 과 다른 까닭은?",
      en: "In the same folder `echo *.log` prints all 200,000 names. Why is it different from `rm`?",
    },
    choices: [
      { ko: "`echo` 는 이름을 짧게 줄여 받는다", en: "`echo` receives shortened names" },
      { ko: "`echo` 는 root 권한으로 돈다", en: "`echo` runs with root rights" },
      { ko: "`echo` 는 별을 스스로 편다", en: "`echo` expands the star by itself" },
      {
        ko: "`echo` 는 셸 안에 든 명령이라 새 프로그램에 건네지 않는다",
        en: "`echo` is inside the shell, so nothing is handed to a new program",
      },
    ],
    answer: 3,
    explanation: {
      ko: "한도는 새 프로그램에 건네는 자리의 크기입니다. 별을 펴는 것은 두 경우 모두 셸입니다.",
      en: "The limit is the size of the space for handing things to a new program. In both cases it is the shell that expands the star.",
    },
  },
  {
    prompt: {
      ko: "이름에 빈칸이 든 파일도 섞인 `.log` 20만 개를 지우려 한다. 이 폴더 아래의 `.log` 는 모두 지워도 된다. 알맞은 것은?",
      en: "You want to delete 200,000 `.log` files, some with spaces in their names. Every `.log` below this folder may go. Which one fits?",
    },
    choices: [
      { ko: "`ls *.log | xargs rm`", en: "`ls *.log | xargs rm`" },
      { ko: "`sudo rm *.log`", en: "`sudo rm *.log`" },
      {
        ko: "`find . -name '*.log' -print0 | xargs -0 rm`",
        en: "`find . -name '*.log' -print0 | xargs -0 rm`",
      },
      { ko: "`rm '*.log'`", en: "`rm '*.log'`" },
    ],
    answer: 2,
    explanation: {
      ko: "이름을 파이프로 흘리고 `xargs` 가 나누어 건넵니다. `ls *.log` 와 `sudo rm *.log` 는 똑같이 넘치고, 따옴표로 싼 별은 그런 이름의 파일 하나를 찾습니다.",
      en: "The names flow through a pipe, and `xargs` hands them over in batches. `ls *.log` and `sudo rm *.log` overflow just the same, and a quoted star looks for one file of that very name.",
    },
  },
  {
    prompt: {
      ko: "파일이 셋뿐인 폴더에서 `ls *.txt` 가 `Argument list too long` 이다. `env` 도 같은 말을 한다. 의심할 것은?",
      en: "In a folder with only three files, `ls *.txt` gives `Argument list too long`, and so does `env`. What do you suspect?",
    },
    choices: [
      { ko: "디스크가 가득 찼다", en: "The disk is full" },
      { ko: "아주 큰 환경 변수가 있다", en: "There is a very large environment variable" },
      { ko: "`PATH` 가 비어 있다", en: "`PATH` is empty" },
      { ko: "`ls` 에 실행 권한이 없다", en: "`ls` has no execute permission" },
    ],
    answer: 1,
    explanation: {
      ko: "환경도 인자와 함께 건네집니다. 변수 하나가 131,071바이트를 넘거나 모두 합쳐 자리를 채우면 아무 프로그램도 뜨지 못합니다. `export -p` 같은 내장 명령으로 크기를 봅니다.",
      en: "The environment is handed over together with the arguments. If one variable is longer than 131,071 bytes, or all of them together fill the space, no program can start. Look at the size with a built-in such as `export -p`.",
    },
  },
];
