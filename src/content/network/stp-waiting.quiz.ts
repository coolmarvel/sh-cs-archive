// "선이 끊기면: 30초와 50초" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const STP_WAITING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "듣기(listening) 상태의 포트에 PC 가 보낸 프레임이 들어왔다. 어떻게 되나?",
      en: "A frame from a PC arrives at a port in the listening state. What happens?",
    },
    choices: [
      {
        ko: "버린다. MAC 표에도 적지 않는다",
        en: "It is dropped, and nothing is written in the MAC table",
      },
      {
        ko: "버리지만 MAC 표에는 적는다",
        en: "It is dropped, but the MAC table gets an entry",
      },
      { ko: "모든 포트로 내보낸다", en: "It is sent out of every port" },
      { ko: "15초 동안 담아 두었다가 보낸다", en: "It is kept for 15 seconds and then sent" },
    ],
    answer: 0,
    explanation: {
      ko: "표를 채우기 시작하는 것은 다음 상태인 배우기입니다. 어느 상태도 프레임을 담아 두지 않으므로, 기다리는 동안 보낸 것은 사라집니다.",
      en: "Filling the table starts in the next state, learning. No state stores frames for later, so whatever is sent during the wait is lost.",
    },
  },
  {
    prompt: {
      ko: "전달하기 전에 배우기(learning)를 따로 두는 까닭은?",
      en: "Why is there a separate learning state before forwarding?",
    },
    choices: [
      { ko: "루트를 다시 뽑으려고", en: "To elect the root again" },
      { ko: "선의 속도를 재려고", en: "To measure the speed of the cable" },
      {
        ko: "MAC 표를 채워서, 열자마자 모든 포트로 넘쳐 나가는 것을 줄이려고",
        en: "To fill the MAC table, so that fewer frames spill out of every port once it opens",
      },
      { ko: "이웃의 동의를 받으려고", en: "To get the neighbour's agreement" },
    ],
    answer: 2,
    explanation: {
      ko: "표가 비어 있으면 어디로 보낼지 몰라 모든 포트로 내보냅니다. 배우는 동안 들어온 프레임의 출발지를 적어 두면 여는 순간부터 제자리로 보냅니다.",
      en: "With an empty table a switch does not know where to send a frame, so it sends it everywhere. Noting source addresses while learning lets it aim properly from the moment it opens.",
    },
  },
  {
    prompt: {
      ko: "제 선이 끊기면 30초인데, 먼 곳의 선이 끊기면 50초쯤 걸린다. 20초가 더 드는 까닭은?",
      en: "A switch that loses its own cable needs 30 seconds, but about 50 if a cable breaks further away. Why the extra 20?",
    },
    choices: [
      {
        ko: "BPDU 가 먼 곳까지 가는 데 20초가 걸린다",
        en: "A BPDU takes 20 seconds to travel that far",
      },
      {
        ko: "끊긴 줄 모르고, 앞서 들은 알림을 20초 동안 더 믿는다",
        en: "It does not know about the break and trusts the earlier announcement for 20 more seconds",
      },
      {
        ko: "듣기와 배우기가 각각 10초씩 늘어난다",
        en: "Listening and learning each get 10 seconds longer",
      },
      { ko: "루트가 새로 켜지는 데 20초가 걸린다", en: "The root needs 20 seconds to restart" },
    ],
    answer: 1,
    explanation: {
      ko: "제 선은 멀쩡하니 끊긴 줄 모릅니다. 이웃이 보낸 못한 알림은 버리고, 믿던 알림이 20초 동안 새로 오지 않아야 비로소 버립니다.",
      en: "Its own cable is fine, so it notices nothing. It discards the neighbour's worse announcement, and gives up the one it trusts only after 20 seconds without a renewal.",
    },
  },
  {
    prompt: {
      ko: "forward delay 를 12초로 줄이고 max age 는 20초로 두었다. 먼 선이 끊기면 몇 초쯤 끊기나?",
      en: "You lower the forward delay to 12 seconds and leave the max age at 20. A cable breaks further away. About how long does the outage last?",
    },
    choices: [
      { ko: "20초", en: "20 seconds" },
      { ko: "32초", en: "32 seconds" },
      { ko: "50초", en: "50 seconds" },
      { ko: "44초", en: "44 seconds" },
    ],
    answer: 3,
    explanation: {
      ko: "20 더하기 12 더하기 12 입니다. forward delay 는 듣기와 배우기에 한 번씩, 두 번 들어갑니다.",
      en: "20 plus 12 plus 12. The forward delay counts twice, once for listening and once for learning.",
    },
  },
];
