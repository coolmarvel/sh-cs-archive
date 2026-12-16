// 다익스트라 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DIJKSTRA_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "무방향 그래프의 간선과 무게가 A-B 4, A-C 1, B-C 2, B-D 5, C-D 8, D-E 3 이다. A 에서 다익스트라를 돌릴 때 정점을 확정하는 순서는?",
      en: "An undirected graph has edges and weights A-B 4, A-C 1, B-C 2, B-D 5, C-D 8, D-E 3. Running Dijkstra from A, in what order are vertices settled?",
    },
    choices: [
      { ko: "A, B, C, D, E", en: "A, B, C, D, E" },
      { ko: "A, C, B, D, E", en: "A, C, B, D, E" },
      { ko: "A, C, D, B, E", en: "A, C, D, B, E" },
      { ko: "A, B, D, C, E", en: "A, B, D, C, E" },
    ],
    answer: 1,
    explanation: {
      ko: "A 를 확정하면 C 가 1, B 가 4 다. C 를 확정하며 B 를 1 + 2 = 3 으로 고치고, B(3) 를 확정하며 D 를 8 로 고친다. 그다음 D(8), E(11) 순서다. A, B, C, D, E 는 무게를 무시한 BFS 순서이고, 재귀 DFS 도 이 그래프에서는 A, B, C, D, E 다. A, B, D, C, E 는 B-C 간선이 없는 DFS 레슨 그래프의 재귀 DFS 순서다.",
      en: "Settling A gives C 1 and B 4. Settling C corrects B to 1 + 2 = 3, and settling B (3) corrects D to 8. Then come D (8) and E (11). A, B, C, D, E is the BFS order, which ignores weights, and recursive DFS also gives A, B, C, D, E on this graph. A, B, D, C, E is the recursive DFS order on the DFS lesson's graph, which has no B-C edge.",
    },
  },
  {
    prompt: {
      ko: "같은 그래프에서 A 부터 E 까지 가장 싼 길과 그 무게는?",
      en: "On the same graph, what is the cheapest path from A to E and its weight?",
    },
    choices: [
      { ko: "A-B-D-E, 12", en: "A-B-D-E, 12" },
      { ko: "A-C-D-E, 12", en: "A-C-D-E, 12" },
      { ko: "A-C-B-D-E, 11", en: "A-C-B-D-E, 11" },
      { ko: "A-B-C-D-E, 17", en: "A-B-C-D-E, 17" },
    ],
    answer: 2,
    explanation: {
      ko: "1 + 2 + 5 + 3 = 11 이다. BFS 는 간선이 3개로 가장 적은 A-B-D-E 를 고르지만 무게는 4 + 5 + 3 = 12 다. 간선 수가 가장 적은 길과 무게가 가장 작은 길은 다를 수 있다.",
      en: "1 + 2 + 5 + 3 = 11. BFS picks A-B-D-E, which has the fewest edges (3), but its weight is 4 + 5 + 3 = 12. The path with fewest edges and the path of smallest weight can differ.",
    },
  },
  {
    prompt: {
      ko: "같은 실행을 자바 PriorityQueue 로 짠 게으른 방식으로 한다. 큐에서 꺼냈지만 낡은 항목이라 건너뛰는 항목은?",
      en: "The same run uses the lazy approach with Java's PriorityQueue. Which entries are polled but skipped as stale?",
    },
    choices: [
      { ko: "(4,B) 와 (9,D)", en: "(4,B) and (9,D)" },
      { ko: "(3,B) 와 (8,D)", en: "(3,B) and (8,D)" },
      { ko: "(9,D) 하나", en: "Only (9,D)" },
      { ko: "없다", en: "None" },
    ],
    answer: 0,
    explanation: {
      ko: "C 를 확정할 때 B 를 4 에서 3 으로 고치며 (3,B) 를 새로 넣으므로 (4,B) 가 큐에 남는다. B 를 확정할 때 D 를 9 에서 8 로 고치며 (9,D) 가 남는다. 둘은 나중에 꺼냈을 때 거리가 distTo 보다 커서 건너뛴다. 항목은 모두 7개 넣고 7개 꺼낸다.",
      en: "Settling C corrects B from 4 to 3 and adds (3,B), leaving (4,B) in the queue. Settling B corrects D from 9 to 8, leaving (9,D). When polled later, both have a distance larger than distTo and are skipped. Seven entries go in and seven come out.",
    },
  },
  {
    prompt: {
      ko: "자바 PriorityQueue 로 다익스트라를 짤 때, 거리가 줄면 큐 안의 항목을 고치는 대신 새 항목을 넣는 까닭은?",
      en: "When writing Dijkstra with Java's PriorityQueue, why add a new entry when a distance drops instead of changing the entry already in the queue?",
    },
    choices: [
      {
        ko: "같은 정점이 큐에 두 번 들어가야 답이 맞기 때문에",
        en: "Because the answer is only correct if the same vertex is in the queue twice",
      },
      {
        ko: "PriorityQueue 에는 우선순위를 바꾸는 메서드가 없고 remove(Object) 는 선형 시간이라서",
        en: "Because PriorityQueue has no method to change a priority and remove(Object) takes linear time",
      },
      {
        ko: "PriorityQueue 는 같은 값의 원소를 넣으면 예외를 던지기 때문에",
        en: "Because PriorityQueue throws an exception when an equal element is added",
      },
      {
        ko: "새 항목을 넣으면 시간이 O(V + E) 로 줄어서",
        en: "Because adding new entries brings the time down to O(V + E)",
      },
    ],
    answer: 1,
    explanation: {
      ko: "자바 문서에 따르면 offer, poll 은 O(log n) 이지만 remove(Object) 와 contains(Object) 는 선형 시간이고, 값 줄이기(decrease-key) 메서드는 없다. 그래서 새 항목을 넣고 낡은 항목은 꺼낼 때 건너뛴다. algs4 의 IndexMinPQ 처럼 값 줄이기가 되는 인덱스 우선순위 큐를 쓰면 낡은 항목이 생기지 않는다.",
      en: "According to the Java documentation, offer and poll are O(log n) but remove(Object) and contains(Object) are linear, and there is no decrease-key method. So a new entry is added and the stale one is skipped when polled. An indexed priority queue with decrease-key, like algs4's IndexMinPQ, never leaves stale entries.",
    },
  },
  {
    prompt: {
      ko: "방향 그래프 A->B 2, A->C 4, C->B -3, B->D 1 에서 A 부터, 꺼낸 정점은 확정하고 다시는 고치지 않는(settled 배열) 버전을 돌리면 끝난 뒤 distTo[D] 는?",
      en: "On the directed graph A->B 2, A->C 4, C->B -3, B->D 1, run from A the version that settles a polled vertex and never corrects it again (a settled array). What is distTo[D] at the end?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "5", en: "5" },
    ],
    answer: 2,
    explanation: {
      ko: "B 를 2 로 확정하고 D 를 2 + 1 = 3 으로 확정한 뒤에야 C(4) 를 꺼낸다. C->B 로 4 - 3 = 1 이 나오지만 B 는 이미 확정이라 고치지 않으니 D 는 3 으로 남는다. 실제 최단 거리는 A->C->B->D 로 2 다. 음수 간선이 있으면 이 버전은 틀릴 수 있고, 꺼낸 정점을 다시 넣을 수 있는 버전은 답은 맞지만 최악에 지수 시간이 걸릴 수 있다(algs4).",
      en: "B is settled at 2 and D at 2 + 1 = 3 before C (4) is polled. C->B then gives 4 - 3 = 1, but B is already settled and is not corrected, so D stays at 3. The true shortest distance is 2, via A->C->B->D. With negative edges this version can be wrong, and the version that lets a polled vertex back in gets the right answer but can take exponential time in the worst case (algs4).",
    },
  },
  {
    prompt: {
      ko: "음수 간선을 없애려고 위 방향 그래프의 모든 간선에 3 을 더한 뒤 다익스트라를 돌리면 어떻게 될까?",
      en: "To get rid of the negative edge, 3 is added to every edge of the directed graph above before running Dijkstra. What happens?",
    },
    choices: [
      {
        ko: "모든 길에 똑같이 3 이 더해지므로 최단 경로는 그대로다",
        en: "Every path gains the same 3, so the shortest paths stay the same",
      },
      {
        ko: "간선 수만큼 더해져 간선이 많은 길이 불리해지므로, B 까지의 최단 경로가 A->C->B 에서 A->B 로 바뀐다",
        en: "Each path gains 3 per edge, which penalizes paths with more edges, so the shortest path to B changes from A->C->B to A->B",
      },
      {
        ko: "무게 0 인 간선이 생겨 다익스트라가 예외를 던진다",
        en: "An edge of weight 0 appears and Dijkstra throws an exception",
      },
      {
        ko: "음수 사이클이 생겨 최단 경로가 없어진다",
        en: "A negative cycle appears and shortest paths stop existing",
      },
    ],
    answer: 1,
    explanation: {
      ko: "3 을 더하면 A->B 5, A->C 7, C->B 0, B->D 4 다. B 까지 A->B 는 5, A->C->B 는 7 이라 원래 답이던 A->C->B 가 밀려난다. algs4 4.4절 연습 문제도 '모든 간선에 상수를 더해도 최단 경로는 바뀌지 않는다'를 거짓으로 답한다. 무게 0 은 다익스트라에 문제가 없다.",
      en: "After adding 3: A->B 5, A->C 7, C->B 0, B->D 4. To B, A->B costs 5 and A->C->B costs 7, so the original answer A->C->B is pushed out. The algs4 section 4.4 exercise also answers 'adding a constant to every edge weight does not change the solution' with false. Weight 0 is no problem for Dijkstra.",
    },
  },
];
