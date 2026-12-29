// "동기 대기 서버가 멈추면" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const WHEN_A_SYNC_STANDBY_STOPS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 동기 대기 서버가 하나뿐인데 그 서버가 꺼졌습니다. 주 서버는 멀쩡하고 synchronous_commit 은 기본값입니다. 지금 주 서버에서 평소처럼 끝나는 일은 무엇일까요?",
      en: "A PostgreSQL primary has just one synchronous standby, and that server is off. The primary is fine, and synchronous_commit has its default value. Which of these finishes as usual on the primary right now?",
    },
    choices: [
      { ko: "새 회원을 한 줄 넣고 확정하기", en: "Inserting one new member and committing" },
      { ko: "오래된 알림을 지우고 확정하기", en: "Deleting old notifications and committing" },
      { ko: "재고 수를 1 줄이고 확정하기", en: "Reducing a stock count by 1 and committing" },
      { ko: "이번 달 매출을 더해 보기만 하기", en: "Just adding up this month's sales" },
    ],
    answer: 3,
    explanation: {
      ko: "읽기만 하는 트랜잭션은 대기 서버의 답을 기다리지 않는다. 나머지 셋은 쓰기라서 확정에서 멈춘다.",
      en: "A transaction that only reads does not wait for the standby. The other three write, so they get stuck at the commit.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 동기 대기 서버가 꺼져 어떤 입금의 확정이 멈춰 있습니다. 운영자가 그 기다림을 취소했고 앱에는 경고가 왔습니다. 그 입금은 어떻게 됐을까요?",
      en: "The synchronous standby of a PostgreSQL primary is off, and the commit of a deposit is stuck. An operator cancels the wait, and the app gets a warning. What has become of the deposit?",
    },
    choices: [
      {
        ko: "취소했으니 되돌려졌다. 다시 넣어야 한다",
        en: "It was rolled back by the cancel and has to be entered again",
      },
      {
        ko: "주 서버에는 확정됐고 다른 접속에도 보인다. 대기 서버에는 없을 수 있다",
        en: "It has committed on the primary and others can see it. The standby may not have it",
      },
      {
        ko: "대기 서버가 돌아올 때까지 아무에게도 보이지 않는다",
        en: "Nobody can see it until the standby is back",
      },
      {
        ko: "주 서버와 대기 서버 모두에 확정됐다. 경고는 무시해도 된다",
        en: "It has committed on both servers, and the warning can be ignored",
      },
    ],
    answer: 1,
    explanation: {
      ko: "확정 기록은 이미 주 서버의 디스크에 있다. 취소는 기다림만 끝낸다. 이때 주 서버를 잃으면 이 입금도 사라질 수 있다.",
      en: "The commit record is already on the primary's disk. The cancel only ends the wait. If the primary is lost now, the deposit can be lost as well.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 대기 서버 셋이 주 서버에서 한쪽으로 1밀리초(a), 10밀리초(b), 50밀리초(c) 떨어져 있고, synchronous_standby_names 는 ANY 2 (a, b, c) 입니다. 셋 모두 잘 돌 때 확정 하나는 대략 얼마나 기다릴까요?",
      en: "Three PostgreSQL standbys are 1 ms (a), 10 ms (b) and 50 ms (c) one way from the primary, and synchronous_standby_names is ANY 2 (a, b, c). When all three are running well, roughly how long does one commit wait?",
    },
    choices: [
      { ko: "2밀리초", en: "2 ms" },
      { ko: "100밀리초", en: "100 ms" },
      { ko: "20밀리초", en: "20 ms" },
      { ko: "122밀리초", en: "122 ms" },
    ],
    answer: 2,
    explanation: {
      ko: "둘의 답이 있으면 된다. 먼저 오는 둘은 a 와 b 이고, 늦은 쪽인 b 까지 갔다 오는 데 20밀리초가 든다.",
      en: "Two answers are enough. The first two come from a and b, and the round trip to b, the slower one, takes 20 ms.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 하나뿐인 동기 대기 서버가 꺼진 사이, 앱이 주문 한 줄을 넣고 확정을 부탁했습니다. 답이 없자 5초 뒤 접속을 끊고, 새 접속으로 똑같은 주문을 한 번 더 보냈습니다. 주문을 구분할 번호는 없습니다. 한 시간 뒤 대기 서버가 돌아와 로그를 다 받았습니다. 주문은 몇 줄일까요?",
      en: "While the only synchronous standby of a PostgreSQL primary is off, an app inserts one order and asks for a commit. With no answer, it closes the connection after 5 seconds and sends the same order once more over a new one. Nothing tells the two orders apart. An hour later the standby is back and has received the whole log. How many rows are there for the order?",
    },
    choices: [
      { ko: "두 줄", en: "Two" },
      { ko: "한 줄", en: "One" },
      { ko: "없다", en: "None" },
      { ko: "앞의 것을 지워야 한 줄이라도 생긴다", en: "Not even one until the first is deleted" },
    ],
    answer: 0,
    explanation: {
      ko: "앱이 접속을 끊어도 앞의 확정은 서버에 남아 기다린다. 대기 서버가 돌아오면 둘 다 확정된다. 그래서 다시 보내기 전에 이미 됐는지 알아볼 방법이 있어야 한다.",
      en: "Closing the connection does not remove the first commit, which keeps waiting on the server. When the standby is back, both are committed. That is why you need a way to check whether the work is already done before sending it again.",
    },
  },
];
