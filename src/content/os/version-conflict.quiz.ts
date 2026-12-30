// "판이 부딪칠 때: 답이 없다는 말 읽기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const VERSION_CONFLICT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`shop` 은 `libcoin (<< 2)`, `bank` 는 `libcoin (>= 2)` 를 바란다. 저장소에는 `libcoin` 1.0 과 2.0 이 있다. 둘을 함께 깔면?",
      en: "`shop` wants `libcoin (<< 2)` and `bank` wants `libcoin (>= 2)`. The repository has `libcoin` 1.0 and 2.0. What if you install both?",
    },
    choices: [
      {
        ko: "두 판을 모두 깔고 각자 맞는 것을 쓴다",
        en: "Both versions are installed, and each uses the one that fits",
      },
      { ko: "2.0 을 깔고 경고만 한다", en: "2.0 is installed with only a warning" },
      { ko: "나중에 적은 쪽에 맞춘다", en: "The one named last gets its way" },
      {
        ko: "답이 없다고 하고 아무것도 깔지 않는다",
        en: "There is no answer, and nothing is installed",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`libcoin` 이라는 이름으로는 한 판만 깔립니다. 2 미만이면서 2 이상인 판은 없으니 풀 수 없고, `apt` 는 손대기 전에 멈춥니다.",
      en: "Only one version can be installed under the name `libcoin`. No version is both lower than 2 and at least 2, so `apt` stops before touching anything.",
    },
  },
  {
    prompt: {
      ko: "우분투 26.04 에서 `apt install shop` 이 `shop : Depends: libcoin (< 2) but it is not going to be installed` 로 멈췄다. 저장소에는 맞는 1.0 도 있다. 다음에 볼 것은?",
      en: "On Ubuntu 26.04, `apt install shop` stops with `shop : Depends: libcoin (< 2) but it is not going to be installed`. A fitting 1.0 is in the repository too. What do you look at next?",
    },
    choices: [
      { ko: "디스크에 빈자리가 있는지", en: "Whether the disk has room left" },
      {
        ko: "`apt policy libcoin` 으로 어느 판이 후보인지",
        en: "Which version is the candidate, with `apt policy libcoin`",
      },
      { ko: "저장소의 열쇠가 맞는지", en: "Whether the key of the repository is right" },
      { ko: "`shop` 의 설정 파일", en: "The config file of `shop`" },
    ],
    answer: 1,
    explanation: {
      ko: "`apt` 는 이름마다 후보 판 하나만 봅니다. 후보가 2.0 이면 1.0 이 있어도 쓰지 않습니다. `apt install shop libcoin=1.0` 처럼 판을 함께 적으면 그 판이 후보가 됩니다.",
      en: "`apt` considers one candidate version per name. If that is 2.0, the 1.0 is not used even though it exists. Name the version, as in `apt install shop libcoin=1.0`, and it becomes the candidate.",
    },
  },
  {
    prompt: {
      ko: "라이브러리 패키지의 이름에 `libexpat1` 처럼 번호를 넣는 까닭은?",
      en: "Why does the name of a library package carry a number, as in `libexpat1`?",
    },
    choices: [
      {
        ko: "크게 바뀐 새 라이브러리와 옛것을 나란히 깔 수 있게 하려고",
        en: "So that a much changed new library and the old one can be installed side by side",
      },
      {
        ko: "가장 새 판이 무엇인지 이름으로 알려 주려고",
        en: "To show the newest version in the name",
      },
      { ko: "깔리는 차례를 정하려고", en: "To set the order of installation" },
      { ko: "32비트와 64비트를 나누려고", en: "To tell 32-bit from 64-bit" },
    ],
    answer: 0,
    explanation: {
      ko: "이름이 다르면 다른 패키지라 한 판만 깔린다는 규칙에 걸리지 않습니다. 번호는 라이브러리 파일의 번호(`libexpat.so.1`)를 따른 것이고, 옛 프로그램이 돌지 못하게 바뀔 때 오릅니다.",
      en: "A different name is a different package, so the rule of one version does not get in the way. The number follows that of the library file (`libexpat.so.1`) and goes up when old programs could no longer run with it.",
    },
  },
  {
    prompt: {
      ko: "`but it is not installable` 이라는 말로 끝나면 무슨 뜻인가?",
      en: "What does it mean when the line ends in `but it is not installable`?",
    },
    choices: [
      {
        ko: "이미 깔려 있어서 더 깔 수 없다",
        en: "It is installed already and cannot be installed again",
      },
      { ko: "root 가 아니라서 깔 수 없다", en: "You are not root, so it cannot be installed" },
      {
        ko: "받아 둔 목록 어디에도 그 이름의 패키지가 없다",
        en: "None of the lists you have contains a package of that name",
      },
      { ko: "내려받은 파일이 망가졌다", en: "The downloaded file is damaged" },
    ],
    answer: 2,
    explanation: {
      ko: "있지만 이 답에서 못 까는 것(`not going to be installed`)과 다릅니다. `apt update` 를 하지 않았거나 필요한 저장소를 빠뜨렸는지 먼저 봅니다.",
      en: "This differs from being there but not in this answer (`not going to be installed`). First see whether you skipped `apt update` or left out a repository.",
    },
  },
];
