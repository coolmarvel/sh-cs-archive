// "대표 게이트웨이가 모르는 것" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const GATEWAY_BLIND_SPOTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "대표 R1 의 바깥쪽 선만 끊겼고, R1 은 그 선을 지켜보지 않는다. 어떻게 되나?",
      en: "Only the outside link of the active router R1 breaks, and R1 is not watching it. What happens?",
    },
    choices: [
      {
        ko: "R2 가 3.6초쯤 뒤에 대표로 나선다.",
        en: "R2 takes over after about 3.6 seconds.",
      },
      {
        ko: "PC 가 R2 의 주소로 바꿔 보낸다.",
        en: "The PC switches to the address of R2.",
      },
      {
        ko: "R1 이 대표로 남아 PC 의 패킷이 계속 버려진다.",
        en: "R1 stays active, and the PC's packets keep being dropped.",
      },
      {
        ko: "R1 이 스스로 꺼진다.",
        en: "R1 shuts itself down.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "알림은 PC 쪽 선으로 다니므로 R2 에게는 아무 일도 없어 보입니다. 저절로 나아지지 않으니 바깥쪽 선을 지켜보게 해야 합니다.",
      en: "The messages travel on the PC's side, so R2 sees nothing wrong. It does not heal by itself, which is why the outside link has to be watched.",
    },
  },
  {
    prompt: {
      ko: "R1 의 우선값은 `200`, R2 는 `120` 이다. R1 의 바깥쪽 선이 끊기면 자리가 바뀌게 하려면 얼마를 깎아야 하나?",
      en: "R1 has priority `200` and R2 has `120`. By how much must R1 drop so that the place changes when its outside link breaks?",
    },
    choices: [
      { ko: "`100`", en: "`100`" },
      { ko: "`50`", en: "`50`" },
      { ko: "`20`", en: "`20`" },
      { ko: "`70`", en: "`70`" },
    ],
    answer: 0,
    explanation: {
      ko: "깎은 값이 R2 의 120 보다 작아야 합니다. 100 을 깎으면 100 이라 R2 가 나서지만, 70 을 깎으면 130 이라 그대로 R1 입니다.",
      en: "The result must be below R2's 120. A drop of 100 leaves 100, so R2 steps up. A drop of 70 leaves 130, and R1 stays.",
    },
  },
  {
    prompt: {
      ko: "바깥쪽 선이 끊기자 R1 은 바로 우선값을 깎고 다음 알림에 그 값을 적었다. 그런데도 자리가 바뀌는 데 3초쯤 걸린 까닭은 무엇인가?",
      en: "When the outside link broke, R1 lowered its priority at once, and its next message said so. Why did the change still take about 3 seconds?",
    },
    choices: [
      {
        ko: "R1 이 끊긴 것을 3초 뒤에 알았다.",
        en: "R1 noticed the break 3 seconds late.",
      },
      {
        ko: "PC 의 표가 3초마다 바뀐다.",
        en: "The PC's table changes every 3 seconds.",
      },
      {
        ko: "스위치가 알림을 붙잡고 있었다.",
        en: "The switch was holding the messages back.",
      },
      {
        ko: "R2 는 저보다 낮은 알림을 없는 셈 치고 제 시간을 다 기다린다.",
        en: "R2 treats lower messages as if they had not come, and waits out its full time.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "R1 은 물러난 것이 아니라 낮아진 값을 알리고 있을 뿐입니다. R2 는 그 알림으로 시간을 다시 세지 않으므로, 참는 시간이 다 차야 나섭니다.",
      en: "R1 has not stepped back, it only announces a lower number. R2 does not restart its clock for that, so it steps up once its patience has run out.",
    },
  },
  {
    prompt: {
      ko: "두 라우터를 잇는 스위치 사이의 선이 끊겨 둘 다 대표가 되었다. PC 의 핑이 바깥으로 나가는데도 돌아오지 않을 수 있는 까닭은 무엇인가?",
      en: "The link between two switches breaks and both routers become active. The PC's ping gets out, so why may it never come back?",
    },
    choices: [
      {
        ko: "두 라우터가 같은 핑을 두 번 보내 서버가 버린다.",
        en: "Both routers send the same ping, and the server drops the copies.",
      },
      {
        ko: "바깥에서 아는 길이 끊긴 선 너머의 라우터 쪽일 수 있다.",
        en: "The path known on the outside may lead to the router beyond the broken link.",
      },
      {
        ko: "대표가 둘이면 규칙에 따라 둘 다 패킷을 버린다.",
        en: "With two active routers, the rules tell both to drop packets.",
      },
      {
        ko: "PC 가 답을 어느 라우터에게서 받을지 정하지 못한다.",
        en: "The PC cannot decide which router to accept the reply from.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "나가는 길과 돌아오는 길은 따로 정해집니다. 답이 R1 에게 가면 R1 은 PC 를 찾지 못해 버립니다. 알림만 막히고 PC 쪽 선이 이어져 있을 때는 모두 돌아왔습니다.",
      en: "The way out and the way back are chosen separately. If the reply goes to R1, it cannot find the PC and drops it. When only the messages were blocked and the PC's side was whole, every ping came back.",
    },
  },
];
