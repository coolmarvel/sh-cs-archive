// "그룹 커밋: 여럿의 확정을 한 번에 내린다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const GROUP_COMMIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "로그를 한 번 내리는 데 1밀리초가 걸립니다. T1 이 내리기를 시작했고, 그것이 끝나기 전에 다른 트랜잭션 다섯이 확정 기록을 붙였습니다. T1 의 내리기까지 세면, 여섯이 모두 답을 받을 때까지 로그를 몇 번 내릴까요?",
      en: "One flush of the log takes a millisecond. T1 has started its flush, and before it is done, five other transactions add their commit records. Counting the flush of T1, how many flushes does it take until all six have their answer?",
    },
    choices: [
      { ko: "두 번", en: "Two" },
      { ko: "한 번", en: "One" },
      { ko: "다섯 번", en: "Five" },
      { ko: "여섯 번", en: "Six" },
    ],
    answer: 0,
    explanation: {
      ko: "T1 의 것에 한 번, 그동안 모인 다섯에 한 번이다. 이미 떠난 내리기에는 뒤에 온 기록이 실리지 않는다.",
      en: "One for T1, and one for the five that arrived in the meantime. Records that come later do not get into a flush that has already started.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에 만 줄을 넣으려 합니다. 다른 일은 돌고 있지 않습니다. 로그를 가장 적은 횟수로 내리는 방법은 무엇일까요?",
      en: "You want to add 10,000 rows to PostgreSQL, and nothing else is running. Which way needs the fewest flushes of the log?",
    },
    choices: [
      {
        ko: "접속 하나로 한 줄마다 확정하고, commit_delay 를 정해 둔다",
        en: "One connection, a commit after each row, and commit_delay set",
      },
      {
        ko: "접속 넷으로 나누어, 저마다 한 줄마다 확정한다",
        en: "Four connections, each with a commit after every row",
      },
      {
        ko: "접속 하나로 1,000줄마다 확정한다",
        en: "One connection and a commit after every 1,000 rows",
      },
      {
        ko: "접속 하나로 한 줄마다 확정한다",
        en: "One connection and a commit after each row",
      },
    ],
    answer: 2,
    explanation: {
      ko: "1,000줄마다 확정하면 확정이 열 번뿐이다. 접속을 넷으로 늘리면 몇 개씩 함께 실리지만 그래도 수천 번이다. commit_delay 는 다른 트랜잭션이 여럿 돌고 있을 때만 기다리므로, 접속이 하나면 달라지지 않는다.",
      en: "With a commit after every 1,000 rows there are only ten commits. Four connections share some flushes, but that still leaves thousands. commit_delay only waits while several other transactions are running, so with one connection it changes nothing.",
    },
  },
  {
    prompt: {
      ko: "기본 설정의 PostgreSQL 에서 T2 의 확정 기록이 T3 의 내리기에 함께 실렸습니다. T2 는 '확정했다' 는 답을 언제 받을까요?",
      en: "In PostgreSQL with default settings, the commit record of T2 goes down in a flush done by T3. When is T2 told that it has committed?",
    },
    choices: [
      {
        ko: "기록을 메모리의 로그에 붙이자마자",
        en: "As soon as its record is in the log in memory",
      },
      {
        ko: "T3 의 내리기가 끝난 뒤",
        en: "Once the flush done by T3 has finished",
      },
      {
        ko: "제 손으로 로그를 한 번 더 내린 뒤",
        en: "After it has flushed the log once more by itself",
      },
      {
        ko: "바뀐 페이지까지 디스크에 쓰인 뒤",
        en: "After the changed pages have been written to disk, too",
      },
    ],
    answer: 1,
    explanation: {
      ko: "누가 내렸는지는 상관없다. 제 기록이 디스크에 있기만 하면 된다. 그러니 모아서 내려도 답의 뜻은 약해지지 않는다.",
      en: "It does not matter who does the flush. All that counts is that its record is on disk. So sharing a flush does not make the answer any less reliable.",
    },
  },
  {
    prompt: {
      ko: "그룹 커밋이 되는 데이터베이스에서 동시에 확정하는 접속을 1개에서 16개로 늘렸습니다. 디스크가 1초에 내릴 수 있는 횟수는 그대로입니다. 어떤 일이 일어날까요?",
      en: "In a database with group commit, the number of connections that commit at the same time goes from 1 to 16. The disk can still do only as many flushes per second as before. What happens?",
    },
    choices: [
      {
        ko: "1초에 확정하는 수도 그대로다",
        en: "The number of commits per second stays the same, too",
      },
      {
        ko: "확정하는 수가 16분의 1로 준다",
        en: "The number of commits drops to a sixteenth",
      },
      {
        ko: "먼저 답한 확정부터 잃을 수 있게 된다",
        en: "Commits that were answered first can now be lost",
      },
      {
        ko: "내리기 한 번에 여러 확정이 실려 확정하는 수가 는다",
        en: "Several commits share each flush, so there are more commits per second",
      },
    ],
    answer: 3,
    explanation: {
      ko: "내리는 동안 기다리던 확정들이 다음 내리기에 함께 실린다. 답은 여전히 내려간 뒤에 하므로 잃는 것은 없다.",
      en: "Commits that wait during one flush go down together in the next. The answer still comes after the flush, so nothing is lost.",
    },
  },
];
