// "늘리기: 칸을 두 배로 늘려 다시 놓는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_RESIZE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "칸이 8개에서 16개로 늘었습니다. 해시가 45 인 키는 어떻게 될까요?",
      en: "A table grows from 8 cells to 16. What happens to a key with the hash 45?",
    },
    choices: [
      { ko: "5번에 그대로 있다", en: "It stays in cell 5" },
      { ko: "5번에서 13번으로 간다", en: "It moves from cell 5 to cell 13" },
      { ko: "5번에서 10번으로 간다", en: "It moves from cell 5 to cell 10" },
      { ko: "5번에서 6번으로 간다", en: "It moves from cell 5 to cell 6" },
    ],
    answer: 1,
    explanation: {
      ko: "45 는 8 x 5 + 5 이고 16 x 2 + 13 이다. 8 로 나눈 몫 5 가 홀수라서 여덟 칸 뒤로 간다.",
      en: "45 is 8 x 5 + 5, and it is 16 x 2 + 13. The quotient 5 is odd, so the key moves eight cells further.",
    },
  },
  {
    prompt: {
      ko: "칸만 늘리고 든 키를 그대로 두면 어떻게 될까요?",
      en: "What if the table gets more cells, but the keys stay where they are?",
    },
    choices: [
      { ko: "빈 칸이 모자라 새 키를 넣지 못한다", en: "New keys no longer find a free cell" },
      { ko: "사슬이 길어져 조금 느려질 뿐이다", en: "Chains get longer, so it is a bit slower" },
      {
        ko: "새 계산이 다른 칸을 가리켜 못 찾는 키가 생긴다",
        en: "The new calculation points elsewhere, and some keys are not found",
      },
      { ko: "값은 남고 키만 사라진다", en: "The values stay, but the keys disappear" },
    ],
    answer: 2,
    explanation: {
      ko: "해시가 40 인 키는 0번 칸에 있는데, 16 으로 나누면 8번 칸을 보게 된다. 표에 있는데도 없다고 답한다.",
      en: "A key with the hash 40 sits in cell 0, but dividing by 16 leads to cell 8. The answer would be that it is not there, although it is.",
    },
  },
  {
    prompt: {
      ko: "키를 천만 개 넣습니다. 칸을 두 배가 아니라 늘 1,000개씩만 늘리면 어떻게 될까요?",
      en: "Ten million keys go in. What if the table always grew by 1,000 cells instead of doubling?",
    },
    choices: [
      {
        ko: "키가 많아질수록 넣기 하나의 평균 몫이 계속 커진다",
        en: "The average share of an insertion keeps rising as keys are added",
      },
      {
        ko: "두 배로 늘릴 때와 평균 몫이 같다",
        en: "The average share is the same as with doubling",
      },
      {
        ko: "늘리는 횟수가 두 배로 늘릴 때보다 준다",
        en: "The table grows fewer times than with doubling",
      },
      { ko: "든 키를 다시 놓지 않아도 된다", en: "The keys no longer have to be placed again" },
    ],
    answer: 0,
    explanation: {
      ko: "천 칸이 찰 때마다 든 키를 모두 옮기니, 키가 많을수록 한 번에 옮기는 양이 는다. 두 배씩 늘리면 드물게 늘려서 하나의 몫이 두 번을 넘지 않는다.",
      en: "Every thousand cells, all keys move, and there are more of them each time. With doubling it happens less and less often, so the share of each key never goes above two moves.",
    },
  },
  {
    prompt: {
      ko: "조금씩 옮기는 중에 키를 찾습니다. 옛 칸을 아직 옮기지 않았는데 그 칸에 키가 없습니다. 어떻게 해야 할까요?",
      en: "A table is moving bit by bit, and we look for a key. Its old cell has not been moved yet, and the key is not in it. What now?",
    },
    choices: [
      { ko: "없는 키라고 답한다", en: "Answer that the key is not there" },
      { ko: "옛 표의 나머지 칸을 모두 본다", en: "Check all other cells of the old table" },
      { ko: "모두 옮길 때까지 기다린다", en: "Wait until everything has been moved" },
      { ko: "새 표에서도 찾아본다", en: "Look in the new table as well" },
    ],
    answer: 3,
    explanation: {
      ko: "옮기기 시작한 뒤에 넣은 키는 바로 새 표에 들어간다. 그래서 옛 칸에 없으면 새 표까지 봐야 없다고 말할 수 있다.",
      en: "Keys added after the move began go straight into the new table. So if a key is not in its old cell, only a look in the new table can settle it.",
    },
  },
];
