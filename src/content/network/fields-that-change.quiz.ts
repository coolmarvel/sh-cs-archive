// "약속이 바뀌어도 읽히게" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const FIELDS_THAT_CHANGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "칸마다 번호와 값의 종류를 적는 형식이다. 새 판이 4번 칸을 더해 보냈다. 4번을 모르는 옛 프로그램은 어떻게 하나?",
      en: "A format writes a number and the kind of value on each field. A new version adds field 4 and sends it. What does an old program that doesn't know number 4 do?",
    },
    choices: [
      { ko: "자료 전체를 읽지 못한다", en: "It can't read any of the data" },
      { ko: "4번을 3번으로 읽는다", en: "It reads number 4 as number 3" },
      {
        ko: "4번을 건너뛰고 아는 칸을 읽는다",
        en: "It skips number 4 and reads the fields it knows",
      },
      { ko: "4번 뒤의 칸을 모두 잘못 읽는다", en: "It reads every field after number 4 wrong" },
    ],
    answer: 2,
    explanation: {
      ko: "종류를 보면 그 칸이 몇 바이트인지 알 수 있습니다. 그래서 뜻을 몰라도 정확히 그만큼 건너뛰고 다음 번호표부터 다시 읽습니다.",
      en: "The kind tells how many bytes the field takes. So even without knowing what it means, the program skips exactly that much and goes on from the next tag.",
    },
  },
  {
    prompt: {
      ko: "저장해 둔 자료가 많은 형식에서 2번 칸 '나이' 를 없앴다. 이제 '키' 를 넣으려 한다. 몇 번을 주어야 하나?",
      en: "Field 2, the age, was dropped from a format that has a lot of stored data. Now you want to add the height. Which number should it get?",
    },
    choices: [
      { ko: "한 번도 쓴 적 없는 번호", en: "A number that has never been used" },
      { ko: "맨 앞의 1번. 나머지는 하나씩 민다", en: "Number 1, moving the others up by one" },
      { ko: "번호를 붙이지 않는다", en: "No number at all" },
      { ko: "비어 있는 2번", en: "Number 2, which is free" },
    ],
    answer: 0,
    explanation: {
      ko: "저장된 자료의 2번에는 나이가 들어 있습니다. 2번을 다시 쓰면 나이가 키로 읽히고 오류도 나지 않습니다. 번호를 미는 것은 모든 칸의 뜻을 바꾸는 일입니다.",
      en: "In the stored data, number 2 holds ages. Use it again and an age reads as a height, without any error. Moving the numbers changes the meaning of every field.",
    },
  },
  {
    prompt: {
      ko: "여러 프로그램이 JSON 으로 주고받는다. 보내는 쪽이 `city` 를 `town` 으로 이름만 바꾸었다. 고치지 않은 받는 쪽은 어떻게 되나?",
      en: "Several programs exchange JSON. The sender renames `city` to `town` and changes nothing else. What happens to a receiver that wasn't updated?",
    },
    choices: [
      { ko: "JSON 이 아니라고 오류를 낸다", en: "It reports that this isn't JSON" },
      { ko: "값이 같으니 그대로 읽는다", en: "It reads it as before, since the value is the same" },
      { ko: "`town` 을 `city` 로 바꿔 읽는다", en: "It turns `town` into `city` by itself" },
      { ko: "`city` 가 없다고 본다", en: "It sees no `city`" },
    ],
    answer: 3,
    explanation: {
      ko: "이름을 붙이는 형식에서는 이름이 곧 번호표입니다. 이름을 바꾸면 옛 칸이 없어지고 새 칸이 생긴 것과 같습니다. 번호를 붙이는 형식이라면 바이트가 그대로였을 것입니다.",
      en: "In a format with names, the name is the tag. Renaming it is the same as dropping the old field and adding a new one. In a format with numbers, the bytes would not have changed.",
    },
  },
  {
    prompt: {
      ko: "원으로 적던 `price` 칸을 앞으로 천 원 단위로 적고 싶다. 가장 안전한 방법은?",
      en: "The field `price` has always been written in cents, and you want it in dollars from now on. What is the safest way?",
    },
    choices: [
      { ko: "어느 날부터 천 원 단위로 적는다", en: "Start writing dollars on a certain day" },
      {
        ko: "새 칸을 만들고 한동안 둘을 함께 적는다",
        en: "Make a new field and write both for a while",
      },
      {
        ko: "값이 작으면 천 원 단위로 읽게 한다",
        en: "Have readers treat small values as dollars",
      },
      { ko: "`price` 의 설명만 고친다", en: "Change only the description of `price`" },
    ],
    answer: 1,
    explanation: {
      ko: "뜻이 바뀌어도 형식은 멀쩡해서, 형식을 보는 도구는 알려 주지 않습니다. 새 이름의 칸을 만들면 옛 프로그램은 옛 칸을, 새 프로그램은 새 칸을 읽습니다.",
      en: "When only the meaning changes, the format is still valid, so a tool that checks the format won't warn you. With a new field, old programs read the old one and new programs read the new one.",
    },
  },
];
