// BFS 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "간선 A-B, A-C, B-D, C-D, D-E 인 그래프에서 A 부터 BFS 를 돌린다. 이웃은 알파벳 순서로 본다. 큐에서 꺼내는 순서는?",
      en: "Run BFS from A on the graph with edges A-B, A-C, B-D, C-D, D-E, looking at neighbours in alphabetical order. In what order are vertices taken from the queue?",
    },
    choices: [
      { ko: "A, B, D, E, C", en: "A, B, D, E, C" },
      { ko: "A, B, C, D, E", en: "A, B, C, D, E" },
      { ko: "A, C, B, D, E", en: "A, C, B, D, E" },
      { ko: "A, B, D, C, E", en: "A, B, D, C, E" },
    ],
    answer: 1,
    explanation: {
      ko: "A 를 꺼내 B, C 를 넣고(큐 B, C), B 를 꺼내 D 를 넣고(C, D), C 를 꺼낼 때 D 는 이미 표시되어 넣지 않고(D), D 를 꺼내 E 를 넣는다. A, B, D, C, E 는 한 갈래를 끝까지 파고드는 재귀 DFS(같은 알파벳 순서)의 방문 순서다.",
      en: "Take A and add B, C (queue B, C); take B and add D (C, D); when C is taken D is already marked (D); take D and add E. A, B, D, C, E is the order a recursive DFS (same alphabetical order) visits, following one branch to the end.",
    },
  },
  {
    prompt: {
      ko: "같은 그래프에서 표시를 큐에 넣을 때가 아니라 꺼낼 때 하면(꺼낸 정점을 건너뛰는 검사도 없이) 무슨 일이 생기나?",
      en: "On the same graph, what happens if vertices are marked when taken from the queue instead of when added (with no check that skips already-taken vertices)?",
    },
    choices: [
      {
        ko: "D 가 큐에 두 번 들어가고, 그 바람에 E 도 두 번 들어간다",
        en: "D enters the queue twice, and because of that E does too",
      },
      { ko: "아무 차이 없다", en: "Nothing changes" },
      { ko: "E 에 영영 닿지 못한다", en: "E is never reached" },
      { ko: "끝나지 않고 계속 돈다", en: "It never terminates" },
    ],
    answer: 0,
    explanation: {
      ko: "C 를 꺼낼 때 D 는 아직 큐에서 기다리느라 표시가 없어 또 들어간다. D 를 두 번 처리하니 E 도 두 번 들어가, 정점 5개를 7번 꺼낸다. 표시된 정점은 다시 넣지 않으니 끝나기는 한다.",
      en: "When C is taken, D is still waiting in the queue unmarked, so it is added again. D is processed twice, so E is added twice, and five vertices are taken seven times. Marked vertices are never added again, so it does terminate.",
    },
  },
  {
    prompt: {
      ko: "같은 그래프에서 A 부터 BFS 를 끝냈을 때 distTo[E] 는?",
      en: "After BFS from A on the same graph, what is distTo[E]?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
    ],
    answer: 2,
    explanation: {
      ko: "E 로 가려면 D 를 거쳐야 하고, D 는 A 에서 간선 2개(A-B-D 또는 A-C-D)다. 그래서 E 는 3 이다. 겹으로 보면 A(0), B, C(1), D(2), E(3)다.",
      en: "E can only be reached through D, and D is two edges from A (A-B-D or A-C-D), so E is 3. By layers: A (0), B and C (1), D (2), E (3).",
    },
  },
  {
    prompt: {
      ko: "BFS 가 거리 d 인 정점을 큐에서 막 꺼냈다. 이때 큐에 남아 있는 정점들의 거리로 가능한 것은?",
      en: "BFS has just taken a vertex at distance d from the queue. What distances can the vertices left in the queue have?",
    },
    choices: [
      { ko: "아무 거리나 섞여 있을 수 있다", en: "Any mix of distances" },
      { ko: "d 와 d + 1 뿐이다", en: "Only d and d + 1" },
      { ko: "d + 1 뿐이다", en: "Only d + 1" },
      {
        ko: "d 보다 작은 거리도 있을 수 있다",
        en: "Possibly distances smaller than d",
      },
    ],
    answer: 1,
    explanation: {
      ko: "거리 d 인 정점이 넣는 정점은 모두 d + 1 이므로, 큐에는 거리 d 인 정점들 뒤에 거리 d + 1 인 정점들이 서 있다. 같은 겹의 정점이 아직 남아 있을 수 있어서 d 도 가능하다. 이 성질 덕분에 가까운 정점부터 꺼내고, 처음 적은 distTo 가 가장 짧은 거리가 된다.",
      en: "Every vertex added by a distance-d vertex has distance d + 1, so the queue holds distance-d vertices followed by distance-(d + 1) vertices. Vertices from the same layer may still be waiting, so d is possible too. This is why vertices leave nearest first and the first distTo written is the shortest.",
    },
  },
  {
    prompt: {
      ko: "정점 V 개, 간선 E 개인 그래프를 인접 목록으로 담았다. BFS 의 시간은?",
      en: "A graph with V vertices and E edges is stored as adjacency lists. How long does BFS take?",
    },
    choices: [
      { ko: "O(V + E)", en: "O(V + E)" },
      { ko: "O(V^2)", en: "O(V^2)" },
      { ko: "O(V x E)", en: "O(V x E)" },
      { ko: "O(E log V)", en: "O(E log V)" },
    ],
    answer: 0,
    explanation: {
      ko: "정점마다 큐에 한 번 넣고 한 번 꺼내고(V), 정점마다 이웃 목록을 한 번만 훑는다(E). O(V^2) 는 인접 행렬로 담았을 때다. 정점 하나의 이웃을 찾으려고 한 줄 V 칸을 다 봐야 하기 때문이다.",
      en: "Each vertex is added and removed once (V), and each vertex's neighbour list is scanned once (E). O(V^2) is what you get with an adjacency matrix, because finding one vertex's neighbours means scanning a whole row of V cells.",
    },
  },
  {
    prompt: {
      ko: "자바에서 BFS 의 큐로 ArrayDeque<Integer> 를 쓴다. 맞는 설명은?",
      en: "A Java BFS uses ArrayDeque<Integer> as its queue. Which statement is true?",
    },
    choices: [
      {
        ko: "빈 큐에서 poll() 을 부르면 예외를 던진다",
        en: "poll() on an empty queue throws an exception",
      },
      {
        ko: "offer(null) 은 NullPointerException 을 던진다",
        en: "offer(null) throws NullPointerException",
      },
      {
        ko: "여러 스레드가 동기화 없이 함께 써도 안전하다",
        en: "It is safe to share between threads without synchronization",
      },
      {
        ko: "크기를 정해 두면 그 이상은 넣을 수 없다",
        en: "Once given a size, it cannot hold more than that",
      },
    ],
    answer: 1,
    explanation: {
      ko: "ArrayDeque 는 null 을 받지 않는다. 빈 큐에서 poll() 은 null 을 돌려주고(예외는 remove()), 스레드 안전하지 않으며, 크기 제한 없이 필요한 만큼 늘어난다(자바 21 문서).",
      en: "ArrayDeque prohibits null. poll() on an empty queue returns null (remove() is the one that throws), it is not thread-safe, and it has no capacity limit, growing as needed (Java 21 documentation).",
    },
  },
];
