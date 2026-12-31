// "글로 적은 구조, JSON" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const JSON_VALUES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "받는 프로그램은 JSON 의 수를 모두 배정밀도(64비트) 칸에 담는다. 주문 번호 `9007199254740993` 을 따옴표 없이 보내면 어떻게 되나?",
      en: "The receiving program keeps every JSON number in a double-precision (64-bit) cell. What happens to the order number `9007199254740993` sent without quotation marks?",
    },
    choices: [
      {
        ko: "수가 너무 크다는 오류가 난다",
        en: "It fails with an error saying the number is too big",
      },
      { ko: "한 자리도 바뀌지 않고 읽힌다", en: "It reads the same, without a digit changed" },
      {
        ko: "오류 없이 `9007199254740992` 로 읽힌다",
        en: "It reads as `9007199254740992`, without any error",
      },
      { ko: "저절로 글로 바뀌어 읽힌다", en: "It turns into a string by itself" },
    ],
    answer: 2,
    explanation: {
      ko: "그 칸에는 9007199254740993 을 담을 자리가 없어 가까운 수가 됩니다. 글자로는 멀쩡히 왔기 때문에 오류도 나지 않습니다. 따옴표로 싸서 글로 보내면 그대로 읽힙니다.",
      en: "That cell has no place for 9007199254740993, so it becomes a number close by. The digits arrived fine, so there is no error either. Sent in quotation marks as a string, it is read unchanged.",
    },
  },
  {
    prompt: {
      ko: "역슬래시가 하나 든 윈도우 경로 `C:\\new` 를 JSON 의 글로 바르게 적은 것은?",
      en: "Which is the correct way to write the Windows path `C:\\new`, with its one backslash, as a JSON string?",
    },
    choices: [
      { ko: '`"C:\\new"`', en: '`"C:\\new"`' },
      { ko: '`"C:\\\\new"`', en: '`"C:\\\\new"`' },
      { ko: "`'C:\\new'`", en: "`'C:\\new'`" },
      { ko: "`C:\\new`", en: "`C:\\new`" },
    ],
    answer: 1,
    explanation: {
      ko: "역슬래시는 둘로 적어야 글자 하나가 됩니다. 하나만 적은 것도 규격에는 맞지만, `\\n` 이 줄 바꿈으로 읽혀 `C:` 와 `ew` 가 두 줄로 나뉩니다.",
      en: "A backslash has to be written twice to count as one character. Writing it once is valid JSON too, but then `\\n` reads as a line break, and `C:` and `ew` end up on two lines.",
    },
  },
  {
    prompt: {
      ko: '`{"role": "user", "role": "admin"}` 을 받은 프로그램은 `role` 을 무엇으로 보나?',
      en: 'A program receives `{"role": "user", "role": "admin"}`. What does it take `role` to be?',
    },
    choices: [
      { ko: "언제나 `user`", en: "Always `user`" },
      { ko: "언제나 `admin`", en: "Always `admin`" },
      { ko: "언제나 오류", en: "Always an error" },
      { ko: "프로그램마다 다를 수 있다", en: "It can differ from program to program" },
    ],
    answer: 3,
    explanation: {
      ko: "규격은 이름을 겹치지 않게 적으라고 권할 뿐, 겹쳤을 때 할 일은 정하지 않습니다. 검사하는 프로그램과 쓰는 프로그램이 다르게 읽으면 검사가 뚫립니다.",
      en: "The standard only says that names should be different, not what to do when they repeat. If the program that checks and the program that uses the data read it differently, the check can be bypassed.",
    },
  },
  {
    prompt: {
      ko: "우편번호 06234 를 앞의 0 까지 지키면서 규격에 맞게 적은 것은?",
      en: "Which one follows the standard and keeps the leading 0 of the zip code 06234?",
    },
    choices: [
      { ko: '`{"zip": "06234"}`', en: '`{"zip": "06234"}`' },
      { ko: '`{"zip": 06234}`', en: '`{"zip": 06234}`' },
      { ko: '`{"zip": 6234}`', en: '`{"zip": 6234}`' },
      { ko: '`{zip: "06234"}`', en: '`{zip: "06234"}`' },
    ],
    answer: 0,
    explanation: {
      ko: "수는 앞에 0 을 붙일 수 없고, 이름은 큰따옴표로 싸야 합니다. 우편번호는 셈할 일이 없으니 글로 적는 것이 맞습니다.",
      en: "A number can't have a leading 0, and names need double quotation marks. You never do math with a zip code, so a string is the right choice.",
    },
  },
];
