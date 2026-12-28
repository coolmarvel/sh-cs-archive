// "그래프: 점과 선으로 옮긴 관계" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const GRAPH_DOTS_AND_LINES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "방향이 없는 그래프에서 점마다 이웃의 수를 세어 모두 더하니 24 입니다. 같은 두 점을 두 번 잇거나 저 자신과 잇는 선은 없습니다. 선은 몇 개일까요?",
      en: "In a graph without directions, the numbers of neighbors of all dots add up to 24. No two dots are joined twice, and none is joined to itself. How many lines are there?",
    },
    choices: [
      { ko: "6개", en: "6" },
      { ko: "12개", en: "12" },
      { ko: "24개", en: "24" },
      { ko: "48개", en: "48" },
    ],
    answer: 1,
    explanation: {
      ko: "선 하나는 양 끝의 두 점에서 한 번씩, 모두 두 번 세어진다. 그래서 더한 값의 절반이 선의 수다.",
      en: "Every line is counted twice, once at each of its two ends. So the number of lines is half the sum.",
    },
  },
  {
    prompt: {
      ko: "점의 자리만 옮겨 그래프를 다시 그렸습니다. 그래프로서 달라진 것은 무엇일까요?",
      en: "A graph is redrawn with its dots in different places. What has changed about the graph?",
    },
    choices: [
      { ko: "아무것도 달라지지 않았다", en: "Nothing" },
      { ko: "차수가 달라졌다", en: "The degrees" },
      { ko: "선이 엇갈리면 다른 그래프가 된다", en: "It is another graph if its lines now cross" },
      { ko: "경로의 길이가 달라졌다", en: "The lengths of its paths" },
    ],
    answer: 0,
    explanation: {
      ko: "그래프는 점과, 어느 짝이 이어졌는지로 정해진다. 그림 위의 자리나 선이 엇갈리는 모양은 들어 있지 않다.",
      en: "A graph is given by its dots and by which pairs are joined. Positions on the page and crossings are not part of it.",
    },
  },
  {
    prompt: {
      ko: "어떤 사람이 다른 사람의 소식을 받아 보는 관계를 그래프로 옮깁니다. 받아 보는 것은 한쪽만 할 수도 있습니다. 어떤 그래프가 알맞을까요?",
      en: "People follow other people's news, and following does not have to be mutual. What kind of graph fits?",
    },
    choices: [
      { ko: "무게만 있는 그래프", en: "One with weights only" },
      { ko: "사이클이 없는 그래프", en: "One without cycles" },
      { ko: "선이 없는 그래프", en: "One without lines" },
      { ko: "방향이 있는 그래프", en: "One with directions" },
    ],
    answer: 3,
    explanation: {
      ko: "A 가 B 의 소식을 받아 본다고 B 도 A 의 소식을 받아 보는 것은 아니다. 누가 누구의 것을 받는지를 화살표로 나타내야 한다. 서로 받아 보면 사이클이 생기니 사이클이 없다고 할 수도 없다.",
      en: "If A follows B, B need not follow A, so an arrow has to say who follows whom. Two people who follow each other form a cycle, so cycles cannot be ruled out either.",
    },
  },
  {
    prompt: {
      ko: "방향이 없는 그래프에서 점 6개가 모두 이어져 있고 사이클이 없습니다. 선은 몇 개일까요?",
      en: "In a graph without directions, six dots are all connected, and there is no cycle. How many lines are there?",
    },
    choices: [
      { ko: "3개", en: "3" },
      { ko: "6개", en: "6" },
      { ko: "5개", en: "5" },
      { ko: "15개", en: "15" },
    ],
    answer: 2,
    explanation: {
      ko: "이런 그래프가 트리이고, 점이 n 개면 선은 n - 1 개다. 하나를 빼면 끊어지고, 하나를 더하면 사이클이 생긴다.",
      en: "This is a tree, and with n dots it has n - 1 lines. Take one away and it falls apart; add one and there is a cycle.",
    },
  },
];
