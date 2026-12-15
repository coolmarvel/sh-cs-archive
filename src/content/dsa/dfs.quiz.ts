// DFS 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "간선 A-B, A-C, B-D, C-D, D-E 인 그래프에서 A 부터 재귀 DFS 를 돌린다. 이웃은 알파벳 순서로 본다. 정점을 방문(표시)하는 순서는?",
      en: "Run a recursive DFS from A on the graph with edges A-B, A-C, B-D, C-D, D-E, looking at neighbors in alphabetical order. In what order are vertices visited (marked)?",
    },
    choices: [
      { ko: "A, B, C, D, E", en: "A, B, C, D, E" },
      { ko: "A, B, D, C, E", en: "A, B, D, C, E" },
      { ko: "A, C, D, E, B", en: "A, C, D, E, B" },
      { ko: "A, B, D, E, C", en: "A, B, D, E, C" },
    ],
    answer: 1,
    explanation: {
      ko: "A 에서 첫 이웃 B 로, B 에서 아직 표시 없는 D 로, D 에서 C 로 들어간다. C 는 이웃이 모두 표시되어 끝나고, D 로 돌아와 다음 이웃 E 로 들어간다. A, B, C, D, E 는 같은 그래프의 BFS 순서이고, A, C, D, E, B 는 이웃을 한꺼번에 쌓는 반복문 버전의 순서다.",
      en: "From A into its first neighbor B, from B into the unmarked D, from D into C. C finishes because all its neighbors are marked; back in D, the next neighbor E is entered. A, B, C, D, E is BFS on the same graph, and A, C, D, E, B is the loop that pushes all neighbors at once.",
    },
  },
  {
    prompt: {
      ko: "같은 재귀 DFS 가 끝난 뒤 edgeTo 를 C 에서 거꾸로 따라가 얻은 A 에서 C 까지의 길은?",
      en: "After the same recursive DFS, what path from A to C do you get by following edgeTo back from C?",
    },
    choices: [
      { ko: "A-B-D-C", en: "A-B-D-C" },
      { ko: "A-C", en: "A-C" },
      { ko: "A-B-C", en: "A-B-C" },
      { ko: "A-D-C", en: "A-D-C" },
    ],
    answer: 0,
    explanation: {
      ko: "C 는 D 에서 처음 들어갔으므로 edgeTo[C] = D, edgeTo[D] = B, edgeTo[B] = A 다. C 는 A 와 간선 하나로 이어져 있고 BFS 라면 A-C 를 찾지만, DFS 는 어떤 길을 찾을 뿐 가장 짧은 길을 보장하지 않는다.",
      en: "C was first entered from D, so edgeTo[C] = D, edgeTo[D] = B, edgeTo[B] = A. C is one edge from A and BFS would find A-C, but DFS only finds some path, with no promise that it is the shortest.",
    },
  },
  {
    prompt: {
      ko: "같은 그래프에서 ArrayDeque 를 스택으로 쓰는 반복문 DFS 를 돌린다. 정점을 꺼낼 때 표시하고, 표시 없는 이웃을 알파벳 순서로 모두 push 한다. 방문 순서는?",
      en: "On the same graph, run an iterative DFS that uses ArrayDeque as a stack: mark a vertex when it is popped and push all its unmarked neighbors in alphabetical order. What is the visiting order?",
    },
    choices: [
      { ko: "A, B, D, C, E", en: "A, B, D, C, E" },
      { ko: "A, B, C, D, E", en: "A, B, C, D, E" },
      { ko: "A, C, B, D, E", en: "A, C, B, D, E" },
      { ko: "A, C, D, E, B", en: "A, C, D, E, B" },
    ],
    answer: 3,
    explanation: {
      ko: "A 의 이웃을 B, C 순서로 쌓으면 꼭대기의 C 가 먼저 나온다. C 에서 D 를, D 에서 B 와 E 를 쌓으니 E 가 먼저 나오고, 그다음 B 가 나온다. 남은 B 사본은 이미 방문해서 건너뛴다. 이웃을 거꾸로 쌓으면 재귀와 같은 A, B, D, C, E 가 된다.",
      en: "Pushing A's neighbors as B, C leaves C on top, so C comes out first. C pushes D, D pushes B and E, so E comes out next, then B. The leftover copy of B is already visited and is skipped. Pushing neighbors in reverse gives the recursive order A, B, D, C, E.",
    },
  },
  {
    prompt: {
      ko: "같은 재귀 DFS 에서 정점이 끝나는 순서(후위 순서, 이웃을 다 보고 돌아가는 순서)는?",
      en: "In the same recursive DFS, in what order do vertices finish (postorder: the order in which they return after seeing all neighbors)?",
    },
    choices: [
      { ko: "E, D, C, B, A", en: "E, D, C, B, A" },
      { ko: "A, B, D, C, E", en: "A, B, D, C, E" },
      { ko: "C, E, D, B, A", en: "C, E, D, B, A" },
      { ko: "C, D, E, B, A", en: "C, D, E, B, A" },
    ],
    answer: 2,
    explanation: {
      ko: "가장 먼저 끝나는 것은 C 다. 이웃 A, D 가 모두 표시되어 들어갈 곳이 없다. 그다음 D 가 E 로 들어가 E 가 끝나고, 이웃을 다 본 D, 그다음 B, 마지막으로 A 가 끝난다. A, B, D, C, E 는 들어간 순서(전위 순서)다.",
      en: "C finishes first: its neighbors A and D are both marked, so there is nowhere to go. Then D goes into E and E finishes, then D, having seen all its neighbors, then B, and finally A. A, B, D, C, E is the order they were entered (preorder).",
    },
  },
  {
    prompt: {
      ko: "정점 10만 개가 한 줄로 이어진 그래프에서 재귀 DFS 가 StackOverflowError 를 던졌다. 가장 알맞은 고침은?",
      en: "On a graph of 100,000 vertices joined in one line, a recursive DFS throws StackOverflowError. What is the best fix?",
    },
    choices: [
      {
        ko: "StackOverflowError 를 catch 하고 탐색을 이어 간다",
        en: "Catch the StackOverflowError and carry on searching",
      },
      {
        ko: "재귀를 ArrayDeque 스택을 쓰는 반복문으로 바꾼다",
        en: "Replace the recursion with a loop over an ArrayDeque stack",
      },
      {
        ko: "인접 목록을 인접 행렬로 바꾼다",
        en: "Switch from adjacency lists to an adjacency matrix",
      },
      {
        ko: "marked 를 boolean[] 대신 HashSet 으로 바꾼다",
        en: "Use a HashSet for marked instead of boolean[]",
      },
    ],
    answer: 1,
    explanation: {
      ko: "호출 깊이가 10만이라 스레드 스택이 넘친 것이다. 반복문으로 바꾸면 스택이 힙의 ArrayDeque 에 있어 필요한 만큼 늘어난다. -Xss 로 스택을 키우는 방법도 있지만 입력 깊이를 모르면 반복문이 확실하다. 예외를 잡으면 탐색이 중간에서 끊기고, 행렬이나 HashSet 은 호출 깊이를 바꾸지 못한다.",
      en: "The call depth of 100,000 overflowed the thread stack. With a loop, the stack is an ArrayDeque on the heap that grows as needed. Raising the stack with -Xss also works, but if you do not know how deep the input is, the loop is the reliable fix. Catching the error leaves the search cut off halfway, and a matrix or a HashSet does not change the call depth.",
    },
  },
  {
    prompt: {
      ko: "정점 A 부터 H 까지, 간선 A-B, A-C, B-D, C-D, D-E, F-G 인 그래프(H 는 간선 없음)에서 algs4 의 CC 처럼 연결 요소를 센다. 모든 정점을 차례로 보며 표시 없는 정점에서 DFS 를 새로 시작할 때, DFS 를 시작하는 횟수는?",
      en: "Count connected components, as algs4's CC does, in the graph with vertices A to H and edges A-B, A-C, B-D, C-D, D-E, F-G (H has no edges). Going through the vertices in order and starting a new DFS at each unmarked one, how many DFS runs are started?",
    },
    choices: [
      { ko: "1번", en: "1" },
      { ko: "2번", en: "2" },
      { ko: "3번", en: "3" },
      { ko: "8번", en: "8" },
    ],
    answer: 2,
    explanation: {
      ko: "A 에서 시작한 DFS 가 A 부터 E 까지 표시하고, 다음 표시 없는 F 에서 시작한 DFS 가 F, G 를, 마지막으로 H 에서 시작한 DFS 가 H 를 표시한다. 시작 횟수가 곧 연결 요소 수 3 이다. 8번은 정점마다 새로 시작하는 경우인데, 이미 표시된 정점에서는 시작하지 않는다.",
      en: "The DFS from A marks A through E, the next unmarked vertex F starts a DFS that marks F and G, and finally a DFS from H marks H. The number of starts is the number of components, 3. Eight would mean starting at every vertex, but a DFS is never started from a vertex that is already marked.",
    },
  },
];
