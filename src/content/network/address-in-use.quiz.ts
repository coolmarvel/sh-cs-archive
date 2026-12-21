// "Address already in use" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ADDRESS_IN_USE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "127.0.0.1:8080 에서 서버가 듣고 있다. 리눅스에서 함께 열 수 있는 것은?",
      en: "A server listens on 127.0.0.1:8080. Which of these can be opened next to it on Linux?",
    },
    choices: [
      { ko: "TCP 0.0.0.0:8080", en: "TCP 0.0.0.0:8080" },
      { ko: "TCP 127.0.0.1:8080", en: "TCP 127.0.0.1:8080" },
      { ko: "UDP 127.0.0.1:8080", en: "UDP 127.0.0.1:8080" },
      { ko: "아무것도 없다. 8080번은 이미 쓰인다", en: "None of them, as port 8080 is taken" },
    ],
    answer: 2,
    explanation: {
      ko: "TCP 와 UDP 는 자리를 따로 쓴다. 0.0.0.0 에는 127.0.0.1 도 들어 있어 부딪친다.",
      en: "TCP and UDP have separate seats. 0.0.0.0 includes 127.0.0.1, so that one collides.",
    },
  },
  {
    prompt: {
      ko: "서버를 켜는데 bind() 가 EADDRNOTAVAIL(Cannot assign requested address)로 실패했다. 먼저 볼 것은?",
      en: "Starting a server, bind() fails with EADDRNOTAVAIL (Cannot assign requested address). What do you check first?",
    },
    choices: [
      {
        ko: "적은 주소가 정말 이 컴퓨터의 주소인지",
        en: "Whether the address really belongs to this computer",
      },
      { ko: "그 포트를 쓰는 다른 프로그램이 있는지", en: "Whether another program uses the port" },
      { ko: "root 로 켰는지", en: "Whether it runs as root" },
      { ko: "방화벽이 막는지", en: "Whether a firewall blocks it" },
    ],
    answer: 0,
    explanation: {
      ko: "이 말은 그 주소를 이 컴퓨터에 붙일 수 없다는 뜻이다. 누가 쓰고 있다면 EADDRINUSE(Address already in use), 권한이 없다면 EACCES(Permission denied)가 나온다.",
      en: "It means the address cannot be assigned on this computer. A taken port gives EADDRINUSE (Address already in use), and a missing privilege gives EACCES (Permission denied).",
    },
  },
  {
    prompt: {
      ko: "Address already in use 가 났다. 8080번에서 듣는 프로세스를 찾는 리눅스 명령은?",
      en: "You got Address already in use. Which Linux command finds the process listening on port 8080?",
    },
    choices: [
      { ko: "ping 127.0.0.1", en: "ping 127.0.0.1" },
      { ko: "ss -tlnp 'sport = :8080'", en: "ss -tlnp 'sport = :8080'" },
      { ko: "ip addr", en: "ip addr" },
      { ko: "curl 127.0.0.1:8080", en: "curl 127.0.0.1:8080" },
    ],
    answer: 1,
    explanation: {
      ko: "-l 은 듣는 소켓만, -p 는 프로세스를 보여 준다. curl 로는 누가 듣는지 알 수 없다.",
      en: "-l shows listening sockets only and -p shows the process. curl cannot tell you who is listening.",
    },
  },
];
