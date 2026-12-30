// "RSTP: 기다리지 않고 묻는다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RSTP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "루트 포트의 선이 끊겼을 때 예비 포트를 기다리지 않고 열어도 되는 까닭은?",
      en: "When the cable on the root port breaks, the alternate port may open without waiting. Why?",
    },
    choices: [
      { ko: "예비 포트는 데이터를 나르지 않는다", en: "An alternate port never carries data" },
      {
        ko: "이웃이 미리 동의해 두었다",
        en: "The neighbour gave its agreement in advance",
      },
      {
        ko: "쓰던 길이 이미 끊겨서, 열어도 루트로 가는 길이 하나뿐이다",
        en: "The old path is already gone, so there is still only one way to the root",
      },
      { ko: "예비 포트의 선이 더 빠르다", en: "The cable on the alternate port is faster" },
    ],
    answer: 2,
    explanation: {
      ko: "고리는 길이 둘 이상 열려 있을 때 생깁니다. 하나가 끊기고 하나가 열리니 여전히 하나입니다.",
      en: "A loop needs two open paths at once. One has gone and one opens, which still makes one.",
    },
  },
  {
    prompt: {
      ko: "S3 이 S1 의 제안을 받고 동의하려 한다. 동의를 보내기 전에 하는 일은?",
      en: "S3 has received a proposal from S1 and is about to agree. What does it do before sending the agreement?",
    },
    choices: [
      {
        ko: "고리가 될 수 있는 제 다른 포트를 닫는다",
        en: "It closes its other ports that could form a loop",
      },
      { ko: "15초를 센다", en: "It counts 15 seconds" },
      { ko: "MAC 표를 S1 에게 보낸다", en: "It sends its MAC table to S1" },
      { ko: "루트를 새로 뽑는다", en: "It elects a new root" },
    ],
    answer: 0,
    explanation: {
      ko: "먼저 닫고 나서 새 길을 열기 때문에, 한순간도 길 둘이 함께 열려 있지 않습니다. 시간을 셀 까닭이 여기서 없어집니다.",
      en: "Because it closes first and opens the new path afterwards, two paths are never open at the same moment. That removes the need to count time.",
    },
  },
  {
    prompt: {
      ko: "먼 선이 끊겼을 때 처음 방식에서 들던 20초가 RSTP 에서는 들지 않는다. 까닭은?",
      en: "When a cable broke further away, the original protocol lost 20 seconds that RSTP does not. Why?",
    },
    choices: [
      { ko: "max age 를 1초로 줄였다", en: "The max age was cut to 1 second" },
      {
        ko: "늘 알려 주던 이웃이 전보다 못한 소식을 보내면 바로 받아들인다",
        en: "Worse news from the neighbour it relies on is accepted at once",
      },
      { ko: "BPDU 를 더 빠른 선으로 보낸다", en: "BPDUs travel over a faster cable" },
      {
        ko: "루트가 끊긴 선을 직접 찾아 알려 준다",
        en: "The root finds the broken cable and reports it",
      },
    ],
    answer: 1,
    explanation: {
      ko: "처음 방식은 못한 알림을 버리고 옛 알림을 20초까지 믿었습니다. RSTP 는 그 이웃의 사정이 바뀐 것으로 보고 곧바로 제가 아는 루트를 알려 줍니다.",
      en: "The original discarded the worse news and trusted the old for up to 20 seconds. RSTP takes it to mean that the neighbour's situation has changed, and replies with the root it knows.",
    },
  },
  {
    prompt: {
      ko: "RSTP 를 쓰는 스위치인데 PC 를 꽂으면 20초 넘게 통하지 않는다. 까닭은?",
      en: "A switch runs RSTP, yet a PC plugged into it gets no connection for over 20 seconds. Why?",
    },
    choices: [
      { ko: "PC 의 비용이 너무 크다", en: "The cost of the PC is too high" },
      { ko: "PC 가 루트로 뽑히는 중이다", en: "The PC is being elected as the root" },
      {
        ko: "예비 포트가 하나도 없다",
        en: "There is no alternate port",
      },
      {
        ko: "제안에 대답할 스위치가 없어서 시간을 센다",
        en: "No switch is there to answer the proposal, so it counts time",
      },
    ],
    answer: 3,
    explanation: {
      ko: "빠른 길은 이웃의 동의가 있어야 열립니다. PC 는 대답하지 않으니, 이 포트가 엣지 포트라고 미리 알려 주어야 바로 열립니다.",
      en: "The fast way needs the neighbour's agreement, and a PC never answers. The switch has to be told in advance that this is an edge port.",
    },
  },
];
