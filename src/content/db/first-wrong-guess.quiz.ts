// "어림이 처음 틀린 곳 찾기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const FIRST_WRONG_GUESS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "맨 위의 정렬이 해시 조인에서 줄을 받고, 해시 조인은 `buys` 스캔과 `shops` 스캔에서 줄을 받는다. 어림과 실제는 정렬 40 대 90,000, 해시 조인 40 대 90,000, `buys` 스캔 1,000,000 대 1,000,000, `shops` 스캔 2 대 4,500 이다. 어림이 처음 틀린 곳은?",
      en: "The sort at the top gets its rows from a hash join, and the hash join gets its rows from a scan of `buys` and a scan of `shops`. Guess against real is 40 to 90,000 for the sort, 40 to 90,000 for the hash join, 1,000,000 to 1,000,000 for the scan of `buys`, and 2 to 4,500 for the scan of `shops`. Where is the first wrong guess?",
    },
    choices: [
      { ko: "정렬", en: "The sort" },
      { ko: "해시 조인", en: "The hash join" },
      { ko: "`shops` 스캔", en: "The scan of `shops`" },
      { ko: "`buys` 스캔", en: "The scan of `buys`" },
    ],
    answer: 2,
    explanation: {
      ko: "정렬도 조인도 틀렸지만 아래에서 틀린 수를 받은 탓입니다. 크게 다른 마디를 따라 내려가면 `shops` 스캔에서 끝납니다. 이 스캔의 조건부터 살펴봅니다.",
      en: "The sort and the join are wrong too, but only because they were handed a wrong number from below. Following the nodes that are far off leads down to the scan of `shops`. Its condition is what to look at first.",
    },
  },
  {
    prompt: {
      ko: "계획의 한 마디에 `(actual time=0.010..0.020 rows=3.00 loops=5000)` 이라고 적혀 있다. 이 마디가 모두 합해 건넨 줄 수와 쓴 시간은?",
      en: "A node in a plan says `(actual time=0.010..0.020 rows=3.00 loops=5000)`. How many rows did it hand over in total, and how much time did it spend?",
    },
    choices: [
      { ko: "15,000줄, 약 100ms", en: "15,000 rows, about 100 ms" },
      { ko: "3줄, 0.02ms", en: "3 rows, 0.02 ms" },
      { ko: "5,000줄, 약 100ms", en: "5,000 rows, about 100 ms" },
      { ko: "15,000줄, 0.02ms", en: "15,000 rows, 0.02 ms" },
    ],
    answer: 0,
    explanation: {
      ko: "줄 수도 시간도 한 번의 평균이라 `loops` 를 곱합니다. 3 x 5,000 = 15,000줄이고, 0.020 x 5,000 = 100ms 입니다.",
      en: "Both the rows and the time are averages for one run, so multiply by `loops`. 3 x 5,000 = 15,000 rows, and 0.020 x 5,000 = 100 ms.",
    },
  },
  {
    prompt: {
      ko: "해시 조인에 800ms, 그 바로 아래의 두 마디에 300ms 와 450ms 가 적혀 있다. 세 마디 모두 `loops=1` 이다. 해시 조인이 혼자 쓴 시간은?",
      en: "A hash join says 800 ms, and the two nodes right below it say 300 ms and 450 ms. All three have `loops=1`. How much time did the hash join spend by itself?",
    },
    choices: [
      { ko: "800ms", en: "800 ms" },
      { ko: "1,550ms", en: "1,550 ms" },
      { ko: "350ms", en: "350 ms" },
      { ko: "50ms", en: "50 ms" },
    ],
    answer: 3,
    explanation: {
      ko: "마디의 시간에는 아래 마디의 시간이 들어 있습니다. 800 에서 300 과 450 을 빼면 50ms 입니다. 가장 오래 걸린 일은 조인이 아니라 450ms 를 쓴 아래 마디 쪽에 있습니다.",
      en: "The time of a node includes the nodes below it. 800 minus 300 and 450 leaves 50 ms. The longest job is not the join but on the side of the node that took 450 ms.",
    },
  },
  {
    prompt: {
      ko: "어림이 처음 틀린 마디의 조건은 `date_part('year', ordered_at) = 2026` 하나다. `ordered_at` 의 통계는 방금 냈다. 어림을 고치는 데 알맞은 것은?",
      en: "The node with the first wrong guess has a single condition, `date_part('year', ordered_at) = 2026`. The statistics on `ordered_at` were gathered just now. What is a good way to fix the guess?",
    },
    choices: [
      { ko: "`ANALYZE` 를 한 번 더 돌린다", en: "Run `ANALYZE` once more" },
      {
        ko: "`ordered_at` 이 2026년 첫날부터 마지막 날까지인지 범위로 묻는다",
        en: "Ask for a range instead: `ordered_at` from the first to the last day of 2026",
      },
      { ko: "서버의 메모리를 늘린다", en: "Add memory to the server" },
      {
        ko: "비용이 더 싼 계획이 나올 때까지 질의를 다시 돌린다",
        en: "Run the query again until a cheaper plan comes out",
      },
    ],
    answer: 1,
    explanation: {
      ko: "통계는 `ordered_at` 의 값으로 만든 것이라 해만 꺼낸 값에는 쓰지 못합니다. 열을 그대로 두고 범위로 물으면 이미 있는 통계로 어림합니다. 셈한 값의 통계를 따로 만드는 길도 있습니다.",
      en: "The statistics were made from the values of `ordered_at`, so they do not apply to the year taken out of it. With the column left alone in a range, the statistics already there are used. Creating statistics on the calculated value works too.",
    },
  },
];
