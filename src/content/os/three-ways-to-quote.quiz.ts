// "작은따옴표, 큰따옴표, 역슬래시" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const THREE_WAYS_TO_QUOTE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "변수 `price` 의 값은 5 다. `echo \"$price\" '$price' \\$price` 는 무엇을 찍나?",
      en: "The variable `price` holds 5. What does `echo \"$price\" '$price' \\$price` print?",
    },
    choices: [
      { ko: "`5 5 5`", en: "`5 5 5`" },
      { ko: "`5 $price $price`", en: "`5 $price $price`" },
      { ko: "`5 $price 5`", en: "`5 $price 5`" },
      { ko: "`$price $price $price`", en: "`$price $price $price`" },
    ],
    answer: 1,
    explanation: {
      ko: "큰따옴표 안의 `$` 만 값으로 바뀝니다. 작은따옴표와 역슬래시는 `$` 를 글자로 만듭니다.",
      en: "Only the `$` inside double quotes turns into the value. Single quotes and the backslash both make the `$` a plain character.",
    },
  },
  {
    prompt: {
      ko: "변수 `dir` 에 폴더의 이름이 들어 있다. 이름에 빈칸이 있을 수도 있다. 그 폴더로 가는 줄은?",
      en: "The variable `dir` holds the name of a folder, and the name may have a space in it. Which line takes you to that folder?",
    },
    choices: [
      { ko: "`cd '$dir'`", en: "`cd '$dir'`" },
      { ko: "`cd \\$dir`", en: "`cd \\$dir`" },
      { ko: '`cd "\\$dir"`', en: '`cd "\\$dir"`' },
      { ko: '`cd "$dir"`', en: '`cd "$dir"`' },
    ],
    answer: 3,
    explanation: {
      ko: "값은 넣고 빈칸에서는 끊지 않아야 하니 큰따옴표입니다. 나머지 셋은 `$dir` 라는 네 글자짜리 이름의 폴더를 찾습니다.",
      en: "The value has to go in, but the space must not cut, and that is what double quotes do. The other three look for a folder whose name is the four characters `$dir`.",
    },
  },
  {
    prompt: {
      ko: "터미널의 bash 에서 `echo 'don't stop'` 을 쳤더니 줄 앞에 `>` 만 나오고 아무것도 찍히지 않는다. 까닭은?",
      en: "In bash in a terminal you type `echo 'don't stop'`. All you get is a `>` at the start of the next line, and nothing is printed. Why?",
    },
    choices: [
      {
        ko: "작은따옴표가 셋이라 하나가 짝이 없고, 셸이 닫는 것을 기다린다",
        en: "There are three single quotes, so one has no partner, and the shell is waiting for it",
      },
      {
        ko: "출력이 `>` 를 따라 파일로 들어갔다",
        en: "The output went into a file because of the `>`",
      },
      { ko: "`echo` 가 작은따옴표를 찍지 못한다", en: "`echo` cannot print a single quote" },
      {
        ko: "`stop` 이라는 명령이 실행되어 멈췄다",
        en: "A command called `stop` ran and halted everything",
      },
    ],
    answer: 0,
    explanation: {
      ko: '`don` 뒤에서 닫히고 맨 끝의 것이 새로 열렸습니다. `Ctrl+C` 로 버리고 `echo "don\'t stop"` 으로 칩니다.',
      en: 'The quoting closed after `don`, and the mark at the end opened a new one. Drop the line with `Ctrl+C` and type `echo "don\'t stop"`.',
    },
  },
  {
    prompt: {
      ko: '줄마다 셋째 칸을 보려고 `awk "{print $3}" data.txt` 를 쳤더니 줄이 통째로 나왔다. 무엇을 고치나?',
      en: 'To see the third column of each line you type `awk "{print $3}" data.txt`, but you get whole lines. What do you change?',
    },
    choices: [
      { ko: "`$3` 앞뒤에 빈칸을 넣는다", en: "Put spaces around `$3`" },
      { ko: "`data.txt` 도 큰따옴표로 감싼다", en: "Put `data.txt` in double quotes too" },
      { ko: "`{print $3}` 을 작은따옴표로 감싼다", en: "Put `{print $3}` in single quotes" },
      { ko: "따옴표를 모두 없앤다", en: "Remove all the quotes" },
    ],
    answer: 2,
    explanation: {
      ko: "큰따옴표 안의 `$3` 은 셸이 먼저 빈 글로 바꿉니다. 작은따옴표로 감싸야 `$3` 이 글자 그대로 `awk` 에 갑니다.",
      en: "Inside double quotes the shell reads `$3` first and turns it into empty text. Only in single quotes does `$3` reach `awk` as it is.",
    },
  },
];
