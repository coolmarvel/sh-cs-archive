// "VACUUM" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const VACUUM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 표의 모든 줄을 한 문장으로 고쳐 파일이 두 배가 되었습니다. 열려 있는 다른 트랜잭션은 없습니다. 이제 VACUUM 을 하면 파일은 어떻게 될까요?",
      en: "In PostgreSQL, one statement has updated every row of a table, and the file has doubled in size. No other transaction is open. What does VACUUM do to the file?",
    },
    choices: [
      {
        ko: "고치기 전의 크기로 돌아간다",
        en: "It goes back to its size before the update",
      },
      {
        ko: "크기는 그대로이고, 안에 다시 쓸 빈자리가 생긴다",
        en: "It keeps its size and has free places inside that can be used again",
      },
      {
        ko: "새 파일에 옮겨 적느라 세 배가 된다",
        en: "It triples, because the rows are copied into a new file",
      },
      {
        ko: "비어서 크기가 0 이 된다",
        en: "It becomes empty, with a size of 0",
      },
    ],
    answer: 1,
    explanation: {
      ko: "새 버전은 파일의 뒤쪽에 있고 죽은 버전은 앞쪽에 있다. 청소는 앞쪽의 자리를 비울 뿐이고, 파일에서 잘라 내는 것은 맨 끝의 빈 페이지뿐이다.",
      en: "The new versions are in the back of the file and the dead ones in front. Cleaning only frees the places in front. Nothing but empty pages at the very end is cut off.",
    },
  },
  {
    prompt: {
      ko: "날마다 새 줄이 파일의 끝에 차례로 쌓인 큰 표가 있습니다. PostgreSQL 에서 줄을 지우고 VACUUM 을 했을 때 파일이 작아질 수 있는 것은 언제일까요?",
      en: "A large table has had new rows added at the end of its file, day after day. In PostgreSQL, which deletion can make the file smaller once VACUUM has run?",
    },
    choices: [
      {
        ko: "가장 오래된 절반을 지웠을 때",
        en: "Deleting the oldest half",
      },
      {
        ko: "한 줄 걸러 한 줄씩 지웠을 때",
        en: "Deleting every other row",
      },
      {
        ko: "가운데 토막을 지웠을 때",
        en: "Deleting a stretch in the middle",
      },
      {
        ko: "가장 새 절반을 지웠을 때",
        en: "Deleting the newest half",
      },
    ],
    answer: 3,
    explanation: {
      ko: "가장 새 줄은 파일의 끝에 모여 있다. 끝의 페이지들이 모두 비면 잘라 낼 수 있다. 앞이나 가운데가 비면 다시 쓸 자리로 남는다.",
      en: "The newest rows sit together at the end of the file. Once all the pages there are empty, they can be cut off. Space in front or in the middle stays in the file to be used again.",
    },
  },
  {
    prompt: {
      ko: "1억 줄짜리 PostgreSQL 표를 온종일 고칩니다. 자동 청소는 기본 설정이고 오래 열린 트랜잭션은 없는데, 청소가 드물게 와서 표가 많이 부풉니다. 가장 알맞은 것은 무엇일까요?",
      en: "A PostgreSQL table with 100 million rows is updated all day. Autovacuum has its default settings and no transaction stays open for long, but cleaning comes so rarely that the table swells a lot. What fits best?",
    },
    choices: [
      {
        ko: "이 표의 문턱 비율을 낮춰 더 자주 치우게 한다",
        en: "Lower the threshold percentage of this table, so that it is cleaned more often",
      },
      {
        ko: "자동 청소를 끄고 한 달에 한 번 VACUUM FULL 을 한다",
        en: "Turn autovacuum off and run VACUUM FULL once a month",
      },
      {
        ko: "고치는 열마다 색인을 만든다",
        en: "Create an index on every column that is updated",
      },
      {
        ko: "그대로 둔다. 죽은 버전은 읽는 속도와 상관없다",
        en: "Leave it. Dead versions have nothing to do with the speed of reads",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기본 문턱은 줄 수의 20% 라서 1억 줄이면 죽은 버전이 2천만 개쯤 쌓여야 청소가 온다. 비율은 표마다 따로 낮출 수 있다. 끄면 죽은 버전이 더 쌓인다.",
      en: "The default threshold is 20% of the rows, so about 20 million dead versions have to pile up before cleaning comes. The percentage can be lowered for a single table. Turning it off only piles up more dead versions.",
    },
  },
  {
    prompt: {
      ko: "읽기와 쓰기가 끊이지 않는 PostgreSQL 표에 VACUUM FULL 을 돌렸습니다. 도는 동안 그 표를 읽거나 고치려는 다른 접속은 어떻게 될까요?",
      en: "VACUUM FULL is run on a PostgreSQL table that is read and written all the time. What happens to other connections that want to use the table meanwhile?",
    },
    choices: [
      {
        ko: "읽기도 쓰기도 그대로 된다",
        en: "Both reads and writes go on as usual",
      },
      {
        ko: "읽기는 되고 쓰기만 기다린다",
        en: "Reads go on, and only writes wait",
      },
      {
        ko: "읽기도 쓰기도 끝날 때까지 기다린다",
        en: "Reads and writes both wait until it is done",
      },
      {
        ko: "빈 표가 보인다",
        en: "They see an empty table",
      },
    ],
    answer: 2,
    explanation: {
      ko: "VACUUM FULL 은 표를 새로 쓰는 동안 혼자 쥐는 표 잠금을 붙들고 있어서 읽기까지 막는다. 그냥 VACUUM 은 읽기와 쓰기와 함께 돈다.",
      en: "VACUUM FULL holds the table alone while it rewrites it, which blocks even reads. Plain VACUUM runs alongside reads and writes.",
    },
  },
];
