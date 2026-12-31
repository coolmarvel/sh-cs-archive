// "같은 문장, 다른 값" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ONE_PLAN_FOR_EVERY_VALUE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 준비한 문장을 줄이 아주 많은 값 하나로 거듭 부르니, 다섯 번째까지는 0.2초이다가 여섯 번째부터 0.7초가 되었다. 자료도 설정도 그대로다. 무엇이 바뀌었나?",
      en: "In PostgreSQL, a prepared statement is called again and again for one value that has very many rows. It takes 0.2 seconds up to the fifth call and 0.7 seconds from the sixth. Neither the data nor the settings changed. What did?",
    },
    choices: [
      {
        ko: "통계가 낡아 어림이 틀리기 시작했다",
        en: "The statistics grew old and the guesses went wrong",
      },
      {
        ko: "값을 모른 채 짠 계획을 돌려 쓰기 시작했다",
        en: "It began to reuse a plan made without knowing the value",
      },
      { ko: "앞의 다섯 번이 표를 잠가 두었다", en: "The first five calls left the table locked" },
      { ko: "앞서 받아 둔 답이 지워졌다", en: "The stored answer from earlier was erased" },
    ],
    answer: 1,
    explanation: {
      ko: "다섯 번까지는 값을 보고 새로 짭니다. 그 뒤로는 비용을 견주는데, 값을 모른 채 짠 계획은 줄이 적다고 보고 셈해 싸 보입니다. 그래서 줄이 많은 값에는 맞지 않는 계획으로 넘어갑니다.",
      en: "Up to the fifth call, it plans anew after seeing the value. After that it compares costs, and a plan made without knowing the value looks cheap because it assumes few rows. So it moves to a plan that does not suit a value with many rows.",
    },
  },
  {
    prompt: {
      ko: "주문 100만 줄에 도시가 200곳 있고, 통계도 200곳으로 알고 있다. NULL 은 없다. `city = $1` 처럼 값을 비워 둔 채 계획을 짜면 몇 줄로 어림하나?",
      en: "There are 1,000,000 orders in 200 cities, and the statistics say 200 too. There are no NULLs. How many rows are guessed when planning with the value left blank, as in `city = $1`?",
    },
    choices: [
      { ko: "200", en: "200" },
      { ko: "가장 큰 도시의 줄 수", en: "The number of rows of the largest city" },
      { ko: "1,000,000", en: "1,000,000" },
      { ko: "5,000", en: "5,000" },
    ],
    answer: 3,
    explanation: {
      ko: "어느 값이 올지 모르니 값마다 똑같이 나눠 가졌다고 봅니다. 1,000,000 / 200 = 5,000 입니다.",
      en: "It does not know which value will come, so it assumes every value has an equal share. 1,000,000 / 200 = 5,000.",
    },
  },
  {
    prompt: {
      ko: "계획을 돌려 쓰는 것이 가장 이로운 문장은?",
      en: "Which statement gains the most from reusing its plan?",
    },
    choices: [
      {
        ko: "기본키로 한 줄을 찾으며, 1초에 수천 번 부르는 문장",
        en: "One that finds a single row by its primary key, called thousands of times a second",
      },
      {
        ko: "표를 모두 읽어 몇 분이 걸리며, 한 달에 한 번 부르는 문장",
        en: "One that reads whole tables for several minutes, called once a month",
      },
      {
        ko: "값에 따라 3줄이 나오기도 하고 30만 줄이 나오기도 하는 문장",
        en: "One that returns 3 rows for some values and 300,000 for others",
      },
      {
        ko: "부를 때마다 표와 조건을 새로 지어 붙이는 문장",
        en: "One that is put together with different tables and conditions on every call",
      },
    ],
    answer: 0,
    explanation: {
      ko: "어느 값이든 한 줄이라 알맞은 계획이 늘 같고, 돌리는 시간보다 짜는 시간이 깁니다. 몇 분 걸리는 문장은 짜는 시간을 아껴도 티가 나지 않고, 줄 수가 들쭉날쭉하면 엉뚱한 계획이 되기 쉽습니다.",
      en: "Every value gives one row, so the right plan is always the same, and planning takes longer than running. For a statement that runs for minutes, saving the planning is not noticeable, and when row counts vary a lot, the plan is easily wrong.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 같은 질의가 손으로 돌리면 0.1초, 서비스에서는 0.4초다. 기록에 남은 서비스 쪽 계획의 조건에는 `shop_id = $1` 이라고 적혀 있다. 먼저 해 볼 만한 것은?",
      en: "In PostgreSQL, the same query takes 0.1 seconds by hand and 0.4 seconds in the service. In the log, the plan from the service shows the condition `shop_id = $1`. What is worth trying first?",
    },
    choices: [
      { ko: "`shop_id` 의 색인을 지운다", en: "Drop the index on `shop_id`" },
      {
        ko: "서비스가 켜질 때 그 문장을 여섯 번 미리 불러 둔다",
        en: "Call the statement six times in advance when the service starts",
      },
      {
        ko: "그 문장을 부르는 곳에서 늘 값을 보고 새로 짜게 설정한다",
        en: "Where that statement is called, set it to always plan anew after seeing the value",
      },
      {
        ko: "서비스와 데이터베이스를 잇는 망을 바꾼다",
        en: "Replace the network between the service and the database",
      },
    ],
    answer: 2,
    explanation: {
      ko: "`$1` 이 그대로 보이면 값을 모른 채 짠 계획입니다. `plan_cache_mode` 를 `force_custom_plan` 으로 두면 그 값에 맞는 계획을 짭니다. 미리 여섯 번 불러 두면 오히려 더 일찍 넘어갈 수 있습니다.",
      en: "If `$1` is still there, the plan was made without knowing the value. With `plan_cache_mode` set to `force_custom_plan`, it plans for that value. Calling the statement six times in advance could make it switch even sooner.",
    },
  },
];
