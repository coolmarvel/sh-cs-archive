// 조각 나누기와 8바이트 오프셋 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const IP_FRAG_FIELDS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "헤더 20바이트, DF 가 꺼진 1500바이트 IPv4 데이터그램이 MTU 576 링크를 만났다. 라우터가 만드는 세 조각의 전체 길이와 헤더의 Fragment Offset 칸 값은?",
      en: "A 1500-byte IPv4 datagram with a 20-byte header and DF off meets an MTU 576 link. What total lengths and Fragment Offset field values do the router's three fragments have?",
    },
    choices: [
      {
        ko: "576, 576, 348 이고 칸 값은 0, 556, 1112",
        en: "576, 576 and 348, with field values 0, 556 and 1112",
      },
      {
        ko: "572, 572, 396 이고 칸 값은 0, 552, 1104",
        en: "572, 572 and 396, with field values 0, 552 and 1104",
      },
      {
        ko: "572, 572, 396 이고 칸 값은 0, 69, 138",
        en: "572, 572 and 396, with field values 0, 69 and 138",
      },
      {
        ko: "DF 가 꺼져 있으니 1500 하나를 그대로 넘긴다",
        en: "DF is off, so it forwards the single 1500-byte datagram unchanged",
      },
    ],
    answer: 2,
    explanation: {
      ko: "576 - 20 = 556 을 8 의 배수로 내린 552 가 조각 하나의 데이터다. 원래 데이터 1480 = 552 + 552 + 376 이므로 전체 길이는 572, 572, 396 이다. 오프셋 칸은 8바이트 단위라 0, 552 / 8 = 69, 1104 / 8 = 138 이고, tcpdump 는 이를 바이트로 바꿔 offset 552, offset 1104 로 출력한다.",
      en: "576 - 20 = 556 rounded down to a multiple of 8 gives 552 data bytes per piece. 1480 = 552 + 552 + 376, so total lengths are 572, 572 and 396. In 8-byte units the offset fields hold 0, 69 and 138, while tcpdump multiplies by 8 and prints 552 and 1104.",
    },
  },
  {
    prompt: {
      ko: "IPv4 헤더의 Fragment Offset 이 바이트 단위가 아니라 8바이트 단위로 적히고, 마지막 조각을 뺀 모든 조각의 데이터 길이가 8 의 배수여야 하는 까닭은?",
      en: "Why is the IPv4 Fragment Offset stored in 8-byte units, requiring every non-final fragment's data length to be a multiple of 8?",
    },
    choices: [
      {
        ko: "오프셋 칸이 13비트(0 ~ 8191)뿐이라 8 을 곱해야 최대 Total Length 65,535 근처까지 가리킬 수 있기 때문이다",
        en: "Because the field has only 13 bits (0 to 8191) and must be scaled by 8 to span up to the 65,535-byte Total Length limit",
      },
      {
        ko: "이더넷 프레임의 크기가 항상 8 의 배수여야 하기 때문이다",
        en: "Because Ethernet frame sizes must always be multiples of 8",
      },
      {
        ko: "UDP 와 ICMP 헤더가 8바이트라 모든 조각마다 전송 헤더를 복사하기 때문이다",
        en: "Because the 8-byte UDP or ICMP header is copied into every fragment",
      },
      {
        ko: "IP 체크섬이 8바이트 단위로만 계산되기 때문이다",
        en: "Because the IP header checksum can only be computed in 8-byte chunks",
      },
    ],
    answer: 0,
    explanation: {
      ko: "깃발 3비트와 오프셋 13비트가 16비트 워드 하나를 나눠 쓴다. 13비트로 표현할 수 있는 최댓값은 8191 이므로 8바이트 단위로 세어야 65,528바이트까지 표현할 수 있다. 따라서 다음 조각의 시작점을 8 의 배수로 맞추려면 앞 조각의 데이터 길이도 8 의 배수여야 한다.",
      en: "The 3 flag bits and 13 offset bits share one 16-bit word. Thirteen bits only count up to 8191, so scaling by 8 reaches 65,528 bytes. To align every subsequent fragment's start on that grid, every non-last fragment must carry a multiple of 8 bytes of data.",
    },
  },
  {
    prompt: {
      ko: "A 가 먼저 쪼갠 둘째 조각은 전체 1500바이트, MF 켜짐, 오프셋 칸 값 185 다. R1 이 이 조각을 MTU 576 링크에 맞춰 셋으로 다시 쪼갤 때, 셋째 조각의 MF 와 오프셋 칸 값은?",
      en: "The second fragment A made is 1500 bytes total, with MF set and offset field 185. When R1 splits it again into three for an MTU 576 link, what are the MF flag and offset field of the third piece?",
    },
    choices: [
      { ko: "MF 켜짐, 오프셋 323", en: "MF set, offset 323" },
      {
        ko: "MF 꺼짐, 오프셋 138: R1 이 만든 마지막 조각이므로",
        en: "MF clear, offset 138, because it is the last piece R1 made",
      },
      { ko: "MF 꺼짐, 오프셋 323", en: "MF clear, offset 323" },
      {
        ko: "MF 켜짐, 오프셋 138: 오프셋은 쪼갠 조각 안에서 0 부터 다시 센다",
        en: "MF set, offset 138, because offsets restart at 0 inside the split fragment",
      },
    ],
    answer: 0,
    explanation: {
      ko: "원래 조각의 MF 가 켜져 있어 그 뒤로 데이터가 더 있으므로, R1 이 만든 조각은 마지막 것까지 모두 MF 를 켠다. 오프셋도 185 에서 이어서 센다. 1480 을 552, 552, 376 으로 나누면 시작 바이트가 1480, 2032, 2584 이고 8 로 나누면 185, 254, 323 이다.",
      en: "More data follows the original fragment, so every piece R1 produces keeps MF set. Offsets continue from 185: splitting 1480 into 552, 552 and 376 starts at bytes 1480, 2032 and 2584, which are field values 185, 254 and 323.",
    },
  },
];
