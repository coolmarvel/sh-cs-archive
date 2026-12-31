// "빼기로 시작하는 이름" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAMES_THAT_LOOK_LIKE_OPTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "폴더에 이름이 `-l`, `a`, `b` 인 파일 셋이 있다. `ls -l` 은 이름을 자세한 꼴로 보여 달라는 말이다. `ls *` 를 치면?",
      en: "A folder has three files named `-l`, `a` and `b`. `ls -l` asks for a detailed listing. What does `ls *` show?",
    },
    choices: [
      { ko: "이름 셋이 나란히 나온다", en: "The three names, side by side" },
      {
        ko: "`a` 와 `b` 가 자세한 꼴로 나오고 `-l` 은 빠진다",
        en: "`a` and `b` in detail, with `-l` missing",
      },
      {
        ko: "`-l` 이라는 파일이 없다는 오류가 나온다",
        en: "An error that there is no file called `-l`",
      },
      { ko: "`-l` 의 내용이 나온다", en: "The contents of `-l`" },
    ],
    answer: 1,
    explanation: {
      ko: "별표가 이름 셋으로 바뀌어 `-l` 도 `ls` 에 갔습니다. `ls` 는 그것을 옵션으로 읽고 나머지 이름 둘만 보여 줍니다.",
      en: "The star turned into all three names, so `-l` went to `ls` too. `ls` reads it as an option and shows only the other two names.",
    },
  },
  {
    prompt: {
      ko: "이름이 `-i` 인 파일을 지우는 줄은?",
      en: "Which line deletes a file named `-i`?",
    },
    choices: [
      { ko: "`rm '-i'`", en: "`rm '-i'`" },
      { ko: '`rm "-i"`', en: '`rm "-i"`' },
      { ko: "`rm \\-i`", en: "`rm \\-i`" },
      { ko: "`rm ./-i`", en: "`rm ./-i`" },
    ],
    answer: 3,
    explanation: {
      ko: "따옴표와 역슬래시는 셸이 지우므로 앞의 셋은 모두 `rm -i` 와 같습니다. `./-i` 는 빼기로 시작하지 않아 이름으로 읽힙니다.",
      en: "The shell removes quotes and backslashes, so the first three are all the same as `rm -i`. `./-i` does not start with a dash, so it is read as a name.",
    },
  },
  {
    prompt: {
      ko: "`rm -- *` 에서 `--` 가 하는 일은?",
      en: "What does `--` do in `rm -- *`?",
    },
    choices: [
      {
        ko: "옵션이 끝났다고 알려, 뒤의 낱말을 모두 이름으로 읽게 한다",
        en: "It marks the end of the options, so every word after it is read as a name",
      },
      {
        ko: "빼기로 시작하는 파일은 빼고 지우게 한다",
        en: "It leaves out files whose names start with a dash",
      },
      {
        ko: "셸이 별표를 이름으로 바꾸지 않게 한다",
        en: "It keeps the shell from turning the star into names",
      },
      { ko: "지우기 전에 하나씩 묻게 한다", en: "It makes `rm` ask before each file" },
    ],
    answer: 0,
    explanation: {
      ko: "셸은 `--` 를 그냥 넘기고 별표도 똑같이 바꿉니다. 달라지는 것은 `rm` 이 읽는 법이라, `-rf` 라는 파일도 이름으로 읽혀 지워집니다.",
      en: "The shell just hands `--` over and turns the star into names as always. What changes is how `rm` reads them: even a file called `-rf` is taken as a name and deleted.",
    },
  },
  {
    prompt: {
      ko: '변수 `word` 에 든 글을 `grep "$word" notes.txt` 로 찾는다. 값이 `-v` 이면 엉뚱하게 돈다. 맞게 고친 것은?',
      en: 'You search for the text in the variable `word` with `grep "$word" notes.txt`. It goes wrong when the value is `-v`. Which fix is right?',
    },
    choices: [
      { ko: '`grep "./$word" notes.txt`', en: '`grep "./$word" notes.txt`' },
      { ko: "`grep '$word' notes.txt`", en: "`grep '$word' notes.txt`" },
      { ko: '`grep -e "$word" notes.txt`', en: '`grep -e "$word" notes.txt`' },
      { ko: '`grep "$word" ./notes.txt`', en: '`grep "$word" ./notes.txt`' },
    ],
    answer: 2,
    explanation: {
      ko: "`-e` 바로 뒤의 낱말은 빼기로 시작해도 찾을 글로 읽힙니다. `./` 를 붙이면 찾는 글이 달라지고, 작은따옴표 안에서는 값이 들어가지 않습니다.",
      en: "The word right after `-e` is read as the text to find, even if it starts with a dash. Adding `./` changes the text, and inside single quotes the value never goes in.",
    },
  },
];
