// "복제 지연" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const REPLICATION_LAG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버에서 로그의 끝은 5000 입니다. 어느 대기 서버의 위치가 보냄 5000, 씀 5000, 내림 5000, 다시 함 3800 이고 좀처럼 줄지 않습니다. 어디를 먼저 살필까요?",
      en: "On a PostgreSQL primary the log ends at 5000. For one standby the positions are sent 5000, written 5000, flushed 5000, replayed 3800, and the gap hardly shrinks. Where do you look first?",
    },
    choices: [
      { ko: "두 서버 사이의 네트워크", en: "At the network between the two servers" },
      { ko: "대기 서버에서 다시 하는 일", en: "At the replay on the standby" },
      { ko: "주 서버가 로그를 보내는 일", en: "At how the primary sends the log" },
      {
        ko: "대기 서버의 디스크에 로그를 내리는 일",
        en: "At flushing the log to the standby's disk",
      },
    ],
    answer: 1,
    explanation: {
      ko: "로그는 이미 대기 서버의 디스크에 다 있다. 벌어진 곳은 내림과 다시 함 사이다.",
      en: "The whole log is already on the standby's disk. The gap is between flushed and replayed.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버가 본 한 대기 서버의 위치가 보냄 9000, 씀 6000, 내림 6000, 다시 함 6000 에 멈춰 있습니다. 대기 서버의 디스크에 있다고 믿어도 되는 것은 어디까지일까요?",
      en: "The positions a PostgreSQL primary shows for one standby are stuck at sent 9000, written 6000, flushed 6000, replayed 6000. Up to where can you trust that the log is on the standby's disk?",
    },
    choices: [
      { ko: "9000 까지. 보냈으니 닿았다", en: "Up to 9000, because it was sent and so it arrived" },
      {
        ko: "7500 까지. 보냄과 내림의 가운데다",
        en: "Up to 7500, halfway between sent and flushed",
      },
      {
        ko: "믿을 수 있는 곳이 없다. 다시 하기가 끝나지 않았다",
        en: "Nowhere, because the replay is not finished",
      },
      {
        ko: "6000 까지. 보냈다고 받은 것은 아니다",
        en: "Up to 6000, because sent does not mean received",
      },
    ],
    answer: 3,
    explanation: {
      ko: "보냄은 주 서버가 연결에 실어 보낸 곳일 뿐이다. 대기 서버가 알려 온 내림까지만 디스크에 있다고 말할 수 있다.",
      en: "Sent is only how far the primary has put the log on the connection. Only the flushed position, reported by the standby, says what is on its disk.",
    },
  },
  {
    prompt: {
      ko: "밤에는 PostgreSQL 의 주 서버에 아무도 쓰지 않습니다. 대기 서버에서 지금 시각과 마지막으로 다시 한 트랜잭션의 시각을 빼니 40분이 나왔고, 바이트로 잰 차이는 0입니다. 두 서버의 시계는 맞습니다. 무슨 뜻일까요?",
      en: "At night nobody writes to a PostgreSQL primary. On the standby, the current time minus the time of the last replayed transaction is 40 minutes, and the gap in bytes is 0. The clocks of the two servers agree. What does this mean?",
    },
    choices: [
      {
        ko: "다 따라잡았다. 40분 동안 새로 확정한 것이 없을 뿐이다",
        en: "It has caught up. There was just nothing new committed for 40 minutes",
      },
      {
        ko: "대기 서버의 값이 40분 옛것이다",
        en: "The data on the standby is 40 minutes out of date",
      },
      {
        ko: "40분치 로그가 네트워크에 남아 있다",
        en: "There are 40 minutes of log somewhere in the network",
      },
      { ko: "다시 하기가 40분 동안 멈춰 있었다", en: "The replay has been stuck for 40 minutes" },
    ],
    answer: 0,
    explanation: {
      ko: "이 시간은 마지막 확정이 얼마나 오래됐는지를 말한다. 새 확정이 없으면 뒤처진 것이 없어도 계속 커진다.",
      en: "This time says how long ago the last commit was. With no new commits it keeps growing even though nothing is behind.",
    },
  },
  {
    prompt: {
      ko: "한꺼번에 여러 접속이 주 서버에 쓰기를 쏟아붓자, 대기 서버는 로그를 제때 받는데 다시 하기만 밀립니다. PostgreSQL 에서 이런 일이 생기기 쉬운 까닭은 무엇일까요?",
      en: "Many connections write to the primary at once. The standby receives the log in time, but only its replay falls behind. Why does this happen so easily in PostgreSQL?",
    },
    choices: [
      {
        ko: "대기 서버가 문장을 하나하나 처음부터 다시 계산해서",
        en: "Because the standby computes every statement again from scratch",
      },
      {
        ko: "대기 서버가 받은 로그를 여러 번 되풀이해 확인해서",
        en: "Because the standby checks the received log over and over",
      },
      {
        ko: "주 서버에서는 여럿이 함께 고친 것을, 대기 서버에서는 프로세스 하나가 차례로 다시 해서",
        en: "Because what many did together on the primary is redone by one process, in order, on the standby",
      },
      {
        ko: "주 서버가 대기 서버의 다시 하기를 일부러 늦춰서",
        en: "Because the primary slows down the replay on purpose",
      },
    ],
    answer: 2,
    explanation: {
      ko: "대기 서버에서 로그를 다시 하는 것은 startup 프로세스 하나다. 그래서 쓰기가 몰리면 받는 것보다 다시 하는 것이 느려질 수 있다.",
      en: "On the standby a single process, the startup process, redoes the log. When a lot is written, that can become slower than receiving it.",
    },
  },
];
