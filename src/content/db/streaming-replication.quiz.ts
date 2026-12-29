// "스트리밍 복제" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const STREAMING_REPLICATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버에서 어떤 트랜잭션이 줄 하나를 고친 뒤 되돌렸습니다. 고친 기록은 이미 대기 서버로 건너가 다시 했습니다. 대기 서버에서 그 줄을 읽으면 무엇이 나올까요?",
      en: "On a PostgreSQL primary, a transaction changes a row and then rolls back. The record of the change has already crossed to the standby and been redone there. What does a read of that row on the standby return?",
    },
    choices: [
      { ko: "고친 뒤의 값", en: "The new value" },
      { ko: "주 서버와 달라졌다는 오류", en: "An error saying that it differs from the primary" },
      { ko: "고치기 전의 값", en: "The value from before the change" },
      { ko: "줄이 없다는 답", en: "No row at all" },
    ],
    answer: 2,
    explanation: {
      ko: "페이지에 고친 값이 들어가도 확정했다는 기록이 없으면 보이지 않는다. 주 서버에서 되돌린 변경이 남에게 보이지 않는 것과 같다.",
      en: "The changed value may be in the page, but without a commit record it stays invisible. It is the same on the primary, where nobody else ever sees a change that was rolled back.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버가 쓰기 때문에 힘듭니다. 읽기는 거의 없습니다. 스트리밍 복제로 대기 서버를 셋 더 두면 주 서버가 맡는 쓰기는 어떻게 될까요?",
      en: "A PostgreSQL primary is struggling with writes. There are hardly any reads. If you add three standbys with streaming replication, what happens to the writes the primary has to handle?",
    },
    choices: [
      {
        ko: "그대로다. 쓰기는 모두 주 서버가 받고, 대기 서버마다 그 변경을 다시 한다",
        en: "They stay the same. The primary takes all writes, and every standby redoes them",
      },
      {
        ko: "넷이 나누어 받아 4분의 1이 된다",
        en: "They drop to a quarter, shared by the four servers",
      },
      {
        ko: "대기 서버가 먼저 받아 모아서 넘기므로 줄어든다",
        en: "They drop, because the standbys collect them first and pass them on",
      },
      { ko: "모두 대기 서버로 옮겨 간다", en: "They all move to the standbys" },
    ],
    answer: 0,
    explanation: {
      ko: "대기 서버는 쓰기를 거절하고 로그로만 바뀐다. 나눌 수 있는 것은 읽기다.",
      en: "A standby refuses writes and changes only through the log. What can be shared is reads.",
    },
  },
  {
    prompt: {
      ko: "누가 실수로 주 서버의 회원 표를 비웠고 이미 확정됐습니다. 스트리밍 복제로 따라오는 대기 서버가 있고, 늦게 다시 하게 하는 설정은 쓰지 않습니다. 회원을 되찾으려면 무엇이 필요할까요?",
      en: "Someone emptied the member table on the primary by mistake, and it has been committed. A standby follows with streaming replication, with no setting that delays it. What do you need to get the members back?",
    },
    choices: [
      {
        ko: "대기 서버의 회원 표. 대기 서버는 지우기를 따라 하지 않는다",
        en: "The member table on the standby, because a standby does not follow deletes",
      },
      {
        ko: "대기 서버를 껐다 켜기. 그러면 앞의 때로 돌아간다",
        en: "Restarting the standby, which takes it back to an earlier time",
      },
      { ko: "대기 서버를 하나 더 만들기", en: "One more standby" },
      {
        ko: "비우기 전에 따로 떼어 둔 사본과 그 뒤의 로그",
        en: "A copy put aside before that, and the log written since",
      },
    ],
    answer: 3,
    explanation: {
      ko: "지운 것도 로그에 적혀 곧 대기 서버로 건너간다. 앞의 때로 돌아가려면 그 전의 백업이 따로 있어야 한다.",
      en: "The delete is in the log too and soon crosses over to the standby. To go back in time you need a separate backup from before.",
    },
  },
  {
    prompt: {
      ko: "돌고 있는 PostgreSQL 주 서버의 파일을 베껴 새 대기 서버를 만듭니다. 베끼기가 끝나자마자 이 사본에서 읽게 하면 안 되는 까닭은 무엇일까요?",
      en: "You make a new standby by copying the files of a running PostgreSQL primary. Why may nobody read from this copy the moment the copying is done?",
    },
    choices: [
      { ko: "사본에는 색인이 빠져 있어서", en: "Because the copy has no indexes in it" },
      {
        ko: "파일마다 베낀 때가 달라서, 로그로 맞추기 전에는 앞뒤가 어긋날 수 있어서",
        en: "Because the files were copied at different moments, and may contradict each other until the log puts them right",
      },
      {
        ko: "베끼는 동안 주 서버가 쓰기를 모두 거절했기 때문에",
        en: "Because the primary refused every write during the copying",
      },
      {
        ko: "사본에는 확정한 것이 하나도 없어서",
        en: "Because the copy contains nothing that was committed",
      },
    ],
    answer: 1,
    explanation: {
      ko: "주 서버는 베끼는 동안에도 일한다. 베끼기 시작한 때부터 끝난 때까지의 로그를 다시 해야 맞는 데이터가 된다.",
      en: "The primary keeps working during the copying. The copy becomes correct once the log from the start to the end of the copying has been redone.",
    },
  },
];
