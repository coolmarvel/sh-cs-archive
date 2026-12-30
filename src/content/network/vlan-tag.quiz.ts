// "태그와 트렁크: 선 하나로 여러 VLAN" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const VLAN_TAG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "스위치 두 대를 잇는 선에서 태그가 필요한 까닭은?",
      en: "Why is a tag needed on the cable between two switches?",
    },
    choices: [
      { ko: "프레임을 더 빨리 보내려고", en: "To send frames faster" },
      { ko: "PC 가 제 VLAN 을 알게 하려고", en: "To tell each PC which VLAN it is in" },
      {
        ko: "VLAN 번호는 포트에 적혀 있어 건너편 스위치가 모르기 때문에",
        en: "The VLAN number is written on a port, so the other switch cannot know it",
      },
      { ko: "프레임이 깨졌는지 확인하려고", en: "To check whether the frame was damaged" },
    ],
    answer: 2,
    explanation: {
      ko: "번호는 들어온 포트의 설정일 뿐 프레임에는 없다. 다른 스위치로 넘길 때는 프레임 안에 적어 보내야 같은 번호의 포트로 이어진다.",
      en: "The number is only a setting on the incoming port, not part of the frame. When the frame goes to another switch, the number has to travel inside it.",
    },
  },
  {
    prompt: {
      ko: "VLAN 태그는 프레임의 어디에 몇 바이트로 끼나?",
      en: "Where in the frame does a VLAN tag go, and how big is it?",
    },
    choices: [
      {
        ko: "출발지 MAC 과 타입 사이에 4바이트",
        en: "4 bytes, between the source MAC and the type",
      },
      { ko: "맨 앞에 2바이트", en: "2 bytes, at the very front" },
      { ko: "데이터 뒤에 4바이트", en: "4 bytes, after the data" },
      { ko: "IP 헤더 안에 2바이트", en: "2 bytes, inside the IP header" },
    ],
    answer: 0,
    explanation: {
      ko: "앞 2바이트 8100 이 타입이 있을 자리에 와서 태그가 있음을 알리고, 뒤 2바이트에 급한 정도와 VLAN 번호가 들어 있다.",
      en: "Its first 2 bytes, 8100, sit where the type would be and announce the tag. The other 2 bytes hold the priority and the VLAN number.",
    },
  },
  {
    prompt: {
      ko: "VLAN 번호로 쓸 수 있는 가장 큰 수가 4094 인 까닭은?",
      en: "Why is 4094 the largest VLAN number you can use?",
    },
    choices: [
      { ko: "스위치의 포트가 4094개라서", en: "A switch has 4094 ports" },
      {
        ko: "번호 자리가 12비트이고 맨 끝의 4095 는 예약이라서",
        en: "The number has 12 bits, and the last value, 4095, is reserved",
      },
      { ko: "번호 자리가 16비트라서", en: "The number has 16 bits" },
      { ko: "MAC 표가 4094줄이라서", en: "The MAC table has 4094 rows" },
    ],
    answer: 1,
    explanation: {
      ko: "12비트에는 0 부터 4095 까지 적힌다. 0 은 번호 없음, 4095 는 예약이라 1 부터 4094 까지를 쓴다.",
      en: "Twelve bits hold 0 to 4095. Zero means no number and 4095 is reserved, so 1 to 4094 are left.",
    },
  },
  {
    prompt: {
      ko: "두 층 사이에서 VLAN 10 은 잘 되는데 새로 만든 VLAN 30 만 안 된다. 먼저 볼 것은?",
      en: "Between two floors VLAN 10 works, but the new VLAN 30 does not. What do you check first?",
    },
    choices: [
      { ko: "두 스위치를 잇는 랜선", en: "The cable between the switches" },
      { ko: "PC 의 랜 카드", en: "The PC's network card" },
      { ko: "VLAN 10 의 게이트웨이", en: "The gateway of VLAN 10" },
      {
        ko: "트렁크의 두 끝에 30 이 적혀 있는지",
        en: "Whether 30 is listed at both ends of the trunk",
      },
    ],
    answer: 3,
    explanation: {
      ko: "10 이 지나가니 선은 멀쩡하다. 트렁크 포트는 적힌 번호만 나르므로 어느 한쪽이라도 30 이 없으면 그 자리에서 버려진다.",
      en: "10 gets across, so the cable is fine. A trunk port carries only the numbers on its list, so if either end lacks 30, frames are dropped there.",
    },
  },
];
