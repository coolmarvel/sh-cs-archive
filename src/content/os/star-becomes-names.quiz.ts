// "별표는 셸이 이름으로 바꾼다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const STAR_BECOMES_NAMES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "폴더에 `1.log`, `12.log`, `.3.log`, `a.log` 가 있다. `?.log` 에 걸리는 것은?",
      en: "A folder has `1.log`, `12.log`, `.3.log` and `a.log`. Which of them fit `?.log`?",
    },
    choices: [
      { ko: "넷 모두", en: "All four" },
      { ko: "`1.log` 와 `a.log`", en: "`1.log` and `a.log`" },
      { ko: "`1.log` 하나", en: "Only `1.log`" },
      { ko: "`1.log`, `12.log`, `a.log`", en: "`1.log`, `12.log` and `a.log`" },
    ],
    answer: 1,
    explanation: {
      ko: "`?` 는 꼭 한 글자에 걸리므로 `12.log` 는 빠집니다. `.3.log` 도 `.log` 앞이 두 글자입니다. 게다가 `?` 는 숨은 파일의 맨 앞 점에는 걸리지 않습니다.",
      en: "`?` fits exactly one character, so `12.log` is out. `.3.log` also has two characters before `.log`. Besides, `?` does not fit the dot at the front of a hidden file.",
    },
  },
  {
    prompt: {
      ko: "폴더에 `a.jpg` 와 `b.jpg` 가 있다. `cp *.jpg album` 을 치면 `cp` 는 무엇을 받나?",
      en: "A folder has `a.jpg` and `b.jpg`. You type `cp *.jpg album`. What does `cp` get?",
    },
    choices: [
      { ko: "`*.jpg`, `album` 둘", en: "Two arguments: `*.jpg` and `album`" },
      { ko: "`a.jpg b.jpg`, `album` 둘", en: "Two arguments: `a.jpg b.jpg` and `album`" },
      { ko: "`a.jpg`, `b.jpg`, `album` 셋", en: "Three arguments: `a.jpg`, `b.jpg` and `album`" },
      { ko: "사진의 내용과 `album`", en: "The contents of the pictures, and `album`" },
    ],
    answer: 2,
    explanation: {
      ko: "셸이 별표를 이름 둘로 바꾼 다음 `cp` 를 띄웁니다. 이름마다 인자 하나이고, `cp` 는 맨 뒤의 것을 넣을 곳으로 읽습니다.",
      en: "The shell turns the star into two names and then starts `cp`. Each name is one argument, and `cp` takes the last one as the place to copy to.",
    },
  },
  {
    prompt: {
      ko: "폴더에서 `*.jpg` 에 걸리는 파일은 `my cat.jpg` 하나다. `rm *.jpg` 의 `rm` 이 받는 인자는?",
      en: "The only file in the folder that fits `*.jpg` is `my cat.jpg`. What arguments does `rm` get from `rm *.jpg`?",
    },
    choices: [
      { ko: "하나. `my cat.jpg`", en: "One: `my cat.jpg`" },
      { ko: "둘. `my` 와 `cat.jpg`", en: "Two: `my` and `cat.jpg`" },
      { ko: "없다. 빈칸이 든 이름은 걸리지 않는다", en: "None. A name with a space does not fit" },
      { ko: "하나. `*.jpg`", en: "One: `*.jpg`" },
    ],
    answer: 0,
    explanation: {
      ko: "별표가 바뀐 이름은 다시 나뉘지 않습니다. 빈칸이 있어도 이름 하나가 인자 하나입니다.",
      en: "The names a star turns into are not cut again. Even with a space in it, one name is one argument.",
    },
  },
  {
    prompt: {
      ko: "`.bak` 으로 끝나는 파일만 지우려다가 bash 에서 빈칸을 하나 잘못 넣어 `rm * .bak` 을 쳤다. 무슨 일이 생기나?",
      en: "You want to delete only the files ending in `.bak`, but one space slips in and you type `rm * .bak` in bash. What happens?",
    },
    choices: [
      {
        ko: "`.bak` 으로 끝나는 파일만 지워진다",
        en: "Only the files ending in `.bak` are deleted",
      },
      {
        ko: "셸이 줄이 이상하다며 실행하지 않는다",
        en: "The shell finds the line odd and does not run it",
      },
      {
        ko: "`.bak` 이라는 파일이 없어서 아무것도 지우지 않는다",
        en: "There is no file called `.bak`, so nothing is deleted",
      },
      {
        ko: "폴더의 파일이 숨은 것만 빼고 모두 지워지고, `.bak` 은 없다는 오류가 나온다",
        en: "All the files in the folder except the hidden ones are deleted, and an error says there is no `.bak`",
      },
    ],
    answer: 3,
    explanation: {
      ko: "낱말이 `*` 와 `.bak` 둘로 끊겼습니다. 홀로 남은 별표에는 숨은 것을 뺀 모든 이름이 걸립니다. 지우기 전에 `echo` 를 앞에 붙여 보면 막을 수 있습니다.",
      en: "The line was cut into two words, `*` and `.bak`. A star on its own fits every name except the hidden ones. Trying the line with `echo` in front would have shown it in time.",
    },
  },
];
