// "힙 정렬: 꺼낸 값을 비는 끝자리에 놓는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const HEAP_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "작은 것부터 늘어놓는 힙 정렬에는 어떤 힙을 쓸까요?",
      en: "Which heap does heapsort use to put the smallest value first?",
    },
    choices: [
      { ko: "작은 값이 위로 오는 힙", en: "One with small values on top" },
      { ko: "어느 쪽이든 결과가 같다", en: "Either, since the result is the same" },
      { ko: "큰 값이 위로 오는 힙", en: "One with large values on top" },
      { ko: "두 가지를 하나씩", en: "One of each kind" },
    ],
    answer: 2,
    explanation: {
      ko: "힙이 줄 때 비는 칸은 맨 끝이다. 그 자리에는 남은 것 가운데 가장 큰 값이 와야 하니, 큰 값이 늘 맨 위에 있어야 한다.",
      en: "The cell that becomes free is the last one of the heap. The largest of the remaining values belongs there, so the largest has to be at the top.",
    },
  },
  {
    prompt: {
      ko: "큰 값이 위인 힙 7, 6, 5, 4, 1, 2, 3 에서 맨 위와 맨 끝을 막 바꿨고, 내리기는 아직 하지 않았습니다. 배열은 어떤 모양일까요?",
      en: "In the heap 7, 6, 5, 4, 1, 2, 3, with large values on top, the top and the end have just swapped. Nothing has moved down yet. What does the array look like?",
    },
    choices: [
      { ko: "3, 6, 5, 4, 1, 2, 7", en: "3, 6, 5, 4, 1, 2, 7" },
      { ko: "6, 4, 5, 3, 1, 2, 7", en: "6, 4, 5, 3, 1, 2, 7" },
      { ko: "6, 5, 4, 1, 2, 3, 7", en: "6, 5, 4, 1, 2, 3, 7" },
      { ko: "1, 2, 3, 4, 5, 6, 7", en: "1, 2, 3, 4, 5, 6, 7" },
    ],
    answer: 0,
    explanation: {
      ko: "7 이 제자리에 왔고 3 이 맨 위에 있다. 3 을 내리고 나면 둘째 보기의 모양이 된다.",
      en: "The 7 is in its place and the 3 is at the top. After the 3 has moved down, it looks like the second choice.",
    },
  },
  {
    prompt: {
      ko: "힙 정렬이 캐시의 덕을 보기 어려운 까닭은 무엇일까요?",
      en: "Why does the cache help heapsort so little?",
    },
    choices: [
      { ko: "배열을 하나 더 쓰기 때문", en: "It uses a second array" },
      { ko: "같은 값을 두 번씩 적기 때문", en: "It writes every value twice" },
      { ko: "앞에서 뒤로 차례로 훑기 때문", en: "It goes through the array from front to back" },
      {
        ko: "내려갈 때마다 번호가 두 배쯤인 먼 칸으로 가기 때문",
        en: "Each step down goes to a distant cell with about twice the number",
      },
    ],
    answer: 3,
    explanation: {
      ko: "가까운 칸을 이어서 읽어야 캐시의 덕을 본다. 값이 많아질수록 건너뛰는 거리가 길어져 퀵 정렬과의 차이도 벌어졌다.",
      en: "The cache helps when neighboring cells are read one after another. The more values there are, the longer the jumps, and the gap to quicksort grew as well.",
    },
  },
  {
    prompt: {
      ko: "리눅스 커널이 배열을 정렬하는 함수에 힙 정렬을 쓰는 까닭은 무엇일까요?",
      en: "Why does the Linux kernel use heapsort in its function for sorting arrays?",
    },
    choices: [
      { ko: "평균이 가장 빨라서", en: "It is the fastest on average" },
      {
        ko: "가장 나쁠 때도 O(n log n) 이고 메모리를 더 쓰지 않아서",
        en: "It is O(n log n) even at worst and needs no extra memory",
      },
      { ko: "값이 같은 것의 차례를 지켜서", en: "It keeps the order of equal values" },
      { ko: "값을 견주지 않아도 되어서", en: "It does not have to compare values" },
    ],
    answer: 1,
    explanation: {
      ko: "커널 소스는 퀵 정렬이 평균에서는 조금 빠르지만 일부러 O(n²) 으로 만들 수 있고 메모리도 더 든다고 적는다. 힙 정렬은 같은 값의 차례를 지키지 않는다.",
      en: "The kernel source says that quicksort is slightly faster on average but can be driven to O(n²) on purpose and needs extra memory. Heapsort does not keep the order of equal values.",
    },
  },
];
