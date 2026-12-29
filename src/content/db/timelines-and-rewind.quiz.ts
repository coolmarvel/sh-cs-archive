// "타임라인과 되감기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const TIMELINES_AND_REWIND_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버 a 를 갑자기 잃었습니다. 대기 서버 b 는 로그를 0/05000100 까지, c 는 0/05000060 까지 받았고, 둘 다 슬롯은 쓰지 않습니다. b 를 승격했습니다. c 가 b 를 따라가게 하려면 무엇을 해야 할까요?",
      en: "The PostgreSQL primary a was lost suddenly. Standby b had received the log up to 0/05000100 and standby c up to 0/05000060, and neither uses a slot. Then b was promoted. What does it take to make c follow b?",
    },
    choices: [
      {
        ko: "c 의 데이터를 지우고 사본을 새로 뜬다",
        en: "Delete the data of c and take a new copy",
      },
      {
        ko: "c 가 붙을 곳을 b 로 바꾸고 설정을 다시 읽힌다",
        en: "Point c at b and have it read its settings again",
      },
      { ko: "c 를 끄고 pg_rewind 로 되감는다", en: "Shut c down and rewind it with pg_rewind" },
      { ko: "c 도 승격한 다음에 b 에 붙인다", en: "Promote c as well, and then point it at b" },
    ],
    answer: 1,
    explanation: {
      ko: "c 는 갈라진 곳에 아직 닿지 않았다. 옛 타임라인의 남은 로그를 b 에게서 마저 받고, 갈라진 곳에서 새 타임라인으로 옮겨 탄다.",
      en: "c has not reached the split yet. It gets the rest of the old timeline from b, and switches to the new timeline at the split.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 옛 주 서버를 되감지 않고 대기 서버로 바꿔 새 주 서버에 붙였습니다. 잘 켜졌고 SELECT 에도 답합니다. 새 주 서버를 정말 따라오는지 무엇으로 확인할까요?",
      en: "An old PostgreSQL primary was turned into a standby and pointed at the new primary without rewinding. It has started, and it answers SELECT. How do you check that it really follows the new primary?",
    },
    choices: [
      { ko: "이 서버에 접속이 되는지 본다", en: "Check that it accepts connections" },
      { ko: "이 서버가 쓰기를 거절하는지 본다", en: "Check that it refuses writes" },
      {
        ko: "승격하기 전에 넣은 줄이 이 서버에 있는지 본다",
        en: "Check that it has the rows from before the promotion",
      },
      {
        ko: "새 주 서버의 pg_stat_replication 에서 이 서버의 state 가 streaming 에 머무는지 본다",
        en: "Check on the new primary that the state of this server in pg_stat_replication stays at streaming",
      },
    ],
    answer: 3,
    explanation: {
      ko: "로그가 이어지지 않아도 접속을 받고, 쓰기를 거절하고, 가진 데까지의 줄을 보여 준다. 앞의 셋으로는 가려낼 수 없다.",
      en: "Even when the log does not connect, the server accepts connections, refuses writes and shows the rows it has. The other three checks cannot tell the difference.",
    },
  },
  {
    prompt: {
      ko: "갑자기 멈춘 PostgreSQL 의 옛 주 서버에는 확정했지만 건너가지 못한 결제가 두 건 있습니다. 이 서버를 pg_rewind 로 되감아 새 주 서버에 붙이면 그 두 건은 어떻게 될까요?",
      en: "An old PostgreSQL primary that stopped suddenly holds two payments that were committed but never crossed. If you rewind it with pg_rewind and have it follow the new primary, what becomes of the two?",
    },
    choices: [
      {
        ko: "이 서버에서도 사라진다. 살리려면 되감기 전에 데이터 폴더를 베껴 두어야 한다",
        en: "They disappear from this server too. To save them, copy the data folder before rewinding",
      },
      {
        ko: "되감는 동안 새 주 서버로 건너간다",
        en: "They cross to the new primary during the rewind",
      },
      {
        ko: "되감은 뒤에 맨 뒤의 기록으로 다시 붙는다",
        en: "They are added again as the last records after the rewind",
      },
      {
        ko: "이런 확정이 있으면 pg_rewind 가 되감기를 거절한다",
        en: "pg_rewind refuses to rewind when there are such commits",
      },
    ],
    answer: 0,
    explanation: {
      ko: "pg_rewind 는 이 서버를 새 주 서버와 같게 만드는 도구다. 두 쪽의 데이터를 합쳐 주지 않는다.",
      en: "pg_rewind makes this server the same as the new primary. It does not merge the data of the two.",
    },
  },
  {
    prompt: {
      ko: "1TB 짜리 PostgreSQL 데이터베이스의 옛 주 서버를 pg_rewind 로 되감으니, 새 주 서버에서 베껴 온 것은 2GB 였습니다. 그 뒤에 켜니 잘 따라왔습니다. 나머지를 베끼지 않아도 되는 까닭은 무엇일까요?",
      en: "Rewinding the old primary of a 1 TB PostgreSQL database with pg_rewind copied only 2 GB from the new primary. Started after that, it followed without trouble. Why did the rest not have to be copied?",
    },
    choices: [
      {
        ko: "나머지는 아무도 읽지 않는 데이터라서 버려도 되기 때문이다",
        en: "The rest is data nobody reads, so it can be thrown away",
      },
      {
        ko: "새 주 서버가 1TB 를 2GB 로 눌러 담아 보냈기 때문이다",
        en: "The new primary compressed the 1 TB into 2 GB",
      },
      {
        ko: "옛 주 서버가 그사이 고치지 않은 페이지는 그대로 두고, 새 주 서버가 고친 것은 로그를 다시 해서 맞추기 때문이다",
        en: "Pages the old primary had not changed since then stay as they are, and what the new primary changed is brought in by redoing its log",
      },
      {
        ko: "두 서버의 데이터는 승격한 뒤에도 늘 똑같이 유지되기 때문이다",
        en: "The data on the two servers stays identical even after a promotion",
      },
    ],
    answer: 2,
    explanation: {
      ko: "갈라지기 앞의 체크포인트부터 옛 주 서버가 고친 페이지만 바꾸면 된다. 데이터가 커도 그사이 고친 것이 적으면 금방 끝난다.",
      en: "Only the pages the old primary changed since the checkpoint before the split have to be replaced. Even with a lot of data it is quick if little was changed in between.",
    },
  },
];
