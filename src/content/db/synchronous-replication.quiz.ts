// "동기 복제" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const SYNCHRONOUS_REPLICATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 을 기본 설정으로 두 대 복제하고 있습니다. '결제됐습니다' 를 본 손님이 있는데, 바로 그때 주 서버의 디스크가 타 버려 대기 서버로 이었더니 그 결제가 없습니다. 까닭은 무엇일까요?",
      en: "Two PostgreSQL servers replicate with default settings. A customer has seen 'payment complete', and at that very moment the primary's disk burns out. The standby takes over, and the payment is not there. Why?",
    },
    choices: [
      {
        ko: "대기 서버가 읽기만 받는 서버라 결제를 거절했다",
        en: "The standby only takes reads and refused the payment",
      },
      {
        ko: "주 서버가 제 디스크에 내리기도 전에 확정했다고 답했다",
        en: "The primary confirmed the commit before flushing it to its own disk",
      },
      {
        ko: "주 서버는 대기 서버가 받았는지 기다리지 않고 확정했다고 답했다",
        en: "The primary confirmed the commit without waiting for the standby to receive it",
      },
      {
        ko: "대기 서버가 이어받을 때 마지막 트랜잭션을 되돌린다",
        en: "A standby rolls back the last transaction when it takes over",
      },
    ],
    answer: 2,
    explanation: {
      ko: "기본은 비동기 복제라 주 서버의 디스크에만 내려가면 확정했다고 답한다. 건너가지 못한 확정은 주 서버와 함께 사라진다.",
      en: "Replication is asynchronous by default: a commit is confirmed once it is on the primary's disk. One that has not crossed is lost along with the primary.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 두 서버 사이는 한쪽으로 가는 데 8밀리초 걸리고, 디스크에 내리는 데는 0.2밀리초면 됩니다. 한 트랜잭션에서 줄 10개를 고치고 한 번 확정합니다. 동기 복제(synchronous_commit = on)로 바꾸면 이 트랜잭션은 대략 얼마나 길어질까요?",
      en: "Between two PostgreSQL servers it takes 8 ms one way, and a flush to disk takes 0.2 ms. A transaction changes 10 rows and commits once. By roughly how much does it get longer with synchronous replication (synchronous_commit = on)?",
    },
    choices: [
      { ko: "16밀리초", en: "16 ms" },
      { ko: "160밀리초", en: "160 ms" },
      { ko: "8밀리초", en: "8 ms" },
      { ko: "0.2밀리초", en: "0.2 ms" },
    ],
    answer: 0,
    explanation: {
      ko: "기다리는 것은 마지막 확정 한 번이다. 로그가 가는 데 8, 답이 오는 데 8밀리초가 든다.",
      en: "It waits once, for the commit at the end: 8 ms for the log to go over and 8 ms for the answer to come back.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 대기 서버 하나를 동기로 두었습니다. 주 서버를 잃는 순간 대기 서버의 운영체제까지 갑자기 다시 시작되어도, 확정했다고 답한 것은 남아 있어야 합니다. 대기 서버에서 읽을 일은 없습니다. 이 조건을 지키면서 가장 덜 기다리는 synchronous_commit 은 무엇일까요?",
      en: "One standby of a PostgreSQL server is synchronous. Even if the standby's operating system restarts suddenly at the moment the primary is lost, confirmed commits must still be there. Nobody reads from the standby. Which synchronous_commit meets this and waits the least?",
    },
    choices: [
      { ko: "local", en: "local" },
      { ko: "remote_write", en: "remote_write" },
      { ko: "remote_apply", en: "remote_apply" },
      { ko: "on", en: "on" },
    ],
    answer: 3,
    explanation: {
      ko: "remote_write 는 대기 서버의 운영체제에 넘긴 데까지라, 운영체제가 멈추면 사라질 수 있다. on 은 대기 서버의 디스크까지 기다린다. remote_apply 는 필요 없는 다시 하기까지 기다린다.",
      en: "remote_write only waits until the standby's operating system has it, and that is lost if the operating system stops. on waits for the standby's disk. remote_apply also waits for the replay, which is not needed here.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 대기 서버를 동기로 두고 synchronous_commit 은 on 입니다. 앱이 새 주소를 확정했다는 답을 받고 곧바로 그 대기 서버에서 읽었는데 옛 주소가 나왔습니다. 어떻게 된 일일까요?",
      en: "A PostgreSQL standby is synchronous and synchronous_commit is on. An app gets the answer that its new address has been committed, reads from that standby right away, and gets the old address. What happened?",
    },
    choices: [
      {
        ko: "복제가 끊어져 대기 서버에는 새 주소의 로그가 없다",
        en: "Replication is broken, and the standby does not have the log of the new address",
      },
      {
        ko: "새 주소의 로그는 대기 서버의 디스크에 있지만, 아직 다시 하지 않았다",
        en: "The log of the new address is on the standby's disk, but it has not been replayed yet",
      },
      {
        ko: "확정이 취소되어 두 서버 모두 옛 주소로 돌아갔다",
        en: "The commit was undone, and both servers went back to the old address",
      },
      {
        ko: "동기 대기 서버는 읽기를 받을 때 늘 하루 전의 값을 준다",
        en: "A synchronous standby always answers reads with the values of the day before",
      },
    ],
    answer: 1,
    explanation: {
      ko: "on 은 대기 서버의 디스크에 내려간 데까지만 기다린다. 읽어서 보이려면 다시 하기까지 끝나야 하고, 그것까지 기다리는 값은 remote_apply 다.",
      en: "on only waits until the log is on the standby's disk. For a read to see it, it has to be replayed as well, and the value that waits for that is remote_apply.",
    },
  },
];
