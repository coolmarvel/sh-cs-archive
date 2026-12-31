// "함께 다니는 조건" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CONDITIONS_THAT_GO_TOGETHER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "차 100만 대의 표에서 회사가 A 인 줄은 10%, 모델이 'A 세단' 인 줄은 2% 다. 'A 세단' 은 모두 A 사의 차다. PostgreSQL 에 열마다의 통계만 있을 때 `maker = 'A' AND model = 'A 세단'` 은 몇 줄로 어림하고, 실제는 몇 줄인가?",
      en: "In a table of 1,000,000 cars, 10% are made by A and 2% are the model 'A Sedan'. Every 'A Sedan' is made by A. If PostgreSQL has statistics on each column only, how many rows does it guess for `maker = 'A' AND model = 'A Sedan'`, and how many are there really?",
    },
    choices: [
      { ko: "어림 20,000, 실제 2,000", en: "Guess 20,000, really 2,000" },
      { ko: "어림 2,000, 실제 20,000", en: "Guess 2,000, really 20,000" },
      { ko: "어림 120,000, 실제 20,000", en: "Guess 120,000, really 20,000" },
      { ko: "어림 2,000, 실제 100,000", en: "Guess 2,000, really 100,000" },
    ],
    answer: 1,
    explanation: {
      ko: "0.10 x 0.02 = 0.002 라 2,000줄로 어림합니다. 'A 세단' 이면 이미 A 사의 차이므로 회사 조건은 줄을 더 줄이지 않습니다. 실제는 2% 인 20,000줄입니다.",
      en: "0.10 x 0.02 = 0.002, so the guess is 2,000 rows. An 'A Sedan' is already made by A, so the maker condition removes nothing more. The real count is 2%, or 20,000 rows.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 두 열을 함께 본 통계를 `CREATE STATISTICS` 로 만들었는데 어림이 그대로다. 자동으로 도는 `ANALYZE` 도 아직 돌지 않았다. 다음에 할 일은?",
      en: "In PostgreSQL, we created statistics on two columns with `CREATE STATISTICS`, but the guess has not changed. The automatic `ANALYZE` has not run yet either. What should we do next?",
    },
    choices: [
      { ko: "데이터베이스를 껐다 켠다", en: "Restart the database" },
      { ko: "두 열에 색인을 만든다", en: "Create an index on the two columns" },
      { ko: "조건의 차례를 바꿔 적는다", en: "Write the conditions in the other order" },
      { ko: "표에 `ANALYZE` 를 돌린다", en: "Run `ANALYZE` on the table" },
    ],
    answer: 3,
    explanation: {
      ko: "만드는 문장은 함께 보겠다는 뜻만 적어 둡니다. 줄을 뽑아 통계를 채우는 일은 `ANALYZE` 가 합니다.",
      en: "Creating them only records that we want them. Drawing rows and filling in the statistics is what `ANALYZE` does.",
    },
  },
  {
    prompt: {
      ko: "도시와 구에 `dependencies` 통계가 있다. 이 통계 덕분에 어림이 나아지는 물음은?",
      en: "There is a `dependencies` statistic on city and district. Which question gets a better guess because of it?",
    },
    choices: [
      { ko: "`city = 7 AND district = 127`", en: "`city = 7 AND district = 127`" },
      { ko: "`city <= 7 AND district <= 127`", en: "`city <= 7 AND district <= 127`" },
      { ko: "`GROUP BY city, district`", en: "`GROUP BY city, district`" },
      { ko: "`district = 127`", en: "`district = 127`" },
    ],
    answer: 0,
    explanation: {
      ko: "두 열을 모두 '같다' 나 `IN` 으로 물을 때만 씁니다. 범위에는 흔한 짝의 목록(`mcv`)이, 묶어 셀 때는 가짓수(`ndistinct`)가 듣습니다. 한 열만 물으면 원래 있던 통계로 충분합니다.",
      en: 'It is used only when both columns are asked for with "equals" or `IN`. For ranges, a list of common pairs (`mcv`) helps, and for grouping, the number of pairs (`ndistinct`). For a single column, the ordinary statistics are enough.',
    },
  },
  {
    prompt: {
      ko: "`dependencies` 통계를 채운 뒤, 정말로는 한 줄도 없는 짝인 `city = 8 AND district = 127` 을 물으면 어떻게 어림하나?",
      en: "With the `dependencies` statistic filled in, we ask for `city = 8 AND district = 127`, a pair with no rows at all. What does it guess?",
    },
    choices: [
      {
        ko: "없는 짝인 것을 알고 0 에 가깝게 본다",
        en: "It knows the pair does not exist and guesses about 0",
      },
      {
        ko: "8번 도시의 줄 수만큼으로 본다",
        en: "It guesses as many rows as there are in city 8",
      },
      {
        ko: "127번 구의 줄 수만큼으로 본다",
        en: "It guesses as many rows as there are in district 127",
      },
      { ko: "오류를 낸다", en: "It reports an error" },
    ],
    answer: 2,
    explanation: {
      ko: "이 통계는 물은 두 값이 맞는 짝이라고 보고 도시 조건을 셈에서 뺍니다. 그래서 구의 몫만 남습니다. 없는 짝까지 가리려면 짝의 목록이 있어야 합니다.",
      en: "This statistic assumes that the two values belong together and leaves the city condition out, so only the share of the district is left. Telling a missing pair apart takes a list of pairs.",
    },
  },
];
