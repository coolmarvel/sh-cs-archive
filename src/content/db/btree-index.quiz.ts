// 인덱스와 B-트리 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
// 근거는 domain-contract 의 DB-003, 장면 문항은 CASE-054, CASE-055 와 같은 트리(뿌리 12 21 30, 리프 3 7 / 12 18 / 21 25 / 30 34 40).
import type { QuizQuestion } from "@/lib/quiz";

export const BTREE_INDEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "키가 수백만 개인 B-트리 인덱스에서 값 하나를 찾을 때 뿌리에서 리프까지 읽는 노드(페이지)가 3, 4개 정도로 적은 가장 큰 이유는 무엇일까요?",
      en: "Why does finding one value in a B-tree index with millions of keys read only about 3 or 4 nodes (pages) from root to leaf?",
    },
    choices: [
      {
        ko: "노드 하나가 페이지 하나라서 키를 수백 개 담으므로, 한 단계 내려갈 때마다 후보가 수백분의 1로 줄어든다",
        en: "Each node is one page holding hundreds of keys, so every level down cuts the candidates by a factor of hundreds",
      },
      {
        ko: "B-트리는 해시 표라서 키의 위치를 바로 계산한다",
        en: "A B-tree is a hash table, so it computes the key's position directly",
      },
      {
        ko: "데이터베이스가 인덱스 전체를 늘 메모리에 올려 두기 때문이다",
        en: "The database always keeps the whole index in memory",
      },
      {
        ko: "노드마다 자식이 둘이라 트리가 균형을 이루기 때문이다",
        en: "Every node has two children, so the tree stays balanced",
      },
    ],
    answer: 0,
    explanation: {
      ko: "노드에 키가 300개쯤이면 3단으로 300 x 300 x 300 = 2,700만 개를 담습니다. SQLite 3.45.1 에서 키 100만 개 인덱스는 리프당 평균 키 315개, 3단이었습니다. 자식이 둘인 이진 트리라면 빈틈없이 고르게 펼쳐도 20단이 필요합니다.",
      en: "With about 300 keys per node, 3 levels hold 300 x 300 x 300 = 27 million keys. In SQLite 3.45.1 a 1,000,000-key index had about 315 keys per leaf and 3 levels. A binary tree with two children per node needs 20 levels even when perfectly spread.",
    },
  },
  {
    prompt: {
      ko: "애니메이션의 시작 트리(뿌리 [12 | 21 | 30], 리프 [3 7] [12 18] [21 25] [30 34 40])에서 BETWEEN 18 AND 30 범위 읽기는 노드를 몇 개 읽을까요?",
      en: "In the animation's starting tree (root [12 | 21 | 30], leaves [3 7] [12 18] [21 25] [30 34 40]), how many nodes does the range read BETWEEN 18 AND 30 read?",
    },
    choices: [
      { ko: "2개", en: "2" },
      { ko: "3개", en: "3" },
      { ko: "4개", en: "4" },
      { ko: "5개", en: "5" },
    ],
    answer: 2,
    explanation: {
      ko: "뿌리(1)와 리프 [12 18](2)까지 내려간 뒤 리프 연결을 따라 [21 25](3), [30 34 40](4)을 읽고 34 에서 멈춥니다. 결과는 18, 21, 25, 30 입니다. 뿌리로 다시 올라가지 않는 것이 리프 연결의 쓸모입니다.",
      en: "It descends through the root (1) to the leaf [12 18] (2), then follows the leaf links to [21 25] (3) and [30 34 40] (4), stopping at 34. The result is 18, 21, 25, 30. Not climbing back to the root is what the leaf links are for.",
    },
  },
  {
    prompt: {
      ko: "B+트리에 키를 넣다가 쪼개기가 뿌리까지 번지면 무슨 일이 일어날까요?",
      en: "What happens when inserting a key into a B+tree causes splits that reach the root?",
    },
    choices: [
      {
        ko: "넘친 리프 아래에 새 단계가 붙어 그 리프만 깊어진다",
        en: "A new level is attached below the overflowing leaf, so only that leaf gets deeper",
      },
      {
        ko: "뿌리가 둘로 쪼개지고 가운데 키로 새 뿌리를 만들어 트리 전체가 한 단 높아진다",
        en: "The root splits in two and a new root is made from the middle key, so the whole tree grows one level",
      },
      {
        ko: "트리를 처음부터 다시 만든다",
        en: "The tree is rebuilt from scratch",
      },
      {
        ko: "뿌리는 쪼개지지 않으므로 넣기를 거절한다",
        en: "The root never splits, so the insert is rejected",
      },
    ],
    answer: 1,
    explanation: {
      ko: "애니메이션에서 36 을 넣으면 리프 [30 34 36 40] 이 쪼개지고 36 이 뿌리로 복사되어 뿌리 [12 | 21 | 30 | 36] 이 넘칩니다. 뿌리는 [12 | 21] 과 [36] 으로 쪼개지고 30 이 새 뿌리가 되어 2단이 3단이 됩니다. 높이는 뿌리에서만 자라므로 모든 리프의 깊이가 같게 유지됩니다.",
      en: "In the animation, inserting 36 splits the leaf [30 34 36 40] and copies 36 up, so the root [12 | 21 | 30 | 36] overflows. The root splits into [12 | 21] and [36], and 30 becomes the new root, taking the tree from 2 levels to 3. Height grows only at the root, so all leaves stay at the same depth.",
    },
  },
  {
    prompt: {
      ko: "인덱스 (dept_id, salary) 하나만 있고 ANALYZE 를 하지 않은 SQLite 에서, 인덱스로 찾을 곳을 좁히지 못하는 조건은 어느 것일까요?",
      en: "In SQLite with only the index (dept_id, salary) and no ANALYZE, which condition cannot use the index to narrow the search?",
    },
    choices: [
      { ko: "WHERE dept_id = 10", en: "WHERE dept_id = 10" },
      { ko: "WHERE dept_id = 10 AND salary > 300", en: "WHERE dept_id = 10 AND salary > 300" },
      { ko: "WHERE dept_id = 10 AND salary = 300", en: "WHERE dept_id = 10 AND salary = 300" },
      { ko: "WHERE salary = 300", en: "WHERE salary = 300" },
    ],
    answer: 3,
    explanation: {
      ko: "여러 열 인덱스는 맨 왼쪽 열(dept_id)로 먼저 정렬돼 있어서, 그 열에 조건이 없으면 salary 만으로는 범위를 좁힐 수 없습니다. 실행 계획은 SCAN employees 였습니다. ANALYZE 로 dept_id 에 같은 값이 많다는 통계가 생기면 SQLite 는 ANY(dept_id) 건너뛰기 스캔을 고르기도 합니다.",
      en: "A multicolumn index is sorted by its leftmost column (dept_id) first, so with no condition on that column, salary alone cannot narrow the range. The plan was SCAN employees. Once ANALYZE records that dept_id has many duplicates, SQLite may choose an ANY(dept_id) skip-scan.",
    },
  },
  {
    prompt: {
      ko: "name 열에 보통 인덱스(emp_name)가 있습니다. SQLite 3.45.1 에서 이 인덱스로 SEARCH 한 조건은 어느 것일까요?",
      en: "The name column has an ordinary index (emp_name). Which condition did SQLite 3.45.1 answer with a SEARCH using this index?",
    },
    choices: [
      { ko: "WHERE lower(name) = 'emp7'", en: "WHERE lower(name) = 'emp7'" },
      { ko: "WHERE name LIKE '%7'", en: "WHERE name LIKE '%7'" },
      { ko: "WHERE name GLOB 'Emp7*'", en: "WHERE name GLOB 'Emp7*'" },
      { ko: "WHERE name LIKE 'Emp7%'", en: "WHERE name LIKE 'Emp7%'" },
    ],
    answer: 2,
    explanation: {
      ko: "인덱스는 name 그대로의 값으로 정렬돼 있어 lower(name) 으로는 좁힐 수 없고, '%7' 은 앞부분이 정해지지 않아 쓸 수 없습니다. SQLite 의 LIKE 는 기본으로 대소문자를 가리지 않아 대소문자를 가리는 보통 인덱스로는 'Emp7%' 도 SCAN 이었습니다. 대소문자를 가리는 GLOB 'Emp7*' 만 SEARCH (name>? AND name<?) 였습니다.",
      en: "The index is sorted by the plain name values, so lower(name) cannot narrow it, and '%7' has no fixed prefix. SQLite's LIKE ignores case by default, so even 'Emp7%' was a SCAN with the ordinary case-sensitive index. Only the case-sensitive GLOB 'Emp7*' became SEARCH (name>? AND name<?).",
    },
  },
  {
    prompt: {
      ko: "인덱스에 대한 설명으로 맞는 것은 어느 것일까요?",
      en: "Which statement about indexes is correct?",
    },
    choices: [
      {
        ko: "PreparedStatement 로 같은 쿼리를 여러 번 실행하면 데이터베이스가 그 조건의 인덱스를 자동으로 만든다",
        en: "Running the same query many times through a PreparedStatement makes the database create an index for its condition automatically",
      },
      {
        ko: "인덱스는 읽기만 빠르게 할 뿐 쓰기에는 아무 영향이 없다",
        en: "An index only speeds up reads and has no effect on writes",
      },
      {
        ko: "인덱스가 있으면 플래너는 언제나 그 인덱스를 쓴다",
        en: "If an index exists, the planner always uses it",
      },
      {
        ko: "행을 넣거나 인덱스 열을 바꾸면 표와 함께 인덱스도 고쳐야 하므로, 쓰지 않는 인덱스는 지우는 편이 낫다",
        en: "Inserting rows or changing indexed columns means updating the index along with the table, so unused indexes are better dropped",
      },
    ],
    answer: 3,
    explanation: {
      ko: "PostgreSQL 문서는 인덱스를 표와 맞추는 일이 데이터 변경에 부담을 더하니 거의 쓰지 않는 인덱스는 지우라고 합니다. PreparedStatement 는 미리 컴파일한 문장일 뿐이고 인덱스는 CREATE INDEX(DDL)로 만듭니다. 행을 많이 고르는 조건이면 플래너는 인덱스 대신 전체 스캔을 고르기도 합니다(PostgreSQL 예: unique1 < 7000 은 Seq Scan).",
      en: "The PostgreSQL documentation says keeping indexes synchronized adds overhead to data changes, so seldom-used indexes should be removed. A PreparedStatement is only a precompiled statement; indexes are created with CREATE INDEX (DDL). When a condition matches many rows the planner may pick a full scan instead (PostgreSQL example: unique1 < 7000 is a Seq Scan).",
    },
  },
];
