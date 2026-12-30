// 이름 나무와 위임 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DNS_TREE_AND_ZONES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "com 서버가 example.com 을 안내하며 NS ns1.example.com. 과 함께 덧붙임 구역에 ns1.example.com. A 198.51.100.53(glue)을 넣었다. 이 glue 가 꼭 필요한 까닭은?",
      en: "Referring to example.com, the com server sends NS ns1.example.com. along with ns1.example.com. A 198.51.100.53 (glue) in Additional. Why is this glue necessary?",
    },
    choices: [
      {
        ko: "서버 이름이 위임한 영역 안에 있어서, 주소를 물으려면 바로 그 서버에게 물어야 하기 때문",
        en: "The server's name is inside the delegated zone, so learning its IP would mean asking that very server",
      },
      {
        ko: "부모 영역이 자식 영역의 모든 A 레코드를 원본으로 들고 있어야 해서",
        en: "The parent zone must hold every A record of the child zone as authoritative data",
      },
      {
        ko: "UDP 메시지를 512바이트에 맞춰 채우려고",
        en: "To pad the UDP message to 512 bytes",
      },
      {
        ko: "A 레코드의 TTL 이 NS 레코드보다 길어서",
        en: "The A record has a longer TTL than the NS record",
      },
    ],
    answer: 0,
    explanation: {
      ko: "ns1.example.com 의 주소는 example.com 영역에 있고, 그 영역을 맡은 서버가 바로 ns1.example.com 이다. 주소를 알아야 물을 수 있는데 물어야 주소를 아는 꼴이므로, 부모 영역이 위임을 안내할 때 주소를 함께 덧붙인다(RFC 1034 4.2.1절). 서버 이름이 잘린 자리 아래에 있을 때만 필요하고, 부모의 권한 자료는 아니다.",
      en: "The address of ns1.example.com lives in the example.com zone, whose server is ns1.example.com itself. You need the IP to ask and must ask to learn the IP, so the parent adds glue when giving a delegation (RFC 1034 section 4.2.1). It is needed only when the server name is below the cut, and it is not authoritative data of the parent.",
    },
  },
  {
    prompt: {
      ko: "DNS 메시지 안에서 도메인 이름 www.example.com. 은 어떤 모양으로 들어가며 몇 바이트인가?",
      en: "How is the domain name www.example.com. encoded inside a DNS message, and how many bytes does it take?",
    },
    choices: [
      {
        ko: "글자 그대로 점을 포함해 16바이트",
        en: "16 bytes as literal text including the dots",
      },
      {
        ko: "라벨마다 앞에 길이 1바이트를 붙이고 끝에 0 바이트를 두어 17바이트",
        en: "17 bytes, with a 1-byte length before each label and a trailing 0 byte",
      },
      {
        ko: "점을 뺀 13바이트 고정 길이",
        en: "13 bytes with the dots stripped",
      },
      {
        ko: "루트부터 거꾸로 com.example.www 순서로 15바이트",
        en: "15 bytes reversed from the root as com.example.www",
      },
    ],
    answer: 1,
    explanation: {
      ko: "DNS 메시지 안에는 점(.)이 들어가지 않는다. 각 라벨 앞에 길이 1바이트를 붙이고 루트의 빈 라벨을 뜻하는 0 바이트로 끝낸다(RFC 1035 3.1절). 03 www (4) + 07 example (8) + 03 com (4) + 00 (1) = 17바이트다.",
      en: "A DNS message carries no literal dots. Each label is prefixed with a 1-byte length and the name ends with a 0 byte for the empty root label (RFC 1035 section 3.1). 03 www (4) + 07 example (8) + 03 com (4) + 00 (1) = 17 bytes.",
    },
  },
  {
    prompt: {
      ko: "DNS 이름과 영역에 대한 설명으로 맞는 것은?",
      en: "Which statement about DNS names and zones is right?",
    },
    choices: [
      {
        ko: "WWW.Example.COM 과 www.example.com 은 대소문자가 달라 서로 다른 마디다",
        en: "WWW.Example.COM and www.example.com are different nodes because of case",
      },
      {
        ko: "전 세계 루트 서버는 물리적 기계가 딱 13대뿐이다",
        en: "There are literally only 13 physical root server machines worldwide",
      },
      {
        ko: "한 영역의 꼭대기 마디에는 관리 값을 담은 SOA 하나와 서버 목록 NS 가 꼭 있다",
        en: "The top node of every zone always has one SOA record and NS records listing its servers",
      },
      {
        ko: "끝에 점이 없는 상대 이름은 루트를 가리키는 완전한 이름이다",
        en: "A relative name without a trailing dot is a complete absolute name",
      },
    ],
    answer: 2,
    explanation: {
      ko: "영역 꼭대기에는 관리 값을 담은 SOA 하나와 권한 서버 목록인 NS 가 반드시 있다(RFC 1034 4.2.1절). DNS 이름 비교는 대소문자를 가리지 않으며, 루트 서버는 이름이 13개(a ~ m)이고 뒤에는 서버가 2천 대 넘게 있다(2026년 말). 끝에 점이 있는 이름이 완전한 이름이다.",
      en: "The apex of a zone always has one SOA record and NS records naming its authoritative servers (RFC 1034 section 4.2.1). Name comparison ignores case, the 13 root names (a to m) stand in front of more than 2,000 servers (late 2026), and a trailing dot marks an absolute name.",
    },
  },
];
