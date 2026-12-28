// "비동기 확정" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const ASYNCHRONOUS_COMMIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 synchronous_commit 을 끄고, 한 접속이 트랜잭션 A, B, C 를 차례로 확정했습니다. 셋 다 '확정했다' 는 답을 받은 직후 전원이 나갔습니다. 다시 켰을 때 나올 수 없는 모습은 어느 것일까요?",
      en: "With synchronous_commit off in PostgreSQL, one connection commits transactions A, B and C, in that order. Right after all three have been confirmed, the power goes out. Which of these can you not find after the restart?",
    },
    choices: [
      { ko: "C 만 있고 A 와 B 는 없다", en: "Only C is there, A and B are gone" },
      { ko: "A 와 B 만 있고 C 는 없다", en: "A and B are there, C is gone" },
      { ko: "셋 다 없다", en: "All three are gone" },
      { ko: "셋 다 있다", en: "All three are there" },
    ],
    answer: 0,
    explanation: {
      ko: "로그는 앞에서부터 차례로 내려간다. C 의 기록이 디스크에 있다면 그 앞에 있는 A 와 B 의 기록도 있다. 사라지는 것은 늘 뒤에서부터다.",
      en: "The log goes to disk from front to back. If the record of C is on disk, so are the records of A and B before it. What is lost is always at the end.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 비동기 확정을 써도 괜찮은 일은 어느 것일까요?",
      en: "For which of these is an asynchronous commit fine?",
    },
    choices: [
      {
        ko: "한 번만 쓸 수 있는 쿠폰을 썼다고 적고 값을 깎아 주는 일",
        en: "Marking a single-use coupon as used and giving the discount",
      },
      {
        ko: "좌석 예약을 확정하고 손님에게 표를 보내는 일",
        en: "Confirming a seat and sending the ticket to the customer",
      },
      {
        ko: "1초마다 들어오는 온도를 쌓아 그래프로 그리는 일",
        en: "Storing a temperature reading every second to draw a chart",
      },
      {
        ko: "시험 답안을 받았다고 응시자에게 알려 주는 일",
        en: "Telling a student that the exam answers have been received",
      },
    ],
    answer: 2,
    explanation: {
      ko: "온도는 마지막의 몇 개가 빠져도 그래프가 거의 그대로다. 나머지 셋은 '확정했다' 는 답을 믿고 되돌리기 어려운 일을 하므로, 기록이 내려간 뒤에 답해야 한다.",
      en: "The chart hardly changes if the last few readings are missing. In the other three, someone trusts the answer and does something that is hard to take back, so the record has to be on disk before the answer.",
    },
  },
  {
    prompt: {
      ko: "MySQL(InnoDB)에서 innodb_flush_log_at_trx_commit 을 2로 두었습니다. 데이터베이스 프로그램만 갑자기 죽고 운영체제는 멀쩡했습니다. 답을 받은 확정은 어떻게 될까요?",
      en: "innodb_flush_log_at_trx_commit is set to 2 in MySQL (InnoDB). The database program suddenly dies, but the operating system keeps running. What happens to commits that were confirmed?",
    },
    choices: [
      {
        ko: "마지막 1초쯤에 확정한 것을 잃는다",
        en: "Those of about the last second are lost",
      },
      {
        ko: "남는다. 확정할 때 로그를 운영체제에 넘겨 두었기 때문이다",
        en: "They stay, because each commit had handed its log to the operating system",
      },
      {
        ko: "남는다. 확정할 때마다 저장 장치까지 내렸기 때문이다",
        en: "They stay, because each commit was flushed to the storage device",
      },
      {
        ko: "모두 잃는다. 로그가 데이터베이스의 메모리에만 있기 때문이다",
        en: "All of them are lost, because the log was only in the memory of the database",
      },
    ],
    answer: 1,
    explanation: {
      ko: "2는 확정할 때 쓰기까지만 하고, 내리기는 1초쯤마다 한다. 운영체제가 살아 있으면 넘겨받은 것을 마저 저장한다. 전원이 나가거나 운영체제가 멈췄다면 잃을 수 있다.",
      en: "With 2, a commit writes the log but only flushes it about once a second. As long as the operating system is running, it saves what it was given. In a power cut or a system crash, those commits could be lost.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 synchronous_commit 을 끄는 것과 fsync 를 끄는 것의 차이로 맞는 것은 어느 것일까요?",
      en: "In PostgreSQL, how does turning off synchronous_commit differ from turning off fsync?",
    },
    choices: [
      {
        ko: "둘 다 마지막에 확정한 것들을 잃을 수 있을 뿐, 다른 위험은 없다",
        en: "Both can lose the most recent commits, and there is no other risk",
      },
      {
        ko: "synchronous_commit 을 끄면 데이터가 어긋날 수 있고, fsync 를 끄면 느려지기만 한다",
        en: "Without synchronous_commit the data can become inconsistent, and without fsync things just get slower",
      },
      {
        ko: "둘 다 트랜잭션마다 따로 고를 수 있다",
        en: "Both can be chosen for each transaction",
      },
      {
        ko: "synchronous_commit 을 끄면 마지막에 확정한 것들을 잃을 수 있고, fsync 를 끄면 데이터가 망가질 수 있다",
        en: "Without synchronous_commit you can lose the most recent commits, and without fsync the data can be damaged",
      },
    ],
    answer: 3,
    explanation: {
      ko: "비동기 확정은 답을 먼저 할 뿐 로그를 페이지보다 먼저 내리는 순서는 지킨다. fsync 를 끄면 그 순서가 없어져, 전원이 나갔을 때 서로 어긋난 페이지가 남을 수 있다.",
      en: "An asynchronous commit answers early, but the log still goes to disk before the pages. Without fsync there is no such order, and a power cut can leave pages that contradict each other.",
    },
  },
];
