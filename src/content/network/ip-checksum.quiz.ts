// "IP 헤더 체크섬" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const IP_CHECKSUM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "라우터가 IPv4 패킷의 TTL 을 64 에서 63 으로 줄였다. 헤더 체크섬은 어떻게 해야 하나?",
      en: "A router reduced the TTL of an IPv4 packet from 64 to 63. What must happen to the header checksum?",
    },
    choices: [
      {
        ko: "그대로 둔다. 체크섬은 보낸 쪽만 계산한다",
        en: "Leave it. Only the sender computes the checksum",
      },
      { ko: "바뀐 헤더에 맞게 다시 계산한다", en: "Recompute it for the changed header" },
      { ko: "0 으로 만들어 검사를 끈다", en: "Set it to 0 to switch the check off" },
      { ko: "데이터까지 넣어 다시 계산한다", en: "Recompute it over the data as well" },
    ],
    answer: 1,
    explanation: {
      ko: "TTL 이 바뀌면 합이 달라지므로 헤더를 처리하는 곳마다 다시 계산한다. 그대로 두면 다음 라우터가 망가진 패킷으로 보고 버린다. 바뀐 것이 TTL 뿐이면 그만큼만 고치는 증분 갱신도 허락된다.",
      en: "A changed TTL changes the sum, so the checksum is recomputed wherever the header is processed. Left unchanged, the next router would discard the packet as damaged. When only the TTL changed, an incremental update is also allowed.",
    },
  },
  {
    prompt: {
      ko: "받는 쪽이 체크섬 칸까지 넣어 헤더를 모두 더했다. 멀쩡한 헤더라면 합은?",
      en: "The receiver adds up the whole header, checksum field included. What is the sum if the header is sound?",
    },
    choices: [
      { ko: "16비트가 모두 0", en: "All 16 bits are 0" },
      { ko: "체크섬 칸의 값과 같다", en: "The same as the checksum field" },
      { ko: "TTL 과 같다", en: "The same as the TTL" },
      { ko: "16비트가 모두 1", en: "All 16 bits are 1" },
    ],
    answer: 3,
    explanation: {
      ko: "체크섬은 나머지를 더한 합의 비트를 뒤집은 값이다. 어떤 값과 그것을 뒤집은 값을 더하면 모든 자리가 1 이 된다. 하나라도 0 이면 버린다.",
      en: "The checksum is the sum of the rest with every bit flipped. Add a value and its flipped self and every place becomes 1. If any bit is 0, the packet is discarded.",
    },
  },
  {
    prompt: {
      ko: "패킷의 데이터에서 비트 하나가 바뀌었고 헤더는 멀쩡하다. IP 헤더 체크섬 검사는?",
      en: "One bit changed in the data of a packet while the header is sound. What does the IP header checksum check say?",
    },
    choices: [
      { ko: "통과한다. 헤더만 덮기 때문이다", en: "It passes, because it covers only the header" },
      {
        ko: "실패한다. 패킷 전체를 덮기 때문이다",
        en: "It fails, because it covers the whole packet",
      },
      { ko: "라우터에서만 실패한다", en: "It fails only at routers" },
      { ko: "바뀐 비트를 고쳐 준다", en: "It repairs the changed bit" },
    ],
    answer: 0,
    explanation: {
      ko: "IP 의 체크섬은 헤더만의 것이다. RFC 791 도 데이터에는 오류가 있을 수 있다고 적는다. 데이터가 바뀐 것은 TCP 나 UDP 의 체크섬이 찾아낸다.",
      en: "The IP checksum is on the header only. RFC 791 itself says the data may contain errors. A change in the data is caught by the checksum of TCP or UDP.",
    },
  },
  {
    prompt: {
      ko: "1의 보수 덧셈에서 16비트를 넘친 자리올림은 어떻게 하나?",
      en: "In one's complement addition, what happens to a carry out of the 16 bits?",
    },
    choices: [
      { ko: "버린다", en: "It is thrown away" },
      { ko: "오류로 본다", en: "It counts as an error" },
      { ko: "맨 아래 자리에 다시 더한다", en: "It is added back into the lowest bit" },
      { ko: "다음 패킷으로 넘긴다", en: "It goes to the next packet" },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 1071 은 이것을 end around carry 라고 부른다. 레슨의 헤더에서는 합이 2C352 이므로 넘친 2 를 다시 더해 C354 가 된다.",
      en: "RFC 1071 calls this an end around carry. For the header in the lesson the sum is 2C352, so the carry 2 is added back to give C354.",
    },
  },
];
