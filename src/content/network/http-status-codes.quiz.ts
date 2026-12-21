// 상태 코드와 404 다루기 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_STATUS_CODES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "클라이언트가 알지 못하는 세 자리 상태 코드 471 을 받았다. RFC 9110 15절에 따라 클라이언트는 이 응답을 어떻게 다뤄야 하나?",
      en: "A client receives an unrecognized three-digit status code, 471. According to RFC 9110 section 15, how should the client treat it?",
    },
    choices: [
      { ko: "500 Internal Server Error 로 다룬다", en: "Treat it as 500 Internal Server Error" },
      {
        ko: "400 Bad Request 와 같은 종류의 대표 코드로 다룬다",
        en: "Treat it as 400 Bad Request, the x00 code of its class",
      },
      {
        ko: "이유 문구를 읽어 성공인지 실패인지 판단한다",
        en: "Read the reason phrase to decide if it succeeded",
      },
      {
        ko: "연결을 즉시 강제 종료하고 재요청한다",
        en: "Abort the connection and retry immediately",
      },
    ],
    answer: 1,
    explanation: {
      ko: "상태 코드는 첫 자리가 종류를 정하고 뒤 두 자리에는 분류 뜻이 없다(RFC 9110 15절). 클라이언트는 모르는 코드를 같은 종류의 x00 으로 다루므로 471 은 400 처럼 처리한다. 100 ~ 599 밖의 범위 오류만 5xx 처럼 다룬다.",
      en: "The first digit sets the status class while the last two carry no classification (RFC 9110 section 15). Clients treat unknown codes as the x00 of their class, so 471 is handled like 400. Only values outside 100 to 599 are treated as 5xx.",
    },
  },
  {
    prompt: {
      ko: "셸에서 curl -s -o page.html http://localhost:8080/nope.txt 를 실행했더니 서버가 404 Not Found 와 153바이트 오류 페이지를 돌려줬다. curl 의 종료 코드와 page.html 은?",
      en: "In a shell, curl -s -o page.html http://localhost:8080/nope.txt gets 404 Not Found with a 153-byte error page. What are curl's exit code and page.html?",
    },
    choices: [
      {
        ko: "종료 코드 22, page.html 은 만들어지지 않는다",
        en: "Exit code 22, and page.html is not created",
      },
      {
        ko: "종료 코드 404, page.html 은 빈 파일이다",
        en: "Exit code 404, and page.html is empty",
      },
      {
        ko: "종료 코드 0, page.html 에 153바이트 오류 페이지가 담긴다",
        en: "Exit code 0, and page.html holds the 153-byte error page",
      },
      {
        ko: "연결 실패로 보고 종료 코드 7 을 낸다",
        en: "It reports a connection failure with exit code 7",
      },
    ],
    answer: 2,
    explanation: {
      ko: "curl 은 기본으로 HTTP 응답 코드를 실패로 보지 않는다(curl 설명서). 404 도 본문을 갖춘 응답이라 오류 페이지를 그대로 저장하고 0 으로 끝난다. 400 이상을 실패로 보려면 -f 를 주며, 그때는 본문 없이 종료 코드 22 다. 7 은 서버에 연결하지 못했을 때의 코드다.",
      en: "By default curl does not treat HTTP response codes as failure (curl manual). A 404 is a complete response with a body, so curl saves the error page and exits 0. To treat codes of 400 or more as failure, add -f, which writes no body and exits 22. Exit code 7 means curl could not connect to the host.",
    },
  },
  {
    prompt: {
      ko: "401 Unauthorized 와 403 Forbidden 의 차이를 바르게 설명한 것은?",
      en: "Which statement accurately distinguishes 401 Unauthorized from 403 Forbidden?",
    },
    choices: [
      {
        ko: "401 은 인증 정보가 없거나 맞지 않아 WWW-Authenticate 를 반드시 보내고, 403 은 요청을 이해했지만 거절하므로 같은 인증으로 다시 보내도 소용없다",
        en: "401 means missing or invalid credentials and MUST send WWW-Authenticate, while 403 refuses the request so repeating with the same credentials will not help",
      },
      {
        ko: "401 은 허용되지 않은 메서드이고 403 은 리소스가 존재하지 않는다는 뜻이다",
        en: "401 means the method is not allowed and 403 means the resource does not exist",
      },
      {
        ko: "401 은 서버 내부 과부하이고 403 은 게이트웨이 오류다",
        en: "401 indicates server overload and 403 indicates a bad gateway",
      },
      {
        ko: "401 은 캐시 재검증 성공이고 403 은 리다이렉트다",
        en: "401 confirms cache validation and 403 triggers a redirect",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 9110 15.5.2절과 15.5.4절에 따라 401 은 유효한 인증 정보가 필요할 때 WWW-Authenticate 헤더와 함께 보내며(MUST), 403 은 서버가 요청을 이해했지만 권한이 없어 거절한다는 뜻이다.",
      en: "Under RFC 9110 sections 15.5.2 and 15.5.4, 401 indicates missing or invalid authentication and MUST include WWW-Authenticate, whereas 403 means the server understood the request yet refuses to authorize it.",
    },
  },
];
