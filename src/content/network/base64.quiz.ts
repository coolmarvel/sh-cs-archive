// "글 속에 바이트 넣기, Base64" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BASE64_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "3,000바이트를 줄 바꿈 없이 Base64 로 바꾸면 몇 글자가 되나?",
      en: "How many letters do 3,000 bytes become in Base64, without line breaks?",
    },
    choices: [
      { ko: "2,250", en: "2,250" },
      { ko: "3,000", en: "3,000" },
      { ko: "4,000", en: "4,000" },
      { ko: "6,000", en: "6,000" },
    ],
    answer: 2,
    explanation: {
      ko: "세 바이트마다 네 글자입니다. 3,000바이트에는 셋이 1,000묶음 있으니 4,000글자가 됩니다. 3으로 나누어떨어져 `=` 는 붙지 않습니다.",
      en: "Every three bytes become four letters. There are 1,000 groups of three in 3,000 bytes, so the result is 4,000 letters. The number divides evenly by 3, so no `=` is added.",
    },
  },
  {
    prompt: {
      ko: "`SGk=` 의 끝에 있는 `=` 는 무엇을 알려 주나?",
      en: "What does the `=` at the end of `SGk=` tell you?",
    },
    choices: [
      {
        ko: "마지막 묶음의 바이트가 셋보다 하나 모자랐다",
        en: "The last group was one byte short of three",
      },
      { ko: "내용을 암호로 지켰다", en: "The content is encrypted" },
      { ko: "뒤에 이어질 글자가 더 있다", en: "More letters are to follow" },
      { ko: "원래 내용이 `=` 로 끝난다", en: "The original content ends with `=`" },
    ],
    answer: 0,
    explanation: {
      ko: "`Hi` 는 두 바이트라 글자가 셋만 나옵니다. 길이를 4의 배수로 맞추려고 넷째 자리를 `=` 로 메웁니다. 두 바이트가 모자랐다면 `=` 가 둘입니다.",
      en: "`Hi` is two bytes, which give only three letters. An `=` fills the fourth place to bring the length to a multiple of 4. If it were two bytes short, there would be two of them.",
    },
  },
  {
    prompt: {
      ko: "데이터베이스의 비밀번호를 Base64 로 바꿔 적은 설정 파일이 공개 저장소에 올라갔다. 어떻게 보아야 하나?",
      en: "A settings file with a database password written in Base64 ended up in a public repository. How should you see it?",
    },
    choices: [
      { ko: "바꿔 적었으니 괜찮다", en: "It is fine, because it was converted" },
      {
        ko: "비밀번호가 그대로 새어 나갔으니 곧바로 새 비밀번호로 바꾼다",
        en: "The password has leaked as is, so set a new one right away",
      },
      {
        ko: "한 번 더 Base64 로 바꾸면 괜찮다",
        en: "Converting it to Base64 once more makes it fine",
      },
      { ko: "`=` 를 지우면 되돌릴 수 없다", en: "Without the `=`, nobody can turn it back" },
    ],
    answer: 1,
    explanation: {
      ko: "Base64 의 표는 누구나 압니다. 몇 번을 되풀이해도, `=` 를 지워도 되돌릴 수 있습니다. 지키려면 암호화하거나 저장소 밖에 두어야 합니다.",
      en: "Everyone knows the Base64 table. Repeating it or removing the `=` doesn't stop anyone from turning it back. To protect a password, encrypt it or keep it out of the repository.",
    },
  },
  {
    prompt: {
      ko: "`hello` 를 바꾼 값은 `aGVsbG8=` 이라고 들었는데, `echo hello | base64` 를 해 보니 `aGVsbG8K` 가 나왔다. 까닭은?",
      en: "You were told that `hello` becomes `aGVsbG8=`, but `echo hello | base64` printed `aGVsbG8K`. Why?",
    },
    choices: [
      { ko: "Base64 는 할 때마다 결과가 다르다", en: "Base64 gives a different result every time" },
      { ko: "`base64` 가 `=` 를 `K` 로 적는다", en: "`base64` writes `=` as `K`" },
      { ko: "주소에 쓰는 글자의 표로 바꾸었다", en: "It used the table meant for addresses" },
      {
        ko: "`echo` 가 붙인 줄 바꿈까지 함께 바꾸었다",
        en: "The line break added by `echo` was converted too",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`echo` 는 끝에 줄 바꿈 한 바이트를 붙입니다. 그래서 다섯 바이트가 아니라 여섯 바이트를 바꾼 결과입니다. `printf hello` 로 넘기면 `aGVsbG8=` 이 나옵니다.",
      en: "`echo` adds a one-byte line break at the end. So this is the result for six bytes, not five. Pass it with `printf hello` and you get `aGVsbG8=`.",
    },
  },
];
