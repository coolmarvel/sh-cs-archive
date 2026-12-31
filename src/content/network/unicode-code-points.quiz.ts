// "모든 글자에 번호 하나: 유니코드" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UNICODE_CODE_POINTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "UTF-8 로 저장한 파일에 '한'(`U+D55C`)이 있다. 바이트 `D5 5C` 를 찾았더니 나오지 않았다. 까닭은?",
      en: "A file saved as UTF-8 contains 한 (`U+D55C`). Searching it for the bytes `D5 5C` finds nothing. Why?",
    },
    choices: [
      { ko: "번호가 잘못 매겨져서", en: "The number was assigned wrongly" },
      {
        ko: "파일에는 표의 이름이 적혀 있어서",
        en: "The file holds the name of the table instead",
      },
      {
        ko: "번호와 그 번호를 적은 바이트가 달라서",
        en: "The number and the bytes that write it are different",
      },
      { ko: "한글은 바이트로 찾을 수 없어서", en: "Korean can't be searched by bytes" },
    ],
    answer: 2,
    explanation: {
      ko: "UTF-8 은 `U+D55C` 를 `ED 95 9C` 로 적습니다. `D5 5C` 로 적는 것은 큰 자리부터 적는 UTF-16(UTF-16BE)입니다.",
      en: "UTF-8 writes `U+D55C` as `ED 95 9C`. It is UTF-16 with the high byte first (UTF-16BE) that writes it as `D5 5C`.",
    },
  },
  {
    prompt: {
      ko: "어떤 한글 글자의 번호에서 `AC00` 을 빼고 28로 나눴더니 나머지가 0 이다. 무엇을 알 수 있나?",
      en: "Subtract `AC00` from the number of a Korean letter and divide by 28. The remainder is 0. What does that tell you?",
    },
    choices: [
      { ko: "받침이 없는 글자다", en: "The letter has no final consonant" },
      { ko: "첫소리가 ㄱ 이다", en: "The first sound is ㄱ" },
      { ko: "가운뎃소리가 ㅏ 다", en: "The vowel is ㅏ" },
      { ko: "EUC-KR 의 표에 없는 글자다", en: "The letter isn't in the EUC-KR table" },
    ],
    answer: 0,
    explanation: {
      ko: "끝소리는 28가지이고 0번이 '없음' 입니다. 첫소리와 가운뎃소리에 딸린 588 과 28 은 모두 28로 나누어떨어져서 나머지에는 끝소리만 남습니다.",
      en: 'There are 28 finals and number 0 is "none". The 588 and 28 that go with the first sound and the vowel both divide evenly by 28, so only the final is left in the remainder.',
    },
  },
  {
    prompt: {
      ko: "글자가 있어야 할 자리에 빈 네모가 보인다. 같은 파일을 다른 컴퓨터에서 여니 멀쩡하고, 두 컴퓨터 모두 UTF-8 로 읽었다. 무엇이 다른가?",
      en: "Empty boxes appear where letters should be. The same file looks fine on another computer, and both read it as UTF-8. What is different?",
    },
    choices: [
      { ko: "글자의 번호", en: "The numbers of the letters" },
      { ko: "파일의 바이트", en: "The bytes in the file" },
      { ko: "줄의 끝을 적는 방법", en: "How the ends of lines are written" },
      { ko: "깔려 있는 글꼴", en: "The fonts that are installed" },
    ],
    answer: 3,
    explanation: {
      ko: "네모는 번호는 읽었는데 그릴 모양이 없다는 표시입니다. 바이트를 잘못 읽었다면 네모보다 엉뚱한 글자가 나옵니다.",
      en: "A box means the number was read but there is no shape to draw. If the bytes had been read wrongly, you would see other letters rather than boxes.",
    },
  },
  {
    prompt: {
      ko: "Ç, Ч, Η 는 옛 표에서 모두 바이트 `C7` 이었다. 유니코드에서는 셋을 한 글에 적을 수 있는 까닭은?",
      en: "Ç, Ч and Η were all the byte `C7` in their old tables. Why can Unicode put all three in one text?",
    },
    choices: [
      { ko: "글마다 표를 하나씩 골라서", en: "Each text chooses one table" },
      { ko: "셋이 서로 다른 번호를 받아서", en: "Each of them got a number of its own" },
      {
        ko: "모양이 비슷한 글자를 하나로 합쳐서",
        en: "Letters with similar shapes were merged into one",
      },
      {
        ko: "글자마다 표의 이름을 함께 적어서",
        en: "The table's name is written with every letter",
      },
    ],
    answer: 1,
    explanation: {
      ko: "차례로 `U+00C7`, `U+0427`, `U+0397` 입니다. 번호가 겹치지 않으니 어느 나라의 표인지 따로 알려 줄 필요가 없습니다.",
      en: "They are `U+00C7`, `U+0427` and `U+0397`. No two numbers clash, so there is no need to say which country's table is meant.",
    },
  },
];
