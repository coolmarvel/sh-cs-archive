import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_LEASE_AND_TIMERS_QUIZ: readonly QuizQuestion[] = [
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
      ko: "4시간(T1, 50%)부터는 빌려준 서버에게만 유니캐스트로 묻습니다. 8 × 0.875 = 7시간(T2)부터 브로드캐스트로 아무 서버나 찾고, 8시간에는 주소를 내려놓습니다.",
      en: "From 4 hours (T1, 50%) it asks only the lending server by unicast. From 8 × 0.875 = 7 hours (T2) it broadcasts to any server, and at 8 hours it drops the address.",
    },
  },
  {
    prompt: {
      ko: "T1 시점의 RENEWING 상태에서 PC 가 보내는 REQUEST 메시지의 올바른 조합은 무엇일까요?",
      en: "Which combination matches a REQUEST sent in the RENEWING state at T1?",
    },
    choices: [
      {
        ko: "브로드캐스트, ciaddr 은 0.0.0.0, 옵션 50 과 54 모두 포함",
        en: "Broadcast, ciaddr 0.0.0.0, both options 50 and 54 included",
      },
      {
        ko: "유니캐스트, ciaddr 에 현재 IP, 옵션 50 과 54 모두 비움",
        en: "Unicast, current IP in ciaddr, both options 50 and 54 omitted",
      },
      {
        ko: "유니캐스트, ciaddr 은 0.0.0.0, 옵션 50 만 포함",
        en: "Unicast, ciaddr 0.0.0.0, only option 50 included",
      },
      {
        ko: "브로드캐스트, ciaddr 에 현재 IP, 옵션 54 포함",
        en: "Broadcast, current IP in ciaddr, option 54 included",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 2131 표 4 에 따라 RENEWING 에서는 이미 쓰는 주소를 ciaddr 에 적고 빌려준 서버에게 유니캐스트로 보내며, 옵션 50 과 54 를 모두 넣지 않습니다.",
      en: "Per RFC 2131 Table 4, in RENEWING the client puts its active IP in ciaddr, unicasts to the lending server, and omits both option 50 and option 54.",
    },
  },
  {
    prompt: {
      ko: "원격으로 접속한 윈도우 서버에서 ipconfig /release 를 실행할 때 조심해야 하는 까닭은 무엇일까요?",
      en: "Why must you be careful before running ipconfig /release on a remote Windows server?",
    },
    choices: [
      {
        ko: "DHCP 서버의 전체 임대 풀이 초기화되어서",
        en: "Because it resets the entire lease pool on the DHCP server",
      },
      {
        ko: "주소를 바로 버려 현재 원격 연결까지 끊겨 /renew 를 칠 수 없게 되어서",
        en: "Because dropping the IP cuts your remote session before you can type /renew",
      },
      {
        ko: "T1 과 T2 값이 영구적으로 0 으로 바뀌어서",
        en: "Because T1 and T2 are permanently changed to 0",
      },
      {
        ko: "윈도우에서는 /release 뒤 재부팅을 해야만 새 주소를 받아서",
        en: "Because Windows requires a reboot after /release to get a new IP",
      },
    ],
    answer: 1,
    explanation: {
      ko: "ipconfig /release 는 RELEASE 를 보내고 즉시 주소를 지웁니다. 원격 세션도 함께 끊기므로 뒤이어 ipconfig /renew 를 직접 입력할 수 없습니다.",
      en: "ipconfig /release sends a RELEASE and drops the address immediately. Your remote connection drops with it, leaving you unable to run ipconfig /renew.",
    },
  },
];
