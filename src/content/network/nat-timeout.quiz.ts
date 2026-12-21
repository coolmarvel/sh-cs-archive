// "NAT 표의 수명" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAT_TIMEOUT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "RFC 5382 는 확립된 TCP 연결의 줄을 얼마보다 짧게 쉬었다고 지우면 안 된다고 정할까?",
      en: "According to RFC 5382, a line for an established TCP connection must not be removed after less idle time than what?",
    },
    choices: [
      { ko: "4분", en: "4 minutes" },
      { ko: "2분", en: "2 minutes" },
      { ko: "2시간 4분", en: "2 hours 4 minutes" },
      { ko: "5일", en: "5 days" },
    ],
    answer: 2,
    explanation: {
      ko: "킵얼라이브의 기본 2시간에, 오가는 중인 패킷을 위한 4분을 더한 값이다. 4분은 여는 중이거나 닫는 중인 TCP, 2분은 UDP 의 하한이고, 5일은 리눅스 conntrack 의 기본값이다.",
      en: "It is keep-alive's default of 2 hours plus 4 minutes for packets in flight. 4 minutes is the bound for TCP that is opening or closing, 2 minutes the one for UDP, and 5 days is Linux conntrack's default.",
    },
  },
  {
    prompt: {
      ko: "NAT 뒤의 PC 가 서버와 연결한 채 오래 쉬어 공유기가 줄을 지웠다. 이때 서버가 먼저 데이터를 보내면?",
      en: "A PC behind a NAT stayed connected but idle for so long that the router removed the line. What happens if the server now sends data first?",
    },
    choices: [
      {
        ko: "공유기가 안쪽 누구의 것인지 몰라 PC 에게 전하지 못한다",
        en: "The router cannot tell whose it is inside, so it does not reach the PC",
      },
      {
        ko: "서버가 보낸 패킷이 줄을 새로 만들어 그대로 도착한다",
        en: "The server's packet creates a new line and arrives as usual",
      },
      {
        ko: "공유기가 데이터를 맡아 두었다가 PC 가 말할 때 전한다",
        en: "The router keeps the data and hands it over when the PC speaks again",
      },
      {
        ko: "서버가 PC 의 사설 주소로 다시 보낸다",
        en: "The server sends it again to the PC's private address",
      },
    ],
    answer: 0,
    explanation: {
      ko: "새 줄은 안에서 나가는 패킷이 만든다. 바깥에서 온 패킷은 있는 줄을 찾을 뿐이라, 줄이 없으면 갈 곳이 없다. 그래서 연결을 오래 쉬게 두는 프로그램은 킵얼라이브로 줄을 지킨다.",
      en: "New lines are created by packets going out. A packet from outside only looks for an existing line, and without one it has nowhere to go. That is why programs that let connections rest protect the line with keep-alive.",
    },
  },
  {
    prompt: {
      ko: "10분 쉰 줄을 지우는 NAT 가 있다. 응용이 소켓에 SO_KEEPALIVE 만 켜고 나머지는 기본값으로 뒀다. 30분 쉰 연결의 줄은?",
      en: "A NAT removes lines after 10 idle minutes. The application turned on only SO_KEEPALIVE on its socket and left everything else at its default. What about the line of a connection that has been idle for 30 minutes?",
    },
    choices: [
      {
        ko: "남아 있다. SO_KEEPALIVE 를 켜면 쉬지 않고 확인 패킷을 보낸다",
        en: "It is still there. SO_KEEPALIVE sends probes all the time",
      },
      {
        ko: "남아 있다. 운영체제가 NAT 에게 시간을 알려 준다",
        en: "It is still there. The operating system tells the NAT about the time",
      },
      {
        ko: "지워졌다. 킵얼라이브는 TCP 에서 쓸 수 없다",
        en: "It is gone. Keep-alive cannot be used with TCP",
      },
      {
        ko: "지워졌다. 기본 킵얼라이브는 보통 2시간을 쉰 뒤에야 보낸다",
        en: "It is gone. Keep-alive typically waits 2 idle hours by default",
      },
    ],
    answer: 3,
    explanation: {
      ko: "첫 탐침까지 쉬는 시간의 기본값은 보통 2시간이라 10분을 넘긴 줄은 이미 없다. 소켓에 TCP_KEEPIDLE 을 10분보다 짧게 잡아야 한다. 정하지 않으면 리눅스는 net.ipv4.tcp_keepalive_time 의 7200초를 쓴다.",
      en: "The default idle time before the first probe is typically 2 hours, so a line that lasts only 10 minutes is long gone. TCP_KEEPIDLE on the socket has to be shorter than 10 minutes. If it is not set, Linux uses the 7200 seconds of net.ipv4.tcp_keepalive_time.",
    },
  },
];
