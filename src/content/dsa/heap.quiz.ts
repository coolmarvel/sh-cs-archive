// 힙과 우선순위 큐 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HEAP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자바의 PriorityQueue 처럼 인덱스를 0 부터 매긴 배열 힙에서, 인덱스 9 에 있는 노드의 부모는 몇 번 인덱스인가?",
      en: "In an array heap indexed from 0, as in Java's PriorityQueue, what is the index of the parent of the node at index 9?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
      { ko: "8", en: "8" },
    ],
    answer: 1,
    explanation: {
      ko: "0 부터 매기면 부모는 (k - 1) / 2 를 정수로 나눈 값: (9 - 1) / 2 = 4. 확인: 인덱스 4 의 자식은 2 x 4 + 1 = 9 와 2 x 4 + 2 = 10. 1 부터 매기는 책에서는 같은 노드가 인덱스 10 이고 부모가 10 / 2 = 5 인데, 0 부터로 되돌리면 다시 4 다. 5 는 이 되돌리기를 잊은 값이다.",
      en: "Indexed from 0, the parent is (k - 1) / 2 in integer division: (9 - 1) / 2 = 4. Check: the children of index 4 are 2 x 4 + 1 = 9 and 2 x 4 + 2 = 10. A 1-based book numbers the same node 10, with parent 10 / 2 = 5, which converts back to 4 when counting from 0. 5 is what you get if you forget that conversion.",
    },
  },
  {
    prompt: {
      ko: "다음 배열 가운데 최소 힙이 아닌 것은? (인덱스는 0 부터)",
      en: "Which of these arrays is NOT a min-heap? (indices start at 0)",
    },
    choices: [
      { ko: "[1, 3, 2, 7, 4, 5]", en: "[1, 3, 2, 7, 4, 5]" },
      { ko: "[1, 2, 3, 4, 5, 6]", en: "[1, 2, 3, 4, 5, 6]" },
      { ko: "[1, 3, 2, 2, 4, 5]", en: "[1, 3, 2, 2, 4, 5]" },
      { ko: "[2, 2, 2, 2, 2, 2]", en: "[2, 2, 2, 2, 2, 2]" },
    ],
    answer: 2,
    explanation: {
      ko: "[1, 3, 2, 2, 4, 5] 에서 인덱스 3 의 값 2 는 부모인 인덱스 1 의 값 3 보다 작아 힙 조건이 깨진다. [1, 3, 2, 7, 4, 5] 는 정렬되어 있지 않지만 부모가 언제나 자식보다 작거나 같아 최소 힙이다(형제끼리는 순서가 없다). 정렬된 배열은 언제나 최소 힙이고, 모두 같은 값이어도 작거나 같다는 조건을 만족한다.",
      en: "In [1, 3, 2, 2, 4, 5] the value 2 at index 3 is smaller than its parent, the 3 at index 1, which breaks the heap property. [1, 3, 2, 7, 4, 5] is not sorted, yet every parent is less than or equal to its children, so it is a min-heap (siblings have no order). A sorted array is always a min-heap, and all-equal values satisfy 'less than or equal' too.",
    },
  },
  {
    prompt: {
      ko: "최소 힙 [1, 3, 2, 7, 4, 5] 에 0 을 넣으면(offer) 배열은 어떻게 되나?",
      en: "Inserting (offer) 0 into the min-heap [1, 3, 2, 7, 4, 5] leaves which array?",
    },
    choices: [
      { ko: "[0, 1, 2, 3, 4, 5, 7]", en: "[0, 1, 2, 3, 4, 5, 7]" },
      { ko: "[1, 3, 0, 7, 4, 5, 2]", en: "[1, 3, 0, 7, 4, 5, 2]" },
      { ko: "[0, 3, 1, 7, 4, 5, 2]", en: "[0, 3, 1, 7, 4, 5, 2]" },
      { ko: "[0, 3, 2, 7, 4, 5, 1]", en: "[0, 3, 2, 7, 4, 5, 1]" },
    ],
    answer: 2,
    explanation: {
      ko: "0 은 인덱스 6 에 붙고, 부모인 인덱스 2 의 값 2 보다 작아 바꾼다: [1, 3, 0, 7, 4, 5, 2]. 다시 부모인 인덱스 0 의 값 1 보다 작아 바꾼다: [0, 3, 1, 7, 4, 5, 2]. 두 번째 보기는 한 번만 바꾸고 멈춘 상태이고, 첫 보기처럼 정렬까지 하지는 않는다.",
      en: "The 0 is appended at index 6 and is smaller than its parent, the 2 at index 2, so they swap: [1, 3, 0, 7, 4, 5, 2]. It is smaller than its next parent, the 1 at index 0, so they swap again: [0, 3, 1, 7, 4, 5, 2]. The second choice stops after one swap, and a heap never sorts the whole array as the first choice does.",
    },
  },
  {
    prompt: {
      ko: "최소 힙 [1, 3, 2, 7, 4, 5, 6] 에서 가장 작은 것을 꺼내면(poll) 남는 배열은?",
      en: "Removing the minimum (poll) from the min-heap [1, 3, 2, 7, 4, 5, 6] leaves which array?",
    },
    choices: [
      { ko: "[2, 3, 5, 7, 4, 6]", en: "[2, 3, 5, 7, 4, 6]" },
      { ko: "[3, 6, 2, 7, 4, 5]", en: "[3, 6, 2, 7, 4, 5]" },
      { ko: "[2, 3, 6, 7, 4, 5]", en: "[2, 3, 6, 7, 4, 5]" },
      { ko: "[3, 2, 5, 7, 4, 6]", en: "[3, 2, 5, 7, 4, 6]" },
    ],
    answer: 0,
    explanation: {
      ko: "1 을 돌려주고 마지막 원소 6 을 뿌리로 옮긴다. 두 자식 3 과 2 가운데 더 작은 2 와 바꾸고, 인덱스 2 로 내려간 6 은 하나뿐인 자식 5 와 다시 바꾼다. [2, 3, 6, 7, 4, 5] 는 한 번만 내리고 멈춘 상태라 6 이 자식 5 보다 크다. 더 큰 자식 3 과 바꾸면 3 이 자식 2 보다 커져 힙이 깨진다.",
      en: "Return 1 and move the last element 6 to the root. Swap it with the smaller of its two children 3 and 2, then the 6, now at index 2, swaps again with its only child 5. [2, 3, 6, 7, 4, 5] stops after one level, leaving 6 above its child 5. Swapping with the larger child 3 would put 3 above the smaller child 2 and break the heap.",
    },
  },
  {
    prompt: {
      ko: "원소 n 개가 든 배열을 힙으로 만든다. 마지막 부모부터 뿌리까지 거꾸로 가며 아래로 내리기를 하면(heapify) 걸리는 시간은?",
      en: "Turning an array of n elements into a heap by sifting down from the last parent back to the root (heapify) takes how long?",
    },
    choices: [
      { ko: "O(log n)", en: "O(log n)" },
      { ko: "O(n)", en: "O(n)" },
      { ko: "O(n log n)", en: "O(n log n)" },
      { ko: "O(n^2)", en: "O(n^2)" },
    ],
    answer: 1,
    explanation: {
      ko: "노드의 절반쯤은 잎이라 일이 없고, 4 분의 1 은 많아야 한 층, 8 분의 1 은 많아야 두 층을 내려가므로 바꾸기의 합이 n 을 넘지 않는다. O(n log n) 은 빈 힙에 하나씩 넣을 때의 최악이다. 원소 7 개짜리 [9, 4, 7, 1, 8, 2, 6] 은 바꾸기 4 번으로 [1, 4, 2, 9, 8, 7, 6] 이 된다.",
      en: "About half the nodes are leaves and do nothing, a quarter sink at most one level and an eighth at most two, so the swaps add up to no more than n. O(n log n) is the worst case of inserting one by one into an empty heap. The 7-element [9, 4, 7, 1, 8, 2, 6] becomes [1, 4, 2, 9, 8, 7, 6] in 4 swaps.",
    },
  },
  {
    prompt: {
      ko: "자바 PriorityQueue 에 대해 맞는 것은?",
      en: "Which statement about Java's PriorityQueue is true?",
    },
    choices: [
      {
        ko: "반복자와 toString 은 작은 것부터 차례로 보여 준다",
        en: "The iterator and toString show the elements from smallest to largest",
      },
      {
        ko: "우선순위가 같으면 먼저 넣은 것이 먼저 나온다",
        en: "Among equal priorities, the one inserted first comes out first",
      },
      {
        ko: "remove(Object) 와 contains 는 O(log n) 이다",
        en: "remove(Object) and contains are O(log n)",
      },
      {
        ko: "offer 와 poll 은 O(log n), peek 은 상수 시간이다",
        en: "offer and poll are O(log n), and peek is constant time",
      },
    ],
    answer: 3,
    explanation: {
      ko: "자바 문서의 구현 메모 그대로다. 반복자는 순서를 보장하지 않고 OpenJDK 에서는 힙 배열 순서로 돈다. 같은 값끼리는 임의로 고르니 먼저 넣은 순서를 지키려면 일련번호를 두 번째 기준으로 넣는다. remove(Object) 와 contains 는 형제끼리 순서가 없어 다 훑어야 하므로 선형이다.",
      en: "This is the implementation note in the Java documentation. The iterator guarantees no order, and in OpenJDK it walks the heap array. Ties are broken arbitrarily, so keeping arrival order needs a sequence number as a second key. remove(Object) and contains are linear, because siblings have no order and everything must be scanned.",
    },
  },
];
