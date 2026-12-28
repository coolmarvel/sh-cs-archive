// "WAL: 로그를 먼저 쓴다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const WRITE_AHEAD_LOG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "기본 설정의 PostgreSQL 에서 줄 하나를 고치고 '확정했다' 는 답을 받았습니다. 이 순간 디스크에 있다고 믿어도 되는 것은 무엇일까요?",
      en: "With default settings, PostgreSQL has just told you that your change to one row is committed. What can you be sure is on disk at this moment?",
    },
    choices: [
      { ko: "바뀐 표의 페이지", en: "The changed page of the table" },
      { ko: "바뀐 색인의 페이지", en: "The changed pages of the indexes" },
      {
        ko: "무엇을 바꿨는지와 확정했다는 것을 적은 로그",
        en: "The log that says what was changed and that it was committed",
      },
      { ko: "페이지와 로그 모두", en: "Both the pages and the log" },
    ],
    answer: 2,
    explanation: {
      ko: "확정은 로그가 내려가기만 기다린다. 바뀐 페이지는 메모리에 있다가 나중에 내려간다.",
      en: "A commit only waits for the log to be flushed. The changed pages stay in memory and are written later.",
    },
  },
  {
    prompt: {
      ko: "메모리가 모자라 바뀐 페이지 하나를 디스크로 내보내야 합니다. 그런데 그 페이지를 바꾼 로그가 아직 메모리에 있습니다. WAL 을 쓰는 데이터베이스는 어떻게 할까요?",
      en: "Memory is short, and a changed page has to go out to disk. The log of that change is still in memory. What does a database with a write-ahead log do?",
    },
    choices: [
      {
        ko: "로그를 먼저 내린 다음 페이지를 쓴다",
        en: "It flushes the log first and then writes the page",
      },
      {
        ko: "페이지를 먼저 쓰고 로그는 확정할 때 내린다",
        en: "It writes the page first and flushes the log at commit",
      },
      {
        ko: "페이지를 버리고 디스크의 옛 페이지를 쓴다",
        en: "It drops the page and goes back to the old one on disk",
      },
      {
        ko: "트랜잭션이 끝날 때까지 페이지를 내보내지 못한다",
        en: "It cannot write the page until the transaction has ended",
      },
    ],
    answer: 0,
    explanation: {
      ko: "규칙은 순서뿐이다. 로그가 먼저 내려가 있으면, 확정하지 않은 트랜잭션이 바꾼 페이지도 써도 된다.",
      en: "The rule is only about the order. Once the log is on disk, even a page changed by an uncommitted transaction may be written.",
    },
  },
  {
    prompt: {
      ko: "'확정했다' 는 답을 받은 바로 뒤에, 돌고 있는 PostgreSQL 서버의 데이터 파일을 복사했습니다. 로그는 복사하지 않았습니다. 이 사본에 방금 확정한 값이 있을까요?",
      en: "Right after a commit has been confirmed, somebody copies the data files of the running PostgreSQL server, but not the log. Is the value that was just committed in this copy?",
    },
    choices: [
      {
        ko: "있다. 확정한 값은 바로 데이터 파일에 쓰인다",
        en: "Yes, a committed value goes straight into the data files",
      },
      {
        ko: "있다. 누가 파일을 읽으면 서버가 페이지부터 쓴다",
        en: "Yes, the server writes its pages before anybody reads the files",
      },
      {
        ko: "없다. 데이터 파일에는 SQL 문장만 있다",
        en: "No, the data files only hold SQL statements",
      },
      {
        ko: "없을 수 있다. 메모리의 페이지와 로그에만 있었을 수 있다",
        en: "Perhaps not. It may have been only on a page in memory and in the log",
      },
    ],
    answer: 3,
    explanation: {
      ko: "바뀐 페이지는 나중에 쓴다. 로그가 함께 있어야 빠진 것을 채우고, 서로 다른 때에 쓰인 페이지들을 맞출 수 있다.",
      en: "Changed pages are written later. Only the log can fill in what is missing and make pages agree that were written at different times.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 어떤 표를 UNLOGGED 로 만들어도 괜찮은 경우는 무엇일까요?",
      en: "In PostgreSQL, for which of these would an UNLOGGED table be fine?",
    },
    choices: [
      { ko: "결제 기록", en: "Payment records" },
      {
        ko: "원본에서 언제든 다시 계산할 수 있는 집계 결과",
        en: "Totals that can be computed again from the original data at any time",
      },
      { ko: "회원의 비밀번호", en: "The passwords of members" },
      {
        ko: "다른 곳에는 없는 센서 측정값",
        en: "Sensor readings that exist nowhere else",
      },
    ],
    answer: 1,
    explanation: {
      ko: "로그를 적지 않는 표는 서버가 갑자기 꺼졌다 켜지면 비워진다. 잃어도 다시 만들 수 있는 것만 담는다.",
      en: "A table without a log is emptied after a crash. It should only hold what can be produced again.",
    },
  },
];
