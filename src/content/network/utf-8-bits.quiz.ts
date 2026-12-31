// "번호의 비트를 나눠 담는 UTF-8" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UTF_8_BITS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "é 의 번호는 `U+00E9`, 비트로 `1110 1001` 이다. UTF-8 로 적으면 어떤 바이트가 되나?",
      en: "é is number `U+00E9`, which is `1110 1001` in bits. Which bytes does UTF-8 write?",
    },
    choices: [
      { ko: "`E9`", en: "`E9`" },
      { ko: "`C3 A9`", en: "`C3 A9`" },
      { ko: "`00 E9`", en: "`00 E9`" },
      { ko: "`E0 83 A9`", en: "`E0 83 A9`" },
    ],
    answer: 1,
    explanation: {
      ko: "뒤의 여섯 비트 `101001` 앞에 `10` 을 붙이면 `A9`, 남은 `00011` 앞에 `110` 을 붙이면 `C3` 입니다. `E0 83 A9` 는 같은 번호를 세 바이트로 늘려 적은 것이라 틀린 바이트입니다.",
      en: "Put `10` in front of the last six bits, `101001`, and you get `A9`. Put `110` in front of the rest, `00011`, and you get `C3`. `E0 83 A9` stretches the same number over three bytes, which is not allowed.",
    },
  },
  {
    prompt: {
      ko: "한글과 영어가 섞인 UTF-8 글을 100바이트까지만 남기려고 한다. 마지막 글자가 깨지지 않게 하려면 어디서 잘라야 하나?",
      en: "You want to keep at most 100 bytes of a UTF-8 text that mixes Korean and English. Where do you cut so that the last letter isn't broken?",
    },
    choices: [
      { ko: "늘 99바이트에서", en: "Always at 99 bytes" },
      {
        ko: "100바이트에서 자르고 `10` 으로 시작하는 바이트를 모두 지운다",
        en: "At 100 bytes, then delete every byte that starts with `10`",
      },
      {
        ko: "100바이트보다 뒤에서 처음 만나는 빈칸에서",
        en: "At the first space after the 100th byte",
      },
      {
        ko: "101번째 바이트가 `10` 으로 시작하면, 그렇지 않은 바이트가 나올 때까지 물러나 그 바로 앞에서",
        en: "If byte 101 starts with `10`, move back to the nearest byte that doesn't, and cut before it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`10` 으로 시작하면 앞 글자에 이어지는 바이트라 그 앞에서 자르면 글자가 갈라집니다. 한글이 세 바이트라도 영어가 섞이면 3의 배수가 글자의 경계라는 보장이 없습니다.",
      en: "A byte starting with `10` continues the letter before it, so cutting right there splits that letter. Korean letters take three bytes, but once English is mixed in, a multiple of three is no longer sure to be a boundary.",
    },
  },
  {
    prompt: {
      ko: "글 파일에 바이트 `FF` 가 하나 들어 있다. 이 파일 전체가 온전한 UTF-8 글일 수 있나?",
      en: "A text file contains one byte `FF`. Can the whole file be valid UTF-8?",
    },
    choices: [
      {
        ko: "아니다. UTF-8 글에는 나오지 않는 바이트다",
        en: "No. That byte never appears in UTF-8 text",
      },
      { ko: "그렇다. ÿ 라는 글자다", en: "Yes. It is the letter ÿ" },
      { ko: "그렇다. 파일의 끝이라는 표시다", en: "Yes. It marks the end of the file" },
      {
        ko: "바로 앞의 바이트를 보아야 안다",
        en: "It depends on the byte just before it",
      },
    ],
    answer: 0,
    explanation: {
      ko: "`FF` 는 첫 바이트로도 이어지는 바이트로도 맞지 않습니다. ÿ 는 ISO 8859-1 에서 `FF` 이고 UTF-8 로는 `C3 BF` 입니다.",
      en: "`FF` fits neither as a first byte nor as a continuing one. ÿ is `FF` in ISO 8859-1, but in UTF-8 it is `C3 BF`.",
    },
  },
  {
    prompt: {
      ko: "UTF-8 글에서 바이트로 `/`(`2F`)를 찾았다. 한글 속에서 잘못 걸릴 수도 있나?",
      en: "You search UTF-8 text for the byte of `/` (`2F`). Could it match inside a Korean letter by mistake?",
    },
    choices: [
      {
        ko: "있다. 이어지는 바이트에는 어떤 값이든 올 수 있다",
        en: "Yes. A continuing byte can have any value",
      },
      { ko: "있다. 다만 글이 길 때만 그렇다", en: "Yes, but only in long texts" },
      {
        ko: "없다. 한글의 바이트는 모두 맨 앞 비트가 1 이다",
        en: "No. Every byte of a Korean letter has 1 as its first bit",
      },
      {
        ko: "없다. 한글은 바이트로 찾을 수 없다",
        en: "No. Korean text can't be searched by bytes",
      },
    ],
    answer: 2,
    explanation: {
      ko: "`2F` 는 맨 앞 비트가 0 이라 ASCII 의 `/` 말고는 나올 수 없습니다. 한글의 바이트는 `1110` 이나 `10` 으로 시작합니다.",
      en: "`2F` starts with 0, so it can only be the ASCII `/`. The bytes of a Korean letter start with `1110` or `10`.",
    },
  },
];
