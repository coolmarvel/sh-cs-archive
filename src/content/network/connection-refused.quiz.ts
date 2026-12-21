// "연결이 안 될 때" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CONNECTION_REFUSED_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버는 켜져 있는데 8080번을 연 앱이 없다. 그 포트로 접속하면?",
      en: "A server is up, but no app has opened port 8080. What happens when you connect to it?",
    },
    choices: [
      { ko: "2분쯤 기다리다 시간 초과가 난다", en: "It times out after about 2 minutes" },
      {
        ko: "연결은 되고 데이터를 보낼 때 실패한다",
        en: "It connects, then fails when sending data",
      },
      {
        ko: "바로 RST 를 받고 Connection refused 가 난다",
        en: "It gets an RST at once: Connection refused",
      },
      { ko: "앱이 켜질 때까지 기다린다", en: "It waits until the app starts" },
    ],
    answer: 2,
    explanation: {
      ko: "맞는 연결도 듣는 소켓도 없으니 서버의 TCP 가 RST 로 답한다. 거절도 답이라 바로 실패한다. 오래 기다리는 것은 아무 답도 오지 않을 때다.",
      en: "With no matching connection and no listening socket, the server's TCP answers with RST. A refusal is an answer, so it fails at once. The long wait happens when nothing comes back at all.",
    },
  },
  {
    prompt: {
      ko: "접속하면 한참 멈춰 있다가 Connection timed out 이 난다. 가장 먼저 의심할 것은?",
      en: "Connecting hangs for a long time and ends in Connection timed out. What should you suspect first?",
    },
    choices: [
      {
        ko: "방화벽이 SYN 을 조용히 버린다",
        en: "A firewall quietly drops the SYN",
      },
      { ko: "서버 앱이 오류로 죽었다", en: "The server app crashed with an error" },
      {
        ko: "포트 번호를 한 자리 틀렸고 서버는 켜져 있다",
        en: "The port is off by one digit and the server is up",
      },
      { ko: "서버가 연결을 너무 빨리 닫는다", en: "The server closes connections too quickly" },
    ],
    answer: 0,
    explanation: {
      ko: "답이 하나도 오지 않았다는 뜻이다. 앱이 죽었거나 포트가 틀렸다면 서버의 TCP 가 RST 로 바로 거절한다.",
      en: "It means no answer came at all. If the app had died or the port were wrong, the server's TCP would refuse at once with RST.",
    },
  },
  {
    prompt: {
      ko: "답이 없을 때 SYN 을 다시 보내는 간격을 점점 늘리는 까닭은?",
      en: "With no answer, why does the wait between resent SYNs keep growing?",
    },
    choices: [
      { ko: "서버의 시계에 맞추려고", en: "To match the server's clock" },
      {
        ko: "길이 붐벼서 사라진 것일 수 있으니 덜 보내려고",
        en: "To send less, since a crowded road may be why they are lost",
      },
      { ko: "SYN 이 점점 커져서", en: "Because the SYN keeps getting bigger" },
      { ko: "사용자가 취소할 시간을 주려고", en: "To give the user time to cancel" },
    ],
    answer: 1,
    explanation: {
      ko: "왜 사라졌는지 보내는 쪽은 모른다. 길이 붐비는 탓이라면 자주 보낼수록 더 막힌다. 그래서 기다림을 두 배씩 늘린다.",
      en: "The sender does not know why they were lost. If the road is crowded, sending often makes it worse. So each wait is doubled.",
    },
  },
  {
    prompt: {
      ko: "제한 시간을 두지 않은 막는(blocking) connect() 로 답 없는 서버에 접속했다. 언제 실패하나?",
      en: "A blocking connect() with no time limit connects to a server that never answers. When does it fail?",
    },
    choices: [
      { ko: "3초 뒤", en: "After 3 seconds" },
      { ko: "바로", en: "At once" },
      { ko: "절대 실패하지 않는다", en: "Never" },
      {
        ko: "운영체제가 포기할 때. 리눅스 기본값으로 2분쯤 뒤",
        en: "When the operating system gives up, about 2 minutes later with Linux defaults",
      },
    ],
    answer: 3,
    explanation: {
      ko: "connect() 의 인자에는 제한 시간이 없어, 운영체제가 SYN 다시 보내기를 그만둘 때 ETIMEDOUT 으로 실패한다. 더 일찍 끝내려면 소켓을 막지 않는 모드로 바꾸고 poll() 에 제한 시간을 준다.",
      en: "connect() takes no time limit, so it fails with ETIMEDOUT only when the operating system stops resending the SYN. To give up sooner, switch the socket to non-blocking mode and give poll() a time limit.",
    },
  },
];
