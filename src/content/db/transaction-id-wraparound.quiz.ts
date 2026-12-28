// "트랜잭션 번호 한 바퀴와 얼리기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const TRANSACTION_ID_WRAPAROUND_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "번호가 0에서 15까지 16개뿐이고, 뒤로 여덟은 과거, 앞으로 일곱은 미래로 친다고 합시다. 지금은 4번 차례입니다. 13번이 넣고 확정한, 얼리지 않은 줄은 보일까요?",
      en: "Say there are only 16 numbers, 0 to 15. The eight behind the current one count as the past, and the seven ahead as the future. It is number 4's turn. Is a row visible that was added by 13, committed and not frozen?",
    },
    choices: [
      {
        ko: "안 보인다. 13 은 4 보다 큰 수이다",
        en: "No, because 13 is larger than 4",
      },
      {
        ko: "보인다. 13번은 일곱 번 전에 쓴 번호이다",
        en: "Yes, because 13 was used seven numbers ago",
      },
      {
        ko: "안 보인다. 13번은 아홉 번 뒤에 쓸 번호이다",
        en: "No, because 13 will be used nine numbers from now",
      },
      {
        ko: "보인다. 확정한 줄은 번호와 상관없이 늘 보인다",
        en: "Yes, because a committed row is always visible, whatever its number",
      },
    ],
    answer: 1,
    explanation: {
      ko: "4번에서 뒤로 가면 3, 2, 1, 0, 15, 14, 13 이다. 일곱 걸음이니 과거 여덟 안에 있다. 앞으로 아홉 걸음은 미래 일곱을 넘는다.",
      en: "Going back from 4, you pass 3, 2, 1, 0, 15, 14 and 13. That is seven steps, within the eight of the past. Nine steps ahead would be beyond the seven of the future.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 VACUUM 이 얼린 줄은 무엇이 달라질까요?",
      en: "What is different about a row that VACUUM has frozen in PostgreSQL?",
    },
    choices: [
      {
        ko: "더는 고치거나 지울 수 없다",
        en: "It can no longer be updated or deleted",
      },
      {
        ko: "압축되어 자리를 덜 차지한다",
        en: "It is compressed and takes up less space",
      },
      {
        ko: "읽기만 하는 표로 옮겨진다",
        en: "It is moved to a read-only table",
      },
      {
        ko: "넣은 번호를 견주지 않고, 늘 과거에 넣은 것으로 친다",
        en: "The number that added it is not compared, and it always counts as added in the past",
      },
    ],
    answer: 3,
    explanation: {
      ko: "줄에 표시 하나를 더할 뿐이다. 넣은 번호도 그대로 남아 있다. 나중에 고치거나 지우는 것은 여느 줄과 같다.",
      en: "Only a mark is added to the row. Even the number that added it is still there. It can be updated or deleted later like any other row.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 서버에서 자동 청소를 꺼 두었습니다. 그런데 어느 날 'to prevent wraparound' 라고 적힌 청소가 돌고 있습니다. 까닭은 무엇일까요?",
      en: "Autovacuum has been turned off on a PostgreSQL server. One day a cleaning labeled 'to prevent wraparound' is running. Why?",
    },
    choices: [
      {
        ko: "얼리지 않은 가장 오래된 번호의 나이가 문턱을 넘어, 꺼 두었어도 돈다",
        en: "The age of the oldest number not yet frozen has passed the threshold, so it runs even though it is off",
      },
      {
        ko: "누군가 VACUUM FULL 을 돌렸다",
        en: "Somebody has run VACUUM FULL",
      },
      {
        ko: "디스크가 모자라 저절로 켜졌다",
        en: "The disk was running out of space, so it turned itself on",
      },
      {
        ko: "죽은 버전이 줄 수의 20% 를 넘었다",
        en: "The dead versions have passed 20% of the rows",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기본 문턱은 2억이다. 그대로 두면 줄이 보이지 않게 되므로, 자동 청소를 꺼 두었어도 이 청소만은 돈다. 20% 문턱의 청소는 꺼 두면 돌지 않는다.",
      en: "The default threshold is 200 million. Without this cleaning, rows would become invisible in the end, so it runs even when autovacuum is off. The cleaning with the 20% threshold does not run when it is off.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 이 'not accepting commands that assign new transaction IDs' 라며 쓰기를 모두 거절합니다. 무엇을 해야 할까요?",
      en: "PostgreSQL refuses all writes and says it is 'not accepting commands that assign new transaction IDs'. What should you do?",
    },
    choices: [
      {
        ko: "서버를 껐다 켜서 번호를 처음부터 다시 세게 한다",
        en: "Restart the server so that it counts from the beginning again",
      },
      {
        ko: "VACUUM FULL 로 큰 표부터 새로 쓴다",
        en: "Rewrite the large tables first with VACUUM FULL",
      },
      {
        ko: "오래 열어 둔 트랜잭션처럼 막는 것을 정리하고 VACUUM 을 한다",
        en: "Clear up what is in the way, such as transactions left open for long, and run VACUUM",
      },
      {
        ko: "오래된 줄을 DELETE 로 지운다",
        en: "Remove old rows with DELETE",
      },
    ],
    answer: 2,
    explanation: {
      ko: "VACUUM 은 새 번호 없이도 돌아 오래된 줄을 얼릴 수 있다. VACUUM FULL 과 DELETE 는 새 번호가 필요해 거절당하고, 껐다 켜도 번호는 이어진다.",
      en: "VACUUM can run and freeze old rows without a new number. VACUUM FULL and DELETE need one and are refused, and a restart does not reset the numbers.",
    },
  },
];
