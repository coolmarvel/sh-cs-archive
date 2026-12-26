// "일 칸과 요일 칸" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRON_DAY_FIELDS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "0 3 13 * 5 로 적은 작업이 있다. 언제 도나?",
      en: "A job is written as 0 3 13 * 5. When does it run?",
    },
    choices: [
      { ko: "13일이면서 금요일인 날에만", en: "Only on a Friday the 13th" },
      { ko: "매달 13일, 그리고 모든 금요일", en: "On every 13th, and on every Friday" },
      { ko: "13일 다음에 오는 첫 금요일", en: "On the first Friday after the 13th" },
      { ko: "금요일이 아닌 13일", en: "On the 13th unless it is a Friday" },
    ],
    answer: 1,
    explanation: {
      ko: "일 칸과 요일 칸이 둘 다 별이 아니면 하나만 맞아도 돈다. 그래서 13일은 무슨 요일이든 돌고, 금요일은 며칠이든 돈다.",
      en: "When neither the day nor the weekday field is a star, one match is enough. The 13th runs on any weekday, and a Friday runs on any date.",
    },
  },
  {
    prompt: {
      ko: "일 칸의 1-31/2 를 뜻이 같은 */2 로 바꿨다. 요일 칸은 5 그대로다. 데비안의 cron 에서 도는 날은?",
      en: "In the day field, 1-31/2 was replaced by */2, which picks the same days. The weekday field stays 5. On Debian's cron, on which days does it run now?",
    },
    choices: [
      { ko: "똑같다", en: "On the same days as before" },
      { ko: "아무 날에도 돌지 않는다", en: "On no day at all" },
      {
        ko: "홀수 날이면서 금요일인 날로 줄어든다",
        en: "Fewer: only on odd days that are Fridays",
      },
      { ko: "날마다로 늘어난다", en: "More: on every day" },
    ],
    answer: 2,
    explanation: {
      ko: "고르는 날은 같지만 첫 글자가 별이 되었다. 데비안의 cron 은 이런 칸을 비워 둔 것으로 치고 두 칸을 모두 맞춘다. 앞의 모양은 홀수 날마다, 그리고 금요일마다 돌던 줄이다.",
      en: "The days picked are the same, but the first character is now a star. Debian's cron treats such a field as open and wants both to match. The earlier form ran on every odd day and also on every Friday.",
    },
  },
  {
    prompt: {
      ko: "매달 둘째 금요일에만 일하게 하려면?",
      en: "How do you make a job work only on the second Friday of each month?",
    },
    choices: [
      { ko: "0 12 8-14 * 5 로 적는다", en: "Write 0 12 8-14 * 5" },
      { ko: "0 12 */14 * 5 로 적는다", en: "Write 0 12 */14 * 5" },
      { ko: "0 12 2 * 5 로 적는다", en: "Write 0 12 2 * 5" },
      {
        ko: "0 12 8-14 * * 로 적고, 명령이 금요일인지 확인하게 한다",
        en: "Write 0 12 8-14 * * and let the command check whether it is Friday",
      },
    ],
    answer: 3,
    explanation: {
      ko: "8일부터 14일 사이에 금요일은 꼭 한 번 있다. 요일까지 칸에 적으면 하나만 맞아도 도는 규칙 때문에 이레 내내, 그리고 금요일마다 돈다. 그래서 요일은 명령에서 확인한다.",
      en: "Between the 8th and the 14th there is exactly one Friday. With the weekday in its field, one match is enough, so the job would run on all seven days and on every Friday. That is why the command checks the weekday.",
    },
  },
];
