// "URL 의 글자: % 와 xn--" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const URL_ENCODING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "경로 `/été` 를 요청에 실으면 `%` 는 몇 번 나오나? é 는 UTF-8 로 두 바이트다.",
      en: "How many times does `%` appear when a request carries the path `/été`? In UTF-8, é takes two bytes.",
    },
    choices: [
      { ko: "2번", en: "2" },
      { ko: "3번", en: "3" },
      { ko: "4번", en: "4" },
      { ko: "5번", en: "5" },
    ],
    answer: 2,
    explanation: {
      ko: "é 하나가 바이트 둘이라 `%C3%A9` 가 되고, é 가 둘이니 `%` 는 네 번입니다. 가운데 t 는 그대로 적어 `/%C3%A9t%C3%A9` 입니다.",
      en: "Each é is two bytes, `%C3%A9`, and there are two of them, so four. The t stays as it is: `/%C3%A9t%C3%A9`.",
    },
  },
  {
    prompt: {
      ko: "서버가 `?q=a%26b&page=2` 를 받았다. 이름 `q` 의 값은?",
      en: "A server receives `?q=a%26b&page=2`. What is the value of `q`?",
    },
    choices: [
      { ko: "`a&b`", en: "`a&b`" },
      { ko: "`a`", en: "`a`" },
      { ko: "`a%26b`", en: "`a%26b`" },
      { ko: "`a&b&page=2`", en: "`a&b&page=2`" },
    ],
    answer: 0,
    explanation: {
      ko: "먼저 `&` 에서 잘라 `q=a%26b` 와 `page=2` 를 얻고, 그다음에 `%26` 을 `&` 로 되돌립니다. `%26` 은 자를 때 구분 기호로 보이지 않습니다.",
      en: "Cutting at `&` gives `q=a%26b` and `page=2`, and only then does `%26` turn back into `&`. While cutting, `%26` does not count as a separator.",
    },
  },
  {
    prompt: {
      ko: "없는 페이지라는 오류가 났고, 서버의 기록에 `/%25C3%25A9` 가 남아 있다. 가장 그럴듯한 까닭은?",
      en: "A page was not found, and the server's log shows `/%25C3%25A9`. What is the most likely reason?",
    },
    choices: [
      {
        ko: "글자를 UTF-8 이 아닌 표로 바꿨다",
        en: "The letter was converted with a table other than UTF-8",
      },
      { ko: "서버가 `%` 를 되돌리지 못한다", en: "The server cannot convert `%` back" },
      { ko: "호스트를 `xn--` 로 바꾸지 않았다", en: "The host was not converted to `xn--`" },
      {
        ko: "이미 바꾼 글자를 한 번 더 바꿨다",
        en: "Text that was already converted was converted again",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`%25` 는 `%` 를 바꾼 글자입니다. `%C3%A9` 를 또 바꾸면 이렇게 됩니다. 서버는 한 번만 되돌리니 é 가 아니라 `%C3%A9` 라는 이름의 페이지를 찾습니다.",
      en: "`%25` is a converted `%`, so this is what `%C3%A9` turns into when converted again. The server converts back once and looks for a page named `%C3%A9`, not é.",
    },
  },
  {
    prompt: {
      ko: "`https://bücher.example/` 을 열 때 DNS 에 묻는 이름은?",
      en: "Which name is DNS asked for when you open `https://bücher.example/`?",
    },
    choices: [
      { ko: "`b%C3%BCcher.example`", en: "`b%C3%BCcher.example`" },
      { ko: "`xn--bcher-kva.example`", en: "`xn--bcher-kva.example`" },
      { ko: "`bücher.example`", en: "`bücher.example`" },
      { ko: "`bucher.example`", en: "`bucher.example`" },
    ],
    answer: 1,
    explanation: {
      ko: "호스트 이름에는 영문자, 숫자, `-` 만 씁니다. 그래서 `%` 표기가 아니라 퓨니코드로 바꾸고, 바꾼 조각 앞에 `xn--` 를 붙입니다.",
      en: "Host names use only letters, digits and `-`. So the part is converted with Punycode instead of `%`, and gets `xn--` in front.",
    },
  },
];
