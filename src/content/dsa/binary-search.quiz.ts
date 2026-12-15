// 이진 탐색 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BINARY_SEARCH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "a = {3, 8, 12, 17, 21, 26, 30, 34, 39, 45, 51, 58, 62, 70, 77} 일 때 Arrays.binarySearch(a, 40) 은 무엇을 돌려줄까?",
      en: "With a = {3, 8, 12, 17, 21, 26, 30, 34, 39, 45, 51, 58, 62, 70, 77}, what does Arrays.binarySearch(a, 40) return?",
    },
    choices: [
      { ko: "-1. 없으면 언제나 -1 이다", en: "-1. A missing key always gives -1" },
      { ko: "9. 40 을 넣을 자리", en: "9, the insertion point for 40" },
      {
        ko: "-10. 넣을 자리 9 를 -(9) - 1 로 감싼 값",
        en: "-10, the insertion point 9 wrapped as -(9) - 1",
      },
      {
        ko: "-9. 넣을 자리에 음수 부호만 붙인 값",
        en: "-9, the insertion point with a minus sign",
      },
    ],
    answer: 2,
    explanation: {
      ko: "40 은 없고, 40 보다 큰 첫 원소는 9번 칸의 45 라 넣을 자리는 9 다. 돌려주는 값은 -(넣을 자리) - 1 = -10 이고, 받은 쪽은 -r - 1 이나 ~r 로 9 를 되살린다. 1 을 더 빼는 것은 넣을 자리 0 이 0번 칸에서 찾음과 헷갈리지 않게 하려는 것이다. -1 은 key 가 모든 원소보다 작을 때뿐이다.",
      en: "40 is absent, and the first element greater than 40 is 45 at index 9, so the insertion point is 9. The method returns -(insertion point) - 1 = -10, and the caller recovers 9 as -r - 1 or ~r. The extra 1 keeps insertion point 0 from looking like a hit at index 0. -1 means only that the key is smaller than every element.",
    },
  },
  {
    prompt: {
      ko: "정렬된 int 배열에 원소가 1,000,000 개 있다. 이진 탐색이 최악에 살펴보는 칸은 몇 개일까?",
      en: "A sorted int array holds 1,000,000 elements. At most how many cells does a binary search look at?",
    },
    choices: [
      { ko: "1,000. 원소 수의 제곱근", en: "1,000, the square root of the size" },
      { ko: "20. floor(log2 1,000,000) + 1", en: "20: floor(log2 1,000,000) + 1" },
      { ko: "32. int 의 비트 수", en: "32, the number of bits in an int" },
      { ko: "500,000. 원소 수의 반", en: "500,000, half the elements" },
    ],
    answer: 1,
    explanation: {
      ko: "한 칸을 볼 때마다 후보는 반 아래로 줄어든다. 2^19 = 524,288 이 1,000,000 이하이고 2^20 은 넘으니 많아야 19 + 1 = 20 칸이다. 레슨의 Search 실험도 있는 값과 없는 값을 모두 찾아 가장 많이 본 칸이 20 이었다. algs4 의 명제 B 는 lg N + 1 번 이하로 적는다.",
      en: "Each look leaves at most half of the candidates. 2^19 = 524,288 is at most 1,000,000 and 2^20 is more, so at most 19 + 1 = 20 cells. The lesson's Search experiment, trying every present and missing value, also peaked at 20. algs4's Proposition B states at most lg N + 1 compares.",
    },
  },
  {
    prompt: {
      ko: "int mid = (lo + hi) / 2; 가 잘못된 mid 를 내는 때는 언제일까? (lo, hi 는 0 이상의 배열 인덱스)",
      en: "When does int mid = (lo + hi) / 2; give a wrong mid? (lo and hi are non-negative array indexes)",
    },
    choices: [
      { ko: "배열 길이가 홀수일 때", en: "When the array length is odd" },
      { ko: "lo 와 hi 가 같을 때", en: "When lo equals hi" },
      { ko: "배열에 음수 값이 들어 있을 때", en: "When the array contains negative values" },
      {
        ko: "lo + hi 가 int 최댓값 2,147,483,647 을 넘을 때. 합이 음수가 되고 2로 나눠도 음수다",
        en: "When lo + hi exceeds the int maximum, 2,147,483,647. The sum turns negative and stays negative after dividing by 2",
      },
    ],
    answer: 3,
    explanation: {
      ko: "JLS 에 따르면 정수 덧셈은 넘쳐도 알리지 않고 아래쪽 비트만 남겨 부호가 바뀐다. 원소 2^30 개쯤부터 일어날 수 있고, 자바에서는 a[mid] 가 ArrayIndexOutOfBoundsException 을 낸다. 블로크가 2006년에 알린 JDK 의 버그다. (lo + hi) >>> 1 이나 lo + (hi - lo) / 2 를 쓴다. 홀수 길이와 lo == hi 는 내림으로 바르게 처리되고, 값의 부호는 인덱스 셈과 상관없다.",
      en: "Per the JLS, integer addition overflows silently, keeping the low bits and flipping the sign. It can happen from about 2^30 elements, and in Java a[mid] throws ArrayIndexOutOfBoundsException. This is the JDK bug Bloch made public in 2006. Use (lo + hi) >>> 1 or lo + (hi - lo) / 2. Odd lengths and lo == hi are handled correctly by rounding down, and the sign of the values has nothing to do with index arithmetic.",
    },
  },
  {
    prompt: {
      ko: "b = {2, 5, 5, 5, 5, 5, 8, 9, 11, 14, 17, 20, 23, 26, 29} 에서 lowerBound(b, 5) 와 upperBound(b, 5) 는? (lowerBound 는 처음으로 b[i] >= 5 인 i, upperBound 는 처음으로 b[i] > 5 인 i)",
      en: "For b = {2, 5, 5, 5, 5, 5, 8, 9, 11, 14, 17, 20, 23, 26, 29}, what are lowerBound(b, 5) and upperBound(b, 5)? (lowerBound is the first i with b[i] >= 5, upperBound the first i with b[i] > 5)",
    },
    choices: [
      { ko: "1 과 6. 5 는 6 - 1 = 5개", en: "1 and 6, so there are 6 - 1 = 5 fives" },
      { ko: "1 과 5. 첫 5 와 마지막 5", en: "1 and 5, the first and the last 5" },
      {
        ko: "3 과 3. Arrays.binarySearch 가 찾은 칸",
        en: "3 and 3, the cell Arrays.binarySearch finds",
      },
      { ko: "0 과 6. 5 보다 작은 칸부터", en: "0 and 6, starting at the cell below 5" },
    ],
    answer: 0,
    explanation: {
      ko: "5 이상이 처음 나오는 칸은 1, 5 보다 큰 값이 처음 나오는 칸은 8 이 있는 6 이다. 같은 값의 범위는 반열린 구간 [1, 6) 이고 개수는 upperBound - lowerBound 다. 마지막 5 는 upperBound - 1 = 5 다. Arrays.binarySearch(b, 5) 는 3 을 돌려주지만 같은 값 가운데 어느 것이 나올지는 보장되지 않는다.",
      en: "The first cell holding a value of at least 5 is 1, and the first holding a value greater than 5 is 6, where 8 sits. The run of equal values is the half-open range [1, 6), and its count is upperBound - lowerBound. The last 5 is at upperBound - 1 = 5. Arrays.binarySearch(b, 5) returns 3, but which of the equal elements it finds is not guaranteed.",
    },
  },
  {
    prompt: {
      ko: "원소 1,000,000 개가 정렬된 LinkedList 에 Collections.binarySearch 를 쓰면 OpenJDK 21 에서 무슨 일이 생길까?",
      en: "What happens in OpenJDK 21 when Collections.binarySearch runs on a sorted LinkedList of 1,000,000 elements?",
    },
    choices: [
      {
        ko: "RandomAccess 가 아니라 UnsupportedOperationException 이 난다",
        en: "It throws UnsupportedOperationException because the list is not RandomAccess",
      },
      {
        ko: "안에서 ArrayList 로 복사한 뒤 찾는다",
        en: "It copies the list into an ArrayList first and searches that",
      },
      {
        ko: "견주기는 약 20번이지만 리스트 반복자가 링크를 약 100만 번 따라간다",
        en: "It compares about 20 times, but the list iterator follows about a million links",
      },
      {
        ko: "견주기와 링크 따라가기가 모두 약 20번이다",
        en: "Both comparisons and link traversals are about 20",
      },
    ],
    answer: 2,
    explanation: {
      ko: "RandomAccess 가 아니고 크기가 BINARYSEARCH_THRESHOLD 5000 이상이라 iteratorBinarySearch 를 쓴다. 반복자를 mid 까지 n/2, n/4, ... 칸씩 옮기니 모두 약 n 칸이다. 문서도 링크 O(n) 번, 비교 O(log n) 번이라고 적는다. 레슨의 Lists 실험에서 비교 17번, 반복자 이동 999,996번이었다.",
      en: "It is not RandomAccess and its size is at least BINARYSEARCH_THRESHOLD, 5000, so iteratorBinarySearch runs. The iterator moves n/2, n/4, ... cells toward each mid, about n in total. The documentation also says O(n) link traversals and O(log n) comparisons. In the lesson's Lists experiment it made 17 comparisons and 999,996 iterator moves.",
    },
  },
  {
    prompt: {
      ko: "list 를 Comparator.reverseOrder() 로 정렬해 [13, 11, 9, 7, 5, 3, 1] 이 되었다. Collections.binarySearch(list, 11) 은?",
      en: "list was sorted with Comparator.reverseOrder() into [13, 11, 9, 7, 5, 3, 1]. What does Collections.binarySearch(list, 11) do?",
    },
    choices: [
      {
        ko: "1 을 돌려준다. 이진 탐색은 정렬 방향과 상관없이 같은 값을 찾는다",
        en: "It returns 1. Binary search finds equal values whatever the sort direction",
      },
      {
        ko: "결과가 정해져 있지 않다. OpenJDK 21 에서는 11 이 1번 칸에 있는데도 -8 을 돌려준다",
        en: "The result is undefined. In OpenJDK 21 it returns -8 even though 11 is at index 1",
      },
      {
        ko: "IllegalArgumentException 이 난다. 정렬 순서를 먼저 검사한다",
        en: "It throws IllegalArgumentException after checking the sort order",
      },
      {
        ko: "-2 를 돌려준다. 내림차순이면 넣을 자리를 뒤에서부터 센다",
        en: "It returns -2, counting the insertion point from the end for descending lists",
      },
    ],
    answer: 1,
    explanation: {
      ko: "비교자 없는 판은 자연 순서, 곧 오름차순으로 정렬되어 있다고 믿는다. 가운데 7 이 11 보다 작으니 오른쪽으로만 가서 lo = 7 에서 끝나고 -8 을 돌려준다. 정렬 순서는 검사하지 않고, 문서는 정렬되어 있지 않으면 결과가 정해져 있지 않다고만 적는다. 정렬할 때 쓴 Comparator.reverseOrder() 를 넘기면 1 을 돌려준다.",
      en: "The version without a comparator assumes natural, ascending order. The middle value 7 is less than 11, so it keeps going right, ends at lo = 7, and returns -8. The sort order is never checked; the documentation only says the result is undefined if the list is not sorted. Passing the Comparator.reverseOrder() used for sorting returns 1.",
    },
  },
  {
    prompt: {
      ko: "lo = 0, hi = a.length - 1 로 시작해 while (lo <= hi) 안에서 a[mid] < key 면 lo = mid + 1, 아니면 hi = mid 로 줄인다. 이 코드의 문제는?",
      en: "Starting from lo = 0, hi = a.length - 1, the loop while (lo <= hi) sets lo = mid + 1 when a[mid] < key and hi = mid otherwise. What is wrong?",
    },
    choices: [
      {
        ko: "후보가 lo == hi 인 한 칸이고 a[mid] >= key 면 hi 가 그대로라 끝나지 않는다",
        en: "When one candidate is left (lo == hi) and a[mid] >= key, hi does not change and the loop never ends",
      },
      { ko: "mid 가 넘쳐 음수가 된다", en: "mid overflows to a negative value" },
      { ko: "0번 칸을 영영 보지 않는다", en: "Index 0 is never examined" },
      {
        ko: "key 가 없으면 ArrayIndexOutOfBoundsException 이 난다",
        en: "A missing key causes ArrayIndexOutOfBoundsException",
      },
    ],
    answer: 0,
    explanation: {
      ko: "닫힌 구간의 반복 조건 lo <= hi 에 반열린 구간의 hi = mid 를 섞었다. lo == hi 면 mid 도 같은 칸이고 hi = mid 는 아무것도 바꾸지 않는다. 레슨의 Pitfalls 는 {3, 8, 12} 에서 1 을 찾다 100 바퀴째에도 lo 0, hi 0 이었다. 닫힌 구간이면 hi = mid - 1, 반열린 구간이면 hi = a.length 와 lo < hi 로 네 군데를 맞춘다.",
      en: "It mixes the closed-range condition lo <= hi with the half-open update hi = mid. When lo == hi, mid is the same cell and hi = mid changes nothing. The lesson's Pitfalls, searching {3, 8, 12} for 1, was still at lo 0, hi 0 after 100 turns. For a closed range use hi = mid - 1; for a half-open range use hi = a.length and lo < hi, matching all four places.",
    },
  },
];
