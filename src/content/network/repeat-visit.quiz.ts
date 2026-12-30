// "다시 갈 때: 지난번에 남은 것이 아껴 주는 시간" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REPEAT_VISIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "페이지를 다시 열었더니 서버가 `304` 를 답했다. 사본 덕분에 아낀 것은?",
      en: "You open the page again and the server answers `304`. What did the copy save?",
    },
    choices: [
      { ko: "페이지를 다시 받는 일", en: "Receiving the page again" },
      { ko: "서버에 다녀오는 왕복", en: "The round trip to the server" },
      { ko: "이름 묻기", en: "Asking for the name" },
      { ko: "열쇠 맞추기", en: "Agreeing on keys" },
    ],
    answer: 0,
    explanation: {
      ko: "304 는 서버에 물어보고 받은 답입니다. 왕복은 그대로 들고, 몸통이 오지 않는 만큼만 아낍니다.",
      en: "304 is an answer to a question sent to the server. The round trip is still there; what is saved is the body that was not sent.",
    },
  },
  {
    prompt: {
      ko: "이름 묻기 80 ms, 왕복 100 ms, 앱 60 ms 이고 열쇠는 왕복 한 번에 맞춘다. 연결은 닫혔지만 주소와 사본이 남아 있고 페이지는 그대로다. 셈으로 얼마나 걸리나?",
      en: "Asking for the name takes 80 ms, a round trip 100 ms, the app 60 ms, and keys take one round trip. The connection is closed, but the address and the copy are left and the page has not changed. By calculation, how long does it take?",
    },
    choices: [
      { ko: "160 ms", en: "160 ms" },
      { ko: "260 ms", en: "260 ms" },
      { ko: "440 ms", en: "440 ms" },
      { ko: "360 ms", en: "360 ms" },
    ],
    answer: 3,
    explanation: {
      ko: "연결 100, 열쇠 100, 요청과 앱 160 을 더해 360 ms 입니다. 이름 묻기와 나머지를 받는 일은 없습니다.",
      en: "Connecting 100, keys 100, and the request with the app 160 make 360 ms. There is no asking for the name and no rest to receive.",
    },
  },
  {
    prompt: {
      ko: "사이트가 새 서버로 이사하며 DNS 를 바꿨다. 한 시간이 지났는데도 어떤 사람은 옛 서버로 간다. 남아 있는 기억은?",
      en: "A site moved to a new server and changed its DNS. An hour later some people still go to the old server. Which memory is left?",
    },
    choices: [
      { ko: "열쇠", en: "The keys" },
      { ko: "페이지의 사본", en: "The copy of the page" },
      { ko: "이름의 주소", en: "The address of the name" },
      { ko: "압축한 파일", en: "The compressed file" },
    ],
    answer: 2,
    explanation: {
      ko: "주소는 TTL 이 지날 때까지 기억됩니다. TTL 이 길면 그동안 옛 주소로 갑니다.",
      en: "An address is remembered until its TTL runs out. With a long TTL, people keep going to the old address until then.",
    },
  },
  {
    prompt: {
      ko: "`app.3f2a.js` 를 `max-age=31536000, immutable` 로 보내고 있다. 스크립트를 고쳐서 내보내려면?",
      en: "You send `app.3f2a.js` with `max-age=31536000, immutable`. How do you ship a corrected script?",
    },
    choices: [
      { ko: "같은 이름의 파일을 덮어쓴다", en: "Overwrite the file under the same name" },
      {
        ko: "새 이름으로 내보내고 HTML 이 그 이름을 가리키게 한다",
        en: "Ship it under a new name and point the HTML to that name",
      },
      { ko: "1년을 기다린다", en: "Wait for a year" },
      { ko: "`ETag` 만 바꾼다", en: "Change only the `ETag`" },
    ],
    answer: 1,
    explanation: {
      ko: "이 파일을 가진 브라우저는 1년 동안 묻지 않으니 덮어써도 모릅니다. 이름이 바뀌면 처음 보는 파일이라 새로 받습니다.",
      en: "A browser that has this file will not ask for a year, so it never notices an overwrite. Under a new name it is a file it has never seen, so it is received.",
    },
  },
];
