// "답으로 이진 탐색" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-007)
import type { QuizQuestion } from "@/lib/quiz";

export const SEARCH_ON_THE_ANSWER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "배열이 없어도 이진 탐색을 쓸 수 있는 조건은?",
      en: "When can binary search be used even without an array?",
    },
    choices: [
      {
        ko: "답이 안 됨에서 됨으로 한 번만 바뀔 때",
        en: "When the answer changes from no to yes only once",
      },
      { ko: "후보가 백 개보다 적을 때", en: "When there are fewer than a hundred candidates" },
      {
        ko: "후보의 수가 2의 거듭제곱일 때",
        en: "When the number of candidates is a power of two",
      },
      { ko: "되는 값이 하나뿐일 때", en: "When exactly one value works" },
    ],
    answer: 0,
    explanation: {
      ko: "그래야 하나를 해 보고 한쪽을 통째로 버릴 수 있다. 되는 값은 여럿이어도 된다.",
      en: "Only then does one try settle a whole side. It does not matter how many values work.",
    },
  },
  {
    prompt: {
      ko: "판이 200개이고, 한번 고장 난 뒤로는 마지막 판까지 고장입니다. 처음 고장 난 판을 반씩 버리며 찾으면 많아야 몇 판을 돌려 볼까요?",
      en: "There are 200 versions. Once one is broken, all later ones up to the last are broken too. If every run halves the candidates, how many runs does it take at most to find the first broken one?",
    },
    choices: [
      { ko: "100개", en: "100" },
      { ko: "199개", en: "199" },
      { ko: "8개", en: "8" },
      { ko: "20개", en: "20" },
    ],
    answer: 2,
    explanation: {
      ko: "후보가 200, 100, 50, 25, 13, 7, 4, 2, 1 로 줄어든다. 여덟 번이면 하나가 남는다.",
      en: "The candidates shrink from 200 to 100, 50, 25, 13, 7, 4, 2 and 1. After eight tries, one is left.",
    },
  },
  {
    prompt: {
      ko: "트럭 장면에서 5 를 싣는 트럭이 안 되는 것을 알았습니다. 그다음에 할 일은?",
      en: "In the truck scene, room for 5 turns out to be too small. What comes next?",
    },
    choices: [
      { ko: "4 를 해 본다", en: "Try 4" },
      { ko: "5 를 한 번 더 해 본다", en: "Try 5 again" },
      { ko: "답이 없다고 한다", en: "Say that there is no answer" },
      {
        ko: "5 이하를 모두 버리고 더 큰 쪽을 본다",
        en: "Drop 5 and everything below, and go on with the larger ones",
      },
    ],
    answer: 3,
    explanation: {
      ko: "작은 트럭은 큰 트럭보다 빨리 끝낼 수 없다. 5 가 안 되면 그보다 작은 것도 안 된다.",
      en: "A smaller truck is never done sooner than a larger one. If 5 does not work, nothing below it does.",
    },
  },
  {
    prompt: {
      ko: "같은 판을 돌려도 어떤 때는 멀쩡하고 어떤 때는 고장입니다. 이진 탐색을 하면?",
      en: "The same version sometimes runs fine and sometimes fails. What happens with a binary search?",
    },
    choices: [
      { ko: "오래 걸리지만 답은 맞는다", en: "It takes longer, but the answer is right" },
      {
        ko: "답이 있는 절반을 버려 엉뚱한 판을 짚을 수 있다",
        en: "It may drop the half with the answer and name the wrong version",
      },
      { ko: "오류를 내고 멈춘다", en: "It stops with an error" },
      { ko: "고장 난 판을 모두 찾아 준다", en: "It finds all broken versions" },
    ],
    answer: 1,
    explanation: {
      ko: "한 번의 결과만 믿고 절반을 버리기 때문이다. 한 판을 여러 번 돌려 보고 정하는 편이 낫다.",
      en: "It trusts a single result when it drops a half. It is better to run each version several times before deciding.",
    },
  },
];
