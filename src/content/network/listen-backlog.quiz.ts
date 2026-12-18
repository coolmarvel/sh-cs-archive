// "accept 를 기다리는 줄" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LISTEN_BACKLOG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버가 new ServerSocket(9000, 8) 로 포트를 열었지만 아직 accept() 를 부르지 않았다. 클라이언트의 new Socket(서버, 9000) 은?",
      en: "A server has opened its port with new ServerSocket(9000, 8) but has not called accept(). What happens to a client's new Socket(server, 9000)?",
    },
    choices: [
      { ko: "서버가 accept 를 부를 때까지 기다린다", en: "It waits until the server calls accept" },
      { ko: "ConnectException 이 난다", en: "It throws ConnectException" },
      {
        ko: "바로 성공하고, 연결은 줄에서 accept 를 기다린다",
        en: "It succeeds at once, and the connection waits in line for accept",
      },
      { ko: "한참 뒤 시간 초과가 난다", en: "It times out much later" },
    ],
    answer: 2,
    explanation: {
      ko: "연결을 맺는 것은 운영체제의 TCP 다. accept 는 이미 맺어진 연결을 줄에서 꺼낼 뿐이다. 거절은 포트를 연 소켓이 아예 없을 때 온다.",
      en: "It is the operating system's TCP that makes the connection. accept only takes a finished one off the line. A refusal comes only when no socket has opened the port at all.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 accept 를 기다리는 줄이 꽉 찼다. 새 손님에게는 어떻게 보이나?",
      en: "On Linux the line waiting for accept is full. What does a new client see?",
    },
    choices: [
      { ko: "바로 Connection refused", en: "Connection refused at once" },
      {
        ko: "답이 없어 느리게 느껴지고, 자리가 나면 연결된다",
        en: "No answer, so it seems slow; it connects once there is room",
      },
      { ko: "연결은 되지만 데이터를 못 보낸다", en: "It connects but cannot send data" },
      { ko: "줄의 맨 앞 손님이 밀려난다", en: "The client at the front is pushed out" },
    ],
    answer: 1,
    explanation: {
      ko: "리눅스는 거절하지 않고 요청을 못 본 척한다. 손님이 SYN 을 다시 보낼 때 자리가 있으면 연결된다. 그래서 바쁜 서버는 거절이 아니라 느림이나 시간 초과로 나타난다.",
      en: "Linux does not refuse; it ignores the request. If there is room when the client resends, it connects. So an overloaded server shows up as slowness or timeouts, not refusals.",
    },
  },
  {
    prompt: { ko: "SYN 플러드가 노리는 것은?", en: "What does a SYN flood go after?" },
    choices: [
      { ko: "서버의 디스크를 가득 채우는 것", en: "Filling the server's disk" },
      { ko: "암호를 알아내는 것", en: "Finding out passwords" },
      { ko: "이미 맺어진 연결을 끊는 것", en: "Cutting established connections" },
      {
        ko: "반쯤 맺어진 요청의 줄을 채워 새 손님을 막는 것",
        en: "Filling the line of half-open requests to keep new clients out",
      },
    ],
    answer: 3,
    explanation: {
      ko: "마지막 ACK 를 보내지 않는 SYN 을 쏟아부으면, 서버는 그것들을 적어 두고 기다린다. 줄이 차면 진짜 손님의 SYN 을 적을 곳이 없다.",
      en: "Pour in SYNs whose last ACK never comes, and the server writes them all down and waits. Once the line is full, there is nowhere to write a real client's SYN.",
    },
  },
  {
    prompt: {
      ko: "SYN 쿠키를 쓰는 서버는 SYN 의 정보를 어디에 두나?",
      en: "Where does a server using SYN cookies keep the details of a SYN?",
    },
    choices: [
      {
        ko: "SYN+ACK 의 시작 번호에 담아 손님에게 보낸다",
        en: "In the starting number of its SYN+ACK, sent to the client",
      },
      { ko: "디스크의 파일에 적는다", en: "In a file on disk" },
      { ko: "브라우저의 쿠키에 담는다", en: "In a browser cookie" },
      { ko: "두 배로 늘린 줄에 적는다", en: "In a line made twice as long" },
    ],
    answer: 0,
    explanation: {
      ko: "서버는 아무것도 적지 않는다. 진짜 손님의 ACK 에는 그 번호에 1 을 더한 값이 돌아오므로 거기서 정보를 되찾는다. 이름만 같을 뿐 HTTP 쿠키와는 상관이 없다.",
      en: "The server writes nothing down. A real client's ACK brings back that number plus 1, and the details are recovered from it. It shares only its name with HTTP cookies.",
    },
  },
];
