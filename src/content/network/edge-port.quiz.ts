// "PC 를 꽂는 포트: 엣지 포트와 BPDU 가드" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const EDGE_PORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PC 를 켤 때마다 주소를 받지 못하다가 30초쯤 지나서야 된다. 스위치에서 먼저 볼 것은?",
      en: "Every time a PC is switched on it gets no address, until it works after about 30 seconds. What do you check first on the switch?",
    },
    choices: [
      { ko: "루트의 우선순위가 너무 낮은가", en: "Whether the priority of the root is too low" },
      {
        ko: "PC 를 꽂은 포트가 엣지 포트로 정해져 있는가",
        en: "Whether the port with the PC is set as an edge port",
      },
      { ko: "MAC 표가 가득 찼는가", en: "Whether the MAC table is full" },
      { ko: "선의 비용이 19 인가", en: "Whether the cost of the cable is 19" },
    ],
    answer: 1,
    explanation: {
      ko: "포트가 듣기와 배우기를 거치는 동안 PC 의 물음이 버려진 것입니다. PC 만 꽂는 포트라면 엣지 포트로 정해 바로 열리게 합니다.",
      en: "The PC's questions were thrown away while the port was listening and learning. If only a PC ever goes in there, declare it an edge port so that it opens at once.",
    },
  },
  {
    prompt: {
      ko: "PC 만 꽂기로 한 포트로 BPDU 가 들어왔다. 무슨 뜻인가?",
      en: "A BPDU comes in on a port meant only for PCs. What does that tell you?",
    },
    choices: [
      { ko: "PC 가 주소를 달라고 묻는 것이다", en: "The PC is asking for an address" },
      { ko: "PC 의 랜 카드가 고장 난 것이다", en: "The network card of the PC is broken" },
      { ko: "포트가 배우기 상태라는 뜻이다", en: "The port is in the learning state" },
      {
        ko: "스위치 노릇을 하는 것이 꽂혔거나, 제가 보낸 BPDU 가 고리를 돌아온 것이다",
        en: "Something acting as a switch is plugged in, or the switch's own BPDU came back round a loop",
      },
    ],
    answer: 3,
    explanation: {
      ko: "보통의 PC 는 BPDU 를 만들지 않습니다. 어느 쪽이든 그 자리에 있어서는 안 되는 일이라, BPDU 가드는 가리지 않고 포트를 끕니다.",
      en: "An ordinary PC creates no BPDUs. Neither case belongs on that port, so BPDU guard turns it off without asking which one it is.",
    },
  },
  {
    prompt: {
      ko: "스위치 사이를 잇는 포트에 BPDU 가드를 켜 두면 어떻게 되나?",
      en: "What happens if BPDU guard is turned on for a port that links two switches?",
    },
    choices: [
      {
        ko: "이웃 스위치의 알림을 듣자마자 포트가 꺼진다",
        en: "The port goes off as soon as it hears the neighbour's announcement",
      },
      { ko: "고리가 두 배로 빨리 끊긴다", en: "Loops are broken twice as fast" },
      { ko: "이웃 스위치가 루트가 된다", en: "The neighbour becomes the root" },
      { ko: "아무 일도 없다", en: "Nothing at all" },
    ],
    answer: 0,
    explanation: {
      ko: "스위치끼리는 BPDU 를 주고받는 것이 정상입니다. 가드는 그것을 잘못된 신호로 여기므로 멀쩡한 선이 끊깁니다.",
      en: "Exchanging BPDUs is normal between switches. The guard takes them as a sign of trouble, so a perfectly good link is cut.",
    },
  },
  {
    prompt: {
      ko: "시스코 스위치에서 BPDU 가드가 포트를 껐다. 잘못 꽂힌 스위치를 빼고 PC 를 꽂았는데 통하지 않는다. 다음에 할 일은?",
      en: "BPDU guard turned a port off on a Cisco switch. You remove the wrong switch and plug a PC in, but there is no connection. What next?",
    },
    choices: [
      { ko: "30초를 더 기다린다", en: "Wait another 30 seconds" },
      { ko: "PC 의 IP 주소를 바꾼다", en: "Change the IP address of the PC" },
      { ko: "포트를 다시 켠다", en: "Turn the port on again" },
      { ko: "루트를 다시 뽑는다", en: "Hold a new root election" },
    ],
    answer: 2,
    explanation: {
      ko: "선을 바꿔 꽂아도 꺼진 채입니다. 사람이 다시 켜거나, 저절로 켜지도록 미리 정해 두었다면 그 시간이 지나야 합니다. 리눅스 브리지라면 PC 를 꽂을 때 스스로 열립니다.",
      en: "The port stays off even with a different device in it. Someone has to turn it on, unless it was set up beforehand to recover by itself after a while. A Linux bridge would have opened it when the PC went in.",
    },
  },
];
