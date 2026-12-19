"use client";

// HTTP/2, HTTP/3 과 자바 HttpClient 장면 (NET-009).
import { Block, Card, Pill, ScenePlayer, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type H2State } from "./frames";

export function Http2Http3AndJavaScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "HTTP/1.1, 2, 3 과 자바 HttpClient" : "HTTP/1.1, 2, 3 and Java HttpClient"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: H2State, v) => {
        if (s.mode === "versions") {
          const isSem = s.step === "semantics";
          const isH2 = s.step === "http2-frames";
          const isH3 = s.step === "http3-quic";
          const isForb = s.step === "h2-forbidden";

          const rows: readonly CardRow[] = [
            {
              name: "HTTP/1.1",
              value: v.narrow
                ? ko
                  ? "TCP, 글자+CRLF, Host, 순차"
                  : "TCP, text+CRLF, Host, serial"
                : ko
                  ? "TCP, 글자 줄+CRLF, 요청 줄 + Host, 한 번에 하나"
                  : "TCP, text + CRLF, request line + Host, ordered",
              tone: isSem ? "active" : undefined,
              mono: !ko,
            },
            {
              name: "HTTP/2",
              value: v.narrow
                ? ko
                  ? "TCP, 이진 프레임, :status"
                  : "TCP, binary, streams, :status"
                : ko
                  ? "TCP, 이진 프레임, 다중 스트림, :method/:authority/:status"
                  : "TCP, binary frames, streams, :method/:authority/:status",
              tone: isH2 ? "done" : undefined,
              mono: !ko,
            },
            {
              name: "HTTP/3",
              value: v.narrow
                ? ko
                  ? "QUIC(UDP), 이진, 이유 문구 X"
                  : "QUIC(UDP), binary, no reason"
                : ko
                  ? "QUIC(UDP 위), 이진 프레임, 다중 스트림, 이유 문구 없음"
                  : "QUIC (over UDP), binary frames, streams, no reason text",
              tone: isH3 ? "teal" : undefined,
              mono: !ko,
            },
            {
              name: ko ? "H2 금지" : "H2 ban",
              value: v.narrow
                ? "UPPER, Conn, Keep, TE, Upgrade"
                : "UPPERCASE, Connection, Keep-Alive, Transfer-Encoding, Upgrade",
              tone: isForb ? "danger" : undefined,
            },
          ];

          return (
            <>
              <Block
                key="b-v11"
                x={v.pick(205, 74)}
                y={v.pick(104, 78)}
                w={v.pick(250, 110)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isSem ? "active" : "idle"}
                lift={isSem}
                label="HTTP/1.1"
                sub="TCP / Text"
                mono
                size={v.pick(15.5, 12)}
              />
              <Block
                key="b-v2"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(250, 114)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isH2 ? "done" : isForb ? "danger" : "idle"}
                lift={isH2 || isForb}
                label="HTTP/2"
                sub={isForb ? "No TE / Conn" : "TCP / Binary"}
                mono
                size={v.pick(15.5, 12)}
              />
              <Block
                key="b-v3"
                x={v.pick(755, 326)}
                y={v.pick(104, 78)}
                w={v.pick(250, 110)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isH3 ? "teal" : "idle"}
                lift={isH3}
                label="HTTP/3"
                sub="QUIC (UDP)"
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-versions"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko
                    ? "같은 뜻(RFC 9110), 다른 전송 프레임"
                    : "Same semantics (RFC 9110), different framing"
                }
                rows={rows}
              />

              <Pill
                key="pill-versions"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  isH2
                    ? v.narrow
                      ? ko
                        ? "HTTPS 에서는 TLS ALPN 으로 h2 선택"
                        : "HTTPS selects h2 via TLS ALPN"
                      : ko
                        ? "HTTPS 에서는 TLS 핸드셰이크의 ALPN 확장으로 h2 를 고르고 스트림을 섞어 보낸다"
                        : "Over HTTPS, TLS ALPN picks h2 and multiplexes streams over one TCP connection"
                    : isH3
                      ? v.narrow
                        ? ko
                          ? "HTTP/3: QUIC(UDP) 위, 이유 문구 없음"
                          : "HTTP/3: QUIC on UDP, no reason phrase"
                        : ko
                          ? "HTTP/3(RFC 9114)은 QUIC 을 써서 같은 가짜 헤더와 :status 만 보내며 이유 문구가 없다"
                          : "HTTP/3 (RFC 9114) runs over QUIC with the same pseudo-headers and :status only"
                      : isForb
                        ? v.narrow
                          ? ko
                            ? "프레임이 경계 담당 -> 연결 헤더 금지"
                            : "Frames own boundaries -> hop headers banned"
                          : ko
                            ? "HTTP/2 에서는 프레임이 본문 끝과 연결을 맡으므로 연결 전용 헤더와 대문자 이름이 오류다"
                            : "Frames manage length and connection, making hop headers and uppercase malformed"
                        : v.narrow
                          ? ko
                            ? "RFC 9110 의미는 버전과 무관하게 공통"
                            : "RFC 9110 semantics stay shared"
                          : ko
                            ? "GET, 200, ETag 같은 HTTP 의미(RFC 9110)는 그대로 두고 싣는 바이트 형식만 진화했다"
                            : "Methods, status codes and headers (RFC 9110) stay constant while wire framing evolves"
                }
                tone={isH2 ? "done" : isH3 ? "teal" : isForb ? "danger" : "active"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Java 21 HttpClient defaults (h2c upgrade, .version(HTTP_1_1), auto Content-Length)
        const isDep = s.step === "h2c-deprecated";
        const isSend = s.step === "java-sends-h2c";
        const isV11 = s.step === "java-v11";
        const isPost = s.step === "java-post-cl";

        const rows: readonly CardRow[] = [
          {
            name: "RFC 9113",
            value: v.narrow
              ? ko
                ? "3.1절: 평문 Upgrade: h2c 폐기"
                : "sec 3.1: cleartext h2c deprecated"
              : ko
                ? "3.1절: 평문 Upgrade: h2c 와 HTTP2-Settings 폐기"
                : "sec 3.1: cleartext Upgrade: h2c deprecated",
            tone: isDep ? "focus" : undefined,
            mono: false,
          },
          {
            name: ko ? "Java 기본" : "Java def",
            value: v.narrow
              ? "Upgrade: h2c + HTTP2-Settings"
              : "Connection: Upgrade, HTTP2-Settings / Upgrade: h2c",
            tone: isSend ? "danger" : undefined,
          },
          {
            name: "HTTP_1_1",
            value: v.narrow
              ? ko
                ? ".version(HTTP_1_1) -> 생략"
                : ".version(HTTP_1_1) -> clean"
              : ko
                ? ".version(HTTP_1_1) 지정 -> Upgrade 줄 생략"
                : ".version(HTTP_1_1) -> omits Upgrade lines",
            tone: isV11 ? "done" : undefined,
            mono: !ko,
          },
          {
            name: "POST",
            value: v.narrow
              ? ko
                ? "CL: 7 자동 / Content-Type 수동"
                : "CL: 7 auto / set Content-Type"
              : ko
                ? "Content-Length: 7 자동 추가 / Content-Type 직접 지정"
                : "Content-Length: 7 auto / set Content-Type yourself",
            tone: isPost ? "teal" : undefined,
            mono: !ko,
          },
        ];

        return (
          <>
            <Block
              key="b-java-def"
              x={v.pick(268, 108)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isSend ? "danger" : isDep ? "focus" : "idle"}
              lift={isSend || isDep}
              label={v.narrow ? "newHttpClient()" : "HttpClient.newHttpClient()"}
              sub={isSend ? "Upgrade: h2c" : "HTTP/2 preferred"}
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-java-cfg"
              x={v.pick(692, 292)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isV11 ? "done" : isPost ? "teal" : "idle"}
              lift={isV11 || isPost}
              label={isPost ? "POST(ofString(json))" : ".version(HTTP_1_1)"}
              sub={isPost ? "Auto CL: 7" : ko ? "Upgrade 줄 없음" : "No Upgrade line"}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-java-h2"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "자바 21 HttpClient 의 h2c 시도와 POST 자동 헤더"
                  : "Java 21 HttpClient h2c and POST headers"
              }
              rows={rows}
            />

            <Pill
              key="pill-java-h2"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
                isSend
                  ? v.narrow
                    ? ko
                      ? "http:// 에 매 요청 Upgrade: h2c 전송"
                      : "Sends Upgrade: h2c on every http:// call"
                    : ko
                      ? "자바 21 기본 클라이언트는 http:// 주소에도 매 요청마다 HTTP/2 업그레이드를 시도한다"
                      : "Java 21 default HttpClient attempts Upgrade: h2c on every plain http:// request"
                  : isV11
                    ? v.narrow
                      ? ko
                        ? "nginx 무시 -> res.version() == HTTP_1_1"
                        : "nginx ignores -> res.version() HTTP_1_1"
                      : ko
                        ? "nginx 가 무시하면 HTTP_1_1 로 응답하며, .version(HTTP_1_1) 로 불필요한 줄을 없앤다"
                        : "nginx ignores h2c and replies HTTP_1_1; .version(HTTP_1_1) removes those lines"
                    : isPost
                      ? v.narrow
                        ? ko
                          ? "CL 자동 생성, Content-Type 은 직접 설정"
                          : "Auto Content-Length; set Content-Type"
                        : ko
                          ? "BodyPublishers.ofString 은 Content-Length 를 자동 계산하지만 Content-Type 은 직접 넣는다"
                          : "BodyPublishers.ofString computes Content-Length automatically; add Content-Type yourself"
                      : v.narrow
                        ? ko
                          ? "RFC 9113 은 평문 h2c 업그레이드를 폐기"
                          : "RFC 9113 deprecated cleartext h2c"
                        : ko
                          ? "널리 쓰이지 않은 평문 h2c 업그레이드는 RFC 9113 에서 폐기됐으나 JDK 기본값이 남아 있다"
                          : "Cleartext h2c upgrade was deprecated in RFC 9113, though Java 21 still tries it"
              }
              tone={isSend ? "danger" : isV11 ? "done" : isPost ? "teal" : "focus"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
