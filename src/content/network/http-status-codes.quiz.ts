// 상태 코드와 자바의 404 확인 퀴즈.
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
      ko: "자바 21 의 java.net.http.HttpClient 로 없는 경로를 요청해 서버가 404 Not Found 와 153바이트 오류 페이지를 돌려줬다. client.send(...) 의 결과는?",
      en: "Java 21 java.net.http.HttpClient requests a missing path and the server returns 404 Not Found with a 153-byte error page. What does client.send(...) do?",
    },
    choices: [
      { ko: "FileNotFoundException 을 던진다", en: "Throws FileNotFoundException" },
      { ko: "IOException 을 던지고 본문은 버린다", en: "Throws IOException and drops the body" },
      {
        ko: "예외 없이 statusCode() 가 404 이고 body() 에 153바이트 오류 페이지가 담긴 HttpResponse 를 돌려준다",
        en: "Returns an HttpResponse with statusCode() 404 and the 153-byte error page in body() without throwing",
      },
      {
        ko: "빈 본문을 담은 204 응답으로 바꿔 돌려준다",
        en: "Converts it to a 204 response with an empty body",
      },
    ],
    answer: 2,
    explanation: {
      ko: "HttpClient 는 404 나 500 을 예외로 바꾸지 않고 응답과 오류 본문을 그대로 돌려준다. 성공 여부는 statusCode() 를 보고 우리 코드가 판단한다. 404 에서 FileNotFoundException 을 던지고 getErrorStream() 으로 본문을 읽는 것은 옛 HttpURLConnection 의 동작이다.",
      en: "HttpClient does not turn 404 or 500 into exceptions; it returns the HttpResponse and error body intact so caller code checks statusCode(). Throwing FileNotFoundException and reading getErrorStream() is the legacy HttpURLConnection behavior.",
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
