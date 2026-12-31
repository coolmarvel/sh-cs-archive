// "셸은 빈칸에서 끊는다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const THE_SHELL_CUTS_AT_SPACES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "빈 폴더에서 `touch my report.txt` 를 쳤다. `touch` 는 없는 파일을 빈 파일로 만들어 준다. 무엇이 생기나?",
      en: "In an empty folder you type `touch my report.txt`. `touch` creates files that do not exist yet. What do you get?",
    },
    choices: [
      { ko: "`my report.txt` 하나", en: "One file, `my report.txt`" },
      { ko: "`my` 하나", en: "One file, `my`" },
      { ko: "`my` 와 `report.txt` 둘", en: "Two files, `my` and `report.txt`" },
      { ko: "오류가 나고 아무것도 생기지 않는다", en: "An error and no file at all" },
    ],
    answer: 2,
    explanation: {
      ko: '셸이 빈칸에서 끊어 `touch` 에 인자 둘을 건넸습니다. 파일 하나를 만들려면 `touch "my report.txt"` 처럼 감쌉니다.',
      en: 'The shell cut at the space and handed `touch` two arguments. To create one file, wrap the name: `touch "my report.txt"`.',
    },
  },
  {
    prompt: {
      ko: '글에서 낱말을 찾는 `grep` 을 `grep "error" app.log` 로 돌렸다. `grep` 이 첫 인자로 받는 것은?',
      en: 'You run `grep`, which searches text, as `grep "error" app.log`. What does `grep` get as its first argument?',
    },
    choices: [
      { ko: "따옴표가 없는 `error`", en: "`error`, without the quotes" },
      { ko: '따옴표까지 든 `"error"`', en: '`"error"`, quotes included' },
      { ko: "`error app.log`", en: "`error app.log`" },
      { ko: "줄 전체", en: "The whole line" },
    ],
    answer: 0,
    explanation: {
      ko: "따옴표는 셸이 낱말을 끊을 때 쓰고 지웁니다. 이 낱말에는 빈칸이 없어서 감싸지 않아도 `grep` 이 받는 것은 같습니다.",
      en: "The shell uses the quotes while cutting words and then removes them. This word has no space in it, so `grep` would get the same thing without them.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 나머지 셋과 다른 결과가 되는 것은?",
      en: "Which of these gives a different result from the other three?",
    },
    choices: [
      { ko: '`"a b"`', en: '`"a b"`' },
      { ko: "`a\\ b`", en: "`a\\ b`" },
      { ko: '`a" "b`', en: '`a" "b`' },
      { ko: '`"a" "b"`', en: '`"a" "b"`' },
    ],
    answer: 3,
    explanation: {
      ko: "앞의 셋은 빈칸이 지켜져 `a b` 라는 한 낱말입니다. 마지막은 두 조각 사이에 지키지 않은 빈칸이 있어 `a` 와 `b` 두 낱말입니다.",
      en: "In the first three the space is protected, so they are the single word `a b`. The last one has a bare space between the pieces, so it is two words, `a` and `b`.",
    },
  },
  {
    prompt: {
      ko: "웹 주소를 받아 오는 명령 `get` 이 있다고 하자. bash 에서 `get http://example.com/?page=2&size=50` 을 쳤더니 `size` 가 없는 것처럼 굴고, 프롬프트가 바로 돌아왔다. 까닭은?",
      en: "Say there is a command `get` that fetches a web address. In bash you type `get http://example.com/?page=2&size=50`. It acts as if `size` were missing, and the prompt comes back at once. Why?",
    },
    choices: [
      { ko: "`?` 뒤는 주석이라서", en: "Everything after `?` is a comment" },
      {
        ko: "셸이 `&` 에서 줄을 끊고 앞의 명령을 뒤에서 돌려서",
        en: "The shell cut the line at `&` and ran the first part in the background",
      },
      {
        ko: "`=` 이 든 낱말은 프로그램에 가지 않아서",
        en: "A word with `=` in it never reaches the program",
      },
      { ko: "주소가 너무 길어서", en: "The address is too long" },
    ],
    answer: 1,
    explanation: {
      ko: "`get` 은 `http://example.com/?page=2` 까지만 받았고, `size=50` 은 셸이 변수를 정하는 말로 읽었습니다. 주소 전체를 따옴표로 감싸면 한 낱말이 됩니다.",
      en: "`get` received only `http://example.com/?page=2`, and the shell read `size=50` as setting a variable. Wrap the whole address in quotes to make it one word.",
    },
  },
];
