// "루트 뽑기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ROOT_BRIDGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "우선순위와 MAC 끝자리가 S1 은 (32768, 30), S2 는 (32768, 10), S3 은 (36864, 05) 다. 루트는?",
      en: "Priority and last MAC digits are (32768, 30) for S1, (32768, 10) for S2 and (36864, 05) for S3. Which is the root?",
    },
    choices: [
      { ko: "S1", en: "S1" },
      { ko: "S2", en: "S2" },
      { ko: "S3. MAC 이 가장 작다", en: "S3, because its MAC is the smallest" },
      {
        ko: "정할 수 없다. S1 과 S2 의 우선순위가 같다",
        en: "Undecided, because S1 and S2 have the same priority",
      },
    ],
    answer: 1,
    explanation: {
      ko: "우선순위부터 견줍니다. 36864 인 S3 이 먼저 떨어지고, 같은 32768 끼리는 MAC 이 작은 S2 가 이깁니다. S3 의 작은 MAC 은 볼 차례가 오지 않습니다.",
      en: "Priorities are compared first, so S3 with 36864 is out. Between the two with 32768, the smaller MAC wins, which is S2. The small MAC of S3 never gets its turn.",
    },
  },
  {
    prompt: {
      ko: "막 켜진 스위치가 보내는 첫 알림의 루트 칸에는 무엇이 적히나?",
      en: "What does a switch that has just started write in the root field of its first announcement?",
    },
    choices: [
      { ko: "비워 둔다", en: "Nothing. It leaves the field empty" },
      {
        ko: "이웃에게 물어본 루트의 번호",
        en: "The number of the root, after asking a neighbour",
      },
      { ko: "가장 큰 번호", en: "The largest possible number" },
      { ko: "제 번호", en: "Its own number" },
    ],
    answer: 3,
    explanation: {
      ko: "아직 아무 소식도 듣지 못했으니 제가 루트라고 여깁니다. 더 작은 번호를 들으면 그때부터 그 번호를 적습니다.",
      en: "It has heard nothing yet, so it takes itself for the root. Once it hears a smaller number, it writes that one instead.",
    },
  },
  {
    prompt: {
      ko: "우선순위를 하나도 바꾸지 않은 망에 스위치를 한 대 더 꽂았더니 루트가 새 스위치로 바뀌었다. 까닭은?",
      en: "You add a switch to a network where no priority was ever changed, and the new switch becomes the root. Why?",
    },
    choices: [
      {
        ko: "우선순위가 모두 같고, 새 스위치의 MAC 이 가장 작았다",
        en: "All priorities are equal and the new switch has the smallest MAC",
      },
      {
        ko: "가장 나중에 켜진 스위치가 루트가 된다",
        en: "The switch started last becomes the root",
      },
      { ko: "새 스위치의 포트가 가장 많았다", en: "The new switch has the most ports" },
      { ko: "새 스위치의 선이 가장 빨랐다", en: "The new switch has the fastest cable" },
    ],
    answer: 0,
    explanation: {
      ko: "처음 값이 모두 32768 이면 MAC 이 가릅니다. 어느 장비의 MAC 이 작은지는 고를 수 없으니, 루트로 쓸 스위치의 우선순위를 미리 낮춰 둡니다.",
      en: "With 32768 everywhere, the MAC decides. You cannot choose which device has the smallest one, so lower the priority of the switch you want as the root in advance.",
    },
  },
  {
    prompt: {
      ko: "우선순위가 4096 인 루트를 따르던 스위치에, 우선순위가 32768 인 스위치가 제가 루트라고 알려 왔다. 어떻게 하나?",
      en: "A switch follows a root with priority 4096. Another switch with priority 32768 announces that it is the root. What happens?",
    },
    choices: [
      { ko: "더 최근의 알림이니 따른다", en: "It follows the newer announcement" },
      { ko: "둘을 모두 루트로 삼는다", en: "It accepts both as roots" },
      {
        ko: "따르지 않는다. 아는 루트가 더 작은 번호다",
        en: "It does not follow, because the root it knows has the smaller number",
      },
      {
        ko: "뽑기를 처음부터 다시 하자고 모두에게 알린다",
        en: "It tells everyone to start the election over",
      },
    ],
    answer: 2,
    explanation: {
      ko: "먼저 왔는지 나중에 왔는지는 상관없고 번호만 견줍니다. 오히려 상대가 4096 이라는 알림을 듣고 말을 바꿉니다.",
      en: "Which came first does not matter, only the numbers do. It is the other switch that hears about 4096 and changes its mind.",
    },
  },
];
