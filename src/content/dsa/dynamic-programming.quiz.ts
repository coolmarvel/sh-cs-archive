// 동적 계획법 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DYNAMIC_PROGRAMMING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "레슨의 메모 재귀 fib(n) 으로 fib(40) 을 셈하면 fib 를 모두 몇 번 부를까? 기저 사례 부르기도 센다.",
      en: "Computing fib(40) with the lesson's memo recursion fib(n), how many calls to fib happen in total, counting base-case calls?",
    },
    choices: [
      { ko: "331,160,281. 메모 없는 재귀와 같다", en: "331,160,281, the same as without the memo" },
      { ko: "79. 2n - 1 번", en: "79, which is 2n - 1" },
      { ko: "40. 부분 문제마다 한 번", en: "40, once per subproblem" },
      {
        ko: "41. fib(0) 부터 fib(40) 까지 한 번씩",
        en: "41, once each for fib(0) through fib(40)",
      },
    ],
    answer: 1,
    explanation: {
      ko: "fib(2) 부터 fib(40) 까지 39개의 부분 문제가 한 번씩 셈되고, 셈할 때마다 두 번 부른다. 맨 처음 한 번을 더하면 1 + 2 x 39 = 79 이고, 그 가운데 37번은 메모 적중이다. 부분 문제마다 한 번만 셈해도 부르기는 두 번째 부르기와 기저 사례 부르기까지 센다.",
      en: "The 39 subproblems fib(2) through fib(40) are each computed once, and each computation makes two calls. Adding the very first call gives 1 + 2 x 39 = 79, and 37 of them are memo hits. Each subproblem is computed once, but the call count also includes second calls and base-case calls.",
    },
  },
  {
    prompt: {
      ko: "물건 A(무게 2, 값 8), B(3, 7), C(4, 9), 용량 6 에서 1차원 배열 dp 를 for (int c = wt[i]; c <= W; c++) 로 앞으로 돌며 고치면 dp[6] 은 얼마일까?",
      en: "With items A (weight 2, value 8), B (3, 7), C (4, 9) and capacity 6, the 1D array dp is updated with the loop for (int c = wt[i]; c <= W; c++), running upward. What is dp[6]?",
    },
    choices: [
      { ko: "17. 2차원 표와 같다", en: "17, the same as the 2D table" },
      { ko: "15. 비율 탐욕법과 같다", en: "15, the same as ratio greed" },
      { ko: "16. A 를 두 번 넣은 값", en: "16, A taken twice" },
      { ko: "24. A 를 세 번 넣은 값", en: "24, A taken three times" },
    ],
    answer: 3,
    explanation: {
      ko: "작은 용량부터 고치면 dp[c - wt] 가 이미 이번 물건으로 고친 값이다. A 의 차례에서 dp[4] = dp[2] + 8 = 16, dp[6] = dp[4] + 8 = 24 가 되어 A 가 세 번 들어간다. 개수 제한 없는 배낭의 답이고, 0/1 배낭의 답 17 을 얻으려면 큰 용량부터 거꾸로 돈다.",
      en: "Updating from small capacities, dp[c - wt] has already been updated for this item. On A's pass dp[4] = dp[2] + 8 = 16 and dp[6] = dp[4] + 8 = 24, so A goes in three times. That is the unbounded knapsack answer; to get the 0/1 answer 17, run from the largest capacity down.",
    },
  },
  {
    prompt: {
      ko: "다 채운 0/1 배낭 표를 오른쪽 아래부터 거꾸로 따라가다가 dp[i][c] 가 위 칸 dp[i - 1][c] 와 같았다. 다음에 할 일은?",
      en: "Walking a filled 0/1 knapsack table back from the bottom right, dp[i][c] equals the cell above, dp[i - 1][c]. What comes next?",
    },
    choices: [
      {
        ko: "i 번째 물건은 고르지 않고 같은 용량 c 로 위 행에 간다",
        en: "Skip item i and move to the row above at the same capacity c",
      },
      {
        ko: "i 번째 물건을 고르고 c 에서 그 무게를 뺀다",
        en: "Take item i and subtract its weight from c",
      },
      { ko: "따라가기를 끝낸다", en: "Stop the walk" },
      { ko: "c 를 1 줄이고 같은 행에 머문다", en: "Reduce c by 1 and stay in the same row" },
    ],
    answer: 0,
    explanation: {
      ko: "위 칸과 같다는 것은 i 번째 물건 없이도 같은 값이 나온다는 뜻이라 고르지 않고 같은 용량으로 위 행에 간다. 다를 때만 그 물건을 넣어야 나오는 값이니 고르고 무게만큼 용량을 줄인다. 레슨의 예에서 dp[2][2] = 8 이 위 칸과 같아 B 를 고르지 않았다.",
      en: "Being equal to the cell above means the same value comes without item i, so skip it and move up at the same capacity. Only when they differ does the value need that item, so take it and reduce the capacity by its weight. In the lesson's example dp[2][2] = 8 equals the cell above, so B was not taken.",
    },
  },
  {
    prompt: {
      ko: "Map<Integer, Long> memo = new HashMap<>() 로 두고 fib(n) 을 memo.computeIfAbsent(n, k -> fib(k - 1) + fib(k - 2)) 로 짰다. 자바 21 에서 fib(3) 을 부르면?",
      en: "With Map<Integer, Long> memo = new HashMap<>(), fib(n) is written as memo.computeIfAbsent(n, k -> fib(k - 1) + fib(k - 2)). What happens when fib(3) is called on Java 21?",
    },
    choices: [
      { ko: "2 를 돌려준다", en: "It returns 2" },
      { ko: "StackOverflowError 가 난다", en: "StackOverflowError is thrown" },
      {
        ko: "ConcurrentModificationException 이 난다",
        en: "ConcurrentModificationException is thrown",
      },
      {
        ko: "IllegalStateException: Recursive update 가 난다",
        en: "IllegalStateException: Recursive update is thrown",
      },
    ],
    answer: 2,
    explanation: {
      ko: "매핑 함수 안의 fib(2) 가 같은 맵에 키 2 를 넣는다. HashMap.computeIfAbsent 는 매핑 함수를 부르기 전의 modCount 와 돌아온 뒤의 modCount 가 다르면 ConcurrentModificationException 을 던진다. Recursive update 는 ConcurrentHashMap 의 예외로, 실험에서는 fib(14) 부터 났다. 고치려면 get 과 put 으로 나눈다.",
      en: "The fib(2) inside the mapping function puts key 2 into the same map. HashMap.computeIfAbsent throws ConcurrentModificationException when modCount after the mapping function differs from modCount before it. Recursive update is ConcurrentHashMap's exception, which in the experiment appeared from fib(14) on. The fix is to split it into get and put.",
    },
  },
  {
    prompt: {
      ko: "병합 정렬도 문제를 반으로 나눠 부분 문제의 답을 엮는다. 그런데도 동적 계획법으로 치지 않는 까닭은?",
      en: "Merge sort also splits the problem in half and combines the answers of the subproblems. Why is it still not classed as dynamic programming?",
    },
    choices: [
      { ko: "최적 부분 구조가 없어서", en: "It lacks optimal substructure" },
      {
        ko: "나눈 부분 문제가 서로 겹치지 않아서",
        en: "Its subproblems do not overlap",
      },
      { ko: "재귀로 짜기 때문에", en: "It is written recursively" },
      { ko: "표 대신 배열을 쓰기 때문에", en: "It uses an array instead of a table" },
    ],
    answer: 1,
    explanation: {
      ko: "동적 계획법은 같은 부분 문제를 거듭 만나는 문제에서 답을 적어 두고 다시 쓴다. 병합 정렬의 두 조각은 겹치지 않아 같은 조각을 다시 만날 일이 없으니, 겹치지 않는 부분 문제를 엮는 분할 정복으로 분류한다. 이런 문제에 메모를 붙이면 공간만 쓴다.",
      en: "Dynamic programming stores and reuses answers for problems that keep meeting the same subproblems. Merge sort's two pieces do not overlap, so no piece comes up twice, and it is classed as divide and conquer, which combines non-overlapping subproblems. Adding a memo to such a problem only costs space.",
    },
  },
  {
    prompt: {
      ko: "레슨의 메모 재귀 fib 를 기본 스택에서 n = 20000 으로 부르자 StackOverflowError 가 났다. 가장 알맞은 고침은?",
      en: "Calling the lesson's memo recursion fib with n = 20000 on the default stack throws StackOverflowError. What is the best fix?",
    },
    choices: [
      { ko: "memo 를 HashMap 으로 바꾼다", en: "Switch memo to a HashMap" },
      { ko: "memo 를 long 대신 int 배열로 바꾼다", en: "Make memo an int array instead of long" },
      {
        ko: "ConcurrentHashMap.computeIfAbsent 로 바꾼다",
        en: "Switch to ConcurrentHashMap.computeIfAbsent",
      },
      {
        ko: "작은 칸부터 채우는 반복문으로 바꾼다",
        en: "Rewrite it as a loop that fills the small cells first",
      },
    ],
    answer: 3,
    explanation: {
      ko: "fib(n) 이 fib(n - 1) 을 먼저 불러 호출 스택이 n 단 쌓이는 것이 원인이다. 메모 표의 종류를 바꿔도 깊이는 그대로다. 아래에서 위로 채우는 반복문은 스택을 쌓지 않는다. -Xss 로 스택을 키우면 더 큰 n 도 되지만 프레임 크기에 따라 한계가 달라진다.",
      en: "The cause is that fib(n) calls fib(n - 1) first, so the call stack grows n deep. Changing the kind of memo table leaves the depth unchanged. A bottom-up loop does not grow the stack. Growing the stack with -Xss allows larger n too, but the limit still depends on the frame size.",
    },
  },
  {
    prompt: {
      ko: "0/1 배낭 표는 칸 수만큼, 곧 O(nW) 로 셈한다. 그런데도 이것을 다항 시간이 아니라 의사 다항 시간이라 부르는 까닭은?",
      en: "The 0/1 knapsack table takes one step per cell, O(nW). Why is that called pseudo-polynomial time rather than polynomial time?",
    },
    choices: [
      {
        ko: "W 는 입력의 길이가 아니라 값이라, 자릿수가 하나 늘면 표가 열 배가 된다",
        en: "W is a value, not the input length, so one more digit makes the table ten times bigger",
      },
      { ko: "n 이 지수 자리에 들어가서", en: "n appears in an exponent" },
      {
        ko: "거꾸로 따라가기에 지수 시간이 들어서",
        en: "The walk back takes exponential time",
      },
      { ko: "메모 대신 표를 써서", en: "It uses a table instead of a memo" },
    ],
    answer: 0,
    explanation: {
      ko: "입력의 크기는 W 를 적는 자릿수로 잰다. 자릿수 d 개로 적는 W 는 10 의 d 제곱 근처까지 커질 수 있어, nW 는 입력 길이에 대해 지수로 자랄 수 있다. 거꾸로 따라가기는 행마다 한 번이라 O(n) 이다.",
      en: "Input size is measured by the number of digits used to write W. A W written with d digits can be close to 10 to the power d, so nW can grow exponentially in the input length. The walk back visits each row once, so it is O(n).",
    },
  },
];
