// 16비트 ID 고갈과 조각화의 약점 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const IP_ID_FRAGILITY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "RFC 4963 이 지적한 IPv4 16비트 Identification 필드의 고속 망 문제로 맞는 것은?",
      en: "What high-speed network hazard with IPv4's 16-bit Identification field does RFC 4963 highlight?",
    },
    choices: [
      {
        ko: "1500바이트 패킷과 수명 30초 기준으로 약 26 Mbps 를 넘으면 65,536개 번호가 시한 안에 한 바퀴 돌아 다른 데이터그램의 조각들이 잘못 이어 붙을 수 있다",
        en: "With 1500-byte packets and a 30-second lifetime, above roughly 26 Mbps all 65,536 IDs wrap within the timeout and fragments of different datagrams can be mis-assembled",
      },
      {
        ko: "TCP 와 UDP 16비트 체크섬이 잘못 이어 붙은 조각을 100% 완벽히 걸러 낸다",
        en: "The 16-bit TCP and UDP checksums catch 100 percent of mis-assembled datagrams",
      },
      {
        ko: "IPv6 도 16비트 Identification 을 쓰므로 똑같은 속도 한계를 가진다",
        en: "IPv6 also uses a 16-bit Identification field and hits the same limit",
      },
      {
        ko: "라우터가 Identification 을 홉마다 1씩 줄여서 0 이 되면 패킷을 버린다",
        en: "Routers decrement Identification by 1 at each hop and drop the packet at 0",
      },
    ],
    answer: 0,
    explanation: {
      ko: "16비트는 65,536개뿐이어서 1500B 패킷과 수명 30초 기준 약 26 Mbps 에서 소진되며, 1 Gbps 에서는 1초 안에 한 바퀴 돈다. 고속 전송에서는 TCP, UDP 체크섬만으로 오결합을 다 걸러 내지 못한다. IPv6 는 32비트 Identification 을 써 65,536배 넓다.",
      en: "Sixteen bits give only 65,536 IDs, which wrap in under 30 s above about 26 Mbps (and under 1 s at 1 Gbps). At high rates TCP and UDP checksums miss corrupted reassembly. IPv6 widens Identification to 32 bits, 65,536 times larger.",
    },
  },
  {
    prompt: {
      ko: "RFC 6864 가 정의한 원자 데이터그램(atomic datagram)의 조건과 Identification 규칙은?",
      en: "What defines an atomic datagram in RFC 6864, and what is its Identification rule?",
    },
    choices: [
      {
        ko: "DF 가 꺼지고 MF 가 켜진 패킷이며, Identification 은 반드시 1씩 증가해야 한다",
        en: "DF clear and MF set, where Identification must strictly increment by 1",
      },
      {
        ko: "DF 가 켜지고 MF 가 꺼지고 오프셋이 0 인 패킷이며, 쪼개질 수 없으므로 Identification 에 뜻이 없어 아무 값(0 등)을 넣어도 된다",
        en: "DF set, MF clear and offset 0; because it cannot be fragmented, Identification has no meaning and the sender may set any value such as 0",
      },
      {
        ko: "전체 길이가 68바이트 이하인 패킷이며, 라우터가 Identification 을 0 으로 덮어쓴다",
        en: "Any packet of 68 bytes or less, whose Identification routers overwrite with 0",
      },
      {
        ko: "TCP SYN 세그먼트만 해당하며, Identification 에 초기 순서 번호를 복사한다",
        en: "Only TCP SYN segments, copying the initial sequence number into Identification",
      },
    ],
    answer: 1,
    explanation: {
      ko: "DF=1, MF=0, 오프셋 0 인 원자 데이터그램은 아직 쪼개지지 않았고 앞으로도 쪼개질 수 없다. RFC 6864 는 이런 패킷의 Identification 에 뜻이 없어 아무 값이나 써도 되고(MAY), 조각화와 재조립 밖의 용도로 쓰면 안 된다(MUST NOT)고 정한다.",
      en: "An atomic datagram (DF=1, MF=0, offset 0) is unfragmented and cannot be split. RFC 6864 states its Identification has no meaning (the sender MAY write any value, such as 0) and MUST NOT be used for anything outside fragmentation and reassembly.",
    },
  },
  {
    prompt: {
      ko: "RFC 8900 이 IP 조각화를 깨지기 쉽다고 경고하는 이유로, 상태 없는 방화벽과 ECMP 부하 분산기에서 뒤 조각이 겪는 문제는?",
      en: "In RFC 8900, what problem do subsequent fragments cause for stateless firewalls and ECMP load balancers?",
    },
    choices: [
      {
        ko: "뒤 조각에는 출발 IP 와 도착 IP 가 빠져 있어 라우팅 자체가 불가능하다",
        en: "Subsequent fragments omit source and destination IP addresses, breaking routing",
      },
      {
        ko: "TCP, UDP 포트 번호가 첫 조각에만 있어 방화벽은 뒤 조각을 다 열거나 다 막아야 하고, ECMP 는 첫 조각(5-튜플)과 뒤 조각(3-튜플)의 해시가 달라 다른 링크로 가를 수 있다",
        en: "TCP and UDP ports appear only in the first fragment, forcing stateless firewalls to allow-all or drop-all, and making ECMP hash 5-tuple vs 3-tuple onto different links",
      },
      {
        ko: "뒤 조각은 체크섬이 없어 모든 스위치가 이더넷 단계에서 버린다",
        en: "Subsequent fragments lack a checksum and switches drop them at layer 2",
      },
      {
        ko: "뒤 조각은 TTL 이 0 으로 고정돼 첫 라우터를 넘지 못한다",
        en: "Subsequent fragments have TTL fixed to 0 and never pass the first router",
      },
    ],
    answer: 1,
    explanation: {
      ko: "전송 계층 헤더(TCP, UDP 포트)는 원래 데이터의 맨 앞인 첫 조각에만 들어간다. 둘째 조각부터는 포트가 없어 상태 없는 방화벽은 포트 규칙을 적용할 수 없고(RFC 8900 3.4절), ECMP 도 5-튜플 대신 3-튜플로 해시해 같은 흐름이 갈라질 수 있다(3.5절).",
      en: "Transport headers sit only at the start of fragment zero. Later fragments carry no ports, leaving stateless firewalls with an allow-all or drop-all dilemma (RFC 8900 3.4) and causing ECMP hash mismatches between 5-tuple and 3-tuple (3.5).",
    },
  },
];
