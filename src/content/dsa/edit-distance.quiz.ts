// "편집 거리: 두 낱말이 얼마나 다른가" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const EDIT_DISTANCE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "COLD 를 CLOUD 로 고치는 편집 거리는 얼마일까요?",
      en: "What is the edit distance from COLD to CLOUD?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
    ],
    answer: 1,
    explanation: {
      ko: "C 다음에 L 을 넣으면 CLOLD, 뒤의 L 을 U 로 바꾸면 CLOUD 다. 한 번에 되려면 글자 하나만 넣어서 되어야 하는데 그런 자리는 없다.",
      en: "Insert an L after the C to get CLOLD, then replace the second L with a U. One edit would have to be a single insertion, and no single one works.",
    },
  },
  {
    prompt: {
      ko: "끝 글자가 서로 다른 칸을 채웁니다. 왼쪽 위 칸은 3, 위 칸은 2, 왼쪽 칸은 4 입니다. 무엇을 적을까요?",
      en: "We fill a cell whose last letters differ. The upper left holds a 3, the cell above a 2 and the cell to the left a 4. What do we write?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
    ],
    answer: 2,
    explanation: {
      ko: "셋 가운데 가장 작은 2 에 1 을 더한다. 위 칸에서 왔으니 왼쪽 글의 끝 글자를 지운 것이다.",
      en: "We take the least of the three, 2, and add 1. It came from above, so the last letter of the text on the left was deleted.",
    },
  },
  {
    prompt: {
      ko: "장면처럼 왼쪽 글을 위쪽 글로 고치는 표입니다. 거꾸로 읽다가 바로 위 칸으로 갔다면 무엇을 한 것일까요?",
      en: "As in the scene, the table turns the text on the left into the one on top. Reading backwards, we moved to the cell just above. What does that stand for?",
    },
    choices: [
      { ko: "글자를 넣었다", en: "A letter was inserted" },
      { ko: "글자를 바꿨다", en: "A letter was replaced" },
      { ko: "글자를 그대로 두었다", en: "A letter was kept" },
      { ko: "글자를 지웠다", en: "A letter was deleted" },
    ],
    answer: 3,
    explanation: {
      ko: "위로 가면 왼쪽 글의 글자만 하나 줄고 위쪽 글은 그대로다. 그 글자를 지웠다는 뜻이다.",
      en: "Moving up, the text on the left loses one letter while the one on top stays the same. So that letter was deleted.",
    },
  },
  {
    prompt: {
      ko: "다섯 글자 낱말과 아홉 글자 낱말이 있습니다. 두 낱말의 편집 거리가 될 수 없는 것은 어느 것일까요?",
      en: "One word has five letters, the other nine. Which of these cannot be their edit distance?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "6", en: "6" },
      { ko: "9", en: "9" },
    ],
    answer: 0,
    explanation: {
      ko: "한 번에 글자 수는 하나까지만 달라지니, 다섯을 아홉으로 만들려면 적어도 네 번 넣어야 한다. 다섯을 모두 바꾸고 넷을 넣으면 9 번이라 그보다 많을 일도 없다.",
      en: "One edit changes the number of letters by at most one, so getting from five to nine takes at least four insertions. Replacing all five and inserting four makes 9, so it is never more than that.",
    },
  },
];
