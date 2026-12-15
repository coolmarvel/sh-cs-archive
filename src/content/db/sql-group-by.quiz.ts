// SQL GROUP BY 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
// 예시: employees(Kim 10 300, Lee 20 200, Park 10 400, Choi NULL 250), departments(10 Dev, 20 Sales, 30 HR).
import type { QuizQuestion } from "@/lib/quiz";

export const SQL_GROUP_BY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "예시 표에서 SELECT dept_id, count(*) FROM employees GROUP BY dept_id 의 결과는 몇 행인가?",
      en: "With the example tables, how many rows does SELECT dept_id, count(*) FROM employees GROUP BY dept_id return?",
    },
    choices: [
      {
        ko: "2행. dept_id 가 NULL 인 Choi 는 빠진다",
        en: "2 rows. Choi, whose dept_id is NULL, is left out",
      },
      {
        ko: "3행. NULL 도 한 무리가 된다",
        en: "3 rows. NULL also forms a group",
      },
      {
        ko: "4행. 직원마다 한 행이다",
        en: "4 rows. One row per employee",
      },
      {
        ko: "오류. NULL 은 묶을 수 없다",
        en: "An error. NULL cannot be grouped",
      },
    ],
    answer: 1,
    explanation: {
      ko: "10(Kim, Park), 20(Lee), NULL(Choi) 세 무리다. 비교 = 에서는 NULL 끼리 같지 않지만, GROUP BY 는 무리를 나눌 때 NULL 값들을 같다고 보므로 NULL 무리 한 행이 생긴다. 빼려면 WHERE dept_id IS NOT NULL 로 묶기 전에 거른다.",
      en: "There are three groups: 10 (Kim, Park), 20 (Lee) and NULL (Choi). NULLs are not equal under the = comparison, but GROUP BY considers NULL values equal when grouping, so one NULL group row appears. To drop it, filter before grouping with WHERE dept_id IS NOT NULL.",
    },
  },
  {
    prompt: {
      ko: "SELECT dept_id, count(*) FROM employees WHERE count(*) >= 2 GROUP BY dept_id 를 실행하면?",
      en: "What happens when you run SELECT dept_id, count(*) FROM employees WHERE count(*) >= 2 GROUP BY dept_id?",
    },
    choices: [
      { ko: "10 | 2 한 행이 나온다", en: "One row, 10 | 2" },
      {
        ko: "10 | 2 와 NULL | 1 이 나온다",
        en: "Two rows, 10 | 2 and NULL | 1",
      },
      { ko: "오류 없이 0행이 나온다", en: "Zero rows, with no error" },
      {
        ko: "오류가 난다. WHERE 는 집계보다 먼저 처리되어 집계 함수를 쓸 수 없다",
        en: "An error. WHERE is processed before aggregation, so it cannot use aggregate functions",
      },
    ],
    answer: 3,
    explanation: {
      ko: "WHERE 는 어느 행이 집계에 들어갈지 정하는 절이라 집계보다 먼저 평가된다. SQLite 는 misuse of aggregate: count() 오류를 낸다. 무리를 거르는 조건은 HAVING count(*) >= 2 로 쓴다.",
      en: "WHERE decides which rows go into the aggregate, so it is evaluated before aggregates exist. SQLite reports misuse of aggregate: count(). A condition on groups belongs in HAVING count(*) >= 2.",
    },
  },
  {
    prompt: {
      ko: "WHERE salary >= 250 GROUP BY dept_id HAVING count(*) >= 2 에서 Sales(20, Lee 급여 200) 무리는 어떻게 되는가?",
      en: "In WHERE salary >= 250 GROUP BY dept_id HAVING count(*) >= 2, what happens to the Sales group (20, Lee earns 200)?",
    },
    choices: [
      {
        ko: "WHERE 가 Lee 를 먼저 버려서 무리가 아예 생기지 않는다",
        en: "WHERE drops Lee first, so the group is never created",
      },
      {
        ko: "무리는 생기고, HAVING 에서 count 가 1이라 지워진다",
        en: "The group is created, then HAVING removes it because its count is 1",
      },
      {
        ko: "count 가 0인 무리로 결과에 남는다",
        en: "It stays in the result as a group with count 0",
      },
      {
        ko: "NULL 무리와 합쳐진다",
        en: "It is merged into the NULL group",
      },
    ],
    answer: 0,
    explanation: {
      ko: "WHERE 는 GROUP BY 전에 행을 거른다. Sales 의 유일한 행인 Lee 가 버려지면 묶을 행이 없으니 무리도 없다. HAVING 이 지우는 것은 10 무리와 NULL 무리 중 count 가 1인 NULL 무리다.",
      en: "WHERE filters rows before GROUP BY. Once Lee, the only Sales row, is dropped, there is nothing to group, so there is no group. HAVING then removes the NULL group, whose count is 1, and keeps group 10.",
    },
  },
  {
    prompt: {
      ko: "departments d LEFT JOIN employees e ON e.dept_id = d.id 를 GROUP BY d.id 로 묶을 때, 직원이 없는 HR 의 count(*) 와 count(e.id) 는?",
      en: "Grouping departments d LEFT JOIN employees e ON e.dept_id = d.id by d.id, what are count(*) and count(e.id) for HR, which has no employees?",
    },
    choices: [
      { ko: "0 과 0", en: "0 and 0" },
      { ko: "1 과 1", en: "1 and 1" },
      { ko: "1 과 0", en: "1 and 0" },
      { ko: "0 과 1", en: "0 and 1" },
    ],
    answer: 2,
    explanation: {
      ko: "LEFT JOIN 은 짝 없는 HR 에 직원 열을 NULL 로 채운 한 행을 붙인다. count(*) 는 행을 세므로 1, count(e.id) 는 NULL 을 세지 않으므로 0이다. 직원 수는 오른쪽 표의 NULL 이 될 수 없는 열로 센다.",
      en: "The LEFT JOIN adds one row for the unmatched HR with the employee columns set to NULL. count(*) counts rows, so it is 1; count(e.id) skips NULL, so it is 0. Count employees with a right-table column that cannot be NULL in a real row.",
    },
  },
  {
    prompt: {
      ko: "SELECT count(*), sum(salary) FROM employees WHERE salary > 1000 의 결과는? (조건에 맞는 행이 없다)",
      en: "What does SELECT count(*), sum(salary) FROM employees WHERE salary > 1000 return? (No row matches.)",
    },
    choices: [
      { ko: "0행", en: "Zero rows" },
      { ko: "한 행, 0 | NULL", en: "One row, 0 | NULL" },
      { ko: "한 행, 0 | 0", en: "One row, 0 | 0" },
      { ko: "한 행, NULL | NULL", en: "One row, NULL | NULL" },
    ],
    answer: 1,
    explanation: {
      ko: "GROUP BY 없는 집계 쿼리는 입력이 0행이어도 정확히 한 행을 돌려준다. count 는 0이지만 sum 은 0이 아니라 NULL 이다. 0이 필요하면 coalesce(sum(salary), 0) 으로 쓴다.",
      en: "An aggregate query without GROUP BY returns exactly one row even with zero input rows. count is 0, but sum is NULL, not 0. Write coalesce(sum(salary), 0) if you need 0.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 SELECT dept_id, name, count(*) FROM employees GROUP BY dept_id 를 실행하면?",
      en: "On PostgreSQL, what happens with SELECT dept_id, name, count(*) FROM employees GROUP BY dept_id?",
    },
    choices: [
      {
        ko: "거부된다. name 은 GROUP BY 에도 집계에도 없어서 무리마다 값이 하나로 정해지지 않는다",
        en: "It is rejected. name is neither in GROUP BY nor in an aggregate, so it has no single value per group",
      },
      {
        ko: "무리마다 첫 번째로 INSERT 한 행의 name 이 나온다",
        en: "Each group shows the name of its first inserted row",
      },
      {
        ko: "무리마다 name 을 쉼표로 이어 붙여 보여 준다",
        en: "Each group shows its names joined with commas",
      },
      {
        ko: "무리마다 직원 수만큼 행이 나온다",
        en: "Each group returns one row per employee",
      },
    ],
    answer: 0,
    explanation: {
      ko: "Dev 무리에는 Kim 과 Park 이 있어 name 이 하나로 정해지지 않는다. PostgreSQL 은 GROUP BY 에 없는 열을 집계 안에서만 허용한다(기본 키로 묶었을 때의 함수적 종속은 예외). SQLite 는 bare column 으로 받아 주지만 어느 행의 값인지는 약속하지 않는다.",
      en: "The Dev group holds Kim and Park, so name has no single value. PostgreSQL allows ungrouped columns only inside aggregates (except for functional dependency on a grouped primary key). SQLite accepts it as a bare column but does not promise which row the value comes from.",
    },
  },
];
