// 정규화 퀴즈 (DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const NORMALIZATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "C1 의 도시가 네 줄에 적힌 장부에서 UPDATE order_sheet SET city = 'Jeju' WHERE order_no = 1003 을 실행했습니다. 주문 1003 은 두 줄입니다. 무슨 일이 생길까요?",
      en: "In a sheet that has the city of C1 in four rows, you run UPDATE order_sheet SET city = 'Jeju' WHERE order_no = 1003. Order 1003 has two rows. What happens?",
    },
    choices: [
      {
        ko: "도시가 서로 달라지므로 데이터베이스가 거부한다",
        en: "The database rejects it because the cities would differ",
      },
      {
        ko: "C1 의 네 줄이 모두 바뀐다",
        en: "All four rows of C1 change",
      },
      {
        ko: "오류 없이 두 줄만 바뀌고, C1 의 도시가 둘이 된다",
        en: "Two rows change without an error, and C1 now has two cities",
      },
      {
        ko: "두 줄이 바뀌고 나머지 두 줄은 NULL 이 된다",
        en: "Two rows change and the other two become NULL",
      },
    ],
    answer: 2,
    explanation: {
      ko: "데이터베이스는 buyer -> city 라는 규칙을 모릅니다. 조건에 맞는 두 줄만 고치고 끝냅니다. 사본 일부만 바뀌어 생기는 모순이 갱신 이상입니다.",
      en: "The database does not know the rule buyer -> city. It changes the two matching rows and is done. The contradiction left by changing only some copies is the update anomaly.",
    },
  },
  {
    prompt: {
      ko: "GROUP BY city HAVING count(DISTINCT buyer) > 1 로 검사하니 0줄이 나왔습니다. buyer 에 NULL 은 없습니다. 알 수 있는 것은?",
      en: "A check with GROUP BY city HAVING count(DISTINCT buyer) > 1 returns 0 rows, and buyer has no NULL. What do you know?",
    },
    choices: [
      {
        ko: "지금 데이터에 반례가 없다. 규칙인지는 업무를 확인해야 한다",
        en: "The current data has no counterexample. Whether it is a rule is a question for the business",
      },
      {
        ko: "city -> buyer 가 성립하니 city 를 키로 써도 된다",
        en: "city -> buyer holds, so city can be used as a key",
      },
      {
        ko: "buyer -> city 도 성립한다",
        en: "buyer -> city holds as well",
      },
      {
        ko: "표가 3NF 를 지킨다",
        en: "The table is in 3NF",
      },
    ],
    answer: 0,
    explanation: {
      ko: "데이터는 종속이 틀렸음을 보일 수 있을 뿐입니다. 같은 도시에 사는 다른 손님이 한 번만 주문해도 깨집니다. NULL 은 세지 않는다는 점도 함께 기억하세요.",
      en: "Data can only show that a dependency is false. One order from another customer in the same city breaks it. Remember too that NULL is not counted.",
    },
  },
  {
    prompt: {
      ko: "enrollment(student, course, room, grade) 의 키는 (student, course) 이고, 강의마다 강의실 room 이 하나로 정해집니다. 맞는 설명은?",
      en: "The key of enrollment(student, course, room, grade) is (student, course), and each course has one room. Which statement is right?",
    },
    choices: [
      {
        ko: "이행 종속이 있어 3NF 만 어긴다. room 을 지운다",
        en: "It has a transitive dependency and breaks only 3NF. Delete room",
      },
      {
        ko: "grade 가 키의 일부에 달려 있다. grades(student, grade) 로 나눈다",
        en: "grade hangs on part of the key. Split off grades(student, grade)",
      },
      {
        ko: "키가 두 열이면 언제나 2NF 를 어긴다",
        en: "A table with a two-column key always breaks 2NF",
      },
      {
        ko: "room 이 키의 일부인 course 에만 달려 2NF 를 어긴다. courses(course, room) 로 나눈다",
        en: "room hangs only on course, part of the key, so it breaks 2NF. Split off courses(course, room)",
      },
    ],
    answer: 3,
    explanation: {
      ko: "course -> room 은 키의 일부만으로 정해지는 부분 종속입니다. 그 조각과 열을 함께 새 표로 보냅니다. grade 는 학생과 강의를 모두 알아야 정해지니 그대로 둡니다.",
      en: "course -> room is settled by part of the key: a partial dependency. Move that piece and its column to a new table. grade needs both the student and the course, so it stays.",
    },
  },
  {
    prompt: {
      ko: "앞의 enrollment 에 id 열을 더해 기본 키로 삼았습니다. (student, course) 는 여전히 겹치지 않습니다. 2NF 가 되었을까요?",
      en: "You add an id column to that enrollment table and make it the primary key. (student, course) is still unique. Is it in 2NF now?",
    },
    choices: [
      {
        ko: "그렇다. 기본 키가 한 열이라 부분 종속이 있을 수 없다",
        en: "Yes. The primary key is one column, so there can be no partial dependency",
      },
      {
        ko: "아니다. (student, course) 가 후보 키로 남아 course -> room 은 여전히 부분 종속이다",
        en: "No. (student, course) remains a candidate key, so course -> room is still a partial dependency",
      },
      {
        ko: "그렇다. 대리 키가 있으면 2NF 와 3NF 를 함께 지킨다",
        en: "Yes. A surrogate key gives both 2NF and 3NF",
      },
      {
        ko: "아니다. 대리 키는 1NF 를 깨뜨린다",
        en: "No. A surrogate key breaks 1NF",
      },
    ],
    answer: 1,
    explanation: {
      ko: "2NF 는 기본 키 하나가 아니라 모든 후보 키를 봅니다. 강의실은 여전히 여러 줄에 복사되어 있고, 강의실을 옮기면 그 줄을 모두 고쳐야 합니다.",
      en: "2NF looks at every candidate key, not just the primary key. The room is still copied into many rows, and moving a course to another room still means changing them all.",
    },
  },
  {
    prompt: {
      ko: "staff(emp, dept, floor) 에는 emp -> dept 와 dept -> floor 가 있습니다. 무손실이면서 두 종속을 모두 표 하나씩만 보고 지킬 수 있는 나누기는?",
      en: "staff(emp, dept, floor) has emp -> dept and dept -> floor. Which split is lossless and lets you enforce both dependencies one table at a time?",
    },
    choices: [
      { ko: "(emp, dept) 와 (dept, floor)", en: "(emp, dept) and (dept, floor)" },
      { ko: "(emp, floor) 와 (dept, floor)", en: "(emp, floor) and (dept, floor)" },
      { ko: "(emp, dept) 와 (emp, floor)", en: "(emp, dept) and (emp, floor)" },
      { ko: "(emp) 와 (dept, floor)", en: "(emp) and (dept, floor)" },
    ],
    answer: 0,
    explanation: {
      ko: "양쪽에 남는 dept 가 둘째 표의 키라 무손실이고, 종속마다 제 표가 있습니다. floor 로 나누면 같은 층의 다른 부서가 섞입니다. emp 로 나누면 무손실이지만 dept -> floor 를 보려면 조인해야 합니다.",
      en: "The shared dept is the key of the second table, so it is lossless, and each dependency has its own table. Cutting on floor mixes departments on the same floor. Cutting on emp is lossless, but checking dept -> floor takes a join.",
    },
  },
  {
    prompt: {
      ko: "products.list_price 가 있고, 오늘까지는 order_lines.price 와 값이 모두 같습니다. order_lines.price 를 지워도 될까요?",
      en: "There is products.list_price, and up to today every order_lines.price equals it. Can you drop order_lines.price?",
    },
    choices: [
      {
        ko: "된다. 값이 같으면 중복이니 3NF 를 어긴다",
        en: "Yes. Equal values are duplicates, so it breaks 3NF",
      },
      {
        ko: "된다. 필요할 때 조인하면 언제나 같은 값이 나온다",
        en: "Yes. A join always gives the same value when you need it",
      },
      {
        ko: "안 된다. 외래 키가 걸려 있기 때문이다",
        en: "No, because a foreign key points to it",
      },
      {
        ko: "안 된다. 그때 받은 값은 다른 사실이라, 값을 올리면 지난 주문의 금액이 바뀐다",
        en: "No. The price charged then is a different fact, and raising the list price would change past orders",
      },
    ],
    answer: 3,
    explanation: {
      ko: "사본이라면 원본이 바뀔 때 함께 바뀌어야 합니다. 주문 때 받은 값은 바뀌면 안 되니 이력입니다. 값이 지금 같은 것은 우연입니다.",
      en: "A copy must change when the original changes. The price charged on an order must not, so it is history. That the values are equal now is a coincidence.",
    },
  },
  {
    prompt: {
      ko: "orders.total 을 줄이 들어올 때마다 다시 세어 적는 트리거가 있습니다. READ COMMITTED 에서 두 세션이 같은 주문에 동시에 줄을 넣으면?",
      en: "A trigger recounts orders.total whenever a line is inserted. Under READ COMMITTED, two sessions insert a line into the same order at once. What can happen?",
    },
    choices: [
      {
        ko: "트리거는 같은 트랜잭션에서 도니 합계가 언제나 맞다",
        en: "The trigger runs in the same transaction, so the total is always right",
      },
      {
        ko: "둘째 세션의 INSERT 가 오류로 끝난다",
        en: "The INSERT of the second session fails with an error",
      },
      {
        ko: "둘째 세션이 첫째의 줄을 보지 못하고 세어 합계가 모자랄 수 있다",
        en: "The second session may count without seeing the first one's line, so the total comes out too low",
      },
      {
        ko: "두 줄 가운데 하나가 사라진다",
        en: "One of the two lines disappears",
      },
    ],
    answer: 2,
    explanation: {
      ko: "둘째 UPDATE 는 주문 줄의 잠금을 기다리지만, 세는 일은 기다리기 전의 스냅숏으로 합니다. 실험에서는 150 이어야 할 합계가 50 이 되었습니다. 먼저 주문 줄을 잠그거나 이번 줄만큼만 더하면 됩니다.",
      en: "The second UPDATE waits for the lock on the order row, but it counts with the snapshot from before the wait. In our test the total was 50 when it should have been 150. Lock the order row first, or add only the new line.",
    },
  },
];
