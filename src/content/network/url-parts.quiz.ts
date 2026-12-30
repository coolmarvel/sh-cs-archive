// "URL 의 조각: 한 줄에 적힌 여섯 가지" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const URL_PARTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "누군가 `https://www.example.com/report?id=7#secret` 를 열었다. 웹 서버의 기록을 뒤져도 나오지 않는 것은?",
      en: "Someone opened `https://www.example.com/report?id=7#secret`. What will you not find in the web server's logs?",
    },
    choices: [
      { ko: "`/report`", en: "`/report`" },
      { ko: "`id=7`", en: "`id=7`" },
      { ko: "`secret`", en: "`secret`" },
      { ko: "셋 다 나온다", en: "All three are there" },
    ],
    answer: 2,
    explanation: {
      ko: "`#` 뒤는 요청에 실리지 않습니다. 브라우저가 받은 페이지에서 자리를 찾는 데 씁니다. 경로와 쿼리는 요청 줄에 적히므로 서버의 기록에 남기 쉽습니다.",
      en: "What follows `#` is not part of the request. The browser uses it to find a place in the page it received. The path and the query are in the request line, so they easily end up in the logs.",
    },
  },
  {
    prompt: {
      ko: "`https://www.example.com/memo` 를 보다가 하나를 눌렀다. 요청이 새로 나가지 않는 링크는?",
      en: "You are looking at `https://www.example.com/memo`. Which link sends no new request?",
    },
    choices: [
      { ko: "`#comments`", en: "`#comments`" },
      { ko: "`?sort=new`", en: "`?sort=new`" },
      { ko: "`/Memo`", en: "`/Memo`" },
      { ko: "`//www.example.com/memo/1`", en: "`//www.example.com/memo/1`" },
    ],
    answer: 0,
    explanation: {
      ko: "`#` 앞이 지금 URL 과 같으면 자리만 옮깁니다. 쿼리가 다르면 다른 것을 달라는 말이고, 경로는 대문자와 소문자를 가리므로 `/Memo` 도 다른 URL 입니다.",
      en: "If everything before `#` matches the current URL, only the position moves. A different query asks for something else, and since paths are case-sensitive, `/Memo` is a different URL too.",
    },
  },
  {
    prompt: {
      ko: "`https://www.example.com@shop.example/login` 을 누르면 어느 호스트에 연결하나?",
      en: "Which host do you connect to when you click `https://www.example.com@shop.example/login`?",
    },
    choices: [
      { ko: "`www.example.com`", en: "`www.example.com`" },
      { ko: "`www.example.com@shop.example`", en: "`www.example.com@shop.example`" },
      { ko: "둘 다", en: "Both" },
      { ko: "`shop.example`", en: "`shop.example`" },
    ],
    answer: 3,
    explanation: {
      ko: "`://` 뒤에서 처음 나오는 `/`, `?`, `#` 앞에 `@` 가 있으면 마지막 `@` 뒤가 호스트입니다. 앞은 사용자 이름을 적던 자리라, 아는 사이트의 이름을 적어 속이는 데 쓰입니다.",
      en: "If there is an `@` between `://` and the first `/`, `?` or `#`, the host is what follows the last one. The part in front was meant for a user name and gets abused to show the name of a site you trust.",
    },
  },
  {
    prompt: {
      ko: "`https://example.com` 과 같은 URL 로 보는 것은?",
      en: "Which of these counts as the same URL as `https://example.com`?",
    },
    choices: [
      { ko: "`http://example.com/`", en: "`http://example.com/`" },
      { ko: "`https://EXAMPLE.com:443/`", en: "`https://EXAMPLE.com:443/`" },
      { ko: "`https://www.example.com/`", en: "`https://www.example.com/`" },
      { ko: "`https://example.com/index`", en: "`https://example.com/index`" },
    ],
    answer: 1,
    explanation: {
      ko: "443 은 https 의 기본 포트이고, 빈 경로는 `/` 와 같고, 호스트는 대소문자를 가리지 않습니다. 스킴이나 호스트나 경로가 다르면 다른 URL 입니다.",
      en: "443 is the default port of https, an empty path equals `/`, and hosts ignore letter case. A different scheme, host or path makes a different URL.",
    },
  },
];
