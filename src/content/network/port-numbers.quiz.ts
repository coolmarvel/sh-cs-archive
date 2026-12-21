// "포트 번호" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PORT_NUMBERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "새 서버 프로그램이 늘 쓸 번호로 50000 을 고르려 한다. RFC 6335 에 비추어 맞는 말은?",
      en: "You want 50000 as the fixed port of a new server. What does RFC 6335 say?",
    },
    choices: [
      { ko: "비어 있기만 하면 좋은 선택이다", en: "A good choice, as long as it is free" },
      {
        ko: "동적 포트라서 서비스의 번호로 정하면 안 된다",
        en: "It is a dynamic port and must not be used to identify a service",
      },
      {
        ko: "시스템 포트라서 root 만 열 수 있다",
        en: "It is a system port, so only root can open it",
      },
      { ko: "IANA 에 먼저 등록하면 된다", en: "It is fine once you register it with IANA" },
    ],
    answer: 1,
    explanation: {
      ko: "49152 ~ 65535 는 아무에게도 등록해 주지 않는 동적 포트다. 잠깐 빌려 쓰는 것은 되지만 서비스를 가리키는 번호로는 쓰지 말라고 정해 두었다.",
      en: "49152 to 65535 are dynamic ports, never assigned to anyone. Borrowing one for a while is fine, but they must not be used as the number of a service.",
    },
  },
  {
    prompt: {
      ko: "방화벽 기록에 443번으로 나가는 연결이 있다. 확실히 말할 수 있는 것은?",
      en: "A firewall log shows a connection to port 443. What can you be sure of?",
    },
    choices: [
      { ko: "HTTPS 로 통신했다", en: "It was HTTPS" },
      { ko: "상대가 웹 서버다", en: "The other side is a web server" },
      { ko: "내용이 암호화되어 있다", en: "The content is encrypted" },
      { ko: "443번 포트로 연결했다는 것뿐이다", en: "Only that it went to port 443" },
    ],
    answer: 3,
    explanation: {
      ko: "번호에 붙은 이름은 약속이다. 443번에서 다른 프로그램을 돌려도 막는 것은 없다. IANA 도 등록된 번호의 트래픽이 그 서비스라는 뜻은 아니라고 적는다.",
      en: "The name of a number is a convention. Nothing stops another program from running on 443. IANA also notes that traffic on a registered port does not have to be that service.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 일반 사용자로 띄운 서버가 80번에 bind() 를 불렀더니 -1 이 돌아왔다. 오류 문구는?",
      en: "On Linux, a server run by an ordinary user calls bind() on port 80 and gets -1. What does the error text say?",
    },
    choices: [
      { ko: "Permission denied", en: "Permission denied" },
      { ko: "Address already in use", en: "Address already in use" },
      { ko: "Connection refused", en: "Connection refused" },
      { ko: "Cannot assign requested address", en: "Cannot assign requested address" },
    ],
    answer: 0,
    explanation: {
      ko: "1024 보다 작은 포트는 root 이거나 CAP_NET_BIND_SERVICE 권한이 있어야 연다. 권한이 없으면 errno 가 EACCES, 곧 Permission denied 다. 누가 이미 쓰고 있다면 EADDRINUSE(Address already in use)가 나온다.",
      en: "Ports below 1024 need root or CAP_NET_BIND_SERVICE. Without it, errno is EACCES, which reads Permission denied. If someone were already using the port, it would be EADDRINUSE (Address already in use).",
    },
  },
];
