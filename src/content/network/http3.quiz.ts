// "HTTP/3: 연결과 열쇠를 한 번에" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP3_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "웹 서버까지 왕복이 150 ms 다. HTTP/2(TLS 1.3) 대신 HTTP/3 으로 처음 연결하면 얼마나 빨라지나?",
      en: "A round trip to the web server takes 150 ms. How much sooner is a new connection ready with HTTP/3 than with HTTP/2 (TLS 1.3)?",
    },
    choices: [
      { ko: "75 ms", en: "75 ms" },
      { ko: "150 ms", en: "150 ms" },
      { ko: "300 ms", en: "300 ms" },
      { ko: "페이지의 크기에 따라 다르다", en: "It depends on the size of the page" },
    ],
    answer: 1,
    explanation: {
      ko: "연결과 열쇠에 왕복 둘이 들던 것이 하나로 줄어듭니다. 그래서 왕복 한 번, 150 ms 가 빨라집니다.",
      en: "Connecting and agreeing on keys took two round trips and now take one. So it saves one round trip, 150 ms.",
    },
  },
  {
    prompt: {
      ko: "HTTP/3 을 하는 사이트에 처음 갔는데 HTTP/2 로 열렸다. DNS 에는 HTTPS 레코드가 없다. 까닭은?",
      en: "A site speaks HTTP/3, yet your first visit used HTTP/2. DNS has no HTTPS record for it. Why?",
    },
    choices: [
      {
        ko: "HTTP/3 은 다시 갈 때만 쓸 수 있는 규약이라서",
        en: "HTTP/3 can only be used for repeat visits",
      },
      { ko: "인증서가 HTTP/2 에만 쓰는 것이라서", en: "The certificate is valid only for HTTP/2" },
      { ko: "페이지가 너무 작아서", en: "The page is too small" },
      {
        ko: "브라우저가 아직 그 문을 몰라서. 첫 응답의 Alt-Svc 가 알려 준다",
        en: "The browser did not know the door yet. Alt-Svc in the first response tells it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "주소만 보고는 알 수 없으니 TCP 로 갑니다. 응답의 `Alt-Svc` 헤더를 보고 적어 두었다가 다음 연결부터 HTTP/3 으로 갑니다.",
      en: "The address alone does not say, so the browser goes over TCP. It notes the `Alt-Svc` header of the response and uses HTTP/3 from the next connection on.",
    },
  },
  {
    prompt: {
      ko: "HTTP/2 연결 하나로 그림 열 장을 받다가 첫 그림의 조각 하나를 잃었다. 무슨 일이 생기나?",
      en: "Ten pictures are arriving over one HTTP/2 connection when a piece of the first one is lost. What happens?",
    },
    choices: [
      {
        ko: "그 뒤에 온 다른 그림의 조각도 잃은 조각이 다시 올 때까지 건네지지 않는다",
        en: "Pieces of the other pictures that came after it are held back until the lost one arrives again",
      },
      {
        ko: "첫 그림만 늦고 나머지는 그대로 뜬다",
        en: "Only the first picture is late; the rest show as usual",
      },
      {
        ko: "연결이 끊기고 처음부터 다시 받는다",
        en: "The connection breaks and everything starts over",
      },
      { ko: "잃은 조각은 빈칸으로 두고 넘어간다", en: "The lost piece is left blank and skipped" },
    ],
    answer: 0,
    explanation: {
      ko: "TCP 는 연결의 모든 바이트를 한 줄로 셉니다. 앞이 비면 뒤를 건네지 않습니다. 첫 그림만 늦는 것은 HTTP/3 입니다.",
      en: "TCP counts all the bytes of a connection as one line and hands over nothing past a gap. Delaying only the first picture is what HTTP/3 does.",
    },
  },
  {
    prompt: {
      ko: "HTTP/3 으로 잘 열리던 사이트가 있다. 오늘부터 쓰던 망이 UDP 443번을 막는다. 브라우저로 열면?",
      en: "A site has been opening over HTTP/3. From today, the network you use blocks UDP port 443. What happens when you open the site in a browser?",
    },
    choices: [
      { ko: "사이트가 열리지 않는다", en: "The site does not open" },
      {
        ko: "UDP 를 TCP 로 바꿔 주는 장비가 있어야 열린다",
        en: "It opens only if a device converts UDP to TCP",
      },
      { ko: "TCP 로 가서 HTTP/2 로 열린다", en: "It goes over TCP and opens with HTTP/2" },
      { ko: "암호화하지 않은 http 로 열린다", en: "It opens over unencrypted http" },
    ],
    answer: 2,
    explanation: {
      ko: "QUIC 의 답이 없으면 브라우저는 TCP 로 갑니다. 조금 늦을 수는 있어도 열리고, 암호화도 그대로입니다.",
      en: "When QUIC gets no answer, the browser goes over TCP. The page may be a little later, but it opens and stays encrypted.",
    },
  },
];
