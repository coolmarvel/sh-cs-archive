// "배열과 연결 리스트" 확인 퀴즈. 근거는 레슨 본문과 같은 출처와 실험(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const ARRAY_LINKED_LIST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "원소가 1,000개인 LinkedList 에서 get(900) 을 부르면 무슨 일이 일어날까요?",
      en: "You call get(900) on a LinkedList of 1,000 elements. What happens?",
    },
    choices: [
      {
        ko: "주소를 계산해 바로 읽는다.",
        en: "It computes the address and reads at once.",
      },
      {
        ko: "맨 뒤에서 출발해 prev 를 99번 따라간다.",
        en: "It starts at the back and follows prev 99 times.",
      },
      {
        ko: "맨 앞에서 출발해 next 를 900번 따라간다.",
        en: "It starts at the front and follows next 900 times.",
      },
      {
        ko: "한가운데에서 출발해 next 를 400번 따라간다.",
        en: "It starts in the middle and follows next 400 times.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "900 은 크기의 절반인 500 보다 작지 않으니 last 에서 걷는다. 맨 뒤의 인덱스가 999 이므로 999 - 900 = 99걸음이다. 노드는 흩어져 있을 수 있어 주소를 계산할 수 없고, 한가운데를 가리키는 참조도 없다.",
      en: "900 is not less than 500, half the size, so the walk starts at last. The back has index 999, so it takes 999 - 900 = 99 hops. Nodes may be scattered, so no address can be computed, and no reference points at the middle.",
    },
  },
  {
    prompt: {
      ko: "'연결 리스트는 가운데 넣기가 O(1)' 이라는 말이 맞는 경우는?",
      en: "When is it true that inserting in the middle of a linked list is O(1)?",
    },
    choices: [
      {
        ko: "list.add(i, x) 를 부를 때면 언제나",
        en: "Always, whenever list.add(i, x) is called",
      },
      {
        ko: "목록의 크기를 미리 정해 두었을 때",
        en: "When the size of the list was set in advance",
      },
      {
        ko: "넣을 인덱스를 숫자로 알고 있을 때",
        en: "When the index to insert at is known as a number",
      },
      {
        ko: "ListIterator 가 이미 그 자리에 있을 때",
        en: "When a ListIterator is already at that place",
      },
    ],
    answer: 3,
    explanation: {
      ko: "상수 시간인 것은 링크 4개를 적는 일뿐이다. 인덱스를 알아도 LinkedList 는 그 자리까지 걸어야 한다. 반복자는 다음 노드를 쥐고 있어 걷지 않고 넣는다.",
      en: "Only setting the 4 links takes constant time. Even with the index known, LinkedList has to walk to the place. An iterator already holds the next node, so it inserts without walking.",
    },
  },
  {
    prompt: {
      ko: "OpenJDK 21 에서 new ArrayList<>() 에 원소 11개를 하나씩 add 했습니다. 용량과 그동안 복사한 원소의 수는?",
      en: "On OpenJDK 21 you add 11 elements one at a time to new ArrayList<>(). What are the capacity and the number of elements copied on the way?",
    },
    choices: [
      { ko: "용량 15, 복사 10개", en: "Capacity 15, 10 copied" },
      { ko: "용량 20, 복사 10개", en: "Capacity 20, 10 copied" },
      { ko: "용량 11, 복사 55개", en: "Capacity 11, 55 copied" },
      { ko: "용량 16, 복사 11개", en: "Capacity 16, 11 copied" },
    ],
    answer: 0,
    explanation: {
      ko: "첫 add 에서 10칸을 만들고, 열한 번째 add 에서 10 + 5 = 15칸으로 옮기며 든 원소 10개를 복사한다. 두 배로 늘리는 구현이라면 20칸이고, 넣을 때마다 한 칸씩 늘린다면 1 + 2 + ... + 10 = 55개를 복사한다.",
      en: "The first add creates 10 slots. The eleventh add moves to 10 + 5 = 15 slots and copies the 10 elements held. An implementation that doubles would have 20 slots, and one that grows by a single slot each time would copy 1 + 2 + ... + 10 = 55.",
    },
  },
  {
    prompt: {
      ko: "ArrayList 의 add 가 가끔 배열 전체를 복사하는데도 분할 상환 상수 시간인 까닭은?",
      en: "ArrayList sometimes copies the whole array in add. Why is the cost still amortized constant time?",
    },
    choices: [
      {
        ko: "복사는 다른 스레드가 하기 때문이다.",
        en: "Because another thread does the copying.",
      },
      {
        ko: "배열 길이에 한도가 있어 복사가 일정하기 때문이다.",
        en: "Because the array length is limited, so the copying is bounded.",
      },
      {
        ko: "용량을 배수로 늘려, 복사할 것이 많아지는 만큼 복사가 드물어지기 때문이다.",
        en: "Because the capacity grows by a factor, so copies become rarer as they become larger.",
      },
      {
        ko: "늘릴 때마다 10칸씩 여유를 두기 때문이다.",
        en: "Because each growth leaves 10 spare slots.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "1.5배로 늘리면 복사한 원소의 합이 넣은 수에 비례한다. 레슨에서 잰 값은 백만 번에 2,430,972개, 한 번 평균 2.43개였다. 10칸씩만 늘리면 합이 제곱으로 커져 같은 백만 번에 499억 개를 넘는다.",
      en: "Growing by 1.5 keeps the total number of copies proportional to the number of adds. The lesson measured 2,430,972 copies for a million adds, 2.43 per add. Growing by only 10 slots makes the total quadratic: more than 49.9 billion for the same million.",
    },
  },
  {
    prompt: {
      ko: "ArrayList [A, B, C, D] 를 향상된 for 문으로 돌며 C 를 만나면 list.remove(s) 로 뺍니다. 결과는?",
      en: "You loop over the ArrayList [A, B, C, D] with the enhanced for loop and call list.remove(s) when you meet C. What happens?",
    },
    choices: [
      {
        ko: "ConcurrentModificationException 이 나고 C 는 목록에 남는다.",
        en: "A ConcurrentModificationException is thrown and C stays in the list.",
      },
      {
        ko: "C 가 빠지고 D 까지 모두 지나간다.",
        en: "C is removed and the loop goes on to D.",
      },
      {
        ko: "스레드가 하나뿐이니 언제나 안전하다.",
        en: "It is always safe, because there is only one thread.",
      },
      {
        ko: "예외 없이 끝나지만 D 는 지나가지 않는다.",
        en: "It ends without an exception, but D is never visited.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "C 를 뺀 뒤 크기는 3 이고 반복자의 다음 인덱스도 3 이라 hasNext 가 false 를 돌려준다. 이 반복문은 next 를 부를 때만 변경 횟수를 살피므로 예외도 나지 않는다. A, B, D 를 이렇게 빼면 스레드가 하나여도 예외가 난다.",
      en: "After C is removed the size is 3, and the next index of the iterator is also 3, so hasNext returns false. This loop checks the change count only when it calls next, so nothing is thrown. Removing A, B or D this way does throw, even with a single thread.",
    },
  },
  {
    prompt: {
      ko: "64비트 HotSpot 21 의 기본 설정에서 서로 다른 큰 수 백만 개를 담습니다. 메모리를 바르게 견준 것은?",
      en: "On 64-bit HotSpot 21 with default settings you store a million different large numbers. Which comparison of memory is right?",
    },
    choices: [
      {
        ko: "int[] 와 LinkedList<Integer> 는 값이 같으니 크기도 같다.",
        en: "int[] and LinkedList<Integer> hold the same values, so they are the same size.",
      },
      {
        ko: "int[] 는 약 4MB, LinkedList<Integer> 는 약 40MB 다.",
        en: "int[] takes about 4 MB and LinkedList<Integer> about 40 MB.",
      },
      {
        ko: "LinkedList<Integer> 는 빈 칸이 없어 ArrayList<Integer> 보다 작다.",
        en: "LinkedList<Integer> has no spare slots, so it is smaller than ArrayList<Integer>.",
      },
      {
        ko: "ArrayList<Integer> 는 안에 배열을 쓰니 int[] 와 크기가 같다.",
        en: "ArrayList<Integer> uses an array inside, so it is the same size as int[].",
      },
    ],
    answer: 1,
    explanation: {
      ko: "int[] 는 원소당 4바이트다. LinkedList<Integer> 는 노드 24바이트와 Integer 16바이트로 원소당 40바이트다. ArrayList<Integer> 의 배열에는 참조가 들어 있어 Integer 16바이트가 따로 들고, 원소당 20바이트를 조금 넘는다.",
      en: "int[] takes 4 bytes per element. LinkedList<Integer> takes a 24-byte node and a 16-byte Integer, 40 bytes per element. The array inside ArrayList<Integer> holds references, so each 16-byte Integer comes on top, a little over 20 bytes per element.",
    },
  },
  {
    prompt: {
      ko: "ArrayDeque 를 큐로 써서 앞에서 하나를 꺼냈습니다. 배열에서는 무슨 일이 일어날까요?",
      en: "You use an ArrayDeque as a queue and take one element from the front. What happens in its array?",
    },
    choices: [
      {
        ko: "그 칸만 비우고 head 를 다음 칸으로 옮긴다.",
        en: "Only that slot is cleared, and head steps to the next slot.",
      },
      {
        ko: "나머지 원소를 모두 한 칸씩 앞으로 당긴다.",
        en: "All remaining elements shift one slot toward the front.",
      },
      {
        ko: "원소가 하나 적은 새 배열을 만든다.",
        en: "A new array with one slot fewer is created.",
      },
      {
        ko: "맨 뒤 원소를 빈 칸으로 옮겨 구멍을 메운다.",
        en: "The last element moves into the free slot to fill the gap.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "원소는 제자리에 두고 head 만 옮긴다. 비운 칸은 tail 이 배열 끝을 지나 돌아왔을 때 다시 쓴다. 모두 당기는 것은 ArrayList 의 remove(0) 이고, 마지막 원소로 메우면 꺼낼 순서가 바뀐다.",
      en: "The elements stay where they are and only head moves. The freed slot is used again once tail wraps past the end of the array. Shifting everything is what remove(0) does on an ArrayList, and filling the gap with the last element would change the order out.",
    },
  },
];
