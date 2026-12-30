// "태그 없는 프레임: 네이티브 VLAN" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NATIVE_VLAN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "트렁크의 두 끝 모두 네이티브 VLAN 이 10 이고 10 과 20 이 지나간다. 선 위에서 태그를 달고 있는 것은?",
      en: "Both ends of a trunk have native VLAN 10, and VLANs 10 and 20 cross it. Which frames carry a tag on the cable?",
    },
    choices: [
      { ko: "10 만", en: "Only VLAN 10" },
      { ko: "20 만", en: "Only VLAN 20" },
      { ko: "둘 다", en: "Both" },
      { ko: "둘 다 달지 않는다", en: "Neither" },
    ],
    answer: 1,
    explanation: {
      ko: "네이티브 VLAN 의 프레임은 태그 없이 나간다. 받는 쪽도 태그가 없으면 10 으로 치니 헷갈리지 않는다. 나머지 번호는 모두 태그를 단다.",
      en: "Frames of the native VLAN leave without a tag. The other end treats no tag as 10 too, so nothing is confused. Every other VLAN gets a tag.",
    },
  },
  {
    prompt: {
      ko: "리눅스 브리지 두 대를 이었다. 1층의 네이티브는 10, 2층은 20 이다. 1층의 VLAN 10 PC 가 모두에게 물으면 2층에서 듣는 것은?",
      en: "Two Linux bridges are joined. The one downstairs has native VLAN 10, the one upstairs 20. A VLAN 10 PC downstairs asks everyone something. Who hears it upstairs?",
    },
    choices: [
      { ko: "VLAN 10 의 PC", en: "PCs in VLAN 10" },
      { ko: "아무도 듣지 못한다", en: "Nobody" },
      { ko: "2층의 모든 PC", en: "Every PC upstairs" },
      { ko: "VLAN 20 의 PC", en: "PCs in VLAN 20" },
    ],
    answer: 3,
    explanation: {
      ko: "10 은 1층에서 네이티브라 태그 없이 나간다. 2층은 태그 없는 것을 20 으로 치므로 20 이 적힌 포트로 내보낸다.",
      en: "10 is native downstairs, so the frame leaves with no tag. Upstairs no tag means 20, so it goes out of the ports marked 20.",
    },
  },
  {
    prompt: {
      ko: "네이티브 VLAN 이 어긋나면 이어져야 할 둘은 끊기고 막혀야 할 둘은 통한다. 뒤쪽이 더 알아채기 어려운 까닭은?",
      en: "A native VLAN mismatch cuts off two sides that should talk and joins two that should not. Why is the second part harder to notice?",
    },
    choices: [
      {
        ko: "잘 통하는 것을 고장이라고 신고하는 사람은 없어서",
        en: "Nobody reports a fault when something works",
      },
      { ko: "그쪽도 ping 이 안 되어서", en: "Pings fail on that side too" },
      { ko: "스위치가 저절로 고쳐서", en: "The switches fix it themselves" },
      { ko: "태그가 두 번 붙어서", en: "Frames end up with two tags" },
    ],
    answer: 0,
    explanation: {
      ko: "끊긴 쪽은 바로 불편해서 드러난다. 다른 VLAN 과 통하게 된 쪽은 겉으로 멀쩡해 보여서, 나누어 둔 줄로만 알고 지나간다.",
      en: "The side that broke is noticed at once. The side that can now reach another VLAN looks fine, so people go on believing it is separated.",
    },
  },
  {
    prompt: {
      ko: "리눅스 브리지의 새 포트로 트렁크를 만든다. 10 과 20 은 태그를 단 채로 주고받고, 태그 없는 프레임은 받지 않게 하려면?",
      en: "You turn a new port of a Linux bridge into a trunk. It should pass 10 and 20 with tags and refuse untagged frames. What do you do?",
    },
    choices: [
      { ko: "번호를 하나도 적지 않는다", en: "Write no VLAN numbers on it" },
      { ko: "vlan_filtering 을 끈다", en: "Turn vlan_filtering off" },
      {
        ko: "VLAN 1 을 지우고 10 과 20 을 pvid 없이 적는다",
        en: "Remove VLAN 1, then list 10 and 20 with no pvid",
      },
      { ko: "모든 번호에 untagged 를 붙인다", en: "Mark every number untagged" },
    ],
    answer: 2,
    explanation: {
      ko: "새 포트에는 VLAN 1 이 pvid 로 적혀 있어 태그 없는 것을 1 로 받는다. 지우면 붙일 번호가 없으니 버린다. 태그를 단 10 과 20 은 그대로 지나간다.",
      en: "A new port has VLAN 1 as its pvid, so it takes untagged frames in as 1. Remove it and there is no number to give them, so they are dropped. Tagged 10 and 20 still pass.",
    },
  },
];
