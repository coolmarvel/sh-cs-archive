// 재조립, 구멍, 조각 손실 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const IP_REASM_LOSS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "조각으로 나뉜 IP 데이터그램을 다시 맞추는 곳과, 같은 데이터그램의 조각임을 가르는 네 가지 필드는?",
      en: "Where are IP fragments reassembled, and which four fields identify fragments of the same datagram?",
    },
    choices: [
      {
        ko: "다음 라우터가 맞추며, 출발 MAC, 도착 MAC, VLAN, Identification 으로 가른다",
        en: "The next router reassembles them using source MAC, destination MAC, VLAN and Identification",
      },
      {
        ko: "목적지 호스트만 맞추며, 출발 주소, 도착 주소, Protocol, Identification 으로 가른다",
        en: "Only the destination host reassembles them, matching source IP, destination IP, Protocol and Identification",
      },
      {
        ko: "목적지 호스트만 맞추며, 출발 포트와 도착 포트만으로 가른다",
        en: "Only the destination host reassembles them, matching source and destination ports alone",
      },
      {
        ko: "라우터와 목적지 모두 맞추며, TTL 과 Identification 두 필드로 가른다",
        en: "Both routers and destination reassemble them using TTL and Identification",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 1812 5.2.6절은 라우터가 전달 전에 조각을 다시 맞추면 안 된다고 정한다. 조각은 서로 다른 경로로 갈 수 있고 다음 링크에서 또 쪼개질 수 있기 때문이다. 목적지 호스트만 출발 주소, 도착 주소, Protocol, Identification 네 필드가 모두 같은 조각을 모은다.",
      en: "RFC 1812 section 5.2.6 forbids routers from reassembling before forwarding because fragments may follow different paths or need splitting again. Only the destination host gathers fragments matching all four fields: source IP, destination IP, Protocol and Identification.",
    },
  },
  {
    prompt: {
      ko: "조각 셋으로 쪼개진 데이터그램에서 첫 조각(오프셋 0)이 가는 길에 사라지고 나머지 둘만 리눅스 호스트 B 에 닿았다. ipfrag_time 은 30 이다. B 는 어떻게 하는가?",
      en: "A datagram was split into three fragments. The first one (offset 0) is lost on the way and only the other two reach Linux host B, where ipfrag_time is 30. What does B do?",
    },
    choices: [
      {
        ko: "A 에게 첫 조각만 다시 보내 달라고 요청한다",
        en: "It asks A to resend only the first fragment",
      },
      {
        ko: "받은 두 조각의 데이터를 빈 곳을 남긴 채 윗계층에 올린다",
        en: "It passes the two fragments up to the next layer with a gap",
      },
      {
        ko: "30초 뒤 두 조각을 버리고, 마지막 조각을 담은 Time Exceeded 코드 1 을 보낸다",
        en: "After 30 seconds it discards both and sends Time Exceeded code 1 quoting the last fragment",
      },
      {
        ko: "30초 뒤 두 조각을 버리고 ICMP 는 보내지 않는다",
        en: "After 30 seconds it discards both and sends no ICMP",
      },
    ],
    answer: 3,
    explanation: {
      ko: "IP 에는 재전송이 없고 구멍이 남은 데이터그램은 윗계층에 올라가지 않는다. RFC 792 와 RFC 1122 3.3.2절은 첫 조각(오프셋 0)을 받았을 때만 Time Exceeded 코드 1 을 보내며, 리눅스 ip_expire 도 INET_FRAG_FIRST_IN 표시가 없으면 카운터만 올리고 ICMP 없이 끝낸다.",
      en: "IP has no retransmission and never delivers a datagram with holes. RFC 792 and RFC 1122 section 3.3.2 send Time Exceeded code 1 only if fragment zero arrived; Linux ip_expire checks INET_FRAG_FIRST_IN and returns without ICMP when fragment zero is missing.",
    },
  },
  {
    prompt: {
      ko: "조각을 모으는 중 받는 쪽이 원래 데이터그램의 전체 데이터 길이를 확정할 수 있는 순간은 언제인가?",
      en: "At what moment during reassembly does the receiver know the total data length of the original datagram?",
    },
    choices: [
      {
        ko: "첫 조각(오프셋 0)의 Total Length 를 읽었을 때",
        en: "As soon as it reads Total Length in fragment zero",
      },
      {
        ko: "MF 비트가 0 으로 꺼진 마지막 조각이 도착해 오프셋 x 8 + 데이터 길이를 계산했을 때",
        en: "When the final fragment (MF clear) arrives so it can compute offset * 8 + data length",
      },
      {
        ko: "라우터가 별도 ICMP 알림으로 전체 길이를 보냈을 때",
        en: "When a router sends a separate ICMP notice with the total length",
      },
      {
        ko: "재조립 타이머 30초가 모두 끝났을 때",
        en: "Only when the 30-second reassembly timer finishes",
      },
    ],
    answer: 1,
    explanation: {
      ko: "조각의 IP 헤더 Total Length 는 그 조각 하나의 길이만 담고 있다. 따라서 MF 가 0 인 마지막 조각이 도착해야 비로소 그 조각의 오프셋 x 8 + 데이터 길이로 원래 데이터그램의 전체 길이를 알 수 있다.",
      en: "Each fragment's Total Length covers only that single fragment. Only when the final piece (with MF clear) arrives can the receiver compute offset * 8 + data length to fix the total payload length.",
    },
  },
];
