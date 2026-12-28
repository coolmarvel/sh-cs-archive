// "찢어진 페이지" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const TORN_PAGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "로그에 '페이지의 어디를 어떻게 바꿨다' 는 것만 적혀 있습니다. 반은 새것, 반은 옛것으로 남은 페이지를 이 로그로 고칠 수 있다고 믿을 수 없는 까닭은 무엇일까요?",
      en: "A log only says which place on a page was changed, and how. Why can you not rely on it to repair a page that was left half new and half old?",
    },
    choices: [
      {
        ko: "로그가 페이지보다 나중에 디스크에 내려가기 때문이다",
        en: "Because the log goes to disk after the page",
      },
      {
        ko: "로그에는 확정한 변경만 적히기 때문이다",
        en: "Because only committed changes are in the log",
      },
      {
        ko: "그 기록은 온전한 페이지가 있다고 치고 적은 것이기 때문이다",
        en: "Because the record was written with a whole page in mind",
      },
      {
        ko: "반만 써진 페이지는 저장 장치가 읽어 주지 않기 때문이다",
        en: "Because the storage device refuses to read a half-written page",
      },
    ],
    answer: 2,
    explanation: {
      ko: "바뀐 곳만 적은 기록은 나머지 부분이 제대로 있다고 치고 적은 것이다. 앞뒤가 다른 때의 것이면 건너뛰어 잃거나, 엉뚱한 모습 위에 고치게 된다.",
      en: "A record of just the change assumes that the rest of the page is as it should be. If the halves are from different times, the record is skipped and lost, or it is applied to a page that is not the right one.",
    },
  },
  {
    prompt: {
      ko: "기본 설정의 PostgreSQL 에서 체크포인트가 시작된 뒤에 페이지 P 를 다섯 번 고쳤습니다. 그동안 새 체크포인트는 시작되지 않았습니다. P 의 사본은 로그에 몇 번 적혔을까요?",
      en: "In PostgreSQL with default settings, page P is changed five times after a checkpoint has started. No new checkpoint starts in the meantime. How many copies of P go into the log?",
    },
    choices: [
      { ko: "한 번. 처음 고칠 때", en: "One, at the first change" },
      { ko: "다섯 번. 고칠 때마다", en: "Five, one for each change" },
      { ko: "한 번. 마지막에 고칠 때", en: "One, at the last change" },
      { ko: "한 번도 적히지 않는다", en: "None" },
    ],
    answer: 0,
    explanation: {
      ko: "되살릴 때는 체크포인트의 다시 할 곳부터 시작한다. 그 뒤의 첫 기록에 온전한 사본이 있으면, 나머지 네 번은 바뀐 것만 있어도 이어서 할 수 있다.",
      en: "Recovery starts at the redo point of the checkpoint. If the first record after it has a whole copy, the other four only need to say what was changed.",
    },
  },
  {
    prompt: {
      ko: "MySQL(InnoDB)이 갑자기 꺼졌다가 다시 켜졌습니다. 어떤 페이지를 보니 제자리의 것은 검사값이 맞는데, 따로 둔 자리에 있는 새 사본은 맞지 않습니다. 언제 꺼졌고, 무엇으로 되살릴까요?",
      en: "MySQL (InnoDB) went down suddenly and starts again. One page matches its checksum in its own place, but the new copy in the spare place does not. When did it go down, and how is the page recovered?",
    },
    choices: [
      {
        ko: "제자리에 쓰다가 꺼졌다. 따로 둔 사본으로 덮는다",
        en: "While writing to the page's own place. The spare copy replaces it",
      },
      {
        ko: "따로 둔 자리에 쓰다가 꺼졌다. 백업에서 되살린다",
        en: "While writing to the spare place. The page comes from a backup",
      },
      {
        ko: "둘 다 쓴 뒤에 꺼졌다. 되살릴 것이 없다",
        en: "After writing to both. There is nothing to recover",
      },
      {
        ko: "따로 둔 자리에 쓰다가 꺼졌다. 제자리의 옛 페이지에 로그를 다시 한다",
        en: "While writing to the spare place. The log is redone on the old page in its own place",
      },
    ],
    answer: 3,
    explanation: {
      ko: "따로 둔 자리에 다 쓰기 전에는 제자리에 손대지 않는다. 그래서 제자리에는 온전한 옛 페이지가 남아 있고, 거기에 로그를 다시 하면 새것이 된다.",
      en: "The page's own place is not touched until the spare copy is complete. So the old page there is still whole, and redoing the log on it brings it up to date.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 로그를 줄이려고 full_page_writes 를 끄려 합니다. 어떤 때라면 꺼도 안전할까요?",
      en: "You want to turn off full_page_writes in PostgreSQL to have less log. When is that safe?",
    },
    choices: [
      {
        ko: "페이지의 검사값이 켜져 있을 때",
        en: "When page checksums are on",
      },
      {
        ko: "파일 시스템이 페이지를 반만 쓰는 일을 막아 줄 때",
        en: "When the file system makes sure that no page is written by halves",
      },
      {
        ko: "확정할 때마다 로그를 내리도록 되어 있을 때",
        en: "When the log is flushed at every commit",
      },
      {
        ko: "체크포인트를 아주 자주 하도록 해 두었을 때",
        en: "When checkpoints are set to happen very often",
      },
    ],
    answer: 1,
    explanation: {
      ko: "찢어질 일이 없으면 사본도 필요 없다. 검사값은 망가진 것을 알아차릴 뿐 고치지 못하고, 로그를 제때 내리거나 체크포인트를 자주 해도 페이지는 쓰는 도중에 찢어질 수 있다.",
      en: "If pages cannot be torn, the copies are not needed. A checksum notices the damage but cannot repair it, and neither flushing the log in time nor frequent checkpoints keep a page from being torn while it is written.",
    },
  },
];
