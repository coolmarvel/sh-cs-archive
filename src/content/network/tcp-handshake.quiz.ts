// TCP 3-way 핸드셰이크 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_HANDSHAKE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "클라이언트의 ISN 은 1000, 서버의 ISN 은 5000 이다. 3-way 핸드셰이크의 셋째 세그먼트(클라이언트의 ACK)에 적히는 ack 번호는?",
      en: "The client's ISN is 1000 and the server's ISN is 5000. What ack number does the third segment of the three-way handshake (the client's ACK) carry?",
    },
    choices: [
      { ko: "5000", en: "5000" },
      { ko: "5001", en: "5001" },
      { ko: "1001", en: "1001" },
      { ko: "1000", en: "1000" },
    ],
    answer: 1,
    explanation: {
      ko: "ack 는 다음에 받기를 기다리는 번호(RCV.NXT)다. 서버의 SYN 은 데이터가 없어도 번호 하나(5000)를 차지하므로, 그것을 받은 클라이언트가 기다리는 다음 번호는 5001 이다(RFC 9293 3.4절). 1001 은 같은 세그먼트의 seq, 곧 클라이언트 자신의 다음 번호이고, 1000 은 클라이언트의 ISN 이다.",
      en: "ack is the next number the sender expects to receive (RCV.NXT). The server's SYN carries no data but takes one number (5000), so after receiving it the client expects 5001 next (RFC 9293 section 3.4). 1001 is the seq of the same segment, the client's own next number, and 1000 is the client's ISN.",
    },
  },
  {
    prompt: {
      ko: "연결이 열린 뒤 클라이언트가 seq 1001 로 100바이트를 보냈다. 이것을 모두 받은 서버가 보내는 ack 번호는?",
      en: "After the connection opens, the client sends 100 bytes with seq 1001. Having received all of it, what ack number does the server send?",
    },
    choices: [
      { ko: "1100", en: "1100" },
      { ko: "1002", en: "1002" },
      { ko: "1101", en: "1101" },
      { ko: "1001", en: "1001" },
    ],
    answer: 2,
    explanation: {
      ko: "seq 1001 부터 100바이트이므로 받은 바이트는 1001 ~ 1100 이다. ack 는 마지막으로 받은 번호가 아니라 다음에 받을 번호라서 1101 이다. 1100 은 마지막 바이트의 번호이고, 1002 는 100바이트를 한 번호로 잘못 센 값이며, 1001 이면 아무것도 받지 못했다는 뜻이 된다.",
      en: "100 bytes starting at seq 1001 are bytes 1001 to 1100. ack is not the last number received but the next one expected, so it is 1101. 1100 is the number of the last byte, 1002 wrongly counts the 100 bytes as one number, and 1001 would mean nothing was received.",
    },
  },
  {
    prompt: {
      ko: "데이터를 다 주고받은 뒤 클라이언트가 데이터 없이 seq 1101 로 FIN 을 보냈다. 서버의 ACK 에 적히는 ack 번호는?",
      en: "After all the data has been exchanged, the client sends a FIN with seq 1101 and no data. What ack number does the server's ACK carry?",
    },
    choices: [
      { ko: "1102", en: "1102" },
      { ko: "1101", en: "1101" },
      { ko: "5302", en: "5302" },
      { ko: "5301", en: "5301" },
    ],
    answer: 0,
    explanation: {
      ko: "FIN 도 SYN 처럼 번호 하나를 차지한다(RFC 9293 3.4절). 그래서 FIN(1101)을 받은 서버가 기다리는 다음 번호는 1102 다. 1101 이면 FIN 을 받지 못했다는 뜻이고, 5302 는 나중에 서버의 FIN(5301)을 받은 클라이언트가 보내는 ack, 5301 은 서버 자신의 seq 다.",
      en: "Like a SYN, a FIN takes one number (RFC 9293 section 3.4). After receiving the FIN (1101), the server expects 1102 next. 1101 would mean the FIN was not received, 5302 is the ack the client sends later after receiving the server's FIN (5301), and 5301 is the server's own seq.",
    },
  },
  {
    prompt: {
      ko: "연결을 먼저 닫은 쪽은 마지막 ACK 를 보낸 뒤 바로 CLOSED 가 되지 않고 TIME-WAIT 에서 기다린다. 그 이유로 맞는 것은?",
      en: "The side that closed first does not go straight to CLOSED after sending the last ACK; it waits in TIME-WAIT. Which is a reason?",
    },
    choices: [
      {
        ko: "상대가 아직 보내지 않은 데이터를 마저 받으려고",
        en: "To receive the rest of the data the peer has not sent yet",
      },
      {
        ko: "같은 앱이 같은 포트로 곧 다시 연결할 수 있게 포트를 맡아 두려고",
        en: "To hold the port so the same application can reconnect on it soon",
      },
      {
        ko: "상대 앱이 close() 를 부를 때까지 기다리려고",
        en: "To wait until the peer's application calls close()",
      },
      {
        ko: "마지막 ACK 가 사라져 상대가 FIN 을 다시 보내면 ACK 를 다시 보내 주려고",
        en: "To answer with another ACK if the last ACK is lost and the peer resends its FIN",
      },
    ],
    answer: 3,
    explanation: {
      ko: "마지막 ACK 가 사라지면 LAST-ACK 의 상대는 FIN 을 다시 보낸다. TIME-WAIT 에서 연결을 기억하고 있어야 ACK 를 다시 보내 줄 수 있고, 그동안 지난 연결의 늦은 세그먼트도 사라진다(RFC 9293 3.3.2절의 정의). 상대는 이미 FIN 을 보냈으니 더 올 데이터가 없고, TIME-WAIT 는 같은 네 값의 연결을 곧바로 다시 쓰지 못하게 막는 쪽이다. 상대 앱의 close() 를 기다리는 것은 상대 쪽의 CLOSE-WAIT 이고, 그것도 상대가 FIN 을 보내면서 이미 끝났다.",
      en: "If the last ACK is lost, the peer in LAST-ACK resends its FIN. Only a side that still remembers the connection in TIME-WAIT can ACK it again, and meanwhile delayed segments of the old connection die out (the definition in RFC 9293 section 3.3.2). The peer has already sent its FIN, so no more data is coming, and TIME-WAIT keeps a connection with the same four values from being reused right away rather than holding it for reuse. Waiting for the peer application's close() is the peer's CLOSE-WAIT, which already ended when the peer sent its FIN.",
    },
  },
  {
    prompt: {
      ko: "서버의 ss 출력에서 CLOSE-WAIT 소켓이 몇 시간째 계속 늘어난다. 가장 그럴듯한 원인은?",
      en: "In a server's ss output, CLOSE-WAIT sockets keep growing for hours. What is the most likely cause?",
    },
    choices: [
      {
        ko: "클라이언트가 마지막 ACK 를 보내지 않는다",
        en: "The clients do not send the last ACK",
      },
      {
        ko: "리눅스의 TIME-WAIT 시간이 너무 길다",
        en: "Linux's TIME-WAIT period is too long",
      },
      {
        ko: "서버 앱이 상대의 FIN 을 받은(read 가 -1 을 돌려준) 소켓을 닫지 않는다",
        en: "The server application never closes sockets whose peer has sent FIN (read returned -1)",
      },
      {
        ko: "네트워크가 서버의 FIN 을 잃어버린다",
        en: "The network loses the server's FIN",
      },
    ],
    answer: 2,
    explanation: {
      ko: "CLOSE-WAIT 는 상대의 FIN 을 받고 확인까지 한 뒤 내 앱의 종료 요청을 기다리는 상태다(RFC 9293 3.3.2절). 타이머로 풀리지 않으므로, 쌓인다면 앱이 close 를 부르지 않는 것이다. 마지막 ACK 를 기다리는 것은 LAST-ACK, 서버의 FIN 이 사라져 다시 보내는 것도 이미 FIN 을 보낸 LAST-ACK 쪽 일이고, TIME-WAIT 는 먼저 닫은 쪽의 다른 상태다.",
      en: "CLOSE-WAIT means the peer's FIN has been received and acknowledged and the socket is waiting for a termination request from its own application (RFC 9293 section 3.3.2). No timer releases it, so if it piles up, the application is not calling close. Waiting for the last ACK is LAST-ACK, resending a lost server FIN also happens in LAST-ACK after the FIN was sent, and TIME-WAIT is a different state on the side that closed first.",
    },
  },
  {
    prompt: {
      ko: "서버가 new ServerSocket(9000, 8) 로 기다리기 시작했지만 아직 accept() 를 부르지 않았다. 이때 클라이언트의 new Socket(서버 주소, 9000) 은 어떻게 되나?",
      en: "A server has started listening with new ServerSocket(9000, 8) but has not called accept() yet. What happens to a client's new Socket(serverAddress, 9000)?",
    },
    choices: [
      {
        ko: "핸드셰이크가 끝나 바로 돌아오고, 연결은 accept 를 기다리는 큐에 들어간다",
        en: "The handshake completes and it returns at once; the connection waits in the accept queue",
      },
      {
        ko: "서버가 accept() 를 부를 때까지 SYN-SENT 에서 기다린다",
        en: "It waits in SYN-SENT until the server calls accept()",
      },
      {
        ko: "accept 하는 코드가 없으므로 RST 를 받아 ConnectException 이 난다",
        en: "No code is accepting, so it gets an RST and a ConnectException",
      },
      {
        ko: "SYN 이 버려져 한참 뒤 시간 초과로 끝난다",
        en: "The SYN is dropped and it times out much later",
      },
    ],
    answer: 0,
    explanation: {
      ko: "핸드셰이크는 운영체제의 TCP 가 하고, accept() 는 이미 맺어진 연결을 큐에서 꺼낼 뿐이다. listen(2) 매뉴얼도 backlog 를 완전히 맺어져 accept 를 기다리는 소켓의 큐 길이라고 적고, 이 레슨에서도 accept 없이 두 번의 접속이 돌아오고 LISTEN 줄의 Recv-Q 가 2 였다. RST 는 기다리는 소켓이 아예 없을 때 온다. 큐가 가득 찼다면 이야기가 달라진다.",
      en: "The operating system's TCP does the handshake, and accept() only takes an already established connection off a queue. The listen(2) manual describes the backlog as the queue length for completely established sockets waiting to be accepted, and in this lesson two connects returned without accept while the LISTEN line showed Recv-Q 2. An RST comes only when no socket is listening at all. A full queue would be a different story.",
    },
  },
];
