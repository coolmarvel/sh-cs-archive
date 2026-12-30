// "페이지가 열리지 않을 때: 화면의 말로 멈춘 곳 찾기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_FAILURES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주소를 치자마자 `ERR_CONNECTION_REFUSED` 가 떴다. 이것으로 알 수 있는 것은?",
      en: "`ERR_CONNECTION_REFUSED` appears right after you enter the address. What does it tell you?",
    },
    choices: [
      { ko: "사이트의 이름이 없다", en: "The site's name does not exist" },
      {
        ko: "이름은 찾았고, 그쪽에서 거절하는 답이 왔다",
        en: "The name was found, and an answer came back refusing the connection",
      },
      { ko: "인증서의 기한이 지났다", en: "The certificate has expired" },
      { ko: "앱이 페이지를 만들다 멈췄다", en: "The app stopped while building the page" },
    ],
    answer: 1,
    explanation: {
      ko: "연결을 청했다는 것은 이름 관문을 지났다는 뜻입니다. 곧바로 떴으니 침묵이 아니라 거절하는 답이 온 것입니다.",
      en: "Trying to connect means the name gate was passed. Since it appeared at once, it was not silence but an answer that refused.",
    },
  },
  {
    prompt: {
      ko: "집에 있는 낡은 컴퓨터에서만 모든 `https` 사이트가 `ERR_CERT_DATE_INVALID` 로 열리지 않는다. 먼저 볼 곳은?",
      en: "On one old computer at home, every `https` site fails with `ERR_CERT_DATE_INVALID`. Where do you look first?",
    },
    choices: [
      { ko: "사이트마다의 인증서", en: "The certificate of each site" },
      { ko: "집의 DNS 설정", en: "The DNS settings at home" },
      { ko: "사이트들의 앱", en: "The apps of the sites" },
      { ko: "그 컴퓨터의 시계", en: "The clock of that computer" },
    ],
    answer: 3,
    explanation: {
      ko: "인증서의 기한은 내 컴퓨터의 시계로 견줍니다. 모든 사이트가 한꺼번에 만료될 리 없으니 시계가 틀린 것입니다.",
      en: "The dates of a certificate are compared with your computer's clock. All sites will not expire at once, so it is the clock that is wrong.",
    },
  },
  {
    prompt: {
      ko: "`504 Gateway Time-out` 이 떴다. 내 컴퓨터에서 사이트의 앞의 서버까지의 길은?",
      en: "You see `504 Gateway Time-out`. What about the path from your computer to the site's front server?",
    },
    choices: [
      {
        ko: "멀쩡하다. 앞의 서버의 답이 여기까지 왔다",
        en: "It is fine. The front server's answer made it here",
      },
      { ko: "끊겼다. 그래서 답이 늦었다", en: "It is broken, which is why the answer was late" },
      { ko: "이름을 찾지 못했다", en: "The name could not be found" },
      { ko: "알 수 없다", en: "There is no way to tell" },
    ],
    answer: 0,
    explanation: {
      ko: "504 는 앞의 서버가 적어 보낸 답입니다. 그 답이 화면에 떴으니 거기까지는 다녀온 것이고, 늦은 것은 뒤의 앱입니다.",
      en: "504 is an answer the front server wrote and sent. It reached your screen, so the path there works. What was late is the app behind it.",
    },
  },
  {
    prompt: {
      ko: "같은 컴퓨터에서 두 사이트가 열리지 않는다. A 는 0.2초 만에, B 는 2분 뒤에 오류가 떴다. B 에서 일어난 일로 알맞은 것은?",
      en: "Two sites do not open on the same computer. A shows an error after 0.2 seconds, B after 2 minutes. What most likely happened with B?",
    },
    choices: [
      { ko: "그런 이름이 없다는 답이 왔다", en: "An answer said the name does not exist" },
      { ko: "연결을 거절하는 답이 왔다", en: "An answer refused the connection" },
      { ko: "연결을 청했는데 아무 답이 오지 않았다", en: "It tried to connect and no answer came" },
      { ko: "인증서의 이름이 달랐다", en: "The name in the certificate was different" },
    ],
    answer: 2,
    explanation: {
      ko: "답이 오면 좋은 답이든 나쁜 답이든 곧바로 끝납니다. 오래 걸린 것은 답이 없어 다시 보내며 기다렸기 때문입니다.",
      en: "Any answer, good or bad, ends the matter at once. It took long because nothing came back and the computer kept trying.",
    },
  },
];
