// "될 만한 길을 모두 적어 놓고" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TRYING_EVERY_WAY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "공유기 뒤의 두 사람을 이을 때, 처음부터 길 하나를 정하지 않고 후보를 모두 두드려 보는 까닭은?",
      en: "When connecting two people behind routers, why knock on every candidate instead of settling on one path from the start?",
    },
    choices: [
      {
        ko: "여러 길로 나눠 보내야 목소리가 빨라져서",
        en: "Voice travels faster when it is split over several paths",
      },
      {
        ko: "어느 길이 통할지는 두 공유기를 함께 겪어 보아야 알 수 있어서",
        en: "Which path works depends on both routers together, and only trying tells",
      },
      {
        ko: "중계 서버가 후보 셋을 모두 달라고 해서",
        en: "The relay asks for all three candidates",
      },
      {
        ko: "하나만 두드리면 공유기가 공격으로 여겨서",
        en: "Routers take a single knock for an attack",
      },
    ],
    answer: 1,
    explanation: {
      ko: "내 공유기만 알아서는 부족하고, 상대가 같은 집에 있는지도 알 수 없습니다. 그래서 모두 적어 놓고 답이 온 길을 고릅니다.",
      en: "Knowing your own router is not enough, and you cannot even tell whether the other one is in the same home. So you list them all and pick a path that answered.",
    },
  },
  {
    prompt: {
      ko: "두 사람이 같은 집, 같은 공유기 뒤에 있고 서로의 안쪽 주소로 패킷이 잘 오간다. 규격이 권하는 점수대로 두드리면 어느 길로 이어지나?",
      en: "Two people are in the same home behind the same router, and packets travel fine between their inside addresses. If they knock in the order of the recommended scores, which path do they end up on?",
    },
    choices: [
      { ko: "중계 자리", en: "The place on the relay" },
      { ko: "바깥 주소", en: "The outside address" },
      { ko: "셋을 번갈아 쓴다", en: "All three in turn" },
      { ko: "안쪽 주소", en: "The inside address" },
    ],
    answer: 3,
    explanation: {
      ko: "안쪽 주소의 점수가 가장 높아 먼저 두드리고, 같은 집이니 바로 답이 옵니다. 바깥이나 중계까지 갈 일이 없습니다.",
      en: "The inside address has the highest score, so it is tried first, and in the same home it answers right away. There is no need to go outside or to the relay.",
    },
  },
  {
    prompt: {
      ko: "A 가 B 의 바깥 주소를 두드리고 답을 기다리는 중인데, 바로 그 주소에서 B 가 두드린 것이 들어왔다. 규격대로라면 A 는 어떻게 하나?",
      en: "A has knocked on B's outside address and is waiting for an answer. Just then, a knock from B arrives from that very address. By the specification, what does A do?",
    },
    choices: [
      {
        ko: "답이 아니니 버리고 계속 기다린다",
        en: "Drops it, since it is not the answer, and keeps waiting",
      },
      {
        ko: "이 길은 포기하고 중계 자리로 넘어간다",
        en: "Gives up on this path and moves on to the relay",
      },
      { ko: "이 길을 곧바로 한 번 더 두드린다", en: "Knocks on this path once more, at once" },
      { ko: "목록을 새로 모아 B 에게 다시 보낸다", en: "Collects a new list and sends it to B" },
    ],
    answer: 2,
    explanation: {
      ko: "앞의 것은 B 의 공유기에서 버려졌을 수 있지만, B 가 두드렸으니 이제 그 문이 열렸습니다. 기다리는 동안 더 먼 길이 먼저 뽑히는 일도 막아 줍니다.",
      en: "The first knock may have been dropped at B's router, but B has knocked too, so its door is open now. It also keeps a longer path from being picked while A waits.",
    },
  },
  {
    prompt: {
      ko: "통화가 이어진 뒤 B 의 컴퓨터가 꺼졌다. A 가 확인하려고 보낸 물음에 30초 동안 답이 없다. 규격대로라면 A 는?",
      en: "During a call B's computer goes off, and for 30 seconds nothing answers the questions A sends to check. What does the specification tell A to do?",
    },
    choices: [
      { ko: "그 길로 보내기를 멈춘다", en: "Stop sending on that path" },
      { ko: "답이 올 때까지 더 자주 보낸다", en: "Send more often until an answer comes" },
      { ko: "중계 서버에게 대신 보내 달라고 한다", en: "Ask the relay to send on its behalf" },
      {
        ko: "목소리는 답이 필요 없으니 계속 보낸다",
        en: "Keep sending, since voice needs no answer",
      },
    ],
    answer: 0,
    explanation: {
      ko: "상대가 받겠다는 뜻을 더는 확인할 수 없기 때문입니다. 계속 보내면 그 주소를 새로 쓰게 된 엉뚱한 곳에 쏟아붓게 될 수도 있습니다.",
      en: "A can no longer confirm that the other side wants to receive. Sending on might pour traffic onto whoever uses that address next.",
    },
  },
];
