// SQL 조인 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
// 예시: employees(Kim 10, Lee 20, Park 10, Choi NULL), departments(10 Dev, 20 Sales, 30 HR).
import type { QuizQuestion } from "@/lib/quiz";

export const SQL_JOIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "예시 표에서 employees e INNER JOIN departments d ON e.dept_id = d.id 의 결과는 몇 행인가?",
      en: "With the example tables, how many rows does employees e INNER JOIN departments d ON e.dept_id = d.id return?",
    },
    choices: [
      { ko: "2행", en: "2 rows" },
      { ko: "3행", en: "3 rows" },
      { ko: "4행", en: "4 rows" },
      { ko: "12행", en: "12 rows" },
    ],
    answer: 1,
    explanation: {
      ko: "참인 짝은 Kim-Dev, Lee-Sales, Park-Dev 셋이다. Choi 는 dept_id 가 NULL 이라 짝이 없고, HR 에는 아무도 없다. 12행은 조건 없이 모든 짝을 만든 CROSS JOIN 이다.",
      en: "The true pairs are Kim-Dev, Lee-Sales and Park-Dev. Choi's dept_id is NULL, so Choi has no partner, and nobody is in HR. 12 rows is the CROSS JOIN, every pair with no condition.",
    },
  },
  {
    prompt: {
      ko: "같은 조인을 LEFT JOIN 으로 바꾸면 Choi 의 줄은 어떻게 나오는가?",
      en: "If the same join becomes a LEFT JOIN, what does Choi's row look like?",
    },
    choices: [
      {
        ko: "Choi 의 줄이 없다. 짝이 없는 행은 빠진다",
        en: "There is no row for Choi. Rows without a partner are dropped",
      },
      {
        ko: "Choi 가 부서마다 한 줄씩 세 줄 나온다",
        en: "Choi appears three times, once per department",
      },
      {
        ko: "Choi 한 줄이 나오고 부서 열은 NULL 이다",
        en: "One row for Choi, with NULL in the department columns",
      },
      {
        ko: "Choi 한 줄이 나오고 첫 번째 부서 Dev 가 붙는다",
        en: "One row for Choi, paired with the first department, Dev",
      },
    ],
    answer: 2,
    explanation: {
      ko: "LEFT JOIN 은 먼저 INNER JOIN 을 하고, 왼쪽 표에서 짝이 없던 행마다 오른쪽 열을 NULL 로 채운 행을 더한다. 그래서 왼쪽 행은 적어도 한 번은 남는다.",
      en: "A LEFT JOIN performs the inner join first, then adds a row with NULLs in the right-hand columns for each left row that found no partner. Every left row appears at least once.",
    },
  },
  {
    prompt: {
      ko: "SQL 에서 NULL = NULL 의 결과는?",
      en: "In SQL, what is the result of NULL = NULL?",
    },
    choices: [
      {
        ko: "NULL(알 수 없음). 그래서 ON 과 WHERE 에서 그 행은 남지 않는다",
        en: "NULL (unknown). So a row with it does not survive ON or WHERE",
      },
      {
        ko: "참. 둘 다 비어 있으니 같다",
        en: "True. Both are empty, so they are equal",
      },
      {
        ko: "거짓. NULL 끼리는 늘 다르다",
        en: "False. Two NULLs are always different",
      },
      {
        ko: "오류가 난다",
        en: "It raises an error",
      },
    ],
    answer: 0,
    explanation: {
      ko: "보통의 비교 연산자는 한쪽이라도 NULL 이면 NULL(알 수 없음)을 낸다. ON 과 WHERE 는 참인 행만 남기므로 버려진다. NULL 인지는 IS NULL 로, NULL 끼리 같다고 치려면 IS NOT DISTINCT FROM 으로 확인한다.",
      en: "Ordinary comparison operators yield NULL (unknown) when either input is NULL. ON and WHERE keep only true rows, so the row is discarded. Test with IS NULL, or use IS NOT DISTINCT FROM to treat two NULLs as equal.",
    },
  },
  {
    prompt: {
      ko: "employees e LEFT JOIN departments d ON e.dept_id = d.id 뒤에 WHERE d.name = 'Dev' 를 붙이면 몇 행인가?",
      en: "employees e LEFT JOIN departments d ON e.dept_id = d.id followed by WHERE d.name = 'Dev' returns how many rows?",
    },
    choices: [
      {
        ko: "4행 (LEFT JOIN 이라 직원은 모두 남는다)",
        en: "4 rows (it is a LEFT JOIN, so every employee stays)",
      },
      { ko: "3행", en: "3 rows" },
      { ko: "2행 (Kim, Park)", en: "2 rows (Kim, Park)" },
      { ko: "0행", en: "0 rows" },
    ],
    answer: 2,
    explanation: {
      ko: "WHERE 는 조인이 끝난 뒤에 거른다. Lee 는 d.name 이 Sales 라 거짓, Choi 는 d.name 이 NULL 이라 알 수 없음이 되어 둘 다 빠진다. 조건을 ON 으로 옮기면 Lee 와 Choi 가 NULL 로 남아 4행이다.",
      en: "WHERE filters after the join. Lee's d.name is Sales (false) and Choi's is NULL (unknown), so both are dropped. Moving the condition into ON keeps Lee and Choi with NULLs, giving 4 rows.",
    },
  },
  {
    prompt: {
      ko: "인덱스 없이 중첩 루프로 직원 4행과 부서 3행을 조인할 때 조인 조건을 몇 번 비교하는가? 해시 조인이라면?",
      en: "Joining 4 employee rows with 3 department rows by a nested loop without an index, how many times is the join condition compared? And with a hash join?",
    },
    choices: [
      {
        ko: "중첩 루프 7번, 해시 조인 12번",
        en: "Nested loop 7, hash join 12",
      },
      {
        ko: "중첩 루프 12번, 해시 조인은 부서 3개를 넣고 키가 있는 직원 3명을 한 번씩 찾아본다",
        en: "Nested loop 12; the hash join puts 3 departments in and looks up each of the 3 employees with a key once",
      },
      {
        ko: "둘 다 12번",
        en: "12 for both",
      },
      {
        ko: "중첩 루프 3번, 해시 조인 4번",
        en: "Nested loop 3, hash join 4",
      },
    ],
    answer: 1,
    explanation: {
      ko: "중첩 루프는 바깥 행마다 안쪽 표를 처음부터 끝까지 훑으므로 4 x 3 = 12번이다. 해시 조인은 한쪽을 해시 표에 넣고(3번) 키가 있는 다른 쪽 행마다 한 번씩 찾아본다(3번, 키가 NULL 인 Choi 는 건너뛴다). 대신 같음(=) 조건에만 쓸 수 있다.",
      en: "A nested loop scans the whole inner table for each outer row, so 4 x 3 = 12. A hash join puts one side into a hash table (3) and looks up each row of the other side that has a key once (3; Choi's key is NULL, so it is skipped). It only works for equality (=) conditions.",
    },
  },
  {
    prompt: {
      ko: "ORDER BY 없이 같은 조인 쿼리를 여러 번, 또는 데이터가 늘어난 뒤에 돌리면 결과 순서는?",
      en: "If the same join query without ORDER BY runs several times, or after the data grows, what about the order of the result?",
    },
    choices: [
      {
        ko: "늘 왼쪽 표의 기본 키 순서다",
        en: "Always the left table's primary key order",
      },
      {
        ko: "늘 INSERT 한 순서다",
        en: "Always the order of INSERT",
      },
      {
        ko: "늘 오른쪽 표의 순서다",
        en: "Always the right table's order",
      },
      {
        ko: "정해져 있지 않다. 실행 계획과 저장 순서에 따라 달라질 수 있다",
        en: "Unspecified. It can change with the query plan and storage order",
      },
    ],
    answer: 3,
    explanation: {
      ko: "정렬을 고르지 않으면 순서는 정해지지 않고, 스캔과 조인 방식, 디스크의 순서에 따라 달라지므로 기대면 안 된다. 순서가 필요하면 ORDER BY 를 쓴다.",
      en: "Without a chosen sort the order is unspecified and depends on the scan and join strategies and the order on disk, so it must not be relied on. Use ORDER BY when order matters.",
    },
  },
];
