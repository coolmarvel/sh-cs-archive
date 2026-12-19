"use client";

// Content-Type, charset 과 MIME 스니핑 장면 (NET-009).
import { Block, Card, Pill, ScenePlayer, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type CTypeState } from "./frames";

export function HttpContentTypeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "Content-Type, charset 과 MIME 스니핑" : "Content-Type, charset and MIME sniffing"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: CTypeState, v) => {
        if (s.mode === "charset") {
          const isType = s.step === "media-type";
          const isEuc = s.step === "euckr-bytes";
          const isGarb = s.step === "garbled";
          const isJson = s.step === "json-utf8";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "문법" : "Syntax",
              value: v.narrow
                ? "text/html;charset=utf-8"
                : "text/html;charset=utf-8 (case-insensitive)",
              tone: isType ? "done" : undefined,
            },
            {
              name: "nginx",
              value: v.narrow
                ? ko
                  ? "charset off 기본 -> text/plain"
                  : "charset off -> plain (no charset)"
                : ko
                  ? "charset off 기본 -> text/plain (charset 없음)"
                  : "charset off default -> text/plain (no charset)",
              tone: isEuc ? "focus" : undefined,
              mono: false,
            },
            {
              name: "Java 21",
              value: v.narrow
                ? ko
                  ? "ofString() UTF-8 -> EUC-KR 깨짐"
                  : "ofString() UTF-8 -> EUC-KR garbled"
                : ko
                  ? "ofString(): charset 없으면 UTF-8 -> EUC-KR 깨짐"
                  : "ofString(): absent charset -> UTF-8 -> garbled",
              tone: isGarb ? "danger" : undefined,
              mono: false,
            },
            {
              name: "JSON",
              value: v.narrow
                ? ko
                  ? "application/json (RFC 8259 UTF-8)"
                  : "application/json (UTF-8, no param)"
                : ko
                  ? "application/json (charset 없음, RFC 8259 UTF-8)"
                  : "application/json (no charset, RFC 8259 UTF-8)",
              tone: isJson ? "teal" : undefined,
              mono: false,
            },
          ];

          return (
            <>
              <Block
                key="b-ct-hdr"
                x={v.pick(268, 108)}
                y={v.pick(104, 78)}
                w={v.pick(360, 168)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isType ? "done" : isEuc ? "focus" : isGarb ? "danger" : "teal"}
                lift
                label={
                  isJson
                    ? "application/json"
                    : isType
                      ? v.narrow
                        ? "text/html; utf-8"
                        : "text/html;charset=utf-8"
                      : v.narrow
                        ? "CT: text/plain"
                        : "Content-Type: text/plain"
                }
                sub={
                  isJson
                    ? "RFC 8259 (UTF-8)"
                    : isType
                      ? "IANA MIME"
                      : ko
                        ? v.narrow
                          ? "charset 누락 (EUC-KR)"
                          : "charset 없음 (EUC-KR 바이트)"
                        : "No charset (EUC-KR)"
                }
                mono
                size={v.pick(15, 12)}
              />
              <Block
                key="b-ct-out"
                x={v.pick(692, 292)}
                y={v.pick(104, 78)}
                w={v.pick(360, 168)}
                h={v.pick(68, 54)}
                depth={v.pick(8, 5)}
                tone={isGarb ? "danger" : isJson || isType ? "done" : "idle"}
                lift={isGarb || isJson}
                label={
                  isGarb
                    ? "BE C8 B3 E7 -> ????"
                    : isJson
                      ? '{"msg":"안녕"} (UTF-8)'
                      : isEuc
                        ? "BE C8 B3 E7 (EUC-KR)"
                        : "UTF-8 OK"
                }
                sub={
                  isGarb
                    ? ko
                      ? "UTF-8 로 잘못 디코딩"
                      : "Decoded as UTF-8"
                    : isJson
                      ? ko
                        ? "charset 매개변수 불필요"
                        : "No charset param"
                      : isEuc
                        ? ko
                          ? "표 이름이 헤더에 없음"
                          : "Encoding missing"
                        : ko
                          ? "지정 charset 대로 해석"
                          : "Decoded cleanly"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-charset"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko
                    ? "미디어 타입, charset 과 자바 디코딩"
                    : "Media types, charset and Java decoding"
                }
                rows={rows}
              />

              <Pill
                key="pill-charset"
                x={v.pick(480, 200)}
                y={v.pick(444, 384)}
                text={
                  isGarb
                    ? v.narrow
                      ? ko
                        ? "EUC-KR + charset 누락 -> 한글 깨짐"
                        : "EUC-KR + no charset -> garbled"
                      : ko
                        ? "자바 ofString() 은 charset 이 없거나 미지원이면 UTF-8 을 써서 EUC-KR 한글이 깨진다"
                        : "Java ofString() falls back to UTF-8 if charset is missing, breaking EUC-KR"
                    : isJson
                      ? v.narrow
                        ? ko
                          ? "JSON 은 UTF-8 필수 (RFC 8259)"
                          : "JSON MUST be UTF-8 (RFC 8259)"
                        : ko
                          ? "application/json 에는 charset 매개변수가 정의돼 있지 않고 시스템 사이는 UTF-8 필수다"
                          : "application/json has no charset parameter and MUST be UTF-8 between systems"
                      : isEuc
                        ? v.narrow
                          ? ko
                            ? "nginx 기본값: charset off"
                            : "nginx default: charset off"
                          : ko
                            ? "nginx 는 charset 기본값이 off 라 설정하지 않으면 text/plain 만 보낸다"
                            : "nginx defaults to charset off, sending text/plain without charset"
                        : v.narrow
                          ? ko
                            ? "Text/HTML == text/html (대소문자 무시)"
                            : "Text/HTML == text/html (case-free)"
                          : ko
                            ? "type/subtype 은 대소문자를 가리지 않으며 IANA MIME 목록(RFC 6838)에 등록한다"
                            : "type/subtype is case-insensitive and registered in the IANA MIME registry"
                }
                tone={isGarb ? "danger" : isJson ? "teal" : isEuc ? "focus" : "done"}
                size={v.pick(15.5, 12)}
              />
            </>
          );
        }

        // Scenario 1: Missing Content-Type & MIME sniffing
        const isMiss = s.step === "no-ctype";
        const isOct = s.step === "octet";
        const isSniff = s.step === "sniff-risk";
        const isShould = s.step === "send-should";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "누락" : "Missing",
            value: ko
              ? "본문은 있는데 Content-Type 헤더가 없음"
              : "Body present, no Content-Type header",
            tone: isMiss ? "focus" : undefined,
            mono: !ko,
          },
          {
            name: ko ? "기본값" : "Fallback",
            value: "application/octet-stream (raw bytes)",
            tone: isOct ? "teal" : undefined,
          },
          {
            name: ko ? "스니핑" : "Sniffing",
            value: v.narrow
              ? ko
                ? "<script> 보고 HTML 짐작 -> 위험"
                : "Sniffs <script> as HTML -> XSS risk"
              : ko
                ? "바이트의 <script> 보고 HTML 로 짐작 -> 보안 위험"
                : "Peeks at <script> and guesses HTML -> XSS risk",
            tone: isSniff ? "danger" : undefined,
            mono: false,
          },
          {
            name: ko ? "규칙" : "RFC 9110",
            value: v.narrow
              ? ko
                ? "타입을 알면 Content-Type 전송"
                : "Send accurate Content-Type (SHOULD)"
              : ko
                ? "타입을 알면 Content-Type 을 반드시 보낼 것(SHOULD)"
                : "Send accurate Content-Type when known (SHOULD)",
            tone: isShould ? "done" : undefined,
            mono: false,
          },
        ];

        return (
          <>
            <Block
              key="b-sniff-in"
              x={v.pick(268, 108)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isMiss ? "focus" : isShould ? "done" : "idle"}
              lift={isMiss || isShould}
              label={
                isShould
                  ? v.narrow
                    ? "text/plain; utf-8"
                    : "text/plain; charset=utf-8"
                  : ko
                    ? "Content-Type 없음"
                    : "No Content-Type"
              }
              sub={
                isShould
                  ? ko
                    ? "형식 명시 (안전)"
                    : "Explicit type"
                  : v.narrow
                    ? "<script>...</script>"
                    : "body: <script>...</script>"
              }
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-sniff-out"
              x={v.pick(692, 292)}
              y={v.pick(104, 78)}
              w={v.pick(360, 168)}
              h={v.pick(68, 54)}
              depth={v.pick(8, 5)}
              tone={isOct ? "teal" : isSniff ? "danger" : isShould ? "done" : "idle"}
              lift={isOct || isSniff || isShould}
              label={
                isOct
                  ? "octet-stream"
                  : isSniff
                    ? ko
                      ? "HTML 로 오인 실행!"
                      : "Guessed as HTML!"
                    : isShould
                      ? ko
                        ? "일반 글자로 안전 표시"
                        : "Shown safely as text"
                      : ko
                        ? "받는 쪽이 짐작"
                        : "Receiver guesses"
              }
              sub={
                isOct
                  ? ko
                    ? "실행 안 함 (안전)"
                    : "Raw bytes (safe)"
                  : isSniff
                    ? "MIME sniffing risk"
                    : "RFC 9110 sec 8.3"
              }
              mono={isOct}
              size={v.pick(15, 12)}
            />

            <Card
              key="card-sniff"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "Content-Type 누락 시 해석 갈림길" : "When Content-Type is omitted"}
              rows={rows}
            />

            <Pill
              key="pill-sniff"
              x={v.pick(480, 200)}
              y={v.pick(444, 384)}
              text={
                isSniff
                  ? v.narrow
                    ? ko
                      ? "MIME 스니핑은 오판과 보안 사고 유발"
                      : "MIME sniffing causes security bugs"
                    : ko
                      ? "RFC 9110 은 내용 짐작(MIME sniffing)이 잘못된 결론과 보안 문제를 낳는다고 경고한다"
                      : "RFC 9110 warns that MIME sniffing can misclassify payloads and create exploits"
                  : isShould
                    ? v.narrow
                      ? ko
                        ? "본문 있으면 Content-Type 전송(SHOULD)"
                        : "Send Content-Type with body (SHOULD)"
                      : ko
                        ? "본문이 있는 메시지를 보낼 때는 타입을 모를 때가 아니면 Content-Type 을 꼭 넣는다"
                        : "Senders SHOULD include Content-Type whenever a message carries a body"
                    : isOct
                      ? v.narrow
                        ? ko
                          ? "기본값: application/octet-stream"
                          : "Fallback: application/octet-stream"
                        : ko
                          ? "헤더가 없으면 application/octet-stream 으로 여겨 실행하지 않는 쪽이 안전하다"
                          : "Assuming application/octet-stream treats unknown bytes as opaque data"
                      : v.narrow
                        ? ko
                          ? "헤더 누락 시 받는 쪽 해석이 흔들림"
                          : "Missing header makes parsing ambiguous"
                        : ko
                          ? "Content-Type 이 빠지면 받는 쪽은 바이트가 글자인지 그림인지 알 수 없다"
                          : "Without Content-Type, the recipient cannot tell whether bytes are text or binary"
              }
              tone={isSniff ? "danger" : isShould ? "done" : isOct ? "teal" : "focus"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
