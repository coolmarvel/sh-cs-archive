// 리다이렉트: 301, 302, 307, 308 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_REDIRECTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "POST /form 에 서버가 307 Temporary Redirect 와 Location: /form2 로 답했다. 규칙을 지키는 클라이언트가 리다이렉트를 저절로 따라간다면 보내는 요청은?",
      en: "A server answers POST /form with 307 Temporary Redirect and Location: /form2. If a conforming client follows the redirect automatically, what request does it send?",
    },
    choices: [
      { ko: "본문 없는 GET /form2", en: "GET /form2 without a body" },
      { ko: "같은 본문을 담은 POST /form 을 다시", en: "POST /form again with the same body" },
      { ko: "HEAD /form2", en: "HEAD /form2" },
      { ko: "같은 본문을 담은 POST /form2", en: "POST /form2 with the same body" },
    ],
    answer: 3,
    explanation: {
      ko: "307 은 저절로 따라갈 때 메서드를 바꾸면 안 되는 임시 리다이렉트다(RFC 9110 15.4.8절). Location 의 /form2 를 원래 대상에 대해 풀어 같은 메서드와 본문으로 보낸다. POST 를 GET 으로 바꿔도 되는 것은 301 과 302 의 역사적 관례이고, 303 은 GET 으로 가져오라는 뜻이다. curl 의 -L 도 301, 302, 303 에서만 POST 를 GET 으로 바꾼다.",
      en: "307 is a temporary redirect after which the method must not change when following automatically (RFC 9110 section 15.4.8). The client resolves /form2 against the original target and sends the same method and body. Changing POST to GET is a historical allowance of 301 and 302, and 303 means fetch with GET. curl's -L also turns POST into GET only for 301, 302 and 303.",
    },
  },
  {
    prompt: {
      ko: "자바의 HttpClient.newHttpClient() 로 만든 클라이언트로 GET 을 보냈더니 서버가 301 과 Location 을 보냈다. client.send(...) 는 무엇을 돌려주나?",
      en: "A client created with Java's HttpClient.newHttpClient() sends a GET, and the server answers 301 with a Location. What does client.send(...) return?",
    },
    choices: [
      {
        ko: "Location 을 따라가 받은 최종 응답",
        en: "The final response obtained by following Location",
      },
      { ko: "돌려주지 않고 IOException 을 던진다", en: "Nothing; it throws an IOException" },
      { ko: "301 응답 그 자체", en: "The 301 response itself" },
      {
        ko: "HTTPS 주소일 때만 따라간 응답",
        en: "A followed response, but only for HTTPS addresses",
      },
    ],
    answer: 2,
    explanation: {
      ko: "newHttpClient() 의 기본 리다이렉트 정책은 NEVER 라 301 을 그대로 돌려준다(자바 21 HttpClient 문서). 따라가게 하려면 HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL) 로 만든다. NORMAL 은 HTTPS 에서 HTTP 로 가는 경우만 빼고 따라가며, 중간 응답은 previousResponse() 로 볼 수 있다. 옛 HttpURLConnection 은 반대로 리다이렉트를 따라가는 것이 기본값이다.",
      en: "The default redirect policy of newHttpClient() is NEVER, so the 301 comes back as is (Java 21 HttpClient documentation). To follow redirects, build the client with HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL). NORMAL follows everything except HTTPS to HTTP, and the intermediate response is available from previousResponse(). The old HttpURLConnection, by contrast, follows redirects by default.",
    },
  },
  {
    prompt: {
      ko: "컨테이너 안에서 80번 포트로 도는 nginx 를 호스트 8080 으로 열었을 때, http://localhost:8080/docs 요청에 Location: http://localhost/docs/ 처럼 8080 포트가 빠지는 문제를 막는 nginx 설정은?",
      en: "When nginx listens on port 80 inside Docker published on host port 8080, requesting http://localhost:8080/docs returns Location: http://localhost/docs/ without 8080. Which nginx directive fixes this by sending a relative Location?",
    },
    choices: [
      { ko: "absolute_redirect off;", en: "absolute_redirect off;" },
      { ko: "charset off;", en: "charset off;" },
      { ko: "etag off;", en: "etag off;" },
      { ko: "gzip on;", en: "gzip on;" },
    ],
    answer: 0,
    explanation: {
      ko: "nginx 는 기본값 absolute_redirect on 때문에 자신이 듣는 포트(80) 기준의 절대 URL 을 Location 에 넣는다. absolute_redirect off; 로 바꾸면 Location: /docs/ 같은 상대 참조를 보내고, 클라이언트가 원래 대상의 호스트와 포트 8080 을 유지해 풀어 낸다.",
      en: "With its default absolute_redirect on, nginx emits an absolute Location using its own listen port (80). Setting absolute_redirect off; returns a relative Location: /docs/, which the client resolves against http://localhost:8080.",
    },
  },
];
