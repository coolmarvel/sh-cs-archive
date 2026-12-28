// 그래프의 "너비 우선 탐색" 묶음 (plans/0005, plans/0006).
// 큰 레슨 bfs 를 언어 없는 작은 레슨 여덟 편으로 나눴다. 묶음 이름이 옛 레슨과 같아 옛 주소가 그대로 이 묶음 쪽이다(ADR-0016).
import { group, lesson, type GroupEntry } from "../catalog-model";

export const BFS_GROUP: GroupEntry = group(
  "bfs",
  { ko: "너비 우선 탐색", en: "Breadth-first search" },
  {
    ko: "그래프를 가까운 곳부터 한 겹씩 찾기: 점과 선, 담는 법, 표시하는 때, 길 되짚기, 미로, 양쪽에서 찾기, 여러 곳에서 시작하기",
    en: "Searching a graph ring by ring from near to far: dots and lines, how to store them, when to mark, tracing the path, mazes, searching from both ends, and many starts at once",
  },
  [
    lesson({
      slug: "graph-dots-and-lines",
      title: {
        ko: "그래프: 점과 선으로 옮긴 관계",
        en: "Graphs: relations drawn as dots and lines",
      },
      summary: {
        ko: "정점과 간선으로 관계를 옮기기, 그림의 모양은 뜻이 없는 까닭, 방향과 무게, 차수와 경로와 사이클, 선이 얼마나 많을 수 있나",
        en: "Turning relations into vertices and edges, why the shape of the drawing means nothing, directions and weights, degrees, paths and cycles, and how many lines there can be",
      },
      keywords: {
        ko: [
          "그래프",
          "정점",
          "간선",
          "노드",
          "이웃",
          "차수",
          "경로",
          "사이클",
          "방향 그래프",
          "가중치 그래프",
          "트리",
          "성긴 그래프",
        ],
        en: [
          "graph",
          "vertex",
          "edge",
          "node",
          "neighbor",
          "degree",
          "path",
          "cycle",
          "directed graph",
          "weighted graph",
          "tree",
          "sparse graph",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "graph-in-memory",
      title: {
        ko: "그래프 담기: 이웃 목록과 표",
        en: "Storing a graph: neighbor lists and a table",
      },
      summary: {
        ko: "이웃만 적는 인접 리스트와 모든 짝의 칸을 두는 인접 행렬, 드는 자리와 시간을 재어 견주기, 표가 나을 때, 방향과 무게를 적는 법",
        en: "Adjacency lists that hold only neighbors and an adjacency matrix with a cell for every pair, their space and time measured side by side, when the table is better, and how to store directions and weights",
      },
      keywords: {
        ko: [
          "인접 리스트",
          "인접 목록",
          "인접 행렬",
          "그래프 저장",
          "그래프 표현",
          "adjacency list",
          "adjacency matrix",
          "희소 그래프",
          "밀집 그래프",
        ],
        en: [
          "adjacency list",
          "adjacency matrix",
          "graph representation",
          "storing a graph",
          "sparse",
          "dense",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "bfs-ring-by-ring",
      title: {
        ko: "너비 우선 탐색: 가까운 곳부터 한 겹씩",
        en: "Breadth-first search: one ring at a time",
      },
      summary: {
        ko: "큐 하나로 가까운 겹부터 찾기, 겹의 차례가 지켜지는 까닭, 처음 찾은 걸음 수가 가장 작은 까닭, 걸리는 시간, 줄의 앞을 빼는 비용",
        en: "Finding the nearest places first with one queue, why the rings stay in order, why the first number is the smallest, the time it takes, and the cost of removing the front of the queue",
      },
      keywords: {
        ko: [
          "BFS",
          "너비 우선 탐색",
          "큐",
          "레벨",
          "최단 거리",
          "그래프 탐색",
          "O(V + E)",
          "넓이 우선 탐색",
        ],
        en: [
          "BFS",
          "breadth-first search",
          "queue",
          "level",
          "shortest distance",
          "graph traversal",
          "O(V + E)",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "bfs-mark-on-entry",
      title: {
        ko: "표시는 줄에 세울 때: 같은 곳이 두 번 서지 않게",
        en: "Mark it on the way in: no place queues twice",
      },
      summary: {
        ko: "방문 표시를 큐에 넣을 때 하는 까닭, 꺼낼 때 표시하면 줄에 서는 수, 선이 많을 때의 메모리와 시간을 재기, 표시하지 않으면 끝나지 않는 까닭, 표시를 적는 곳",
        en: "Why to mark a place when it joins the queue, how many entries marking on the way out makes, memory and time measured with many lines, why a search without marks never ends, and where to keep the marks",
      },
      keywords: {
        ko: [
          "방문 표시",
          "visited",
          "중복 방문",
          "큐에 넣을 때 표시",
          "BFS 메모리 초과",
          "BFS 시간 초과",
          "방문 배열",
        ],
        en: [
          "visited",
          "mark on enqueue",
          "duplicate entries",
          "BFS out of memory",
          "visited array",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "bfs-shortest-path",
      title: {
        ko: "길 되짚기: 온 곳을 적어 두고 거꾸로 읽는다",
        en: "Tracing the path: note where you came from, read it backwards",
      },
      summary: {
        ko: "온 곳을 하나씩만 적어 가장 짧은 길 찾기, 도착점에서 거꾸로 읽는 까닭, 적은 것이 나무가 되는 모양, 가장 짧은 길이 몇 개인지 세기",
        en: "Finding a shortest path by noting one place each, why it is read from the end, how the notes form a tree, and counting how many shortest paths there are",
      },
      keywords: {
        ko: [
          "최단 경로",
          "경로 복원",
          "부모 배열",
          "BFS 트리",
          "역추적",
          "최단 경로의 수",
          "edgeTo",
        ],
        en: [
          "shortest path",
          "path reconstruction",
          "parent array",
          "BFS tree",
          "number of shortest paths",
          "edgeTo",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "bfs-on-a-grid",
      title: {
        ko: "미로와 격자: 칸이 점이고 옆 칸이 이웃이다",
        en: "Mazes and grids: cells are dots, next-door cells are neighbors",
      },
      summary: {
        ko: "격자를 그래프로 보기, 이웃을 자리에서 계산하기, 판의 끝에서 하기 쉬운 실수, 움직이는 법 바꾸기, 잰 시간, 밀기 퍼즐의 모양을 점으로 보기",
        en: "Seeing a grid as a graph, calculating neighbors from the position, a common mistake at the edge of the board, other ways of moving, measured times, and a sliding puzzle whose arrangements are the dots",
      },
      keywords: {
        ko: [
          "미로",
          "격자",
          "미로 탐색",
          "2차원 배열 탐색",
          "네 방향",
          "여덟 방향",
          "플러드 필",
          "리 알고리즘",
          "8 퍼즐",
          "맨해튼 거리",
        ],
        en: [
          "maze",
          "grid",
          "2D array search",
          "four directions",
          "eight directions",
          "flood fill",
          "Lee algorithm",
          "8 puzzle",
          "Manhattan distance",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "bfs-from-both-ends",
      title: {
        ko: "양쪽에서 찾기: 가운데에서 만난다",
        en: "Searching from both ends: meet in the middle",
      },
      summary: {
        ko: "출발점과 도착점에서 함께 번지기, 겹이 커지는 빠르기에 따라 줄어드는 일, 한 겹을 마친 다음에 쪽을 바꾸는 까닭, 사람 사이의 거리, 쓸 수 없는 때",
        en: "Spreading from the start and the goal together, how the saving depends on how fast the rings grow, why to finish a ring before switching sides, the distance between people, and when it does not work",
      },
      keywords: {
        ko: [
          "양방향 탐색",
          "양방향 BFS",
          "bidirectional search",
          "여섯 단계 분리",
          "중간에서 만나기",
          "몇 다리 건너",
        ],
        en: [
          "bidirectional search",
          "bidirectional BFS",
          "meet in the middle",
          "six degrees of separation",
          "four degrees of separation",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "bfs-many-starts",
      title: {
        ko: "여러 곳에서 한꺼번에: 가장 가까운 약국",
        en: "Many starts at once: the nearest pharmacy",
      },
      summary: {
        ko: "출발점을 모두 거리 0 으로 줄에 세우기, 한 바퀴로 모든 곳의 가장 가까운 출발점 찾기, 맞는 까닭과 가상의 점, 잰 시간, 구역 나누기, 알 수 없는 것",
        en: "Putting every start into the queue with distance 0, finding the nearest start for every place in one round, why it is right and the imagined dot, measured times, dividing into zones, and what it does not tell",
      },
      keywords: {
        ko: [
          "다중 출발점 BFS",
          "멀티 소스 BFS",
          "multi-source BFS",
          "가장 가까운 곳",
          "거리 변환",
          "distance transform",
          "구역 나누기",
        ],
        en: [
          "multi-source BFS",
          "nearest facility",
          "distance transform",
          "grassfire transform",
          "zones",
          "Voronoi",
        ],
      },
      status: "published",
    }),
  ],
  "bfs",
);
