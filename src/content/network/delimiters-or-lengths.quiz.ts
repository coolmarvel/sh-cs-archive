// "끝을 표시할까, 길이를 적을까" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DELIMITERS_OR_LENGTHS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: 'CSV 한 줄 `Lee,"a, b, c",30` 을 따옴표를 모르는 채 쉼표마다 자르면 몇 칸이 되나?',
      en: 'The CSV line `Lee,"a, b, c",30` is cut at every comma by a tool that knows nothing about quotation marks. How many columns come out?',
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "2", en: "2" },
      { ko: "5", en: "5" },
    ],
    answer: 3,
    explanation: {
      ko: "쉼표가 넷이라 다섯 칸으로 잘립니다. 따옴표 규칙을 아는 도구라면 `Lee`, `a, b, c`, `30` 의 세 칸으로 읽습니다.",
      en: "There are four commas, so it falls into five columns. A tool that knows the rule for quotation marks reads three: `Lee`, `a, b, c` and `30`.",
    },
  },
  {
    prompt: {
      ko: "글을 UTF-8 로 적고 앞에 바이트 길이를 붙이는 형식이다. `é` 하나는 두 바이트일 때, `café` 앞에 적을 길이는?",
      en: "A format writes text in UTF-8 with its length in bytes in front. If `é` takes two bytes, what length goes in front of `café`?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
      { ko: "8", en: "8" },
      { ko: "2", en: "2" },
    ],
    answer: 1,
    explanation: {
      ko: "`c`, `a`, `f` 가 한 바이트씩이고 `é` 가 두 바이트라 모두 다섯입니다. 글자 수인 4 를 적으면 마지막 바이트가 남아 다음 값부터 모두 밀립니다.",
      en: "`c`, `a` and `f` take one byte each and `é` takes two, which makes five. Write 4, the number of letters, and the last byte is left over, shifting everything from the next value on.",
    },
  },
  {
    prompt: {
      ko: "앞에 길이를 붙인 값 열 개를 이어 적은 파일이 있다. 셋째 값의 길이가 하나 적게 적혔다면, 읽는 쪽은 어떻게 되나?",
      en: "A file holds ten values in a row, each with its length in front. The third length is one too small. What happens to the reader?",
    },
    choices: [
      {
        ko: "셋째 값이 짧아지고, 넷째부터도 잘못 읽는다",
        en: "The third value comes out short, and everything from the fourth on is read wrong",
      },
      {
        ko: "셋째 값만 짧아지고 나머지는 멀쩡하다",
        en: "Only the third value is short, and the rest are fine",
      },
      {
        ko: "셋째 값을 건너뛰고 나머지를 읽는다",
        en: "The third value is skipped and the rest are read",
      },
      { ko: "앞의 두 값도 함께 바뀐다", en: "The first two values change as well" },
    ],
    answer: 0,
    explanation: {
      ko: "남은 바이트부터 넷째 값의 길이로 읽습니다. 그 엉뚱한 길이만큼 가져오니 뒤가 모두 어긋납니다. 끊는 글자를 쓴 형식이라면 다음 끊는 글자부터 다시 맞습니다.",
      en: "The length of the fourth value is then read starting from the byte left over. That wrong length is then used to take bytes, so everything after it is off. A format with separators would be correct again from the next separator.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 어떤 이름의 파일이 섞여 있어도 목록을 정확히 나누려면 이름 사이를 무엇으로 끊어야 하나?",
      en: "On Linux, which separator between file names divides a list correctly whatever the names are?",
    },
    choices: [
      { ko: "빈칸", en: "A space" },
      { ko: "줄 바꿈", en: "A line break" },
      { ko: "널 문자", en: "The null character" },
      { ko: "쉼표", en: "A comma" },
    ],
    answer: 2,
    explanation: {
      ko: "빈칸, 줄 바꿈, 쉼표는 모두 파일 이름에 들어갈 수 있습니다. 널 문자는 들어갈 수 없어서 내용과 헷갈릴 일이 없습니다. `find -print0` 과 `xargs -0` 이 이 방법입니다.",
      en: "A space, a line break and a comma can all be part of a file name. The null character can't, so it is never mistaken for content. That is how `find -print0` and `xargs -0` work.",
    },
  },
];
