// "틈 잠금과 다음 키 잠금" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const GAP_AND_NEXT_KEY_LOCKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "MySQL(InnoDB)의 REPEATABLE READ 입니다. 예약은 9시, 11시, 14시에 있고 시각에 보통의 색인이 있습니다. T1 이 10시 예약을 FOR UPDATE 로 찾았지만 없었습니다. T1 이 끝나기 전에 T2 가 10시 예약을 넣으면 어떻게 될까요?",
      en: "This is MySQL (InnoDB) at REPEATABLE READ. There are bookings at 9, 11 and 14, and an ordinary index on the hour. T1 looked for a booking at 10 with FOR UPDATE and found none. What happens if T2 adds a booking at 10 before T1 ends?",
    },
    choices: [
      { ko: "잠긴 줄이 없으니 바로 들어간다", en: "It goes in at once, because no row is locked" },
      { ko: "T1 이 끝날 때까지 기다린다", en: "It waits until T1 ends" },
      {
        ko: "이미 있는 시각이라는 오류를 바로 받는다",
        en: "It gets an error at once, saying the hour is taken",
      },
      { ko: "T1 이 되돌려지고 T2 가 들어간다", en: "T1 is rolled back and T2 goes in" },
    ],
    answer: 1,
    explanation: {
      ko: "잠글 줄이 없으면 InnoDB 는 그 값이 들어갈 틈, 여기서는 9시와 11시 사이를 잠근다. 10시는 그 틈에 들어가야 하므로 T1 이 끝날 때까지 기다린다.",
      en: "With no row to lock, InnoDB locks the gap where the value would go, here the one between 9 and 11. The new 10 has to go into that gap, so it waits until T1 ends.",
    },
  },
  {
    prompt: {
      ko: "같은 예약표에서 T1 이 10시부터 12시까지를 FOR UPDATE 로 읽었습니다. T2 가 13시 예약을 넣으려니 기다리게 됩니다. 왜 그럴까요?",
      en: "With the same bookings, T1 has read 10 to 12 with FOR UPDATE. T2 wants to add a booking at 13 and has to wait. Why?",
    },
    choices: [
      {
        ko: "읽는 동안에는 표 전체가 잠기기 때문이다",
        en: "The whole table is locked while it is read",
      },
      {
        ko: "InnoDB 가 범위를 앞뒤로 한 시간씩 넓혀 잠그기 때문이다",
        en: "InnoDB widens the range by an hour on each side",
      },
      { ko: "13시 예약이 이미 있기 때문이다", en: "There is already a booking at 13" },
      {
        ko: "11시와 14시 사이의 틈이 통째로 잠겼기 때문이다",
        en: "The whole gap between 11 and 14 is locked",
      },
    ],
    answer: 3,
    explanation: {
      ko: "잠그는 단위는 시각이 아니라 색인에 놓인 줄과 그 사이의 틈이다. 범위가 끝났는지 보려고 다음 줄인 14시까지 가면서 그 앞의 틈을 통째로 잠근다. 13시는 그 틈에 들어간다.",
      en: "What gets locked is not hours but the rows of the index and the gaps between them. To see where the range ends it goes on to the next row, 14, and locks the whole gap before it. That is where 13 would go.",
    },
  },
  {
    prompt: {
      ko: "MySQL(InnoDB)의 기본 수준에서 색인이 없는 열을 조건으로 한 줄을 고치는 UPDATE 를 보냈고 아직 확정하지 않았습니다. 다른 트랜잭션이 이 표의 다른 줄을 고치려 하면 어떻게 될까요?",
      en: "At the default level of MySQL (InnoDB), an UPDATE changes one row, but its condition uses a column without an index. It has not been committed. What happens when another transaction wants to change a different row of this table?",
    },
    choices: [
      {
        ko: "표를 읽으며 모든 줄을 잠갔으니 기다린다",
        en: "It waits, because every row was locked while the table was read",
      },
      {
        ko: "다른 줄이니 바로 고친다",
        en: "It changes the row at once, because it is a different row",
      },
      { ko: "색인이 없다는 오류를 받는다", en: "It gets an error about the missing index" },
      { ko: "고친 값이 확정될 때 버려진다", en: "Its change is thrown away on commit" },
    ],
    answer: 0,
    explanation: {
      ko: "고칠 줄을 찾느라 표를 모두 읽으면서 줄과 틈을 모두 잠근다. 조건의 열에 색인이 있으면 그 줄과 양옆의 틈만 잠근다. PostgreSQL 은 표를 모두 읽어도 조건에 맞은 줄만 붙든다.",
      en: "Looking for the row, it reads the whole table and locks every row and gap. With an index on that column, it locks just that row and the gaps beside it. PostgreSQL holds only the matching rows even when it reads the whole table.",
    },
  },
  {
    prompt: {
      ko: "회의실 하나에 '같은 시각의 예약은 하나만' 이면 됩니다. MySQL 과 PostgreSQL 모두에서, 격리 수준과 상관없이 지키려면 무엇을 쓰면 될까요?",
      en: "For one meeting room, all you need is that no two bookings share an hour. What guarantees this in both MySQL and PostgreSQL, whatever the isolation level?",
    },
    choices: [
      {
        ko: "넣기 전에 SELECT 로 비었는지 확인하기",
        en: "Check with a SELECT that the hour is free before adding",
      },
      { ko: "수준을 READ COMMITTED 로 낮추기", en: "Lower the level to READ COMMITTED" },
      { ko: "시각에 UNIQUE 를 걸기", en: "Put UNIQUE on the hour" },
      {
        ko: "넣기 전에 SELECT ... FOR UPDATE 로 확인하기",
        en: "Check with SELECT ... FOR UPDATE before adding",
      },
    ],
    answer: 2,
    explanation: {
      ko: "UNIQUE 는 둘째 줄이 들어오는 것을 데이터베이스가 직접 막는다. 확인하고 넣는 방법은 둘이 함께 확인하면 둘 다 비었다고 보고, FOR UPDATE 도 PostgreSQL 에서는 없는 줄을 막지 못한다.",
      en: "With UNIQUE the database itself keeps the second row out. If two of them check first, both may see the hour as free, and in PostgreSQL FOR UPDATE does nothing about a row that does not exist.",
    },
  },
];
