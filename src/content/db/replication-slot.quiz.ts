// "복제 슬롯" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const REPLICATION_SLOT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버에 슬롯이 없고, 로그를 더 남기는 설정도 따로 보관하는 곳도 없습니다. 하루 꺼 두었던 대기 서버를 켜니, 필요한 로그 파일이 이미 지워졌다는 오류가 되풀이됩니다. 어떻게 해야 할까요?",
      en: "A PostgreSQL primary has no slot, no setting that keeps extra log, and no archive. A standby that was off for a day is started and keeps getting an error that a log file it needs has already been removed. What has to be done?",
    },
    choices: [
      {
        ko: "기다린다. 주 서버가 그 로그를 다시 만들어 보낸다",
        en: "Wait, because the primary will write that log again and send it",
      },
      {
        ko: "지금 슬롯을 만든다. 지워진 로그가 돌아온다",
        en: "Create a slot now, which brings the removed log back",
      },
      {
        ko: "빠진 곳을 건너뛰고 지금의 로그부터 받게 한다",
        en: "Let it skip the missing part and receive from the current log",
      },
      {
        ko: "주 서버의 새 사본에서 대기 서버를 다시 만든다",
        en: "Make the standby again from a new copy of the primary",
      },
    ],
    answer: 3,
    explanation: {
      ko: "로그는 차례로 빠짐없이 다시 해야 한다. 가운데가 없으면 이어 갈 수 없고, 슬롯은 만든 뒤의 것만 지킨다.",
      en: "The log has to be redone in order with nothing missing. With a hole in the middle it cannot go on, and a slot protects only what comes after it was created.",
    },
  },
  {
    prompt: {
      ko: "쓰지 않게 된 대기 서버의 장비를 치웠습니다. PostgreSQL 의 주 서버에는 그 서버의 슬롯이 남아 있고, 슬롯에 관한 설정은 모두 기본값입니다. 그대로 두면 무슨 일이 생길까요?",
      en: "The machine of a standby that is no longer used was taken away. Its slot is still on the PostgreSQL primary, and all settings about slots have their default values. What happens if you leave it like that?",
    },
    choices: [
      {
        ko: "로그가 지워지지 않고 쌓여, 언젠가 주 서버의 디스크가 찬다",
        en: "The log piles up without being removed, and one day the primary's disk is full",
      },
      { ko: "며칠 뒤 슬롯이 저절로 사라진다", en: "After a few days the slot goes away by itself" },
      {
        ko: "다음에 만드는 대기 서버가 그 슬롯을 저절로 물려받는다",
        en: "The next standby takes over the slot by itself",
      },
      {
        ko: "아무 일도 없다. 슬롯은 이름만 적어 둔 것이다",
        en: "Nothing. A slot is only a name written down",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기본값에는 크기의 한도도, 쉰 시간의 한도도 없다. 대기 서버를 없앨 때는 슬롯도 함께 지운다.",
      en: "By default there is no limit on the size and none on the idle time. When you retire a standby, drop its slot too.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 슬롯이 붙잡을 수 있는 로그에 50GB 의 한도를 걸었습니다. 대기 서버가 오래 꺼져 있어 한도를 훌쩍 넘었습니다. 체크포인트가 지난 뒤의 모습으로 맞는 것은 무엇일까요?",
      en: "In PostgreSQL you set a limit of 50 GB on the log a slot may hold. The standby has been off for so long that the limit is far exceeded. What is true after a checkpoint?",
    },
    choices: [
      { ko: "주 서버가 새 쓰기를 거절한다", en: "The primary refuses new writes" },
      { ko: "넘친 만큼 이미 확정한 데이터를 지운다", en: "Committed data is deleted to make room" },
      {
        ko: "슬롯이 못 쓰게 되고 파일이 지워져, 그 대기 서버는 이어 받지 못한다",
        en: "The slot is invalidated, files are removed, and that standby cannot resume",
      },
      { ko: "한도가 저절로 늘어난다", en: "The limit grows by itself" },
    ],
    answer: 2,
    explanation: {
      ko: "한도는 주 서버의 디스크를 지키려고 거는 것이다. 그 대가로 대기 서버를 포기하고, 사본부터 다시 만들어야 한다.",
      en: "The limit is there to protect the primary's disk. The price is that standby, which has to be made again from a copy.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 주 서버의 로그 파일이 9번부터 있습니다. 체크포인트가 끝나 되살리기는 20번부터 하면 되고, 하나뿐인 슬롯은 14번을 가리킵니다. 로그를 더 남기는 설정과 슬롯의 한도는 없습니다. 지워도 되는 파일은 무엇일까요?",
      en: "The log files on a PostgreSQL primary start at number 9. A checkpoint has finished, so a recovery would start at number 20, and the only slot points to number 14. No setting keeps extra log, and the slot has no limit. Which files may be removed?",
    },
    choices: [
      { ko: "9번부터 19번까지", en: "Numbers 9 to 19" },
      { ko: "9번부터 13번까지", en: "Numbers 9 to 13" },
      { ko: "14번부터 19번까지", en: "Numbers 14 to 19" },
      { ko: "하나도 없다", en: "None" },
    ],
    answer: 1,
    explanation: {
      ko: "두 표지보다 모두 앞에 있는 것만 지운다. 14번부터는 대기 서버가 아직 다 받지 못했다.",
      en: "Only files before both marks may go. From number 14 on, the standby has not received everything yet.",
    },
  },
];
