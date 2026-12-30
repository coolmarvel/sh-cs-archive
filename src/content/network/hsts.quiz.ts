// "HSTS: http 로 쳐도 https 로 가는 까닭" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HSTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버가 모든 http 요청에 301 로 https 주소를 알려 준다. 그런데도 HSTS 가 필요한 까닭은?",
      en: "A server answers every http request with a 301 to https. Why is HSTS still useful?",
    },
    choices: [
      { ko: "301 은 암호화한 답에만 쓸 수 있어서", en: "A 301 only works in encrypted answers" },
      {
        ko: "301 을 받기 전에 보낸 요청은 암호화되지 않아서",
        en: "The request sent before the 301 arrives is not encrypted",
      },
      { ko: "301 은 브라우저가 따라가지 않아서", en: "Browsers do not follow a 301" },
      { ko: "301 을 쓰면 인증서가 필요 없어져서", en: "With a 301 no certificate is needed" },
    ],
    answer: 1,
    explanation: {
      ko: "301 은 평문 요청이 서버에 닿은 뒤에야 옵니다. 가운데에서 그 요청을 읽거나 301 을 바꿀 수 있습니다. HSTS 기록이 있으면 요청이 나가기 전에 https 로 바뀝니다.",
      en: "A 301 comes only after a plain request has reached the server. Someone in between can read that request or replace the 301. With an HSTS record, the switch to https happens before anything is sent.",
    },
  },
  {
    prompt: {
      ko: "기록이 있는 이름의 `http://` 링크를 눌렀다. 80번 포트로 나가는 것은?",
      en: "You click an `http://` link to a name with a record. What goes out to port 80?",
    },
    choices: [
      { ko: "HSTS 를 확인하는 요청 하나", en: "One request to check HSTS" },
      { ko: "본문이 없는 GET 요청", en: "A GET request without a body" },
      { ko: "https 로 가겠다는 알림", en: "A notice that it will use https" },
      { ko: "아무것도 없다", en: "Nothing" },
    ],
    answer: 3,
    explanation: {
      ko: "브라우저가 보내기 전에 제 기록을 보고 스킴을 바꿉니다. 실험에서도 80번으로 나간 패킷이 하나도 없었습니다.",
      en: "The browser looks at its own record and changes the scheme before sending. In our test not one packet went to port 80.",
    },
  },
  {
    prompt: {
      ko: "누군가 443번으로 가는 길을 막았다. 기록이 있는 사이트를 열면 어떻게 되나?",
      en: "Someone blocks the way to port 443. What happens when you open a site you have a record for?",
    },
    choices: [
      { ko: "오류가 나오고 열리지 않는다", en: "You get an error and the page does not open" },
      { ko: "http 로 물러나 열린다", en: "It falls back to http and opens" },
      { ko: "넘어가는 단추를 누르면 열린다", en: "It opens once you click a button to continue" },
      {
        ko: "기록이 지워지고 처음처럼 열린다",
        en: "The record is deleted and it opens as on a first visit",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기록이 있으면 물러나지 않습니다. 페이지는 못 보지만 평문도 나가지 않습니다. 물러나 주면 막는 사람이 바라는 대로 됩니다.",
      en: "With a record there is no falling back. You do not see the page, but nothing goes out in plain text either. Falling back is exactly what the person blocking the way wants.",
    },
  },
  {
    prompt: {
      ko: "한 번도 가 본 적 없는 곳을 `http://` 로 연다. 길이 막혀도 http 로 물러나지 않는 이름은?",
      en: "You open a place you have never visited with `http://`. Which name never falls back to http, even if the way is blocked?",
    },
    choices: [
      { ko: "서버가 301 을 보내는 이름", en: "A name whose server sends a 301" },
      { ko: "인증서가 있는 이름", en: "A name that has a certificate" },
      { ko: "브라우저에 미리 실어 둔 이름", en: "A name built into the browser's list" },
      { ko: "서버가 HSTS 헤더를 보내는 이름", en: "A name whose server sends the HSTS header" },
    ],
    answer: 2,
    explanation: {
      ko: "헤더는 다녀온 뒤에야 기록이 되므로 첫 방문에는 소용이 없습니다. 미리 실은 목록에 있는 이름은 첫날부터 https 로만 갑니다. `.dev` 와 `.app` 아래의 이름이 그렇습니다.",
      en: "The header becomes a record only after a visit, so it cannot help on the first one. Names on the preloaded list are https-only from day one, such as every name below `.dev` and `.app`.",
    },
  },
];
