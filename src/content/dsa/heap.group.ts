// 자료구조의 "힙과 우선순위 큐" 묶음 (plans/0005, plans/0006).
// 큰 레슨 heap 을 언어 없는 작은 레슨 여덟 편으로 나눴다. 묶음 이름이 옛 레슨과 같아 옛 주소가 그대로 이 묶음 쪽이다(ADR-0016).
import { group, lesson, type GroupEntry } from "../catalog-model";

export const HEAP_GROUP: GroupEntry = group(
  "heap",
  { ko: "힙과 우선순위 큐", en: "Heaps and priority queues" },
  {
    ko: "급한 것부터 꺼내는 줄과 그것을 만드는 힙: 배열에 담은 나무, 넣기와 꺼내기, 한꺼번에 만들기, 힙 정렬, 가장 큰 k 개, 순위가 바뀔 때",
    en: "A line where the most urgent goes first, and the heap behind it: a tree in an array, adding and taking out, building all at once, heapsort, the largest k, and changing a priority",
  },
  [
    lesson({
      slug: "priority-queue",
      title: {
        ko: "우선순위 큐: 급한 것부터 꺼내는 줄",
        en: "Priority queues: a line where the most urgent goes first",
      },
      summary: {
        ko: "온 차례가 아니라 순위대로 꺼내기, 정렬해 두는 방법과 아무렇게나 두는 방법의 약점, 순위가 같을 때의 차례, 급하지 않은 것이 계속 밀리는 일, 쓰이는 곳",
        en: "Taking out by rank instead of arrival, what is wrong with keeping everything sorted or in a jumble, the order of equal priorities, items that are put off again and again, and where it is used",
      },
      keywords: {
        ko: [
          "우선순위 큐",
          "우선순위 대기열",
          "priority queue",
          "순위",
          "급한 일",
          "같은 순위",
          "굶주림",
          "에이징",
          "사건 시뮬레이션",
        ],
        en: [
          "priority queue",
          "priority",
          "most urgent first",
          "tie-breaking",
          "starvation",
          "aging",
          "event simulation",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "heap-in-an-array",
      title: { ko: "힙: 배열 하나에 담은 나무", en: "Heaps: a tree inside an array" },
      summary: {
        ko: "빈틈없이 채운 나무를 배열에 적고 번호로 부모와 자식 찾기, 부모가 자식보다 크지 않다는 규칙 하나, 가장 작은 값이 늘 맨 위인 까닭, 정렬된 배열과 이진 탐색 트리와 다른 점",
        en: "Writing a tree without gaps into an array and finding parents and children by number, the one rule that no parent is larger than its children, why the smallest is always at the top, and how it differs from a sorted array and a binary search tree",
      },
      keywords: {
        ko: [
          "힙",
          "이진 힙",
          "최소 힙",
          "최대 힙",
          "완전 이진 트리",
          "힙 조건",
          "힙 속성",
          "부모 번호",
          "자식 번호",
          "2i + 1",
        ],
        en: [
          "heap",
          "binary heap",
          "min-heap",
          "max-heap",
          "complete binary tree",
          "heap property",
          "parent index",
          "child index",
          "2i + 1",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "heap-push",
      title: {
        ko: "힙에 넣기: 맨 끝에 붙이고 위로 올린다",
        en: "Adding to a heap: at the end, then up",
      },
      summary: {
        ko: "새 값을 맨 끝에 붙이는 까닭, 부모와만 견주며 올라가기, 바꿔도 옆 자식은 괜찮은 까닭, 많아야 몇 번이고 평균 몇 번인지 세어 보기",
        en: "Why a new value goes to the end, moving up while comparing only with the parent, why the child next to it stays fine, and counting the comparisons at worst and on average",
      },
      keywords: {
        ko: ["힙에 넣기", "힙 삽입", "위로 올리기", "sift up", "swim", "bubble up", "O(log n)"],
        en: ["heap insert", "heap push", "sift up", "swim", "bubble up", "O(log n)"],
      },
      status: "published",
    }),
    lesson({
      slug: "heap-pop",
      title: {
        ko: "힙에서 꺼내기: 맨 끝을 맨 위로 옮기고 내린다",
        en: "Taking from a heap: the last one goes on top, then down",
      },
      summary: {
        ko: "빈자리를 맨 끝의 값으로 메우는 까닭, 작은 자식과 바꾸며 내려가기, 큰 자식과 바꾸면 깨지는 것, 넣기보다 많이 견주는 까닭, 만들 때 놓치기 쉬운 곳",
        en: "Why the last value fills the gap, moving down by swapping with the smaller child, what breaks with the larger one, why it needs more comparisons than adding, and what is easy to miss when you build one",
      },
      keywords: {
        ko: [
          "힙에서 꺼내기",
          "힙 삭제",
          "최솟값 꺼내기",
          "아래로 내리기",
          "sift down",
          "sink",
          "bubble down",
          "O(log n)",
        ],
        en: [
          "heap extract",
          "heap pop",
          "delete min",
          "extract min",
          "sift down",
          "sink",
          "O(log n)",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "heapify",
      title: {
        ko: "한꺼번에 힙 만들기: 아래에서부터 내리면 O(n)",
        en: "Building a heap all at once: from the bottom it is O(n)",
      },
      summary: {
        ko: "자식이 없는 칸은 손댈 것이 없는 까닭, 자식이 있는 마지막 칸부터 거꾸로 내리기, 위에서부터 하면 틀리는 까닭, O(n) 이 되는 까닭과 옮긴 횟수 세어 보기",
        en: "Why cells without children need no work, going backwards from the last cell with children, why it goes wrong from the top, and why it is O(n), with the moves counted",
      },
      keywords: {
        ko: [
          "힙 만들기",
          "힙 생성",
          "heapify",
          "build heap",
          "bottom-up",
          "아래에서 위로",
          "선형 시간",
          "O(n)",
        ],
        en: ["heapify", "build heap", "heap construction", "bottom-up", "linear time", "O(n)"],
      },
      status: "published",
    }),
    lesson({
      slug: "heap-sort",
      title: {
        ko: "힙 정렬: 꺼낸 값을 비는 끝자리에 놓는다",
        en: "Heapsort: each value goes into the place that becomes free",
      },
      summary: {
        ko: "배열 하나 안에서 정렬하기, 큰 값이 위인 힙을 쓰는 까닭, 퀵 정렬과 병합 정렬과 잰 시간, 느린데도 커널이 쓰는 까닭, 값이 같은 것의 차례가 뒤집히는 일",
        en: "Sorting inside a single array, why the heap has large values on top, times measured against quicksort and merge sort, why a kernel uses it although it is slower, and how equal values lose their order",
      },
      keywords: {
        ko: [
          "힙 정렬",
          "heapsort",
          "heap sort",
          "제자리 정렬",
          "안정 정렬",
          "퀵 정렬",
          "병합 정렬",
          "인트로 정렬",
          "introsort",
        ],
        en: [
          "heapsort",
          "heap sort",
          "in-place sort",
          "stable sort",
          "quicksort",
          "merge sort",
          "introsort",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "top-k",
      title: {
        ko: "가장 큰 k 개: 문지기 하나로 지킨다",
        en: "The largest k: one gatekeeper is enough",
      },
      summary: {
        ko: "크기를 묶은 힙으로 가장 큰 것만 남기기, 작은 값을 위에 두는 까닭, 백만 개에서 몇 번 견주는지 세어 보기, 정렬이나 나누기가 나을 때, 데이터베이스가 쓰는 곳",
        en: "Keeping only the largest with a heap of limited size, why the small value is on top, counting the comparisons for a million values, when sorting or splitting is better, and where a database uses it",
      },
      keywords: {
        ko: [
          "가장 큰 k 개",
          "상위 k 개",
          "top-k",
          "top k",
          "k 번째로 큰 값",
          "문지기",
          "스트림",
          "부분 정렬",
          "top-N heapsort",
        ],
        en: [
          "top-k",
          "top k",
          "k largest",
          "kth largest",
          "gatekeeper",
          "stream",
          "partial sort",
          "top-N heapsort",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "priority-change",
      title: {
        ko: "순위가 바뀌면: 옮기거나 새로 넣는다",
        en: "When a priority changes: move it or add it again",
      },
      summary: {
        ko: "고쳐 적기만 하면 깨지는 까닭, 올릴지 내릴지 정하기, 이름마다 칸 번호를 적어 두기, 새로 넣고 낡은 것은 나올 때 버리기, 가운데 것을 지울 때",
        en: "Why rewriting alone breaks the heap, deciding between up and down, noting the cell number of each name, adding again and throwing the old one away when it comes out, and removing from the middle",
      },
      keywords: {
        ko: [
          "순위 바꾸기",
          "순위 변경",
          "decrease-key",
          "값 줄이기",
          "인덱스 힙",
          "인덱스 우선순위 큐",
          "지연 삭제",
          "lazy deletion",
        ],
        en: [
          "decrease-key",
          "change priority",
          "update priority",
          "indexed heap",
          "indexed priority queue",
          "lazy deletion",
        ],
      },
      status: "published",
    }),
  ],
  "heap",
);
