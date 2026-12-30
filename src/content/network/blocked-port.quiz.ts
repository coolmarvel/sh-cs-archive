// "막을 포트 고르기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BLOCKED_PORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "S1 이 루트다. S3 에서 S1 로 곧장 가는 선은 비용이 19 이고, S2 를 거쳐 가면 4 더하기 4 다. S3 의 루트 포트는?",
      en: "S1 is the root. From S3, the direct cable to S1 costs 19, and going through S2 costs 4 plus 4. Which is the root port of S3?",
    },
    choices: [
      { ko: "S2 쪽 포트", en: "The port towards S2" },
      { ko: "S1 쪽 포트. 곧장 가는 길이다", en: "The port towards S1, the direct way" },
      { ko: "둘 다", en: "Both" },
      { ko: "번호가 작은 이웃 쪽 포트", en: "The port towards the neighbour with the smaller ID" },
    ],
    answer: 0,
    explanation: {
      ko: "8 이 19 보다 작으니 돌아가는 쪽이 이깁니다. 번호는 비용이 같을 때만 봅니다. 지나는 스위치의 수도 세지 않습니다.",
      en: "8 is less than 19, so the detour wins. IDs matter only when the costs are equal, and nobody counts how many switches lie on the way.",
    },
  },
  {
    prompt: {
      ko: "막힌 포트로 BPDU 가 들어왔다. 어떻게 하나?",
      en: "A BPDU arrives at a blocked port. What does the port do with it?",
    },
    choices: [
      { ko: "데이터처럼 버린다", en: "Drops it, just like data" },
      { ko: "다른 포트로 그대로 넘긴다", en: "Forwards it out of the other ports" },
      { ko: "읽는다", en: "Reads it" },
      { ko: "보낸 스위치에게 되돌려보낸다", en: "Sends it back to the switch it came from" },
    ],
    answer: 2,
    explanation: {
      ko: "막힌 포트는 데이터만 버립니다. 알림을 계속 읽어야 이웃의 길이 끊긴 것을 알고 포트를 열 수 있습니다.",
      en: "A blocked port drops data only. It has to keep reading announcements to notice that a neighbour has lost its way, and to open again.",
    },
  },
  {
    prompt: {
      ko: "세 스위치를 세모로 이었고 선의 비용은 모두 4 다. 루트는 S2 이고, 번호는 S1 이 S3 보다 작다. 막히는 포트는?",
      en: "Three switches form a triangle and every cable costs 4. The root is S2, and S1 has a smaller ID than S3. Which port is blocked?",
    },
    choices: [
      { ko: "S1 의 S3 쪽 포트", en: "The port on S1 towards S3" },
      { ko: "S3 의 S1 쪽 포트", en: "The port on S3 towards S1" },
      { ko: "S3 의 S2 쪽 포트", en: "The port on S3 towards S2" },
      { ko: "S2 의 포트 가운데 하나", en: "One of the ports on S2" },
    ],
    answer: 1,
    explanation: {
      ko: "S1 과 S3 의 루트 포트는 S2 쪽입니다. 남은 선은 S1 과 S3 사이이고 비용이 4 로 같으니, 번호가 작은 S1 쪽이 지정 포트가 되고 S3 쪽이 막힙니다.",
      en: "S1 and S3 both have their root ports towards S2. On the remaining cable between them both cost 4, so S1 with the smaller ID gets the designated port and the port on S3 is blocked.",
    },
  },
  {
    prompt: {
      ko: "두 스위치 사이의 선을 한 가닥에서 두 가닥으로 늘렸는데 빨라지지 않았다. 스패닝 트리는 켜져 있고 따로 정한 것은 없다. 까닭은?",
      en: "You add a second cable between two switches, but nothing gets faster. Spanning tree is on and nothing else was set up. Why?",
    },
    choices: [
      { ko: "두 가닥은 언제나 같은 데이터를 나른다", en: "Two cables always carry the same data" },
      { ko: "비용이 두 배가 되었다", en: "The cost has doubled" },
      { ko: "MAC 표가 한 가닥만 적을 수 있다", en: "The MAC table can hold only one cable" },
      {
        ko: "한 가닥이 고리가 되지 않게 막혀 있다",
        en: "One of them is blocked so that no loop forms",
      },
    ],
    answer: 3,
    explanation: {
      ko: "두 가닥도 고리입니다. 스패닝 트리가 하나를 쉬게 하므로 예비가 생겼을 뿐입니다. 함께 쓰려면 보통 양쪽에서 두 가닥을 하나로 묶습니다.",
      en: "Two parallel cables are a loop as well. Spanning tree rests one of them, so all you gained is a spare. The usual way to use both is to bundle them into one on both sides.",
    },
  },
];
