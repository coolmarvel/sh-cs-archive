// "저장소가 여럿이면 어느 판이 뽑히나: 점수와 후보" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CANDIDATE_VERSION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "아직 깔리지 않은 `shop` 이 `stable` 에 1.0(500점), `stable-updates` 에 1.5(500점), `stable-backports` 에 3.0(100점)으로 있다. `apt install shop` 이 까는 판은?",
      en: "`shop` is not installed. `stable` has 1.0 (score 500), `stable-updates` has 1.5 (500) and `stable-backports` has 3.0 (100). Which version does `apt install shop` install?",
    },
    choices: [
      { ko: "1.0", en: "1.0" },
      { ko: "1.5", en: "1.5" },
      { ko: "3.0", en: "3.0" },
      { ko: "어느 것인지 묻는다", en: "It asks which one" },
    ],
    answer: 1,
    explanation: {
      ko: "점수를 먼저 봅니다. 500 을 받은 1.0 과 1.5 만 남고, 그 가운데 높은 1.5 가 뽑힙니다. 3.0 을 깔려면 `-t stable-backports` 로 직접 댑니다.",
      en: "The score comes first. Only 1.0 and 1.5, both with 500, remain, and the higher one wins. For 3.0 you have to name `-t stable-backports`.",
    },
  },
  {
    prompt: {
      ko: "백포트의 `shop` 3.0(100점)을 깔아 두었다. 보통 저장소에는 1.5(500점)가 있다. `apt upgrade` 를 하면?",
      en: "You installed `shop` 3.0 from backports (score 100). The ordinary repository has 1.5 (score 500). What does `apt upgrade` do?",
    },
    choices: [
      { ko: "점수가 높은 1.5 로 내린다", en: "It goes down to 1.5, which has the higher score" },
      { ko: "3.0 을 지운다", en: "It removes 3.0" },
      { ko: "답이 없다고 하고 멈춘다", en: "It finds no answer and stops" },
      { ko: "3.0 을 그대로 둔다", en: "It leaves 3.0 as it is" },
    ],
    answer: 3,
    explanation: {
      ko: "깔린 것보다 낮은 판은 점수가 1000 에 이르지 않으면 먼저 빠집니다. 백포트에 3.1 이 나오면 그때 3.1 로 올라갑니다.",
      en: "Versions lower than the installed one are out first, unless their score reaches 1000. When backports gets 3.1, the package moves up to that.",
    },
  },
  {
    prompt: {
      ko: "편집기를 깔려고 남의 저장소를 더했더니, 다음 `apt upgrade` 때 우분투의 `shop` 까지 그쪽 판으로 바뀌었다. 까닭은?",
      en: "You added a repository to get an editor, and at the next `apt upgrade` even Ubuntu's `shop` changed to the version from there. Why?",
    },
    choices: [
      {
        ko: "점수가 똑같이 500 이라 판이 더 높은 쪽이 뽑혔다",
        en: "Both have a score of 500, so the higher version was picked",
      },
      { ko: "나중에 더한 저장소가 늘 이긴다", en: "The repository added last always wins" },
      { ko: "우분투의 열쇠가 지워졌다", en: "Ubuntu's key was deleted" },
      { ko: "편집기가 `shop` 을 필요로 한다", en: "The editor needs `shop`" },
    ],
    answer: 0,
    explanation: {
      ko: "`apt` 는 어느 저장소가 우분투의 것인지 가리지 않습니다. `/etc/apt/preferences.d/` 에 그 저장소의 점수를 100 으로 적어 두면, 같은 이름은 우분투의 것이 뽑힙니다.",
      en: "`apt` does not care which repository belongs to Ubuntu. Write a score of 100 for that one in `/etc/apt/preferences.d/`, and for equal names Ubuntu's version is picked.",
    },
  },
  {
    prompt: {
      ko: "점수를 1000 이상으로 적는 것은 언제 쓰나?",
      en: "When do you write a score of 1000 or more?",
    },
    choices: [
      { ko: "보안 판을 먼저 받게 할 때", en: "To get security updates first" },
      { ko: "저장소의 서명 확인을 건너뛸 때", en: "To skip checking the signature" },
      {
        ko: "깔린 것이 더 높아도 그보다 낮은 판으로 내려야 할 때",
        en: "When you have to go down to a version lower than the installed one",
      },
      { ko: "그 판이 절대 뽑히지 않게 할 때", en: "To make sure that version is never picked" },
    ],
    answer: 2,
    explanation: {
      ko: "저절로 내리게 하려면 1000 이상이어야 합니다. 새 판이 자료의 꼴을 이미 바꿨을 수 있으니, 내리기 전에 자료를 따로 떠 둡니다. 뽑히지 않게 하려면 음수를 적습니다.",
      en: "For `apt` to go down by itself, the score has to be 1000 or more. The new version may have changed the form of its data already, so make a copy first. To keep a version from ever being picked, write a number below 0.",
    },
  },
];
