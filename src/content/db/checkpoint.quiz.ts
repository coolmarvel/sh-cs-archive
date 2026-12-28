// "체크포인트" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const CHECKPOINT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 체크포인트가 10시에 시작해 10시 4분에 끝났습니다. 10시 6분에 전원이 나갔다면, 되살릴 때 로그를 언제 것부터 다시 할까요?",
      en: "A checkpoint in PostgreSQL started at 10:00 and ended at 10:04. The power goes out at 10:06. From what time on does recovery redo the log?",
    },
    choices: [
      { ko: "남아 있는 로그의 맨 처음부터", en: "From the oldest log that is left" },
      { ko: "10시 4분에 적힌 것부터", en: "From what was logged at 10:04" },
      { ko: "10시에 적힌 것부터", en: "From what was logged at 10:00" },
      { ko: "10시 6분에 적힌 것부터", en: "From what was logged at 10:06" },
    ],
    answer: 2,
    explanation: {
      ko: "4분 동안 바뀐 페이지는 이번 체크포인트에서 내려가지 않았을 수 있다. 그래서 끝난 때가 아니라 시작한 때의 자리부터 다시 한다.",
      en: "Pages that changed during those four minutes may not have been written by this checkpoint. So recovery starts from where the checkpoint began, not from where it ended.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 체크포인트 사이의 시간을 5분에서 30분으로 늘리고, 로그가 쌓일 크기도 넉넉히 늘렸습니다. 어떻게 달라질까요?",
      en: "In PostgreSQL you raise the time between checkpoints from 5 to 30 minutes and allow plenty of room for the log to grow. What changes?",
    },
    choices: [
      {
        ko: "평소에 쓰는 양은 줄고, 갑자기 꺼졌을 때 되살리는 시간은 길어질 수 있다",
        en: "Less is written day to day, and recovery after a crash may take longer",
      },
      {
        ko: "갑자기 꺼지면 최대 30분 동안 확정한 것을 잃는다",
        en: "A crash can lose up to 30 minutes of commits",
      },
      {
        ko: "확정할 때마다 여섯 배 오래 걸린다",
        en: "Every commit takes six times as long",
      },
      {
        ko: "30분 동안은 로그를 적지 않아 로그가 줄어든다",
        en: "No log is written for 30 minutes, so there is less of it",
      },
    ],
    answer: 0,
    explanation: {
      ko: "확정한 것은 로그에 있으므로 체크포인트가 뜸해도 잃지 않는다. 다시 할 로그가 늘어 되살리는 데 더 걸릴 뿐이다. 자꾸 바뀌는 페이지를 덜 내리고, 페이지를 통째로 적는 일도 줄어 평소에 쓰는 양은 준다.",
      en: "Commits are in the log, so rare checkpoints do not lose them. There is just more log to redo. Pages that keep changing are written less often, and fewer whole pages go into the log, so less is written day to day.",
    },
  },
  {
    prompt: {
      ko: "체크포인트가 페이지를 내리고 있을 때 어떤 트랜잭션이 페이지 P 를 고쳐 확정했습니다. P 는 이번에 내려가지 않았고, 체크포인트가 끝나자마자 전원이 나갔습니다. 로그는 확정할 때 내리는 기본 설정입니다. P 의 변경은 어떻게 될까요?",
      en: "While a checkpoint is writing pages, a transaction changes page P and commits. P is not written this time, and the power goes out right after the checkpoint ends. The log is flushed at every commit, as by default. What happens to the change?",
    },
    choices: [
      {
        ko: "체크포인트가 끝난 뒤이므로 사라진다",
        en: "It is lost, because the checkpoint has already ended",
      },
      {
        ko: "P 만 옛 값으로 남고 나머지는 새 값이 된다",
        en: "P alone keeps its old value while everything else is new",
      },
      {
        ko: "다음 체크포인트가 올 때까지는 옛 값으로 보인다",
        en: "The old value is shown until the next checkpoint",
      },
      {
        ko: "로그의 기록이 다시 할 곳보다 뒤에 있으므로 되살아난다",
        en: "It comes back, because its log record lies after the point where redo starts",
      },
    ],
    answer: 3,
    explanation: {
      ko: "다시 할 곳은 체크포인트가 시작한 자리다. P 를 고친 기록은 그 뒤에 붙었으니, 다시 하는 동안 P 에 반영된다.",
      en: "Redo starts where the checkpoint began. The record that changed P was added after that, so it is applied to P during recovery.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 서버의 로그 파일이 지워지지 않고 며칠째 쌓입니다. 체크포인트는 제때 잘 끝나고 있습니다. 먼저 무엇을 살필까요?",
      en: "The log files of a PostgreSQL server have been piling up for days without being removed. Checkpoints finish on time. What should you look at first?",
    },
    choices: [
      {
        ko: "읽기만 하는 질의가 너무 많은지",
        en: "Whether there are too many queries that only read",
      },
      {
        ko: "복제 슬롯을 쓰는 대기 서버나 밀린 로그 보관이 그 로그를 기다리는지",
        en: "Whether a standby with a replication slot, or stalled log archiving, is still waiting for them",
      },
      {
        ko: "표에 색인이 너무 적은지",
        en: "Whether the tables have too few indexes",
      },
      {
        ko: "확정할 때 로그를 내리도록 되어 있는지",
        en: "Whether the log is flushed at commit",
      },
    ],
    answer: 1,
    explanation: {
      ko: "체크포인트가 끝나면 앞의 로그는 되살릴 때 필요 없다. 그런데도 남아 있다면, 아직 가져가지 못한 쪽이 있어서 지우지 못하는 것이다.",
      en: "Once a checkpoint is done, the older log is not needed for recovery. If it stays, somebody has not fetched it yet, and that keeps it from being removed.",
    },
  },
];
