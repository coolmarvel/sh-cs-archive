// "임시 포트와 고갈" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const EPHEMERAL_PORTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 PC 가 서버 하나의 443번으로 임시 포트를 모두 써서 연결하고 있다. 이때 새로 열 수 있는 연결은?",
      en: "A PC uses all its ephemeral ports for connections to port 443 of one server. Which new connection can it still open?",
    },
    choices: [
      { ko: "아무 연결도 열 수 없다", en: "None at all" },
      { ko: "같은 서버의 443번으로 하나 더", en: "One more to port 443 of the same server" },
      { ko: "TIME-WAIT 가 있어야만 열린다", en: "Only if a TIME-WAIT is left" },
      { ko: "다른 서버의 443번으로", en: "To port 443 of another server" },
    ],
    answer: 3,
    explanation: {
      ko: "상대 주소가 다르면 네 값이 다르니 같은 임시 포트를 또 쓸 수 있다. 같은 서버의 같은 포트로는 더 열 수 없다.",
      en: "With another peer address, the four values differ and the same ephemeral ports can be used again. To the same port of the same server there is no room.",
    },
  },
  {
    prompt: {
      ko: "데이터베이스에 짧은 연결을 빠르게 되풀이하던 프로그램의 connect() 가 Cannot assign requested address 로 실패했다. 먼저 할 일은?",
      en: "A program that keeps opening short connections to a database sees connect() fail with Cannot assign requested address. What should you do first?",
    },
    choices: [
      { ko: "커넥션 풀로 연결을 다시 쓴다", en: "Reuse connections with a connection pool" },
      { ko: "데이터베이스 서버를 다시 켠다", en: "Restart the database server" },
      { ko: "데이터베이스의 포트를 바꾼다", en: "Change the port of the database" },
      { ko: "프로그램을 root 로 돌린다", en: "Run the program as root" },
    ],
    answer: 0,
    explanation: {
      ko: "닫은 연결의 번호가 TIME-WAIT 로 묶여 임시 포트가 바닥난 것이다. 연결을 다시 쓰면 번호를 새로 빌릴 일이 준다. 서버는 멀쩡하다.",
      en: "The numbers of closed connections are held in TIME-WAIT and the ephemeral ports ran out. Reusing connections means borrowing fewer numbers. The server is fine.",
    },
  },
  {
    prompt: {
      ko: "리눅스 서버의 포트를 40000번으로 정했더니 가끔 Address already in use 로 켜지지 않는다. 가장 그럴듯한 까닭은?",
      en: "A server on Linux is set to port 40000 and sometimes fails to start with Address already in use. What is the likely reason?",
    },
    choices: [
      { ko: "40000 은 특권 포트다", en: "40000 is a privileged port" },
      { ko: "40000 은 IANA 가 금지한 번호다", en: "IANA forbids 40000" },
      {
        ko: "나가는 연결이 40000 을 임시 포트로 빌려 쓰고 있다",
        en: "An outgoing connection has borrowed 40000 as its ephemeral port",
      },
      {
        ko: "리눅스는 짝수 포트에서 서버를 열지 못한다",
        en: "Linux cannot open servers on even ports",
      },
    ],
    answer: 2,
    explanation: {
      ko: "40000 은 리눅스의 기본 임시 포트 범위 32768 ~ 60999 안에 있다. 서버 포트는 이 범위 밖에서 고르거나 ip_local_reserved_ports 에 적어 둔다.",
      en: "40000 is inside the default ephemeral range of Linux, 32768 to 60999. Pick server ports outside it, or list them in ip_local_reserved_ports.",
    },
  },
];
