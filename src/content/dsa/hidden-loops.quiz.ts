// "한 줄 속에 숨은 반복" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HIDDEN_LOOPS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "빈 글에 한 글자씩 100번 붙인다. 붙일 때마다 새 자리에 처음부터 모두 옮긴다면 옮기는 글자는 모두 몇인가?",
      en: "You start with an empty text and append one letter 100 times. Each time, everything is moved to a new place from the start. How many letters are moved in all?",
    },
    choices: [
      { ko: "5,050", en: "5,050" },
      { ko: "100", en: "100" },
      { ko: "200", en: "200" },
      { ko: "10,000", en: "10,000" },
    ],
    answer: 0,
    explanation: {
      ko: "첫 번에 한 글자, 둘째에 두 글자, 마지막에 백 글자를 옮깁니다. 1 부터 100 까지 더하면 5,050 이고, 이것은 n² 의 절반쯤입니다.",
      en: "The first time one letter is moved, the second time two, the last time a hundred. The numbers from 1 to 100 add up to 5,050, about half of n².",
    },
  },
  {
    prompt: {
      ko: "n번 도는 반복이 있다. 한 번 돌 때마다, 값이 n개인 목록을 앞에서부터 하나씩 견주며 어떤 값이 있는지 묻는다. 가장 나쁠 때의 걸음은?",
      en: "A loop goes around n times. In each pass, it asks whether a value is in a list of n values, comparing them one by one from the front. How many steps is that at worst?",
    },
    choices: [
      { ko: "O(n). 반복은 하나뿐이다", en: "O(n), since there is only one loop" },
      { ko: "O(1). 묻는 것은 한 줄이다", en: "O(1), since asking is a single line" },
      {
        ko: "O(n²). 묻는 일 속에 반복이 있다",
        en: "O(n²), since there is a loop inside the asking",
      },
      { ko: "O(log n). 목록은 반으로 줄어든다", en: "O(log n), since the list is halved" },
    ],
    answer: 2,
    explanation: {
      ko: "없는 값을 물으면 n개를 모두 견줘야 합니다. 그 일이 n번이니 n × n 입니다. 해시 테이블에 물으면 한 번에 드는 걸음이 평균 O(1) 이라 전체가 O(n) 쯤으로 줄어듭니다.",
      en: "A value that is not there has to be compared with all n of them. That happens n times, so n × n. Asking a hash table takes O(1) steps on average, which brings the whole thing down to about O(n).",
    },
  },
  {
    prompt: {
      ko: "자료 100건으로 시험할 때는 금방 끝나던 일이 100,000건에서는 몇 분이 지나도 끝나지 않는다. 가장 먼저 의심할 것은?",
      en: "Something that was over at once when tested with 100 records does not end within minutes with 100,000. What should you suspect first?",
    },
    choices: [
      { ko: "시험에 쓴 자료가 너무 많았다", en: "Too much data was used for testing" },
      {
        ko: "반복 안에서 부르는 한 줄에 또 다른 반복이 숨어 있다",
        en: "A line called inside the loop has another loop hidden in it",
      },
      {
        ko: "프로그램의 줄 수가 너무 많다",
        en: "The program has too many lines of code",
      },
      {
        ko: "O(1) 인 일을 너무 자주 불렀다",
        en: "Something that is O(1) was called too often",
      },
    ],
    answer: 1,
    explanation: {
      ko: "자료가 1,000배일 때 O(n) 인 일은 1,000배쯤 걸리지만 O(n²) 이면 1,000,000배입니다. 작은 자료에서는 둘 다 금방 끝나서 차이가 드러나지 않습니다.",
      en: "With 1,000 times the data, O(n) work takes about 1,000 times as long, but O(n²) takes 1,000,000 times. With little data both are over at once, so the difference does not show.",
    },
  },
  {
    prompt: {
      ko: "글을 한 글자씩 보는 반복이, 끝인지 알려고 돌 때마다 글의 길이를 처음부터 센다. 반복하는 동안 글은 바뀌지 않는다. 가장 간단한 고침은?",
      en: "A loop goes through a text letter by letter, and in every pass it counts the length of the text from the start to see whether it is at the end. The text does not change meanwhile. What is the simplest fix?",
    },
    choices: [
      { ko: "더 빠른 컴퓨터에서 돌린다", en: "Run it on a faster computer" },
      {
        ko: "길이를 세는 일을 반복 안의 맨 뒤로 옮긴다",
        en: "Move the counting to the end of each pass",
      },
      { ko: "두 글자마다 한 번씩 길이를 센다", en: "Count the length only at every second letter" },
      {
        ko: "반복에 들어가기 전에 길이를 한 번 세어 적어 둔다",
        en: "Count the length once before the loop and write it down",
      },
    ],
    answer: 3,
    explanation: {
      ko: "글이 바뀌지 않으면 길이도 그대로라 한 번이면 됩니다. 두 글자마다 세어도 걸음은 절반으로 줄 뿐 여전히 n² 모양입니다.",
      en: "While the text stays the same its length does too, so once is enough. Counting at every second letter only halves the steps, and they still grow like n².",
    },
  },
];
