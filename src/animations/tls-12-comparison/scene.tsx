"use client";

// TLS 1.2 와 비교: 2-RTT 와 평문 인증서 장면 (NET-011).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Tls12State } from "./frames";

export function Tls12ComparisonScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "TLS 1.2 2-RTT 핸드셰이크와 1.3 비교" : "TLS 1.2 2-RTT handshake vs TLS 1.3"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: Tls12State, v) => {
        if (s.mode === "flow12") {
          const isCh = s.step === "ch";
          const isCert = s.step === "cert-plain";
          const isRtt1 = s.step === "rtt1";
          const isCke = s.step === "cke";
          const isRtt2 = s.step === "rtt2";
          const isHttp = s.step === "http";

          const toServer = isCh || isCke || isHttp;

          const rows: readonly CardRow[] = [
            {
              name: ko ? "왕복 차례" : "Round trip",
              value:
                isCh || isCert || isRtt1
                  ? ko
                    ? "1차 왕복 (키 교환 시작 전)"
                    : "RTT 1 (no client key yet)"
                  : isCke || isRtt2
                    ? ko
                      ? "2차 왕복 (키 완성, Finished 교환)"
                      : "RTT 2 (CKE + Finished exchange)"
                    : ko
                      ? "2차 왕복 뒤 -> HTTP 요청 시작"
                      : "After RTT 2 -> HTTP GET leaves",
              tone: isRtt1 || isRtt2 ? "focus" : isHttp ? "done" : "active",
              mono: false,
            },
            {
              name: ko ? "레코드" : "Records",
              value: isCh
                ? "ClientHello 219 B (no key_share)"
                : isCert
                  ? "SH 84 B + Cert 986 B (plaintext!)"
                  : isRtt1
                    ? "SKE 114 B + ServerHelloDone 4 B"
                    : isCke
                      ? "CKE 37 + CCS 1 + Finished 40 B"
                      : isRtt2
                        ? "NST 218 + CCS 1 + Finished 40 B"
                        : "HTTP GET 90 B / 200 OK 266 B",
              tone: isCert ? "danger" : isHttp ? "done" : undefined,
            },
            {
              name: ko ? "엿보는 쪽" : "Observer",
              value: isCh
                ? "SNI shop.example"
                : ko
                  ? v.narrow
                    ? "인증서 이름 + ALPN 평문 노출!"
                    : "Cert(shop.example, Issuing CA) + ALPN http/1.1 평문 노출!"
                  : v.narrow
                    ? "Cert names + ALPN plaintext!"
                    : "Reads Cert (shop.example, Issuing CA) + ALPN http/1.1!",
              tone: isCert ? "danger" : undefined,
              mono: isCh,
            },
            {
              name: ko ? "누적 크기" : "Handshake",
              value: isHttp
                ? v.narrow
                  ? "read 1482 B / wrote 317 B"
                  : "s_client read 1482 B, written 317 B | req 66+8+16=90 B"
                : ko
                  ? v.narrow
                    ? "Finished 바깥 = handshake(22)"
                    : "암호화 Finished 도 바깥 형식이 handshake(22) 유지"
                  : v.narrow
                    ? "Finished outer = handshake(22)"
                    : "Encrypted Finished still uses outer type handshake (22)",
              mono: isHttp,
            },
          ];

          return (
            <>
              <Block
                key="b-c12"
                x={v.pick(190, 74)}
                y={v.pick(104, 78)}
                w={v.pick(220, 118)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isCh || isCke ? "active" : isHttp ? "done" : "idle"}
                lift={isCh || isCke || isHttp}
                label={ko ? "클라이언트" : "Client"}
                sub="TLS 1.2"
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-12"
                from={{ x: toServer ? v.pick(305, 136) : v.pick(655, 264), y: v.pick(104, 78) }}
                to={{ x: toServer ? v.pick(655, 264) : v.pick(305, 136), y: v.pick(104, 78) }}
                tone={isCert ? "danger" : isHttp ? "done" : "active"}
                active
                arrow
              />
              <Pill
                key="pill-w-12"
                x={v.pick(480, 200)}
                y={v.pick(66, 46)}
                tone={isCert ? "danger" : isHttp ? "done" : "active"}
                size={v.pick(15, 12)}
                mono
                text={
                  isCh
                    ? "CH 219"
                    : isCert
                      ? "Cert 986"
                      : isRtt1
                        ? "SKE+SHD"
                        : isCke
                          ? "CKE+Fin"
                          : isRtt2
                            ? "NST+Fin"
                            : "GET 90 B"
                }
              />
              <Block
                key="b-s12"
                x={v.pick(770, 326)}
                y={v.pick(104, 78)}
                w={v.pick(220, 118)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isCert ? "danger" : isRtt1 || isRtt2 ? "focus" : "idle"}
                lift={isCert || isRtt1 || isRtt2}
                label={ko ? "서버" : "Server"}
                sub="shop.example"
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-12"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "TLS 1.2 핸드셰이크 (2-RTT)" : "TLS 1.2 handshake (2-RTT)"}
                tone={isCert ? "danger" : isHttp ? "done" : "active"}
                rows={rows}
              />

              <Pill
                key="pill-12"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone={isCert ? "danger" : isHttp ? "done" : "focus"}
                size={v.pick(15.5, 12)}
                text={
                  isHttp
                    ? ko
                      ? v.narrow
                        ? "2-RTT 끝 -> 요청 90 B (nonce 8 B)"
                        : "왕복 2회 끝 -> HTTP 요청 90 B (명시적 nonce 8 + 태그 16)"
                      : v.narrow
                        ? "After 2 RTT -> GET 90 B (8 B nonce)"
                        : "After 2 RTT -> HTTP GET 90 B (8 B explicit nonce + 16 B tag)"
                    : ko
                      ? "TLS 1.2 는 키 교환 지연 2-RTT + 평문 Certificate"
                      : "TLS 1.2 takes 2 RTT and sends Certificate in plaintext"
                }
              />
            </>
          );
        }

        const isRtt = s.step === "rtt";
        const isCert = s.step === "cert";
        const isSuite = s.step === "suite";
        const isRec = s.step === "record";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "왕복 수" : "Round trips",
            value: "TLS 1.3: 1-RTT  |  TLS 1.2: 2-RTT",
            tone: isRtt ? "active" : undefined,
          },
          {
            name: ko ? "인증서/ALPN" : "Cert & ALPN",
            value: ko
              ? v.narrow
                ? "1.3: 암호화 | 1.2: 평문 노출"
                : "TLS 1.3: 암호화 (감춤) | TLS 1.2: 평문 (노출)"
              : v.narrow
                ? "1.3: Encrypted | 1.2: Plaintext"
                : "TLS 1.3: Encrypted | TLS 1.2: Plaintext on wire",
            tone: isCert ? "danger" : undefined,
            mono: false,
          },
          {
            name: ko ? "암호 모음" : "Cipher suite",
            value: v.narrow
              ? "1.3: AEAD+Hash | 1.2: 4-part"
              : "1.3: TLS_AES_256_GCM_SHA384 | 1.2: ECDHE-ECDSA-AES256-GCM-SHA384",
            tone: isSuite ? "focus" : undefined,
          },
          {
            name: ko ? "66 B 요청" : "66 B request",
            value: v.narrow ? "1.3: 83 B | 1.2: 90 B" : "1.3: 83 B (+1+16) | 1.2: 90 B (+8+16)",
            tone: isRec ? "teal" : undefined,
          },
        ];

        return (
          <>
            <Block
              key="b-t13"
              x={v.pick(260, 102)}
              y={v.pick(104, 78)}
              w={v.pick(260, 156)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone="teal"
              lift
              label="TLS 1.3 (RFC 9846)"
              sub={v.narrow ? "1-RTT, 83 B" : "1-RTT, enc cert, 83 B"}
              mono
              size={v.pick(15, 12)}
            />
            <Block
              key="b-t12"
              x={v.pick(700, 298)}
              y={v.pick(104, 78)}
              w={v.pick(260, 156)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isCert ? "danger" : "idle"}
              lift={isCert || isRec}
              label="TLS 1.2 (RFC 5246)"
              sub={v.narrow ? "2-RTT, 90 B" : "2-RTT, plain cert, 90 B"}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-diff"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "TLS 1.3 과 TLS 1.2 핵심 차이" : "Key differences: TLS 1.3 vs TLS 1.2"}
              tone={isCert ? "danger" : isRec ? "teal" : "active"}
              rows={rows}
            />

            <Pill
              key="pill-diff"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone="focus"
              size={v.pick(15.5, 12)}
              text={
                ko
                  ? v.narrow
                    ? "TLS 1.0, 1.1 폐기 / nginx 기본 1.2+1.3"
                    : "TLS 1.0, 1.1 폐기(RFC 8996) / nginx 기본 TLSv1.2 TLSv1.3"
                  : v.narrow
                    ? "TLS 1.0/1.1 deprecated / nginx 1.2+1.3"
                    : "TLS 1.0/1.1 deprecated (RFC 8996) / nginx default 1.2 + 1.3"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
