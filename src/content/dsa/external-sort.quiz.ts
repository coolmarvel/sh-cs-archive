// "메모리보다 큰 줄: 조각내어 정렬하고 앞끼리 합친다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const EXTERNAL_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "메모리 2GB 로 20GB 를 정렬합니다. 메모리에 들어가는 만큼씩 정렬해 적으면 조각이 몇 개 생길까요?",
      en: "20 GB are sorted with 2 GB of memory. As much as fits in memory is sorted and written each time. How many pieces does that make?",
    },
    choices: [
      { ko: "2개", en: "2" },
      { ko: "10개", en: "10" },
      { ko: "20개", en: "20" },
      { ko: "40개", en: "40" },
    ],
    answer: 1,
    explanation: {
      ko: "한 번에 2GB 씩이니 20 / 2 = 10번 읽고 정렬해 적는다.",
      en: "At 2 GB each time, it reads, sorts and writes 20 / 2 = 10 times.",
    },
  },
  {
    prompt: {
      ko: "정렬된 조각들을 합치는 동안 메모리에 꼭 있어야 하는 것은 무엇일까요?",
      en: "What has to be in memory while the sorted pieces are being merged?",
    },
    choices: [
      {
        ko: "조각마다 아직 내보내지 않은 것의 앞부분",
        en: "The front part of what is left of each piece",
      },
      { ko: "가장 큰 조각 하나 전체", en: "The whole of the largest piece" },
      { ko: "모든 조각 전체", en: "All the pieces as a whole" },
      { ko: "이미 내보낸 것 전체", en: "Everything that has already been sent out" },
    ],
    answer: 0,
    explanation: {
      ko: "다음에 나갈 것은 늘 조각들의 맨 앞 가운데 하나다. 뒤에 있는 것은 차례가 올 때 읽으면 된다.",
      en: "The next one to go out is always one of the fronts. What is further back can be read when its turn comes.",
    },
  },
  {
    prompt: {
      ko: "조각 100개를 둘씩 여러 번 합치는 대신 한꺼번에 합칩니다. 무엇이 줄어들까요?",
      en: "100 pieces are merged all at once instead of two at a time in several rounds. What goes down?",
    },
    choices: [
      {
        ko: "처음에 조각을 만드느라 읽는 양",
        en: "The amount read to make the pieces at the start",
      },
      {
        ko: "합치는 동안 한 번에 메모리에 두는 조각의 수",
        en: "The number of pieces kept in memory at a time",
      },
      { ko: "자료 전부를 읽고 적는 횟수", en: "How many times all the data is read and written" },
      { ko: "정렬된 결과의 크기", en: "The size of the sorted result" },
    ],
    answer: 2,
    explanation: {
      ko: "둘씩이면 전부 읽고 적기를 일곱 번 되풀이한다. 한꺼번에 합치면 한 번이다. 대신 메모리에는 백 조각의 앞부분이 함께 있어야 한다.",
      en: "Two at a time, everything is read and written seven times over. All at once, it is just once. In return, the front parts of all hundred pieces have to be in memory together.",
    },
  },
  {
    prompt: {
      ko: "합칠 때 조각마다 한 장씩 읽지 않고 10MB 같은 덩어리로 읽는 까닭은 무엇일까요?",
      en: "When merging, why is each piece read in blocks such as 10 MB and not one card at a time?",
    },
    choices: [
      {
        ko: "한 장씩 읽으면 정렬 결과가 틀려져서",
        en: "Reading one at a time would give a wrong result",
      },
      { ko: "메모리를 덜 쓰려고", en: "To use less memory" },
      { ko: "견주는 횟수를 줄이려고", en: "To make fewer comparisons" },
      {
        ko: "이어진 곳을 한꺼번에 읽어 디스크를 기다리는 일을 줄이려고",
        en: "Reading one long stretch at once means less waiting for the disk",
      },
    ],
    answer: 3,
    explanation: {
      ko: "디스크는 자리를 옮겨 다니며 조금씩 읽을 때 느리다. 덩어리로 읽으면 메모리는 더 쓰지만 옮겨 다니는 일이 준다. 견주는 횟수는 같다.",
      en: "A disk is slow when it reads small bits from many places. Blocks take more memory but mean fewer jumps. The number of comparisons stays the same.",
    },
  },
];
