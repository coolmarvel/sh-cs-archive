// "VLAN 사이는 라우터가 잇는다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const INTER_VLAN_ROUTING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "VLAN 10 의 PC 가 VLAN 20 의 서버로 ping 을 보낸다. 게이트웨이의 MAC 은 이미 안다. PC 에서 나가는 ping 프레임의 목적지 MAC 은 누구의 것인가?",
      en: "A PC in VLAN 10 pings a server in VLAN 20. It already knows its gateway's MAC. Whose MAC is the destination of the ping frame that leaves the PC?",
    },
    choices: [
      { ko: "서버", en: "The server" },
      { ko: "스위치", en: "The switch" },
      { ko: "모두(브로드캐스트)", en: "Everyone (broadcast)" },
      { ko: "라우터의 VLAN 10 쪽", en: "The router, on its VLAN 10 side" },
    ],
    answer: 3,
    explanation: {
      ko: "서버는 다른 대역이니 게이트웨이에 맡긴다. IP 의 목적지는 서버로 두고, 프레임은 바로 다음 장비인 라우터 앞으로 싼다.",
      en: "The server is on another subnet, so the PC hands the packet to its gateway. The IP destination stays the server, while the frame is addressed to the next device, the router.",
    },
  },
  {
    prompt: {
      ko: "라우터를 트렁크 하나로 이었다. 라우터를 지나며 바뀌지 않는 것은?",
      en: "A router hangs off a single trunk. What does not change as the packet passes through it?",
    },
    choices: [
      { ko: "VLAN 태그", en: "The VLAN tag" },
      { ko: "목적지 IP", en: "The destination IP" },
      { ko: "목적지 MAC", en: "The destination MAC" },
      { ko: "TTL", en: "The TTL" },
    ],
    answer: 1,
    explanation: {
      ko: "태그는 10 에서 20 으로, 목적지 MAC 은 라우터에서 서버로, TTL 은 64 에서 63 으로 바뀐다. 최종 목적지인 IP 주소는 그대로다.",
      en: "The tag goes from 10 to 20, the destination MAC from the router to the server, and the TTL from 64 to 63. The IP address of the final destination stays.",
    },
  },
  {
    prompt: {
      ko: "VLAN 사이를 오가는 양이 많을 때, 선 하나로 매단 라우터 대신 3계층 스위치를 쓰는 까닭은?",
      en: "With heavy traffic between VLANs, why use a layer 3 switch instead of a router on one cable?",
    },
    choices: [
      {
        ko: "오가는 것이 선 하나로 몰리지 않아서",
        en: "The traffic does not crowd onto one cable",
      },
      { ko: "TTL 이 줄지 않아서", en: "The TTL does not go down" },
      { ko: "VLAN 마다 대역을 나눌 필요가 없어서", en: "VLANs no longer need separate subnets" },
      { ko: "PC 에 게이트웨이를 적지 않아도 돼서", en: "PCs no longer need a gateway" },
    ],
    answer: 0,
    explanation: {
      ko: "하는 일은 같다. 대역도 게이트웨이도 있어야 하고 TTL 도 준다. 다만 상자 안에서 끝나므로 같은 선을 올라갔다 내려오지 않는다.",
      en: "The work is the same: separate subnets, gateways and a lower TTL. But it all happens inside the box, so nothing goes up and down the same cable.",
    },
  },
  {
    prompt: {
      ko: "라우터를 달았는데 VLAN 10 의 PC 가 VLAN 20 의 서버와 통하지 않는다. PC 의 주소는 192.168.10.10/24, 게이트웨이는 192.168.20.1 이다. 고칠 것은?",
      en: "A router is in place, but a PC in VLAN 10 cannot reach a server in VLAN 20. The PC is 192.168.10.10/24 with gateway 192.168.20.1. What needs fixing?",
    },
    choices: [
      { ko: "서버의 MAC 주소", en: "The server's MAC address" },
      { ko: "PC 의 서브넷 마스크", en: "The PC's subnet mask" },
      {
        ko: "PC 의 게이트웨이를 192.168.10.1 로",
        en: "The PC's gateway, which should be 192.168.10.1",
      },
      { ko: "서버가 꽂힌 포트의 VLAN 번호", en: "The VLAN number on the server's port" },
    ],
    answer: 2,
    explanation: {
      ko: "게이트웨이는 PC 가 바로 닿을 수 있는 주소여야 한다. 192.168.20.1 은 남의 대역이라 닿지 못한다. 라우터가 VLAN 10 에 둔 주소를 적는다.",
      en: "A gateway must be an address the PC can reach directly. 192.168.20.1 is on another subnet, so it cannot. Use the address the router has in VLAN 10.",
    },
  },
];
