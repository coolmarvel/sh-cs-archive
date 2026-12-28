// "열린 주소법에서 지우기: 그냥 비우면 길이 끊긴다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_DELETE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "여덟 칸에 0번 pear, 4번 kiwi, 6번 fig, 7번 plum 이 있습니다. plum 의 제 칸은 6번이고 나머지는 제 칸에 있습니다. fig 의 칸을 그냥 비우면 찾지 못하게 되는 키는 무엇일까요?",
      en: "Eight cells hold pear in 0, kiwi in 4, fig in 6 and plum in 7. The own cell of plum is 6, and the others are in their own cells. If the cell of fig is simply emptied, which key can no longer be found?",
    },
    choices: [
      { ko: "pear", en: "pear" },
      { ko: "kiwi", en: "kiwi" },
      { ko: "plum", en: "plum" },
      { ko: "하나도 없다", en: "None of them" },
    ],
    answer: 2,
    explanation: {
      ko: "plum 을 찾으면 제 칸인 6번부터 본다. 비어 있으니 거기서 멈추고 없다고 답한다. 제 칸에 있는 키는 첫 칸에서 바로 찾으니 괜찮다.",
      en: "The search for plum starts at its own cell, 6. That is empty, so it stops and says that plum is not there. Keys in their own cells are found at the first look.",
    },
  },
  {
    prompt: {
      ko: "찾다가 지움 표시를 만나면 어떻게 해야 할까요?",
      en: "What should a search do when it meets a deleted mark?",
    },
    choices: [
      { ko: "지나가서 다음 칸을 본다", en: "Pass it and look at the next cell" },
      { ko: "멈추고 없다고 답한다", en: "Stop and say that the key is not there" },
      { ko: "제 칸으로 돌아가 다시 본다", en: "Go back to the key's own cell and start over" },
      { ko: "표시를 지우고 멈춘다", en: "Erase the mark and stop" },
    ],
    answer: 0,
    explanation: {
      ko: "표시는 여기 있던 키가 지워졌을 뿐 뒤에 더 있을 수 있다는 뜻이다. 멈추면 그냥 비운 것과 다를 바 없다.",
      en: "The mark says that a key was deleted here and that there may be more behind it. Stopping would be no better than an emptied cell.",
    },
  },
  {
    prompt: {
      ko: "지움 표시를 남기는 표에서 지우고 넣기를 오래 되풀이했습니다. 키의 수는 그대로인데 없는 키를 찾는 일이 느려졌습니다. 까닭은 무엇일까요?",
      en: "In a table that leaves marks, keys were deleted and added for a long time. The number of keys is the same, but finding out that a key is missing has become slow. Why?",
    },
    choices: [
      { ko: "해시를 계산하는 데 더 오래 걸려서", en: "Calculating the hash takes longer" },
      { ko: "키가 모두 한 칸에 몰려서", en: "All keys are in one cell" },
      { ko: "표가 저절로 작아져서", en: "The table has shrunk by itself" },
      {
        ko: "표시가 쌓여 찾기를 멈출 빈 칸이 드물어져서",
        en: "Marks piled up, and empty cells that stop a search became rare",
      },
    ],
    answer: 3,
    explanation: {
      ko: "없는 키를 찾는 일은 빈 칸을 만나야 끝난다. 표시는 빈 칸이 아니라서 지나가야 한다. 표를 새로 만들면 표시가 사라진다.",
      en: "A search for a missing key only ends at an empty cell. A mark is not empty, so it has to be passed. Making a new table gets rid of the marks.",
    },
  },
  {
    prompt: {
      ko: "3번 칸을 비우고 뒤의 키를 당기려 합니다. 4번 칸의 키는 제 칸에 있어 그대로 두었습니다. 5번 칸에 있는 키의 제 칸도 4번입니다. 어떻게 해야 할까요?",
      en: "Cell 3 was emptied, and later keys should be pulled back. The key in cell 4 is in its own cell, so it stayed. The key in cell 5 also has cell 4 as its own. What should happen to it?",
    },
    choices: [
      { ko: "3번으로 당긴다", en: "It is pulled back into cell 3" },
      { ko: "그대로 둔다", en: "It stays where it is" },
      { ko: "6번으로 민다", en: "It is pushed on to cell 6" },
      { ko: "지움 표시로 바꾼다", en: "It is replaced by a deleted mark" },
    ],
    answer: 1,
    explanation: {
      ko: "찾기는 4번에서 시작한다. 3번은 4번에서 5번으로 오는 길에 없으니, 3번으로 당기면 다시는 만나지 못한다.",
      en: "Its search starts at cell 4. Cell 3 is not on the way from 4 to 5, so a key pulled back into cell 3 would never be met again.",
    },
  },
];
