import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_LEASE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "막 켠 PC 가 보내는 DISCOVER 의 보낸 IP 와 받는 IP 는 무엇일까요?",
      en: "What are the source and destination IP of the DISCOVER from a PC that just started?",
    },
    choices: [
      { ko: "169.254.1.1, 서버의 주소", en: "169.254.1.1, the server's address" },
      { ko: "127.0.0.1, 255.255.255.255", en: "127.0.0.1, 255.255.255.255" },
      { ko: "0.0.0.0, 255.255.255.255", en: "0.0.0.0, 255.255.255.255" },
      { ko: "0.0.0.0, 기본 게이트웨이의 주소", en: "0.0.0.0, the default gateway's address" },
    ],
    answer: 2,
    explanation: {
      ko: "자기 주소도 서버 주소도 모릅니다. 그래서 보낸 곳은 0.0.0.0 으로 비우고, 같은 망의 모두가 받는 255.255.255.255 로 보냅니다.",
      en: "The PC knows neither its own address nor the server's. It leaves the source as 0.0.0.0 and sends to 255.255.255.255, which everyone on the network receives.",
    },
  },
  {
    prompt: {
      ko: "PC 는 OFFER 를 받아 서버 주소를 알게 됐는데도 REQUEST 를 브로드캐스트합니다. 까닭은 무엇일까요?",
      en: "After the OFFER the PC knows the server's address, yet it broadcasts the REQUEST. Why?",
    },
    choices: [
      {
        ko: "뽑히지 않은 서버도 듣고 제안을 거두게 하려고",
        en: "So that the servers that were not chosen also hear it and withdraw their offers",
      },
      {
        ko: "UDP 는 유니캐스트로 보낼 수 없어서",
        en: "Because UDP cannot send unicast",
      },
      {
        ko: "다른 PC 들의 ARP 캐시에 새 주소를 알리려고",
        en: "To announce the new address to the ARP caches of other PCs",
      },
      {
        ko: "유니캐스트 메시지에는 xid 를 적을 수 없어서",
        en: "Because a unicast message cannot carry an xid",
      },
    ],
    answer: 0,
    explanation: {
      ko: "옵션 54 에 고른 서버가 적혀 있습니다. 다른 서버는 그것을 보고 자기 제안이 뽑히지 않은 것을 압니다. T1 의 갱신 REQUEST 는 유니캐스트입니다.",
      en: "Option 54 names the chosen server. The others see it and learn that their offers were declined. The renewing REQUEST at T1 is unicast.",
    },
  },
  {
    prompt: {
      ko: "임대가 8시간이고 T1 과 T2 가 기본값입니다. 빌려준 서버가 임대 직후 꺼지면, PC 가 다른 서버를 찾아 처음 브로드캐스트하는 때는 언제쯤일까요?",
      en: "The lease is 8 hours, with default T1 and T2. The server goes down right after the lease starts. About when does the PC first broadcast to find another server?",
    },
    choices: [
      { ko: "4시간 뒤", en: "After 4 hours" },
      { ko: "8시간 뒤", en: "After 8 hours" },
      { ko: "64초 뒤", en: "After 64 seconds" },
      { ko: "7시간 뒤", en: "After 7 hours" },
    ],
    answer: 3,
    explanation: {
      ko: "4시간(T1)부터는 빌려준 서버에게만 유니캐스트로 묻습니다. 8 × 0.875 = 7시간(T2)부터 브로드캐스트로 아무 서버나 찾고, 8시간에는 주소를 내려놓습니다.",
      en: "From 4 hours (T1) it asks only the server that lent it, by unicast. From 8 × 0.875 = 7 hours (T2) it broadcasts to any server, and at 8 hours it drops the address.",
    },
  },
  {
    prompt: {
      ko: "REQUEST 를 잡아 보니 ciaddr 는 0.0.0.0 이고, 옵션 50 은 있는데 54 는 없습니다. 어떤 상황일까요?",
      en: "A captured REQUEST has ciaddr 0.0.0.0, option 50 is there and option 54 is not. What is going on?",
    },
    choices: [
      { ko: "T1 이 되어 임대를 갱신한다", en: "It renews the lease at T1" },
      {
        ko: "다시 켠 뒤 옛 주소를 써도 되는지 묻는다",
        en: "It restarted and asks whether it may use its old address",
      },
      { ko: "두 OFFER 가운데 하나를 고른다", en: "It picks one of two OFFERs" },
      { ko: "주소를 돌려준다", en: "It gives the address back" },
    ],
    answer: 1,
    explanation: {
      ko: "제안을 고를 때는 54 에 서버를 적고, 갱신할 때는 ciaddr 에 주소를 적고 50 과 54 를 비웁니다. 50 만 있으면 기억하던 주소를 확인하는 것입니다.",
      en: "When picking an offer, 54 names the server. When renewing, the address is in ciaddr and 50 and 54 are empty. With only 50, it is checking an address it remembered.",
    },
  },
  {
    prompt: {
      ko: "PC 의 주소가 169.254.23.7 이고 인터넷이 안 됩니다. 가장 먼저 볼 것은 무엇일까요?",
      en: "A PC has the address 169.254.23.7 and the Internet does not work. What should you look at first?",
    },
    choices: [
      { ko: "DNS 서버의 캐시", en: "The cache of the DNS server" },
      { ko: "기본 게이트웨이의 NAT 표", en: "The NAT table of the default gateway" },
      { ko: "웹 서버의 인증서", en: "The certificate of the web server" },
      {
        ko: "DHCP 서버의 답이 PC 까지 오는지",
        en: "Whether a DHCP server's answer reaches the PC",
      },
    ],
    answer: 3,
    explanation: {
      ko: "169.254.0.0/16 은 DHCP 답이 없을 때 PC 가 스스로 고른 링크 로컬 주소입니다. 라우터가 전달하지 않으므로 DNS 나 NAT 를 따지기 전에 주소부터 받아야 합니다.",
      en: "169.254.0.0/16 is the link-local range a PC picks from when no DHCP answer arrives. Routers do not forward it, so it needs a real address before DNS or NAT matter.",
    },
  },
  {
    prompt: {
      ko: "릴레이 에이전트를 거친 DISCOVER 를 받은 서버는 어느 서브넷의 주소를 줄지 무엇으로 정할까요?",
      en: "A server receives a DISCOVER through a relay agent. What tells it which subnet's address to give?",
    },
    choices: [
      { ko: "giaddr 에 적힌 릴레이의 주소", en: "The relay's address in giaddr" },
      { ko: "chaddr 에 적힌 MAC 주소", en: "The MAC address in chaddr" },
      { ko: "xid 의 앞 8비트", en: "The first 8 bits of xid" },
      { ko: "옵션 6 의 DNS 서버", en: "The DNS server in option 6" },
    ],
    answer: 0,
    explanation: {
      ko: "릴레이는 요청을 받은 쪽 인터페이스의 주소를 giaddr 에 적습니다. 서버는 그 주소가 속한 서브넷에서 고르고, 답도 giaddr 로 보냅니다.",
      en: "The relay writes the address of the interface that received the request into giaddr. The server picks from the subnet of that address and sends its answer to giaddr too.",
    },
  },
  {
    prompt: {
      ko: "ACK 를 받은 PC 가 그 주소로 ARP Probe 를 보냈더니 다른 기기가 답했습니다. PC 는 무엇을 할까요?",
      en: "After the ACK, the PC sends an ARP Probe for the address and another device answers. What does the PC do?",
    },
    choices: [
      {
        ko: "주소를 걸고 상대가 물러나기를 기다린다",
        en: "It puts the address on and waits for the other to back off",
      },
      { ko: "서버에 RELEASE 를 보내고 끝낸다", en: "It sends the server a RELEASE and stops" },
      {
        ko: "DECLINE 을 보내고, 잠시 뒤 DISCOVER 부터 다시 한다",
        en: "It sends a DECLINE and, after a pause, starts over with DISCOVER",
      },
      { ko: "NAK 를 브로드캐스트한다", en: "It broadcasts a NAK" },
    ],
    answer: 2,
    explanation: {
      ko: "DECLINE 은 이 주소를 이미 누가 쓴다는 알림입니다. 서버는 그 주소를 빼 두고, PC 는 10초 이상 기다린 뒤 다시 시작합니다. NAK 는 서버만 보냅니다.",
      en: "A DECLINE reports that someone already uses the address. The server sets it aside, and the PC waits at least 10 seconds and starts again. Only servers send a NAK.",
    },
  },
];
