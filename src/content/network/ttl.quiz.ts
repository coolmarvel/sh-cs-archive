// "TTL: 패킷의 남은 수명" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TTL_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 가 TTL 2 로 보낸 패킷이 라우터 R1, R2, R3 을 지나 B 로 가야 한다. 어떻게 되나?",
      en: "A sends a packet with TTL 2 that must pass routers R1, R2 and R3 to reach B. What happens?",
    },
    choices: [
      { ko: "R1 이 버리고 Time Exceeded 를 보낸다", en: "R1 discards it and sends Time Exceeded" },
      {
        ko: "R2 가 버리고 A 에게 Time Exceeded 를 보낸다",
        en: "R2 discards it and sends Time Exceeded to A",
      },
      { ko: "R3 이 버리고 B 에게 알린다", en: "R3 discards it and tells B" },
      { ko: "TTL 0 으로 B 에 도착한다", en: "It reaches B with TTL 0" },
    ],
    answer: 1,
    explanation: {
      ko: "R1 이 2 를 1 로 줄여 넘기고, R2 가 줄이자 0 이 된다. 0 이 되면 라우터는 패킷을 버리고 보낸 곳에 ICMP Time Exceeded 를 보내야 한다. 유형은 11, 코드는 0 이다.",
      en: "R1 reduces 2 to 1 and forwards it; when R2 reduces it, it becomes 0. At 0 the router must discard the packet and send an ICMP Time Exceeded to the source, with type 11 and code 0.",
    },
  },
  {
    prompt: {
      ko: "TTL 이 막아 주는 가장 큰 문제는?",
      en: "What is the biggest problem the TTL prevents?",
    },
    choices: [
      { ko: "패킷의 내용이 바뀌는 것", en: "The contents of a packet being changed" },
      { ko: "패킷이 너무 커지는 것", en: "A packet growing too large" },
      {
        ko: "라우터 사이를 끝없이 맴도는 패킷이 쌓이는 것",
        en: "Packets piling up that circle between routers forever",
      },
      { ko: "남이 패킷을 엿보는 것", en: "Someone else reading a packet" },
    ],
    answer: 2,
    explanation: {
      ko: "라우터들이 길을 서로 미루면 패킷은 영원히 오갈 수 있다. TTL 은 라우터마다 줄어 0 에서 끝나므로 순환이 있어도 패킷이 사라진다. RFC 1812 는 이 기능이 결정적이라고 적는다.",
      en: "If routers keep passing a packet to each other, it could go on forever. The TTL drops at every router and ends at 0, so the packet disappears even in a loop. RFC 1812 calls this function critical.",
    },
  },
  {
    prompt: {
      ko: "목적지 B 에 TTL 1 인 패킷이 도착했다. B 는 어떻게 하나?",
      en: "A packet with TTL 1 arrives at its destination B. What does B do?",
    },
    choices: [
      { ko: "받아들인다", en: "Accepts it" },
      { ko: "버리고 Time Exceeded 를 보낸다", en: "Discards it and sends Time Exceeded" },
      { ko: "TTL 을 64 로 되돌린다", en: "Resets the TTL to 64" },
      { ko: "보낸 쪽에 다시 보내 달라고 한다", en: "Asks the sender to send it again" },
    ],
    answer: 0,
    explanation: {
      ko: "수명이 다해 버리는 일은 길 중간의 라우터가 한다. RFC 1122 는 TTL 이 2 보다 작게 왔다는 이유만으로 호스트가 데이터그램을 버려서는 안 된다고 정한다.",
      en: "Dropping a packet whose life ran out is the routers' job. RFC 1122 says a host must not discard a datagram just because it was received with a TTL less than 2.",
    },
  },
  {
    prompt: {
      ko: "ping 의 응답 줄 끝에 ttl=49 라고 찍혔다. 이 숫자는?",
      en: "A reply line of ping ends with ttl=49. What is this number?",
    },
    choices: [
      { ko: "내가 보낸 패킷의 처음 TTL", en: "The TTL my packet started with" },
      { ko: "상대까지의 홉 수", en: "The number of hops to the other side" },
      { ko: "응답이 걸린 시간", en: "The time the reply took" },
      { ko: "상대가 보낸 응답 패킷에 남은 TTL", en: "The TTL left in the reply packet" },
    ],
    answer: 3,
    explanation: {
      ko: "상대가 보낸 응답이 라우터들을 지나 내게 왔을 때 남은 값이다. 상대가 얼마로 시작했는지 모르니 이 숫자만으로 홉 수를 정확히 알 수는 없다.",
      en: "It is what is left when the reply has passed the routers on its way to me. I do not know the value the other side started with, so this number alone does not give the exact hop count.",
    },
  },
];
