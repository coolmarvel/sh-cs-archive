// "열린 주소법: 사슬 없이 다음 칸을 본다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const OPEN_ADDRESSING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "바로 다음 칸을 보는 표입니다. 여덟 칸 가운데 0번, 4번, 6번, 7번이 찼습니다. 해시가 30 인 키를 넣으면 몇 번 칸에 들어갈까요?",
      en: "This table looks at the very next cell. Of its eight cells, numbers 0, 4, 6 and 7 are taken. Into which cell does a key with the hash 30 go?",
    },
    choices: [
      { ko: "5번", en: "Cell 5" },
      { ko: "2번", en: "Cell 2" },
      { ko: "3번", en: "Cell 3" },
      { ko: "1번", en: "Cell 1" },
    ],
    answer: 3,
    explanation: {
      ko: "30 을 8 로 나눈 나머지는 6 이다. 6번과 7번이 찼고, 끝 다음인 0번도 찼으니 1번에 들어간다. 뒤로 돌아가 5번을 보지는 않는다.",
      en: "Dividing 30 by 8 leaves 6. Cells 6 and 7 are taken, and so is cell 0, which comes after the end. So it goes into cell 1. The search never goes back to cell 5.",
    },
  },
  {
    prompt: {
      ko: "지운 적이 없는 표에서 빈 칸을 만나면 찾기를 멈춰도 됩니다. 까닭은 무엇일까요?",
      en: "In a table where nothing was ever deleted, a search may stop at an empty cell. Why?",
    },
    choices: [
      {
        ko: "그 키를 넣었다면 그 칸이나 그 앞에 들어갔을 테니까",
        en: "If the key had been put in, it would be there or earlier on the path",
      },
      { ko: "빈 칸 뒤에는 키가 하나도 없으니까", en: "There are no keys behind an empty cell" },
      { ko: "빈 칸은 표에 하나뿐이니까", en: "There is just one empty cell in the table" },
      { ko: "키가 작은 것부터 놓여 있으니까", en: "The keys are laid out from small to large" },
    ],
    answer: 0,
    explanation: {
      ko: "넣을 때도 제 칸부터 같은 길을 가다가 첫 빈 칸에 넣는다. 빈 칸 뒤에도 키는 있지만, 다른 길로 들어간 키들이다.",
      en: "Putting in takes the same path from the key's own cell and uses the first free cell. There may be keys behind it, but they came by other paths.",
    },
  },
  {
    prompt: {
      ko: "바로 다음 칸을 보는 표의 찬 정도가 0.5 에서 0.9 로 올랐습니다. 없는 키 하나를 찾으며 보는 칸은 평균 어떻게 될까요?",
      en: "In a table that looks at the very next cell, the load factor goes up from 0.5 to 0.9. What happens to the average number of cells looked at for a missing key?",
    },
    choices: [
      { ko: "두 배쯤 된다", en: "It about doubles" },
      { ko: "그대로다", en: "It stays the same" },
      { ko: "스무 배쯤 된다", en: "It becomes about twenty times as large" },
      { ko: "네 배쯤 된다", en: "It becomes about four times as large" },
    ],
    answer: 2,
    explanation: {
      ko: "2.5칸에서 50칸으로 는다. 찬 칸이 많아지면 뭉치가 서로 이어져 급하게 길어진다. 그래서 빈 칸을 넉넉히 남겨 둔다.",
      en: "It goes from 2.5 cells to about 50. As more cells fill up, clusters join and get long quickly. That is why plenty of cells are left empty.",
    },
  },
  {
    prompt: {
      ko: "다음 칸 보기는 사슬보다 더 많은 칸을 보고도 빠를 때가 많습니다. 까닭은 무엇일까요?",
      en: "Looking at the next cell often beats a chain even though it looks at more places. Why?",
    },
    choices: [
      { ko: "키를 견주지 않아도 되어서", en: "The keys do not have to be compared" },
      {
        ko: "붙어 있는 칸은 캐시에 함께 와 있어서",
        en: "Cells side by side come into the cache together",
      },
      { ko: "해시를 계산하지 않아도 되어서", en: "The hash does not have to be calculated" },
      { ko: "충돌이 생기지 않아서", en: "There are no collisions" },
    ],
    answer: 1,
    explanation: {
      ko: "메모리는 한 칸이 아니라 한 줄씩 읽혀 온다. 바로 다음 칸은 대개 그 줄에 들어 있다. 사슬의 다음 노드는 먼 곳에 있어 다시 읽어 와야 할 때가 많다.",
      en: "Memory is read a whole line at a time, not cell by cell. The next cell is mostly on the same line. The next node of a chain is often far away and has to be fetched separately.",
    },
  },
];
