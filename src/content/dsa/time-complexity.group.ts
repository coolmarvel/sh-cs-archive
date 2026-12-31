// 자료구조와 알고리즘의 "시간 복잡도" 묶음 (plans/0003, DSA-011). 이 주제에서 가장 먼저 읽는다.
// 걸음을 세는 법에서 시작해 두 배로 늘려 모양 보기, 로그, 빅오, 반복의 더하기와 곱하기, 숨은 반복, 최선과 최악과 평균, 공간, 1초 안에 드는 n, 층마다 더하기까지.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const TIME_COMPLEXITY_GROUP: GroupEntry = group(
  "time-complexity",
  { ko: "시간 복잡도", en: "Time complexity" },
  {
    ko: "걸음을 세는 법, 두 배로 늘리면 드러나는 모양, 로그, 빅오 표기, 겹친 반복과 숨은 반복, 최선과 최악과 평균, 공간으로 시간 줄이기, 1초 안에 드는 n, 층마다 더하기",
    en: "Counting steps, the shapes that doubling reveals, logarithms, big O, nested and hidden loops, best, worst and average, trading space for time, how large n can get, and adding up divide and conquer",
  },
  [
    lesson({
      slug: "counting-steps",
      title: {
        ko: "시계 대신 걸음을 센다",
        en: "Count the steps, not the seconds",
      },
      summary: {
        ko: "컴퓨터마다 다른 시간과 달라지지 않는 횟수, 한 걸음으로 셀 일 고르기, 입력의 크기 n, 횟수에 한 번의 값을 곱한 시간",
        en: "Times that differ between computers and counts that do not, choosing what counts as one step, the size of the input n, and time as the count times the cost of one step",
      },
      keywords: {
        ko: [
          "시간 복잡도",
          "time complexity",
          "걸린 시간",
          "횟수",
          "입력의 크기",
          "가장 큰 것",
          "비용 모형",
        ],
        en: [
          "time complexity",
          "running time",
          "count",
          "comparisons",
          "size of the input",
          "largest",
          "cost model",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "growth-when-doubled",
      title: {
        ko: "두 배로 늘리면 일은 몇 배가 되나",
        en: "Double the input: what happens to the work?",
      },
      summary: {
        ko: "1, log n, n, n log n, n² 이 두 배에서 느는 모양, 두 배씩 늘려 재어 모양 알아내기, 재지 않은 크기의 시간 짐작",
        en: "How 1, log n, n, n log n and n² grow when n doubles, finding the shape by measuring with doubled inputs, and predicting the time for a size you have not measured",
      },
      keywords: {
        ko: ["증가 차수", "order of growth", "두 배", "n log n", "n²", "느는 모양", "짐작"],
        en: ["order of growth", "double", "n log n", "n²", "shape", "guess", "measuring"],
      },
      status: "published",
    }),
    lesson({
      slug: "logarithm-by-halving",
      title: {
        ko: "로그: 몇 번 접으면 하나가 되나",
        en: "The logarithm: how many folds until one is left?",
      },
      summary: {
        ko: "반으로 나눈 횟수인 log n, 거꾸로 두 배씩 늘린 횟수, 딱 떨어지지 않을 때, 밑이 달라도 같은 느는 모양, 로그가 나오는 자리",
        en: "log n as the number of halvings, the same count from doubling, what to do when it does not come out even, why the base does not change the shape, and where logarithms turn up",
      },
      keywords: {
        ko: ["로그", "logarithm", "log n", "밑", "반으로", "이진수", "이진 탐색"],
        en: ["logarithm", "log n", "base", "halving", "doubling", "binary", "fold"],
      },
      status: "published",
    }),
    lesson({
      slug: "big-o-notation",
      title: {
        ko: "빅오 표기: 끝에 남는 것만 적는다",
        en: "Big O: writing down only what is left in the end",
      },
      summary: {
        ko: "가장 빨리 느는 항만 남기는 규칙, 넘지 않는 선이라는 정확한 뜻, 빅오메가와 빅세타, 앞에 곱한 수를 잊으면 안 되는 때",
        en: "The rule of keeping only the fastest growing term, the exact meaning as a line never crossed, big Omega and big Theta, and when not to forget the number in front",
      },
      keywords: {
        ko: [
          "빅오",
          "big O notation",
          "시간 복잡도",
          "O(1)",
          "O(n)",
          "상수 시간",
          "선형 시간",
          "이차 시간",
          "점근 표기법",
          "빅오메가",
          "빅세타",
        ],
        en: [
          "big O notation",
          "time complexity",
          "O(1)",
          "O(n)",
          "constant",
          "linear",
          "quadratic time",
          "asymptotic notation",
          "big Omega",
          "big Theta",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "adding-and-multiplying-loops",
      title: {
        ko: "이어진 반복은 더하고 겹친 반복은 곱한다",
        en: "Loops in a row add up, nested loops multiply",
      },
      summary: {
        ko: "나란한 반복의 n + n, 겹친 반복의 n × n, 안쪽이 줄어드는 반복과 짝의 수 n(n - 1) ÷ 2, 크기가 다른 둘의 m × n",
        en: "n + n for loops in a row, n × n for nested loops, a shrinking inner loop and the n(n - 1) ÷ 2 pairs, and m × n for two different sizes",
      },
      keywords: {
        ko: ["중첩 반복문", "nested loops", "겹친 반복", "이어진 반복", "O(n²)", "모든 짝", "악수"],
        en: ["nested loops", "inner loop", "outer loop", "O(n²)", "every pair", "handshakes"],
      },
      status: "published",
    }),
    lesson({
      slug: "hidden-loops",
      title: { ko: "한 줄 속에 숨은 반복", en: "The loop inside a single line" },
      summary: {
        ko: "글을 붙일 때마다 처음부터 옮기는 일, 길이를 매번 세는 일, 목록에 있는지 묻는 일, 모아서 하거나 적어 두어 고치는 법",
        en: "Copying a text from the start for every piece appended, counting a length again and again, asking whether something is in a list, and fixing it by collecting or writing down",
      },
      keywords: {
        ko: [
          "문자열",
          "string",
          "붙일 때마다",
          "길이",
          "strlen",
          "숨은 반복",
          "목록에 있는지",
          "O(n²)",
        ],
        en: ["string", "append", "length", "strlen", "hidden", "in a list", "O(n²)"],
      },
      status: "published",
    }),
    lesson({
      slug: "best-worst-average",
      title: {
        ko: "최선, 최악, 평균: 같은 방법, 다른 입력",
        en: "Best, worst and average: one method, different inputs",
      },
      summary: {
        ko: "n 이 같아도 입력에 따라 다른 걸음, 보장이 되는 최악, 무엇이 얼마나 자주 오는지에 달린 평균, 최악과 빅오의 차이",
        en: "Steps that differ with the input even for the same n, the worst case as a guarantee, averages that depend on what comes how often, and how the worst case differs from big O",
      },
      keywords: {
        ko: ["최선", "최악", "평균", "순차 탐색", "선형 탐색", "linear search", "분할 상환"],
        en: [
          "best case",
          "worst case",
          "average",
          "linear search",
          "sequential search",
          "amortized",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "space-for-time",
      title: { ko: "공간을 더 써서 시간을 줄이기", en: "Spending space to save time" },
      summary: {
        ko: "모든 짝 견주기와 표시해 두기와 정렬하기, 더 쓴 자리를 세는 공간 복잡도, 색인과 캐시도 하는 같은 거래, 이득이 아닌 때",
        en: "Comparing every pair, marking what you have seen or sorting first, counting extra room as space complexity, the same trade in indexes and caches, and when it does not pay off",
      },
      keywords: {
        ko: [
          "공간 복잡도",
          "space complexity",
          "시공간 절충",
          "더 쓴 자리",
          "같은 숫자",
          "메모리",
          "제자리",
        ],
        en: [
          "space complexity",
          "space-time tradeoff",
          "extra room",
          "memory",
          "in place",
          "twice",
          "hash table",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "how-big-can-n-be",
      title: {
        ko: "1초 안에 다룰 수 있는 n",
        en: "How large can n be if you have one second?",
      },
      summary: {
        ko: "1초에 10억 걸음으로 어림하기, n² 의 3만과 2ⁿ 의 29 와 n! 의 12, 열 배 빠른 컴퓨터로 얻는 것, n 의 크기로 방법 고르기",
        en: "Estimating with a billion steps a second, 30,000 for n², 29 for 2ⁿ and 12 for n!, what a computer ten times as fast gains, and choosing a method by the size of n",
      },
      keywords: {
        ko: [
          "지수 시간",
          "exponential time",
          "2ⁿ",
          "n!",
          "완전 탐색",
          "brute force",
          "10억",
          "어림",
        ],
        en: ["exponential time", "2ⁿ", "n!", "brute force", "a billion steps", "estimate"],
      },
      status: "published",
    }),
    lesson({
      slug: "work-per-layer",
      title: {
        ko: "나누어 푸는 일은 층마다 더한다",
        en: "Divide and conquer: add up the work layer by layer",
      },
      summary: {
        ko: "층마다 합이 같으면 O(n log n), 줄면 맨 위층의 O(n), 늘면 맨 아래층, 넷 대신 셋을 푸는 큰 수 곱하기, 치우친 나누기",
        en: "O(n log n) when every layer adds up to the same, O(n) from the top when they shrink, the bottom when they grow, multiplying with three products instead of four, and uneven splits",
      },
      keywords: {
        ko: [
          "분할 정복",
          "divide and conquer",
          "층",
          "재귀 나무",
          "마스터 정리",
          "master theorem",
          "카라추바",
          "O(n log n)",
        ],
        en: [
          "divide and conquer",
          "layer",
          "recursion tree",
          "master theorem",
          "Karatsuba",
          "O(n log n)",
        ],
      },
      status: "published",
    }),
  ],
);
