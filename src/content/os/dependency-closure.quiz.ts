// "하나를 깔았는데 여럿이 따라온다: 의존성 모으기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DEPENDENCY_CLOSURE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`shop` 은 `cart` 와 `libcoin1` 이, `cart` 는 `libcoin1` 과 `libtext1` 이 필요하다. 라이브러리 둘에는 더 필요한 것이 없고, `libcoin1` 만 이미 깔려 있다. `apt install shop` 이 새로 까는 것은 몇 개인가?",
      en: "`shop` needs `cart` and `libcoin1`; `cart` needs `libcoin1` and `libtext1`. The two libraries need nothing more, and only `libcoin1` is installed already. How many packages does `apt install shop` add?",
    },
    choices: [
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
    ],
    answer: 1,
    explanation: {
      ko: "`shop`, `cart`, `libtext1` 셋입니다. `libcoin1` 은 두 이름표에 적혀 있지만 이미 깔려 있어 거기서 멈춥니다.",
      en: "Three: `shop`, `cart` and `libtext1`. `libcoin1` is on two labels, but it is installed already, so the search ends there.",
    },
  },
  {
    prompt: {
      ko: "`store` 의 이름표에 `Depends: cart | basket` 이라고 적혀 있다. `basket` 이 이미 깔려 있을 때 `apt install store` 는?",
      en: "The label of `store` says `Depends: cart | basket`. `basket` is installed already. What does `apt install store` do?",
    },
    choices: [
      { ko: "앞에 적힌 `cart` 도 깐다", en: "It installs `cart` too, as it is written first" },
      { ko: "`basket` 을 지우고 `cart` 를 깐다", en: "It removes `basket` and installs `cart`" },
      { ko: "`store` 만 깐다", en: "It installs only `store`" },
      { ko: "어느 것인지 묻는다", en: "It asks which one" },
    ],
    answer: 2,
    explanation: {
      ko: "막대는 둘 가운데 하나면 된다는 뜻입니다. 이미 있는 `basket` 으로 채워졌으니 더 깔 것이 없습니다. 앞의 것을 고르는 것은 둘 다 없을 때입니다.",
      en: "The bar means that either one will do. The `basket` you have is enough, so nothing more is needed. The first one is picked only when neither is there.",
    },
  },
  {
    prompt: {
      ko: "작은 이미지를 만들려고 `git` 을 `--no-install-recommends` 로 깔았더니 `https` 주소에서 인증서를 확인하지 못한다. 가장 알맞은 고침은?",
      en: "To keep an image small you install `git` with `--no-install-recommends`, and now it cannot verify certificates at `https` addresses. What is the best fix?",
    },
    choices: [
      {
        ko: "인증서 확인을 끄고 받는다",
        en: "Switch certificate checks off",
      },
      {
        ko: "`git` 을 지웠다가 같은 옵션으로 다시 깐다",
        en: "Remove `git` and install it again with the same option",
      },
      {
        ko: "`Suggests` 에 적힌 것까지 모두 깐다",
        en: "Install everything listed under `Suggests`",
      },
      {
        ko: "`ca-certificates` 를 이름을 대고 함께 깐다",
        en: "Name `ca-certificates` and install it as well",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`git` 의 이름표에서 `ca-certificates` 는 `Recommends` 라 이 옵션을 붙이면 빠집니다. 필요한 것만 골라 이름을 대면 이미지도 작게 남습니다.",
      en: "On the label of `git`, `ca-certificates` is under `Recommends`, so the option leaves it out. Name just what you need, and the image stays small.",
    },
  },
  {
    prompt: {
      ko: "`shop` 은 `cart` 가, `cart` 는 `libcoin1` 이 필요하고 셋 다 새로 깐다. 차리는(configure) 차례는?",
      en: "`shop` needs `cart`, and `cart` needs `libcoin1`. All three are new. In what order are they configured?",
    },
    choices: [
      { ko: "`libcoin1`, `cart`, `shop`", en: "`libcoin1`, `cart`, `shop`" },
      { ko: "`shop`, `cart`, `libcoin1`", en: "`shop`, `cart`, `libcoin1`" },
      { ko: "`cart`, `libcoin1`, `shop`", en: "`cart`, `libcoin1`, `shop`" },
      { ko: "정해진 차례가 없다", en: "There is no fixed order" },
    ],
    answer: 0,
    explanation: {
      ko: "차리는 스크립트는 필요한 것이 이미 차려져 있다고 믿고 돕니다. 그래서 아무것도 기다리지 않는 `libcoin1` 이 먼저이고, 시킨 `shop` 이 마지막입니다.",
      en: "The script that configures a package relies on what it needs being configured already. So `libcoin1`, which waits for nothing, goes first, and `shop` goes last.",
    },
  },
];
