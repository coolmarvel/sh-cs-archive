// "VLAN: 스위치 하나를 여러 대처럼" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const VLAN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "스위치의 1, 3번 포트에는 VLAN 10, 2, 4번 포트에는 VLAN 20 이 적혀 있다. 1번 포트의 PC 가 모두에게 ARP 요청을 보내면 어디로 나가나?",
      en: "Ports 1 and 3 of a switch are marked VLAN 10, ports 2 and 4 VLAN 20. The PC on port 1 sends an ARP request to everyone. Where does it go out?",
    },
    choices: [
      { ko: "2, 3, 4번 포트", en: "Ports 2, 3 and 4" },
      { ko: "3번 포트", en: "Port 3" },
      { ko: "2, 4번 포트", en: "Ports 2 and 4" },
      { ko: "어디로도 나가지 않는다", en: "Nowhere" },
    ],
    answer: 1,
    explanation: {
      ko: "들어온 1번 포트에 10 이 적혀 있으니 VLAN 10 의 프레임이다. 10 이 적힌 포트 가운데 들어온 곳을 뺀 3번으로만 나간다.",
      en: "Port 1 is marked 10, so this is a VLAN 10 frame. Of the ports marked 10, it leaves by every one except the port it came in on, which is port 3.",
    },
  },
  {
    prompt: {
      ko: "같은 스위치의 VLAN 10 과 VLAN 20 에 있는 두 PC 에 192.168.0.10 과 192.168.0.11 을 주었다(둘 다 /24). ping 을 보내면?",
      en: "Two PCs on the same switch, one in VLAN 10 and one in VLAN 20, get 192.168.0.10 and 192.168.0.11 (both /24). What does a ping do?",
    },
    choices: [
      {
        ko: "대역이 같으니 스위치가 바로 이어 준다",
        en: "It works, since the switch joins one subnet",
      },
      {
        ko: "라우터를 거쳐 조금 늦게 답이 온다",
        en: "The answer comes a little late, through a router",
      },
      {
        ko: "한쪽 방향으로만 통한다",
        en: "It works in one direction only",
      },
      {
        ko: "상대의 MAC 을 묻는 ARP 가 건너가지 못해 답이 없다",
        en: "The ARP asking for the MAC never crosses, so no answer comes",
      },
    ],
    answer: 3,
    explanation: {
      ko: "대역이 같으면 PC 는 라우터를 찾지 않고 상대의 MAC 을 바로 묻는다. 그 물음은 VLAN 10 의 브로드캐스트라 20 이 적힌 포트로 나가지 않는다.",
      en: "On one subnet a PC does not look for a router. It asks for the other MAC directly. That question is a broadcast in VLAN 10, so it never leaves by a port marked 20.",
    },
  },
  {
    prompt: {
      ko: "VLAN 번호를 적는 곳은 보통 어디인가?",
      en: "Where is a VLAN number usually set?",
    },
    choices: [
      { ko: "스위치의 포트", en: "On the switch port" },
      { ko: "PC 의 IP 주소", en: "In the PC's IP address" },
      { ko: "PC 의 MAC 주소", en: "In the PC's MAC address" },
      { ko: "랜선", en: "On the cable" },
    ],
    answer: 0,
    explanation: {
      ko: "PC 를 꽂는 포트에 번호를 적는다. PC 는 보통의 프레임을 주고받을 뿐 VLAN 이 있는 줄 모른다. 자리를 옮기면 새 자리의 포트를 고쳐 적는다.",
      en: "The number is written on the port the PC plugs into. The PC just sends and receives plain frames and does not know VLANs exist. If someone moves, you change the number on the new port.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 새 브리지를 만들어 포트마다 번호를 적었는데 VLAN 10 과 20 의 PC 가 여전히 통한다. 먼저 볼 것은?",
      en: "On Linux you made a new bridge and marked its ports, yet the PCs in VLAN 10 and 20 still reach each other. What do you check first?",
    },
    choices: [
      { ko: "PC 의 게이트웨이 주소", en: "The PCs' gateway address" },
      { ko: "번호가 4094 를 넘었는지", en: "Whether a number is above 4094" },
      {
        ko: "브리지의 vlan_filtering 이 켜져 있는지",
        en: "Whether vlan_filtering is on for the bridge",
      },
      { ko: "랜선이 바뀌어 꽂혔는지", en: "Whether the cables are swapped" },
    ],
    answer: 2,
    explanation: {
      ko: "새 브리지는 vlan_filtering 이 0 이다. 번호를 적어도 보지 않으므로 나뉘지 않는다. 켜면 그때부터 번호가 같은 포트끼리만 통한다.",
      en: "A new bridge starts with vlan_filtering at 0. It ignores the numbers, so nothing is separated. Turn it on and only ports with the same number can talk.",
    },
  },
];
