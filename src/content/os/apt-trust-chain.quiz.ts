// "받은 패키지를 어떻게 믿나: 서명 하나에서 이어지는 지문" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const APT_TRUST_CHAIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`http` 로 받는 길에서 누가 `shop.deb` 만 바꿔치기했다. `apt install shop` 은 어떻게 되나?",
      en: "On the way, over `http`, someone swaps only `shop.deb`. What happens to `apt install shop`?",
    },
    choices: [
      { ko: "바뀐 것을 모르고 깐다", en: "It installs the swapped file without noticing" },
      { ko: "깔고 나서 경고한다", en: "It installs the file and then warns" },
      { ko: "`NO_PUBKEY` 를 찍고 멈춘다", en: "It prints `NO_PUBKEY` and stops" },
      {
        ko: "목록에 적힌 것과 달라 깔지 않는다",
        en: "It sees that the file does not match the list and does not install it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "받아 둔 `Packages` 에 이 파일의 지문이 적혀 있습니다. 받은 파일을 재어 보고 다르면 버립니다. 열쇠는 맨 앞의 `InRelease` 를 볼 때 씁니다.",
      en: "The `Packages` list you already have gives the fingerprint of this file. apt measures what arrived and drops it if it differs. The key is for checking `InRelease`, at the very front.",
    },
  },
  {
    prompt: {
      ko: "바꿔치기한 사람이 `shop.deb` 의 지문에 맞춰 `Packages` 도 고쳤다. `InRelease` 는 그대로다. 어디서 걸리나?",
      en: "The attacker also edits `Packages` to match the new `shop.deb`. `InRelease` is untouched. Where is it caught?",
    },
    choices: [
      { ko: "`shop.deb` 의 지문에서", en: "At the fingerprint of `shop.deb`" },
      { ko: "`Packages` 의 지문에서", en: "At the fingerprint of `Packages`" },
      { ko: "`InRelease` 의 서명에서", en: "At the signature of `InRelease`" },
      { ko: "걸리지 않는다", en: "It is not caught" },
    ],
    answer: 1,
    explanation: {
      ko: "`shop.deb` 와 고친 `Packages` 는 서로 맞습니다. 하지만 `InRelease` 에 적힌 것은 고치기 전 `Packages` 의 지문이라 여기서 어긋납니다.",
      en: "`shop.deb` and the edited `Packages` agree with each other. But `InRelease` holds the fingerprint of `Packages` from before the change, and that no longer fits.",
    },
  },
  {
    prompt: {
      ko: "남의 저장소를 더할 때 열쇠를 `Signed-By` 로 적는 까닭은?",
      en: "Why do you name the key with `Signed-By` when adding someone else's repository?",
    },
    choices: [
      {
        ko: "그 열쇠로는 그 저장소의 서명만 맞춰 보게 하려고",
        en: "So that this key is used for the signature of that repository only",
      },
      { ko: "내려받는 것을 암호로 감추려고", en: "To encrypt what is downloaded" },
      { ko: "그 저장소의 판이 먼저 뽑히게 하려고", en: "So that its versions are picked first" },
      { ko: "`apt update` 를 빠르게 하려고", en: "To make `apt update` faster" },
    ],
    answer: 0,
    explanation: {
      ko: "`trusted.gpg.d` 처럼 함께 쓰는 자리에 두면, 그 열쇠의 주인이 `Signed-By` 가 없는 다른 저장소인 척해도 서명이 맞습니다. 한 저장소에 묶어 두면 그럴 수 없습니다.",
      en: "In a shared place such as `trusted.gpg.d`, the owner of that key could pose as any other repository that has no `Signed-By`, and the signature would fit. Tied to one repository, the key cannot do that.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 이 서명과 지문의 길이 지켜 주지 못하는 것은?",
      en: "Which of these is not protected by the path of signature and fingerprints?",
    },
    choices: [
      {
        ko: "`http` 저장소에서 `apt install` 로 깔기",
        en: "`apt install` from an `http` repository",
      },
      { ko: "`apt upgrade` 로 새 판 받기", en: "Getting a new version with `apt upgrade`" },
      {
        ko: "브라우저로 받은 `.deb` 를 `dpkg -i` 로 깔기",
        en: "Installing a `.deb` from the browser with `dpkg -i`",
      },
      {
        ko: "`https` 저장소에서 `apt install` 로 깔기",
        en: "`apt install` from an `https` repository",
      },
    ],
    answer: 2,
    explanation: {
      ko: "`dpkg` 는 저장소의 목록을 보지 않고 준 파일을 그대로 깝니다. 그래서 지문을 견주는 일이 없습니다.",
      en: "`dpkg` does not look at the lists of any repository and installs whatever file you give it. So no fingerprint is ever compared.",
    },
  },
];
