// 포트와 소켓 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PORTS_SOCKETS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자바 서버가 127.0.0.1:18080 에서 듣고 클라이언트 둘이 붙은 뒤 `ss -tan` 의 서버 쪽 줄이 LISTEN 127.0.0.1:18080 0.0.0.0:* 하나와 ESTAB 127.0.0.1:18080 127.0.0.1:59932, ESTAB 127.0.0.1:18080 127.0.0.1:59944 이었다. 맞는 설명은?",
      en: "A Java server listens on 127.0.0.1:18080, two clients connect, and the server-side lines of `ss -tan` are one LISTEN 127.0.0.1:18080 0.0.0.0:* plus ESTAB 127.0.0.1:18080 127.0.0.1:59932 and ESTAB 127.0.0.1:18080 127.0.0.1:59944. Which explanation is right?",
    },
    choices: [
      {
        ko: "서버가 포트 셋을 쓰고 있고, ss 가 셋을 모두 18080 으로 줄여 보여 준다",
        en: "The server is using three ports, and ss abbreviates all three as 18080",
      },
      {
        ko: "두 연결이 LISTEN 소켓 하나를 함께 쓰고, 서버에 연결 소켓은 따로 없다",
        en: "Both connections share the one LISTEN socket; the server has no separate connected sockets",
      },
      {
        ko: "LISTEN 소켓 하나와 accept 가 만든 연결 소켓 둘이 모두 로컬 포트 18080 이고, 연결은 상대 포트로 갈린다",
        en: "One LISTEN socket and two connected sockets made by accept all have local port 18080, and the connections are told apart by the peer port",
      },
      {
        ko: "두 번째 연결은 서버 포트가 18081 로 옮겨 가야 하는데 ss 가 바꾸기 전의 번호를 보여 준다",
        en: "The second connection should have moved to server port 18081, but ss shows the number from before the move",
      },
    ],
    answer: 2,
    explanation: {
      ko: "accept(2) 매뉴얼은 accept 가 새 연결 소켓을 만들어 새 fd 를 돌려주고, 새 소켓은 듣는 상태가 아니며 원래 소켓은 그대로라고 적는다. 그래서 LISTEN 한 줄과 ESTAB 두 줄이 같은 18080 을 쓴다. RFC 9293 은 연결을 소켓 한 쌍으로 정의한다. 로컬 127.0.0.1:18080 이 같아도 상대가 59932 와 59944 로 다르니 다른 연결이다.",
      en: "The accept(2) manual says accept creates a new connected socket and returns a new fd; the new socket is not in the listening state and the original socket is unaffected. So one LISTEN line and two ESTAB lines share 18080. RFC 9293 defines a connection by a pair of sockets. The local 127.0.0.1:18080 is the same, but the peers 59932 and 59944 differ, so these are different connections.",
    },
  },
  {
    prompt: {
      ko: "IANA 의 포트 범위와 운영체제의 임시 포트 범위에 대해 맞는 것은?",
      en: "Which statement about the IANA port ranges and the operating systems' ephemeral port ranges is right?",
    },
    choices: [
      {
        ko: "IANA 의 동적 포트는 49152-65535 이고, 리눅스의 기본 ip_local_port_range 는 32768-60999 라서 둘이 같지 않다",
        en: "IANA's dynamic ports are 49152-65535, while Linux's default ip_local_port_range is 32768-60999, so the two differ",
      },
      {
        ko: "리눅스와 윈도우 모두 IANA 를 따라 1024-49151 의 등록 포트에서 임시 포트를 고른다",
        en: "Both Linux and Windows follow IANA and pick ephemeral ports from the registered range 1024-49151",
      },
      {
        ko: "0-1023 이 임시 포트이고, 그래서 일반 프로그램은 이 범위를 bind 할 수 없다",
        en: "0-1023 are the ephemeral ports, which is why ordinary programs cannot bind them",
      },
      {
        ko: "요즘 윈도우의 기본 동적 포트 범위는 1025-5000 이다",
        en: "The default dynamic port range on current Windows is 1025-5000",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 6335 는 시스템 포트 0-1023, 사용자 포트 1024-49151, 동적 포트 49152-65535 로 나눈다. 리눅스 커널 문서는 ip_local_port_range 의 기본값을 32768 과 60999 로 적어 IANA 의 동적 범위와 다르다. 마이크로소프트 문서는 윈도우 비스타와 서버 2008 부터 기본 범위가 49152-65535 이고 1025-5000 은 그 전 버전의 값이라고 적는다. 0-1023 은 임시 포트가 아니라 리눅스에서 권한이 필요한 특권 포트다.",
      en: "RFC 6335 splits ports into System Ports 0-1023, User Ports 1024-49151 and Dynamic Ports 49152-65535. The Linux kernel documentation gives 32768 and 60999 as the defaults of ip_local_port_range, which differs from the IANA dynamic range. Microsoft's documentation says the default range has been 49152-65535 since Windows Vista and Server 2008, and 1025-5000 was the value in earlier versions. 0-1023 are not ephemeral ports but privileged ports that need privilege on Linux.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 서버가 연결을 먼저 닫고 프로그램을 끝냈다. 곧바로 다시 켜면서 bind 전에 setReuseAddress(false) 를 불렀더니 BindException: Address already in use 가 났다. 이때 `ss -tlnp` 에는 18080 의 LISTEN 줄이 없었다. 까닭은?",
      en: "On Linux a server closes its connections first and exits. It is restarted at once with setReuseAddress(false) before bind and gets BindException: Address already in use. `ss -tlnp` shows no LISTEN line on 18080. Why?",
    },
    choices: [
      {
        ko: "다른 프로세스가 아직 18080 에서 듣고 있는데 ss 가 권한 때문에 숨겼다",
        en: "Another process is still listening on 18080, but ss hides it for lack of permission",
      },
      {
        ko: "18080 은 1024 아래 특권 포트라 일반 사용자는 bind 할 수 없다",
        en: "18080 is a privileged port below 1024, so an ordinary user cannot bind it",
      },
      {
        ko: "클라이언트가 아직 닫지 않아 서버 쪽 소켓이 CLOSE-WAIT 로 남아 있다",
        en: "The clients have not closed yet, so the server-side sockets remain in CLOSE-WAIT",
      },
      {
        ko: "먼저 닫은 서버 쪽에 로컬 포트 18080 인 TIME-WAIT 소켓이 남았고, SO_REUSEADDR 를 끈 소켓은 그 주소를 bind 할 수 없다",
        en: "The server closed first, so TIME-WAIT sockets with local port 18080 remain on its side, and a socket with SO_REUSEADDR off cannot bind that address",
      },
    ],
    answer: 3,
    explanation: {
      ko: "실험에서 서버가 먼저 닫은 뒤 ss 에는 TIME-WAIT 127.0.0.1:18080 줄 둘과 timer:(timewait,59sec,0) 이 보였다. ip(7) 은 bind 했던 TCP 로컬 주소는 SO_REUSEADDR 가 없으면 닫은 뒤 한동안 쓸 수 없다고 적는다. reuse=false 는 실패했고, reuse=true 와 아무것도 바꾸지 않은 기본값, 곧 리눅스에서 true 인 값은 bind 가 됐다. 서버 쪽은 먼저 닫았으니 CLOSE-WAIT 가 아니라 TIME-WAIT 다.",
      en: "In the lab, after the server closed first, ss showed two TIME-WAIT 127.0.0.1:18080 lines with timer:(timewait,59sec,0). ip(7) says a bound TCP local address is unavailable for some time after closing unless SO_REUSEADDR is set. reuse=false failed, while reuse=true and the untouched default (true on Linux) bound fine. The server closed first, so its side is in TIME-WAIT, not CLOSE-WAIT.",
    },
  },
  {
    prompt: {
      ko: "LAN 주소가 192.0.2.10 인 컴퓨터에서 서버를 new ServerSocket(8080, 50, InetAddress.getLoopbackAddress()) 로 열었다. 같은 LAN 의 다른 컴퓨터가 192.0.2.10:8080 으로 접속하면?",
      en: "On a host whose LAN address is 192.0.2.10, a server is opened with new ServerSocket(8080, 50, InetAddress.getLoopbackAddress()). What happens when another host on the LAN connects to 192.0.2.10:8080?",
    },
    choices: [
      {
        ko: "접속된다. 127.0.0.1 로 bind 해도 운영체제가 모든 주소로 넓혀 준다",
        en: "It connects. Even when bound to 127.0.0.1, the operating system widens it to every address",
      },
      {
        ko: "받을 소켓이 없다. 127.0.0.1 은 루프백 장치로 자기 컴퓨터만 가리키고, 모든 주소에서 받으려면 0.0.0.0 (자바에서는 bindAddr 를 null) 으로 bind 한다",
        en: "No socket accepts it. 127.0.0.1 refers to the local host via the loopback device; to accept on every address, bind 0.0.0.0 (in Java, a null bindAddr)",
      },
      {
        ko: "접속되지만 서버 쪽 연결 소켓의 로컬 주소가 127.0.0.1 로 바뀐다",
        en: "It connects, but the local address of the server's connected socket becomes 127.0.0.1",
      },
      {
        ko: "8080 이 아니라 운영체제가 고른 임시 포트로 옮겨 접속된다",
        en: "It connects on an ephemeral port picked by the operating system instead of 8080",
      },
    ],
    answer: 1,
    explanation: {
      ko: "ip(7) 은 INADDR_LOOPBACK(127.0.0.1) 이 언제나 루프백 장치로 자기 컴퓨터를 가리키고, bind 에 INADDR_ANY(0.0.0.0) 를 주면 모든 로컬 인터페이스에 묶인다고 적는다. 자바 ServerSocket 문서도 bindAddr 가 null 이면 모든 로컬 주소에서 연결을 받는다고 적는다. 개발할 때 127.0.0.1 로 열어 두면 다른 컴퓨터에서 닿지 않는 까닭이다.",
      en: "ip(7) says INADDR_LOOPBACK (127.0.0.1) always refers to the local host via the loopback device, and INADDR_ANY (0.0.0.0) in bind binds the socket to all local interfaces. The Java ServerSocket documentation says a null bindAddr accepts connections on any/all local addresses. This is why a server opened on 127.0.0.1 during development cannot be reached from other hosts.",
    },
  },
  {
    prompt: {
      ko: "UDP 서버가 DatagramSocket 하나를 127.0.0.1:18081 에 bind 했고, 서로 다른 클라이언트 둘이 데이터그램을 보냈다. 서버 쪽 소켓은 몇 개이고, 서버는 누가 보냈는지 어떻게 아는가?",
      en: "A UDP server binds one DatagramSocket to 127.0.0.1:18081, and two different clients send it datagrams. How many sockets does the server side have, and how does the server know who sent each one?",
    },
    choices: [
      {
        ko: "클라이언트마다 하나씩 둘. accept 가 데이터그램을 받을 때마다 소켓을 만든다",
        en: "Two, one per client: accept makes a socket for each incoming datagram",
      },
      {
        ko: "셋. 듣는 소켓 하나와 연결 소켓 둘이고, 연결 소켓의 getPort() 로 안다",
        en: "Three: one listening socket and two connected sockets, and getPort() on a connected socket tells",
      },
      {
        ko: "하나. UDP 에는 listen 과 accept 가 없고, receive 가 데이터그램마다 보낸 쪽 주소와 포트를 함께 준다",
        en: "One. UDP has no listen or accept, and receive returns the sender's address and port with each datagram",
      },
      {
        ko: "하나지만 보낸 쪽은 알 수 없다. 답을 하려면 클라이언트가 자기 주소를 데이터에 적어야 한다",
        en: "One, but the sender cannot be known; to reply, the client must write its own address into the data",
      },
    ],
    answer: 2,
    explanation: {
      ko: "udp(7) 은 UDP 를 연결 없는 데이터그램 서비스로 설명하고, 자바 DatagramSocket 문서는 패킷마다 따로 주소가 붙는다고 적는다. 실험에서 서버 소켓은 127.0.0.1:18081 하나였고 receive 뒤 패킷의 주소는 /127.0.0.1:49295 처럼 보낸 쪽이었다. ss 는 이 소켓을 UNCONN 으로 보였다.",
      en: "udp(7) describes UDP as a connectionless datagram service, and the Java DatagramSocket documentation says each packet is individually addressed. In the lab the server had one socket, 127.0.0.1:18081, and after receive the packet's address was the sender, like /127.0.0.1:49295. ss showed the socket as UNCONN.",
    },
  },
  {
    prompt: {
      ko: "한 자바 프로세스에서 서버와 클라이언트를 함께 돌리며 `ss -tanp` 를 보니 LISTEN 줄이 fd=5, 클라이언트 소켓이 fd=6 과 fd=8, accept 한 소켓이 fd=7 과 fd=9 였다. 맞는 설명은?",
      en: "Running a server and its clients in one Java process, `ss -tanp` shows the LISTEN line at fd=5, the client sockets at fd=6 and fd=8, and the accepted sockets at fd=7 and fd=9. Which explanation is right?",
    },
    choices: [
      {
        ko: "fd 는 프로세스가 연 파일과 소켓을 가리키는 번호이고, 새로 만들 때마다 그 프로세스에서 비어 있는 가장 작은 번호를 받는다. 5 보다 작은 번호는 이미 열려 있었다",
        en: "An fd is a number the process uses to refer to an open file or socket, and each new one gets the lowest number not open in that process. The numbers below 5 were already open",
      },
      {
        ko: "fd 는 포트 번호를 줄여 만든 값이라 같은 포트의 소켓은 fd 가 이어진다",
        en: "An fd is derived from the port number, so sockets on the same port get consecutive fds",
      },
      {
        ko: "accept 가 듣는 소켓의 fd 를 연결에 넘겨주고, 듣는 소켓은 새 번호를 받는다",
        en: "accept hands the listening socket's fd to the connection, and the listening socket gets a new number",
      },
      {
        ko: "fd 번호는 컴퓨터 전체에 하나뿐이라 다른 프로세스는 fd 5 를 쓸 수 없다",
        en: "fd numbers are unique across the whole host, so no other process can use fd 5",
      },
    ],
    answer: 0,
    explanation: {
      ko: "socket(2) 매뉴얼은 socket() 이 통신 끝점을 만들고 그것을 가리키는 파일 디스크립터를 돌려주며, 그 번호는 프로세스에서 열려 있지 않은 가장 작은 번호라고 적는다. 실험의 순서는 connect(6), accept(7), connect(8), accept(9) 로 그 규칙대로다. accept(2) 는 원래 소켓이 그대로라고 적으니 듣는 소켓은 끝까지 fd 5 다. fd 는 프로세스마다 따로 세므로 다른 프로세스에도 fd 5 가 있을 수 있다.",
      en: "The socket(2) manual says socket() creates an endpoint for communication and returns a file descriptor referring to it, the lowest-numbered descriptor not currently open for the process. The lab order connect (6), accept (7), connect (8), accept (9) follows that rule. accept(2) says the original socket is unaffected, so the listening socket stays fd 5. fds are counted per process, so another process can have its own fd 5.",
    },
  },
];
