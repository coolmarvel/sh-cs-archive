// 병합 정렬과 퀵 정렬 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MERGE_QUICK_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "병합 정렬의 합치기는 두 절반의 맨 앞 값 가운데 작은 것을 먼저 쓰고, 같으면 왼쪽 것을 쓴다. 왼쪽 [2, 5a, 8] 과 오른쪽 [3, 5b, 9] 를 합친 결과는? (5a 와 5b 는 값이 같은 두 원소)",
      en: "Merge sort's merge writes the smaller of the two front values first and takes the left one on a tie. What is the result of merging the left [2, 5a, 8] with the right [3, 5b, 9]? (5a and 5b are two elements with the same value)",
    },
    choices: [
      { ko: "[2, 3, 5b, 5a, 8, 9]", en: "[2, 3, 5b, 5a, 8, 9]" },
      { ko: "[2, 5a, 3, 5b, 8, 9]", en: "[2, 5a, 3, 5b, 8, 9]" },
      { ko: "[2, 3, 5a, 5b, 8, 9]", en: "[2, 3, 5a, 5b, 8, 9]" },
      { ko: "[2, 3, 5a, 8, 5b, 9]", en: "[2, 3, 5a, 8, 5b, 9]" },
    ],
    answer: 2,
    explanation: {
      ko: "왼쪽 2 와 오른쪽 3 가운데 2, 다음은 5a 와 3 가운데 3, 그다음 5a 와 5b 는 같으므로 왼쪽의 5a, 이어서 5b, 8, 9 순서다. 같을 때 오른쪽을 고르는 코드였다면 5b 가 먼저 나와 첫째 보기가 된다. 같으면 왼쪽이라는 이 규칙이 병합 정렬을 안정 정렬로 만든다(algs4 의 Merge.java, 2.5절의 안정성 정의). 둘째와 넷째 보기는 정렬조차 되어 있지 않다.",
      en: "Of the left 2 and the right 3, 2; then of 5a and 3, 3; then 5a and 5b are equal, so the left 5a; then 5b, 8, 9. Code that took the right on ties would put 5b first and give the first choice. This left-on-ties rule is what makes merge sort stable (algs4's Merge.java and the definition of stability in section 2.5). The second and fourth choices are not even sorted.",
    },
  },
  {
    prompt: {
      ko: "마지막 원소를 기준으로 쓰고 기준보다 작은 원소만 앞으로 보내는 Lomuto 분할로 배열 [5, 8, 2, 5, 9, 3] 을 한 번 분할한다. 기준은 몇 번 인덱스에 놓이는가? (인덱스는 0 부터)",
      en: "The array [5, 8, 2, 5, 9, 3] is partitioned once with the Lomuto partition, which uses the last element as the pivot and moves only elements smaller than the pivot forward. At which index does the pivot end up? (indices start at 0)",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "5", en: "5" },
    ],
    answer: 1,
    explanation: {
      ko: "기준은 3 이고 3 보다 작은 원소는 2 하나뿐이다. 그래서 작은 무리는 인덱스 0 한 칸이고, 기준은 그 바로 다음인 인덱스 1 로 간다. 분할 뒤 배열은 [2, 3, 5, 5, 9, 8] 이다. 기준의 자리는 언제나 기준보다 작은 원소의 수와 같고, 그 자리가 정렬이 끝났을 때의 자리다(algs4 2.3절의 분할 조건). 5 는 기준이 처음 있던 자리다.",
      en: "The pivot is 3, and the only element smaller than 3 is 2. So the smaller group is the single slot at index 0, and the pivot goes right after it, to index 1. The array after partitioning is [2, 3, 5, 5, 9, 8]. The pivot's position always equals the number of elements smaller than it, and that is its place in the sorted array (the partitioning conditions in algs4 section 2.3). 5 is where the pivot started.",
    },
  },
  {
    prompt: {
      ko: "이미 오름차순으로 정렬된 서로 다른 원소 1000 개를, 마지막 원소를 기준으로 쓰는 Lomuto 퀵 정렬로 정렬한다. 비교는 모두 몇 번인가?",
      en: "1000 distinct elements, already sorted in ascending order, are sorted with a Lomuto quick sort that uses the last element as the pivot. How many comparisons does it make in total?",
    },
    choices: [
      { ko: "약 10,000 번 (n lg n)", en: "About 10,000 (n lg n)" },
      { ko: "999 번", en: "999" },
      { ko: "1,000,000 번", en: "1,000,000" },
      { ko: "499,500 번", en: "499,500" },
    ],
    answer: 3,
    explanation: {
      ko: "기준이 매번 가장 큰 값이라 분할마다 원소가 하나씩만 떨어져 나간다. 비교는 999 + 998 + ... + 1 = 1000 x 999 / 2 = 499,500 번, 곧 O(n^2) 이다. algs4 2.3절의 명제도 최악에 약 n^2 / 2 번 비교한다고 적는다. 999 는 첫 분할 한 번의 비교 수이고, 약 10,000 은 매번 고르게 나뉠 때의 n lg n 이다. 무작위로 섞거나 기준을 무작위로 고르면 이런 경우를 피한다.",
      en: "The pivot is the largest value every time, so each partition peels off a single element. The comparisons add up to 999 + 998 + ... + 1 = 1000 x 999 / 2 = 499,500, that is O(n^2). The proposition in algs4 section 2.3 also says about n^2 / 2 comparisons in the worst case. 999 is the count for the first partition alone, and about 10,000 is n lg n for perfectly even splits. Shuffling, or picking the pivot at random, avoids this case.",
    },
  },
  {
    prompt: {
      ko: "자바에서 같은 키를 가진 원소의 원래 순서를 지킨다고 명세가 보장하는 것은?",
      en: "In Java, which of these is guaranteed by its specification to keep elements with equal keys in their original order?",
    },
    choices: [
      { ko: "Collections.sort(list)", en: "Collections.sort(list)" },
      {
        ko: "PriorityQueue 에 모두 넣고 하나씩 poll 하기",
        en: "Adding everything to a PriorityQueue and polling one by one",
      },
      {
        ko: "Lomuto 분할로 직접 짠 퀵 정렬",
        en: "A hand-written quick sort with the Lomuto partition",
      },
      { ko: "힙 정렬", en: "Heap sort" },
    ],
    answer: 0,
    explanation: {
      ko: "Collections.sort 의 문서는 같은 원소를 정렬 때문에 재배열하지 않는다며 안정성을 보장하고, 일은 List.sort 에 맡긴다. 지금 구현은 TimSort 지만 명세가 보장하는 것은 알고리즘이 아니라 안정성이다(Arrays 클래스 문서). PriorityQueue 는 가장 작은 값이 여럿이면 임의로 골라 넣은 순서를 지키지 않고(힙 레슨), 퀵 정렬과 힙 정렬은 안정적이지 않은 정렬이다(algs4 2.5절).",
      en: "The documentation of Collections.sort guarantees stability, saying equal elements will not be reordered by the sort, and it defers to List.sort. Today's implementation is TimSort, but what the specification guarantees is stability, not the algorithm (the Arrays class documentation). A PriorityQueue picks arbitrarily among several smallest values and does not keep insertion order (the heap lesson), and quick sort and heap sort are not stable sorts (algs4 section 2.5).",
    },
  },
  {
    prompt: {
      ko: "퀵 정렬에서 분할 뒤 두 무리 가운데 작은 쪽만 재귀로 부르고 큰 쪽은 반복문으로 이어 가면 무엇이 보장되는가?",
      en: "In quick sort, if after each partition you recurse only into the smaller of the two groups and continue with the larger one in a loop, what is guaranteed?",
    },
    choices: [
      { ko: "최악 시간이 O(n log n) 으로 준다", en: "The worst-case time drops to O(n log n)" },
      { ko: "비교 횟수가 절반으로 준다", en: "The number of comparisons is halved" },
      { ko: "재귀 깊이가 lg n 을 넘지 않는다", en: "The recursion depth never exceeds lg n" },
      { ko: "정렬이 안정적이 된다", en: "The sort becomes stable" },
    ],
    answer: 2,
    explanation: {
      ko: "재귀로 넘기는 쪽은 언제나 현재 범위의 절반 이하라, 재귀가 한 단계 깊어질 때마다 크기가 반 이하로 준다. 그래서 깊이가 lg n 을 넘지 않는다(위키백과가 소개하는 Sedgewick 의 요령). 분할 자체는 그대로라 정렬된 입력에서 비교는 여전히 n(n - 1) / 2 번이고, 원소를 멀리 옮기는 분할이니 안정적이지도 않다. 이 방법은 스택을 지키고, 시간은 기준 고르기가 지킨다.",
      en: "The side handed to recursion is never more than half of the current range, so each level of recursion at least halves the size, and the depth cannot exceed lg n (Sedgewick's trick, as described on Wikipedia). The partitions themselves are unchanged, so sorted input still costs n(n - 1) / 2 comparisons, and partitioning still moves elements far, so the sort is not stable either. This protects the stack; the pivot choice protects the time.",
    },
  },
  {
    prompt: {
      ko: "자바에서 객체 목록을 비교자 (x, y) -> x.key() <= y.key() ? -1 : 1 로 정렬한다. 무엇이 문제인가?",
      en: "A list of objects is sorted in Java with the comparator (x, y) -> x.key() <= y.key() ? -1 : 1. What is wrong with it?",
    },
    choices: [
      {
        ko: "문제없다. 음수와 양수만 돌려줘도 된다",
        en: "Nothing. Returning only negative and positive values is allowed",
      },
      {
        ko: "키가 같으면 compare(x, y) 와 compare(y, x) 가 모두 -1 이라 비교자 계약을 어긴다",
        en: "With equal keys both compare(x, y) and compare(y, x) return -1, which breaks the comparator contract",
      },
      { ko: "int 가 넘쳐 부호가 뒤집힐 수 있다", en: "int can overflow and flip the sign" },
      {
        ko: "비교자는 -1, 0, 1 밖의 값을 돌려주면 안 되는데 그것을 어긴다",
        en: "A comparator must return only -1, 0 or 1, and this one does not",
      },
    ],
    answer: 1,
    explanation: {
      ko: 'Comparator.compare 의 계약은 모든 x, y 에 대해 compare(x, y) 와 compare(y, x) 의 부호가 반대일 것을 요구한다. 키가 같은 두 원소에서 이 비교자는 양쪽 모두 -1 을 돌려주고, 같은 원소끼리의 compare(x, x) 도 0 이 아니다. TimSort 는 합치는 도중 이런 모순을 알아채면 IllegalArgumentException 을 "Comparison method violates its general contract!" 라는 문구와 함께 던지지만, 문서는 이 예외를 선택이라고 적어 예외 없이 엉뚱한 순서로 끝날 수도 있다. 빼기를 쓰지 않으니 넘침은 없고, 계약은 부호만 따지므로 -1, 0, 1 밖의 값도 괜찮다. Integer.compare(x.key(), y.key()) 로 고친다.',
      en: 'The contract of Comparator.compare requires compare(x, y) and compare(y, x) to have opposite signs for all x and y. For two elements with equal keys this comparator returns -1 both ways, and even compare(x, x) is not 0. If TimSort notices such an inconsistency while merging it throws an IllegalArgumentException with the message "Comparison method violates its general contract!", but the documentation marks that exception optional, so the sort may also finish in a wrong order without one. There is no subtraction, so no overflow, and the contract looks only at signs, so values other than -1, 0 and 1 are fine. Fix it with Integer.compare(x.key(), y.key()).',
    },
  },
];
