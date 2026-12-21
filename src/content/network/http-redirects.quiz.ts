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
      ko: "curl http://localhost/docs 를 -L 없이 보냈더니 서버가 301 과 Location: http://localhost/docs/ 로 답했다. curl 은 어떻게 하나?",
      en: "You run curl http://localhost/docs without -L, and the server answers 301 with Location: http://localhost/docs/. What does curl do?",
    },
    choices: [
      {
        ko: "Location 을 따라가 받은 200 응답을 보여 준다",
        en: "It follows Location and shows the 200 it gets there",
      },
      {
        ko: "301 을 오류로 보고 종료 코드 22 로 끝난다",
        en: "It treats the 301 as an error and exits with code 22",
      },
      {
        ko: "301 응답을 그대로 보여 주고 끝난다",
        en: "It shows the 301 response as is and stops",
      },
      {
        ko: "HTTPS 주소일 때만 따라간다",
        en: "It follows only when the address is HTTPS",
      },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 9110 15.4절은 Location 이 있으면 저절로 따라가도 된다(MAY)고만 하므로 따라갈지는 클라이언트가 정한다. curl 은 기본으로 따라가지 않고 -L 을 주면 새 주소로 요청을 다시 보내므로(curl 매뉴얼), -L 이 없으면 301 을 보여 주고 끝난다. 실제로 -w 로 찍으면 301, 따라간 횟수 0, 종료 코드 0 이었고, -L 을 주면 200, 따라간 횟수 1 이었다.",
      en: "RFC 9110 section 15.4 only says a client MAY follow Location automatically, so following is the client's choice. curl does not follow by default and redoes the request at the new place when given -L (curl manual), so without it curl shows the 301 and stops. Printing with -w showed 301, 0 redirects followed and exit code 0; with -L it showed 200 and 1 redirect followed.",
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
  {
    prompt: {
      ko: "curl -L -u alice:pw http://localhost/go 에 서버가 302 와 Location: http://localhost:8081/x 로 답했다. curl 이 따라가며 보내는 둘째 요청으로 옳은 것은?",
      en: "For curl -L -u alice:pw http://localhost/go the server answers 302 with Location: http://localhost:8081/x. Which is true of the second request curl sends?",
    },
    choices: [
      {
        ko: "Host: localhost 와 Authorization 을 첫 요청 그대로 보낸다",
        en: "It keeps Host: localhost and the Authorization header from the first request",
      },
      {
        ko: "Host 를 localhost:8081 로 바꾸고 Authorization 은 보내지 않는다",
        en: "It changes Host to localhost:8081 and sends no Authorization header",
      },
      {
        ko: "포트만 다르면 같은 호스트라 Authorization 을 그대로 보낸다",
        en: "Only the port differs, so it is the same host and Authorization is kept",
      },
      {
        ko: "302 는 따라가지 않으므로 둘째 요청이 없다",
        en: "curl never follows a 302, so there is no second request",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9110 15.4절에 따라 따라갈 때는 Host 처럼 구현이 만든 헤더를 새 대상에 맞게 고치고, Authorization 이나 Cookie 같은 민감 헤더는 다른 출처로 갈 때 빼는 것을 고려한다. curl 매뉴얼은 호스트 이름, 스킴, 포트 가운데 하나라도 바뀌면 다른 호스트로 보고 -u 로 준 자격 증명을 처음 호스트에만 보낸다고 적는다. 실제로 둘째 요청은 Host: localhost:8081 이고 Authorization 이 없었으며, --location-trusted 를 주면 함께 갔다.",
      en: "Under RFC 9110 section 15.4 a client following a redirect updates implementation-generated headers such as Host for the new target and considers dropping sensitive headers like Authorization or Cookie when crossing origins. The curl manual counts a change of hostname, scheme or port as another host and sends credentials given with -u only to the initial host. The second request indeed had Host: localhost:8081 and no Authorization; with --location-trusted the header went along.",
    },
  },
];
