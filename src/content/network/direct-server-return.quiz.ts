// "답은 서버가 곧장 보내기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DIRECT_SERVER_RETURN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버가 곧장 답하게 하는 장비가 손님의 조각을 같은 망의 서버에게 넘긴다. 이때 장비가 바꾸는 것은?",
      en: "A balancer lets its servers answer directly. What does it change when it passes a customer's segment to a server on the same network?",
    },
    choices: [
      {
        ko: "받는 IP 주소와 포트",
        en: "The destination IP address and port",
      },
      {
        ko: "받는 MAC 주소",
        en: "The destination MAC address",
      },
      {
        ko: "보낸 IP 주소",
        en: "The source IP address",
      },
      {
        ko: "조각의 순서 번호",
        en: "The sequence number of the segment",
      },
    ],
    answer: 1,
    explanation: {
      ko: "같은 망의 어느 기계가 받을지만 바꿉니다. IP 주소와 포트는 손님이 적은 그대로라 서버도 그 주소를 갖고 있어야 받습니다.",
      en: "It changes only which machine on the network will take the segment. IP addresses and ports stay as the customer wrote them, so the server must have that address too.",
    },
  },
  {
    prompt: {
      ko: "서버들에게 손님이 부르는 주소를 주었는데, 그 주소를 묻는 ARP 에도 대답하게 두었다. 어떤 일이 생길 수 있나?",
      en: "The servers were given the address customers call, and they also answer ARP questions about it. What can happen?",
    },
    choices: [
      {
        ko: "서버들이 서로 연결을 나눠 가져 더 고르게 퍼진다.",
        en: "The servers split the connections among themselves, more evenly than before.",
      },
      {
        ko: "손님에게 답이 여러 벌 간다.",
        en: "The customer gets several copies of every answer.",
      },
      {
        ko: "장비가 서버들을 고장으로 보고 뺀다.",
        en: "The balancer takes the servers for broken and removes them.",
      },
      {
        ko: "라우터가 한 서버의 MAC 을 적어, 연결이 장비를 건너뛰고 그 서버로 몰린다.",
        en: "The router writes down the MAC of one server, and connections skip the balancer and pile up there.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "라우터는 대답 가운데 하나만 적습니다. 그것이 서버의 것이면 장비는 조각을 보지도 못합니다.",
      en: "The router keeps just one of the answers. If it is a server's, the balancer never even sees the segments.",
    },
  },
  {
    prompt: {
      ko: "서버의 답이 장비를 지나지 않고 손님에게 곧장 갔다. 그런데도 손님이 이 답을 제 연결의 것으로 받아들인 까닭은?",
      en: "The server's answer went straight to the customer without passing the balancer. Why did the customer still accept it as part of the connection?",
    },
    choices: [
      {
        ko: "서버가 그 주소를 갖고 있어, 답의 보낸 주소가 손님이 부른 주소와 같아서",
        en: "The server has that address too, so the source of the answer is the address the customer called.",
      },
      {
        ko: "라우터가 답의 보낸 주소를 장비의 것으로 되돌려 주어서",
        en: "The router puts the balancer's address back into the source of the answer.",
      },
      {
        ko: "손님은 답의 보낸 주소를 확인하지 않아서",
        en: "The customer does not check where an answer comes from.",
      },
      {
        ko: "장비가 손님에게 서버의 주소를 미리 알려 주어서",
        en: "The balancer told the customer the server's address beforehand.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "받는 주소를 고치지 않았으니 되돌릴 것도 없습니다. 서버는 손님이 부른 바로 그 주소의 이름으로 답합니다.",
      en: "The destination was never rewritten, so there is nothing to put back. The server answers in the name of the very address the customer called.",
    },
  },
  {
    prompt: {
      ko: "MAC 주소만 새로 적어 넘기는 장비가 있다. 라우터 너머 다른 망의 서버에게는 왜 넘기지 못하나?",
      en: "A balancer passes segments on with only the MAC addresses rewritten. Why can it not hand them to a server on another network, beyond a router?",
    },
    choices: [
      {
        ko: "라우터가 MAC 이 바뀐 조각을 고장으로 보고 버려서",
        en: "The router sees the changed MAC as an error and drops the segment.",
      },
      {
        ko: "다른 망의 서버는 같은 포트를 쓸 수 없어서",
        en: "A server on another network cannot use the same port.",
      },
      {
        ko: "MAC 으로는 같은 망의 기계에게만 건넬 수 있고, 라우터는 IP 를 보고 다시 장비에게 돌려보내서",
        en: "A MAC only reaches machines on the same network, and a router would look at the IP address and send it back to the balancer.",
      },
      {
        ko: "답이 너무 길어 라우터를 지나지 못해서",
        en: "The answers are too long to pass a router.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "받는 IP 는 여전히 장비가 맡은 주소라, 라우터에게는 장비로 가는 패킷일 뿐입니다. 다른 망까지 보내려면 조각을 새 봉투에 싸야 합니다.",
      en: "The destination IP is still the address the balancer looks after, so to a router it is just a packet for the balancer. To reach another network, the segment has to be wrapped in a new envelope.",
    },
  },
];
