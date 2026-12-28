// "장애 복구" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const CRASH_RECOVERY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "어떤 페이지의 LSN 은 2400입니다. 로그에는 이 페이지를 바꾼 기록이 셋 있고, 2100, 2400, 2700에서 끝납니다. 셋 모두 페이지를 통째로 적은 것이 아니라 바뀐 곳만 적은 기록입니다. 장애 복구 때 이 페이지에 다시 하는 것은 무엇일까요?",
      en: "A page has LSN 2400. The log has three records that changed this page. They end at 2100, 2400 and 2700, and all three hold only what changed, not the whole page. Which of them are redone on this page during crash recovery?",
    },
    choices: [
      { ko: "셋 모두", en: "All three" },
      { ko: "2700에서 끝난 것 하나", en: "Only the one that ends at 2700" },
      { ko: "2400과 2700에서 끝난 것 둘", en: "The two that end at 2400 and 2700" },
      { ko: "2100에서 끝난 것 하나", en: "Only the one that ends at 2100" },
    ],
    answer: 1,
    explanation: {
      ko: "페이지의 LSN 은 마지막으로 들어간 기록이 끝난 위치다. 2400까지는 들어 있으므로 그보다 뒤에서 끝난 것만 다시 한다.",
      en: "The LSN of a page is where the last record in it ends. Everything up to 2400 is already there, so only the record that ends later is redone.",
    },
  },
  {
    prompt: {
      ko: "트랜잭션이 고친 페이지는 디스크에 내려갔는데, 확정하기 전에 서버가 갑자기 꺼졌습니다. 다시 켠 뒤 그 변경은 어떻게 될까요?",
      en: "A page changed by a transaction has reached the disk, but the server went down before the transaction committed. What happens to the change after the restart?",
    },
    choices: [
      {
        ko: "디스크에 있으므로 확정된 것으로 친다",
        en: "It counts as committed, because it is on disk",
      },
      {
        ko: "관리자가 확정할지 되돌릴지 골라야 한다",
        en: "The administrator has to choose between commit and rollback",
      },
      {
        ko: "그 페이지를 비우고 처음부터 다시 채운다",
        en: "The page is emptied and filled again from scratch",
      },
      {
        ko: "확정 기록이 없으므로 없던 일이 된다",
        en: "It counts for nothing, because there is no commit record",
      },
    ],
    answer: 3,
    explanation: {
      ko: "확정됐는지는 페이지가 아니라 로그의 확정 기록이 정한다. PostgreSQL 은 읽을 때 건너뛰고, InnoDB 는 언두 로그로 되돌린다.",
      en: "What decides is the commit record in the log, not the page. PostgreSQL skips the change when reading, and InnoDB puts back the old value from the undo log.",
    },
  },
  {
    prompt: {
      ko: "장애 복구를 반쯤 했을 때 전원이 또 나갔습니다. 다시 켜면 어떻게 해야 할까요?",
      en: "The power goes out again when crash recovery is about half done. What has to happen after the next start?",
    },
    choices: [
      {
        ko: "같은 '다시 할 곳' 부터 또 하면 된다. 결과는 한 번에 끝낸 것과 같다",
        en: "Run it again from the same redo point. The result is the same as finishing in one go",
      },
      {
        ko: "같은 변경이 두 번 들어가므로 백업에서 되살려야 한다",
        en: "Restore a backup, because changes would be applied twice",
      },
      {
        ko: "멈춘 곳을 모르므로 로그를 버리고 연다",
        en: "Throw the log away and open, because nobody knows where it stopped",
      },
      {
        ko: "반쯤 한 일을 먼저 하나씩 거꾸로 되돌려야 한다",
        en: "First undo the finished half step by step",
      },
    ],
    answer: 0,
    explanation: {
      ko: "이미 들어간 기록은 페이지의 LSN 을 보고 건너뛰고, 페이지를 통째로 적은 기록은 그대로 덮는다. 그래서 몇 번을 다시 해도 결과가 같다.",
      en: "Records that are already in are skipped by looking at the LSN of the page, and a record with a whole page simply replaces it. That is why the result is the same however often redo runs.",
    },
  },
  {
    prompt: {
      ko: "한 트랜잭션이 1,000만 줄을 고치던 도중에 PostgreSQL 이 갑자기 꺼졌습니다. 다시 켰을 때의 모습으로 맞는 것은 어느 것일까요?",
      en: "PostgreSQL goes down while a transaction is changing 10 million rows. What do you find after the restart?",
    },
    choices: [
      {
        ko: "꺼질 때까지 고친 줄만 새 값으로 보인다",
        en: "The rows changed before the crash show their new values",
      },
      {
        ko: "고친 줄을 옛 값으로 하나씩 되돌린 뒤에야 접속할 수 있다",
        en: "You can connect only after every changed row has been put back, one by one",
      },
      {
        ko: "모두 옛 값으로 보이고, 고치던 버전은 표에 남아 청소를 기다린다",
        en: "All rows show their old values, and the unfinished versions stay in the table until vacuum",
      },
      {
        ko: "트랜잭션이 멈춘 곳부터 저절로 이어서 고친다",
        en: "The transaction carries on by itself from where it stopped",
      },
    ],
    answer: 2,
    explanation: {
      ko: "PostgreSQL 은 옛 버전을 지우지 않고 새 버전을 따로 만든다. 확정 기록이 없는 새 버전은 읽을 때 건너뛰므로 되돌리는 일이 따로 없다. 대신 못 쓰게 된 버전이 자리를 차지한다.",
      en: "PostgreSQL keeps the old version and writes the new one next to it. Readers skip versions without a commit record, so nothing has to be put back. The dead versions do take up room.",
    },
  },
];
