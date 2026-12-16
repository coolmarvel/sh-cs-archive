// 이진 탐색 트리와 균형 확인 퀴즈 (DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const BINARY_SEARCH_TREE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "뿌리가 50 이고 왼쪽 자식이 30, 오른쪽 자식이 70 인 이진 탐색 트리가 있습니다. 30 의 오른쪽 자식이 될 수 있는 키는 무엇인가요?",
      en: "A binary search tree has root 50 with left child 30 and right child 70. Which key can be the right child of 30?",
    },
    choices: [
      { ko: "20", en: "20" },
      { ko: "60", en: "60" },
      { ko: "40", en: "40" },
      { ko: "75", en: "75" },
    ],
    answer: 2,
    explanation: {
      ko: "30 보다 크면서 50 보다 작아야 한다. 60 은 부모 30 보다 크지만 50 의 왼쪽 하위 트리에 들어가므로 규칙을 깬다.",
      en: "It must be larger than 30 and smaller than 50. 60 is larger than its parent 30, but it would sit in the left subtree of 50 and break the rule.",
    },
  },
  {
    prompt: {
      ko: "1 부터 10,000 까지 차례로 보통 이진 탐색 트리와 TreeMap 에 넣었습니다. 높이는 어떻게 되나요?",
      en: "Keys 1 to 10,000 go in order into a plain binary search tree and into a TreeMap. What are the heights?",
    },
    choices: [
      {
        ko: "보통 나무는 10,000, TreeMap 은 많아야 26",
        en: "10,000 for the plain tree, at most 26 for TreeMap",
      },
      { ko: "둘 다 14층 안팎", en: "About 14 for both" },
      { ko: "둘 다 10,000", en: "10,000 for both" },
      { ko: "보통 나무는 5,000, TreeMap 은 100", en: "5,000 for the plain tree, 100 for TreeMap" },
    ],
    answer: 0,
    explanation: {
      ko: "정렬된 차례로 넣으면 새 키가 늘 맨 오른쪽에 붙어 한 줄이 된다. 레드블랙 트리의 높이는 2 log2(n + 1) 이하라 많아야 26 이고, 실제로 재니 24 였다.",
      en: "In sorted order each new key lands at the far right and the tree becomes a chain. A red-black tree has height at most 2 log2(n + 1), so at most 26 here, and it measured 24.",
    },
  },
  {
    prompt: {
      ko: "자식이 둘인 노드를 지울 때 후속자의 키를 베낍니다. 그다음 후속자가 있던 노드를 지우는 일이 쉬운 까닭은 무엇인가요?",
      en: "To delete a node with two children you copy the key of its successor. Why is it then easy to delete the node that held the successor?",
    },
    choices: [
      {
        ko: "후속자는 언제나 뿌리의 자식이라서",
        en: "The successor is always a child of the root",
      },
      { ko: "후속자는 언제나 잎이라서", en: "The successor is always a leaf" },
      { ko: "후속자는 언제나 검정 노드라서", en: "The successor is always a black node" },
      {
        ko: "후속자는 왼쪽 자식이 없어 자식이 많아야 하나라서",
        en: "The successor has no left child, so it has at most one child",
      },
    ],
    answer: 3,
    explanation: {
      ko: "후속자는 오른쪽 하위 트리의 맨 왼쪽 노드다. 왼쪽 자식이 있으면 그쪽이 더 작으므로 맨 왼쪽이 아니다. 오른쪽 자식은 있을 수 있어 늘 잎인 것은 아니다.",
      en: "The successor is the leftmost node of the right subtree. If it had a left child, that child would be further left. It may still have a right child, so it is not always a leaf.",
    },
  },
  {
    prompt: {
      ko: "레드블랙 트리에 빨강 노드 x 를 넣었더니 부모와 삼촌이 모두 빨강입니다. TreeMap 은 무엇을 하나요?",
      en: "A red node x goes into a red-black tree, and both its parent and its uncle are red. What does TreeMap do?",
    },
    choices: [
      { ko: "조부모를 한 번 돌리고 끝낸다", en: "Rotates the grandparent once and stops" },
      {
        ko: "부모와 삼촌을 검정, 조부모를 빨강으로 바꾸고 조부모를 다시 본다",
        en: "Paints the parent and uncle black and the grandparent red, then looks at the grandparent",
      },
      { ko: "x 를 검정으로 바꾸고 끝낸다", en: "Paints x black and stops" },
      { ko: "부모를 돌린 다음 조부모를 돌린다", en: "Rotates the parent, then the grandparent" },
    ],
    answer: 1,
    explanation: {
      ko: "삼촌이 빨강이면 돌리지 않고 색만 바꾼다. 조부모가 빨강이 되어 그 위와 부딪칠 수 있으므로 x 를 조부모로 옮겨 되풀이한다. 회전은 삼촌이 검정일 때 한다.",
      en: "With a red uncle there is no rotation, only recoloring. The grandparent is now red and may clash with the node above it, so x moves there and the loop repeats. Rotations happen when the uncle is black.",
    },
  },
  {
    prompt: {
      ko: "키 20, 30, 40, 50, 60, 70, 80 이 든 TreeMap 에서 floorKey(65) 는 무엇인가요?",
      en: "A TreeMap holds the keys 20, 30, 40, 50, 60, 70, 80. What is floorKey(65)?",
    },
    choices: [
      { ko: "60", en: "60" },
      { ko: "70", en: "70" },
      { ko: "null", en: "null" },
      { ko: "50", en: "50" },
    ],
    answer: 0,
    explanation: {
      ko: "65 이하에서 가장 큰 키다. 65 를 찾는 길에서 마지막으로 오른쪽으로 꺾은 노드이기도 하다. 70 은 ceilingKey(65) 의 답이다.",
      en: "It is the largest key at most 65, which is also the last node where the search for 65 turned right. 70 is the answer of ceilingKey(65).",
    },
  },
  {
    prompt: {
      ko: 'new TreeSet<String>(Comparator.comparingInt(String::length)) 에 "heap" 을 넣고 "tree" 를 넣었습니다. 결과는 무엇인가요?',
      en: 'You add "heap" and then "tree" to new TreeSet<String>(Comparator.comparingInt(String::length)). What happens?',
    },
    choices: [
      { ko: "둘 다 들어가고 사전순으로 선다", en: "Both go in, in alphabetical order" },
      {
        ko: '"tree" 가 "heap" 을 밀어내고 하나만 남는다',
        en: '"tree" replaces "heap" and only one stays',
      },
      {
        ko: '"heap" 만 남고, 두 번째 add 는 false 를 돌려준다',
        en: 'Only "heap" stays, and the second add returns false',
      },
      { ko: "IllegalArgumentException 이 난다", en: "It throws IllegalArgumentException" },
    ],
    answer: 2,
    explanation: {
      ko: "두 글자 수가 같아 비교가 0 이므로 TreeSet 에게는 같은 원소다. equals 는 보지 않는다. thenComparing 으로 동점을 가리면 둘 다 들어간다.",
      en: "Both have four letters, so the comparison is 0 and TreeSet treats them as the same element. It does not look at equals. Break the tie with thenComparing and both go in.",
    },
  },
  {
    prompt: {
      ko: "회전을 해도 이진 탐색 트리의 규칙이 깨지지 않는 까닭은 무엇인가요?",
      en: "Why does a rotation not break the rule of a binary search tree?",
    },
    choices: [
      { ko: "회전은 노드의 색만 바꾸기 때문", en: "A rotation only changes the colors of nodes" },
      { ko: "회전은 잎에서만 일어나기 때문", en: "Rotations happen only at leaves" },
      {
        ko: "회전한 다음 키를 다시 정렬하기 때문",
        en: "The keys are sorted again after the rotation",
      },
      { ko: "중위 순회의 차례가 그대로이기 때문", en: "The in-order sequence stays the same" },
    ],
    answer: 3,
    explanation: {
      ko: "회전 앞뒤의 중위 순회는 둘 다 a, P, b, R, c 다. 바뀌는 것은 노드의 층과 링크 몇 개뿐이다.",
      en: "The in-order walk is a, P, b, R, c both before and after. Only the levels of the nodes and a few links change.",
    },
  },
];
