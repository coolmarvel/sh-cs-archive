// "LSN: 로그의 위치" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const LOG_SEQUENCE_NUMBER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "기본 설정의 PostgreSQL 에서 지금 로그의 넣은 위치는 5400, 내린 위치는 5000입니다. 어느 트랜잭션의 확정 기록은 5320에서 끝났습니다. 이 트랜잭션은 언제 '확정했다' 는 답을 받을까요?",
      en: "In PostgreSQL with default settings, the insert position of the log is 5400 and the flush position 5000. The commit record of a transaction ends at 5320. When is it told that it has committed?",
    },
    choices: [
      {
        ko: "이미 받았다. 넣은 위치가 5320을 지났다",
        en: "It already has been, because the insert position is past 5320",
      },
      {
        ko: "내린 위치가 5320에 닿거나 지났을 때",
        en: "When the flush position has reached or passed 5320",
      },
      {
        ko: "넣은 위치가 더 움직이지 않을 때",
        en: "When the insert position stops moving",
      },
      {
        ko: "바뀐 페이지가 모두 디스크에 쓰였을 때",
        en: "When all changed pages have been written to disk",
      },
    ],
    answer: 1,
    explanation: {
      ko: "넣은 위치는 메모리에 붙인 데까지일 뿐이다. 제 확정 기록이 끝난 곳까지 디스크에 내려가야 한다. 뒤에 붙은 남의 기록이나 페이지는 기다리지 않아도 된다.",
      en: "The insert position only says how far records have been added in memory. The log has to be on disk up to the end of the transaction's own commit record. It does not have to wait for later records of others, nor for the pages.",
    },
  },
  {
    prompt: {
      ko: "내린 위치가 8000일 때, 메모리에 있는 바뀐 페이지 넷 가운데 지금 바로 디스크에 써도 되는 것은 어느 것일까요?",
      en: "The flush position is 8000. Which of these four changed pages in memory may be written to disk right now?",
    },
    choices: [
      { ko: "LSN 8040이 찍힌 페이지", en: "The page stamped with LSN 8040" },
      { ko: "LSN 9100이 찍힌 페이지", en: "The page stamped with LSN 9100" },
      { ko: "LSN 8200이 찍힌 페이지", en: "The page stamped with LSN 8200" },
      { ko: "LSN 7950이 찍힌 페이지", en: "The page stamped with LSN 7950" },
    ],
    answer: 3,
    explanation: {
      ko: "페이지에 찍힌 수까지 로그가 내려가 있어야 쓸 수 있다. 8000보다 큰 셋은 로그를 먼저 내려야 한다.",
      en: "A page may be written only if the log is on disk up to the number stamped on it. For the three above 8000, the log has to be flushed first.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 주 서버의 로그 위치에서 대기 서버가 받은 위치를 빼니 1,048,576 이 나왔습니다. 무엇을 뜻할까요?",
      en: "In PostgreSQL, you subtract the position that a standby has received from the log position of the primary and get 1,048,576. What does it mean?",
    },
    choices: [
      {
        ko: "로그 1MB 만큼을 아직 받지 못했다",
        en: "The standby has yet to receive 1 MB of log",
      },
      {
        ko: "트랜잭션 1,048,576개가 밀려 있다",
        en: "It is 1,048,576 transactions behind",
      },
      {
        ko: "1,048,576마이크로초, 곧 1초쯤 늦다",
        en: "It is 1,048,576 microseconds behind, about a second",
      },
      {
        ko: "페이지 1,048,576개가 서로 다르다",
        en: "1,048,576 pages differ",
      },
    ],
    answer: 0,
    explanation: {
      ko: "LSN 은 바이트로 잰 위치라서 빼면 바이트가 나온다. 트랜잭션이 몇 개인지, 몇 초나 늦었는지는 이 수만으로 알 수 없다.",
      en: "An LSN is a position in bytes, so the difference is in bytes. It does not tell you how many transactions that is, or how many seconds.",
    },
  },
  {
    prompt: {
      ko: "기본 설정의 PostgreSQL 에서 확정을 마친 직후, 메모리의 페이지에는 LSN 이 0/02000500, 데이터 파일의 같은 페이지에는 0/01FF0000 이 찍혀 있습니다. 어떤 상태일까요?",
      en: "With default settings, right after a commit in PostgreSQL, a page in memory is stamped 0/02000500, and the same page in the data file 0/01FF0000. What does this mean?",
    },
    choices: [
      {
        ko: "확정이 실패해 옛 값으로 되돌아갔다",
        en: "The commit failed and the old value is back",
      },
      {
        ko: "데이터 파일이 망가졌다",
        en: "The data file is damaged",
      },
      {
        ko: "정상이다. 로그는 내려갔고 페이지는 나중에 쓴다",
        en: "All is well. The log is on disk, and the page will be written later",
      },
      {
        ko: "로그가 아직 디스크에 없다",
        en: "The log is not on disk yet",
      },
    ],
    answer: 2,
    explanation: {
      ko: "확정은 로그가 내려가기만 기다린다. 그래서 파일의 페이지가 뒤처져 있는 것은 흔한 일이고, 갑자기 꺼지면 로그를 보고 따라잡는다.",
      en: "A commit only waits for the log. It is common for the page in the file to lag behind, and after a crash it catches up by following the log.",
    },
  },
];
