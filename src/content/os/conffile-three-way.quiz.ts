// "설정 파일을 고쳤는데 새 판이 나오면: 셋을 견주기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CONFFILE_THREE_WAY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`/etc/shop.conf` 를 한 번도 고치지 않았다. 새 판의 `shop.conf` 는 내용이 다르다. 올리면 어떻게 되나?",
      en: "You never edited `/etc/shop.conf`. The new version comes with a different `shop.conf`. What happens on the upgrade?",
    },
    choices: [
      { ko: "어느 것을 둘지 묻는다", en: "You are asked which one to keep" },
      { ko: "옛것을 그대로 둔다", en: "The old one stays" },
      { ko: "묻지 않고 새것으로 바꾼다", en: "The new one replaces it without a question" },
      { ko: "두 내용을 합친다", en: "The two are merged" },
    ],
    answer: 2,
    explanation: {
      ko: "지금 것이 지난번에 받은 것과 같으니 잃을 것이 없습니다. 바꾼 쪽인 새 판의 것을 씁니다. `dpkg` 는 두 내용을 합치지는 않습니다.",
      en: "What you have equals what came last time, so nothing would be lost. The side that changed, the new version, is used. `dpkg` never merges the two.",
    },
  },
  {
    prompt: {
      ko: "`port` 를 고쳐 둔 설정 파일을 두고 `Y/I/N/O/D/Z` 를 묻는데 그냥 엔터를 쳤다. 물음의 기본 답은 `N` 이다. 결과는?",
      en: "You had changed `port` in a settings file, and now `Y/I/N/O/D/Z` is asked. You just press Enter; the default is `N`. What do you get?",
    },
    choices: [
      {
        ko: "내 것이 그대로이고, 새것은 `.dpkg-dist` 로 옆에 있다",
        en: "Mine is unchanged, and the new one is next to it as `.dpkg-dist`",
      },
      {
        ko: "새것으로 바뀌고, 내 것은 `.dpkg-old` 로 옆에 있다",
        en: "The new one is in place, and mine is next to it as `.dpkg-old`",
      },
      {
        ko: "내 것이 그대로이고, 새것은 버려진다",
        en: "Mine is unchanged, and the new one is gone",
      },
      { ko: "설치가 취소된다", en: "The installation is cancelled" },
    ],
    answer: 0,
    explanation: {
      ko: "프로그램은 새 판으로 올라가고 설정만 내 것으로 남습니다. 새 설정에 더해진 줄이 있는지 나중에 `.dpkg-dist` 와 견줍니다.",
      en: "The program moves to the new version, and only the settings stay yours. Compare with `.dpkg-dist` later to see whether lines were added.",
    },
  },
  {
    prompt: {
      ko: "밤에 도는 스크립트의 `apt-get upgrade -y` 가 설정 파일을 묻는 데서 멈췄다. 앞으로 내 것을 두고 넘어가게 하려면?",
      en: "At night, the `apt-get upgrade -y` of a script stopped at a question about a settings file. How do you make it keep yours and go on from now on?",
    },
    choices: [
      { ko: "`-y` 를 두 번 적는다", en: "Write `-y` twice" },
      {
        ko: "`DEBIAN_FRONTEND=noninteractive` 만 더한다",
        en: "Just add `DEBIAN_FRONTEND=noninteractive`",
      },
      { ko: "먼저 설정 파일을 지운다", en: "Delete the settings file first" },
      {
        ko: "`dpkg` 에 `--force-confdef` 와 `--force-confold` 를 넘긴다",
        en: "Pass `--force-confdef` and `--force-confold` to `dpkg`",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`-y` 는 `apt` 의 물음에, `noninteractive` 는 설치 스크립트의 물음에만 듣습니다. 설정 파일은 `dpkg` 가 묻는 것이라 `dpkg` 의 옵션으로 답합니다.",
      en: "`-y` works on the questions of `apt`, and `noninteractive` on those of installation scripts. This one is asked by `dpkg`, so an option of `dpkg` answers it.",
    },
  },
  {
    prompt: {
      ko: "설정 파일을 지우고 `apt-get install --reinstall shop` 을 돌렸다. 그 파일은?",
      en: "You delete a settings file and run `apt-get install --reinstall shop`. What about that file?",
    },
    choices: [
      { ko: "처음 내용으로 돌아온다", en: "It comes back with its original contents" },
      { ko: "돌아오지 않는다", en: "It does not come back" },
      { ko: "지우기 전의 내용으로 돌아온다", en: "It comes back as it was before you deleted it" },
      { ko: "빈 파일로 생긴다", en: "It appears as an empty file" },
    ],
    answer: 1,
    explanation: {
      ko: "`dpkg` 는 지운 것도 내가 바꾼 것으로 보고 지킵니다. 되살리려면 `--force-confmiss` 를 넘깁니다.",
      en: "`dpkg` treats the deletion as a change of yours and respects it. Pass `--force-confmiss` to get the file back.",
    },
  },
];
