"use client";

// TLS 1.3 핸드셰이크와 1-RTT / HelloRetryRequest 장면 (NET-011).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Handshake13State } from "./frames";

export function Tls13HandshakeScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "TLS 1.3 1-RTT 핸드셰이크와 키 전환" : "TLS 1.3 1-RTT handshake and key switch"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: Handshake13State, v) => {
        if (s.mode === "rtt1") {
          const isCh = s.step === "ch";
          const isSh = s.step === "sh";
          const isFlight = s.step === "flight";
          const isVerify = s.step === "verify";
          const isReq = s.step === "req";
          const isRes = s.step === "res";

          const keyLabel = isCh
            ? ko
              ? "평문"
              : "Plaintext"
            : isSh || isFlight
              ? ko
                ? "핸드셰이크 키"
                : "Handshake key"
              : ko
                ? "응용 데이터 키"
                : "Application key";

          const rttNum = isReq || isRes ? 1 : 0;

          const rows: readonly CardRow[] = [
            {
              name: ko ? "현재 단계" : "Phase",
              value:
                isCh || isSh
                  ? ko
                    ? "1. 키 교환 (ECDHE x25519)"
                    : "1. Key exchange (ECDHE x25519)"
                  : isFlight
                    ? ko
                      ? "2-3. 서버 설정 + 인증 (암호화)"
                      : "2-3. Server params + Auth"
                    : isVerify
                      ? ko
                        ? "3. 서명과 Finished 검증"
                        : "3. Verify signature & Finished"
                      : ko
                        ? "응용 데이터 교환 (HTTP/1.1)"
                        : "Application data (HTTP/1.1)",
              tone: isReq || isRes ? "done" : "active",
              mono: false,
            },
            {
              name: ko ? "오간 메시지" : "Messages",
              value: isCh
                ? v.narrow
                  ? "ClientHello 324 B"
                  : "ClientHello (324 B, key_share x25519)"
                : isSh
                  ? v.narrow
                    ? "ServerHello 122 + CCS 1"
                    : "ServerHello (122 B) + CCS (1 B)"
                  : isFlight
                    ? v.narrow
                      ? "EE, Cert, CV, Fin"
                      : "EE 64, Cert 1008, CertVerify 97, Finished 69"
                    : isVerify
                      ? v.narrow
                        ? "Cert + CV + Fin OK"
                        : "Cert chain + ECDSA sig + SHA-384 MAC OK"
                      : isReq
                        ? v.narrow
                          ? "Fin 69 + HTTP GET 83 B"
                          : "CCS 1 + Finished 69 + HTTP GET 83 B"
                        : v.narrow
                          ? "NST x2 + 200 OK 259 B"
                          : "NST 298 x 2 + HTTP 200 OK (259 B)",
              tone: isFlight || isVerify ? "focus" : isReq || isRes ? "done" : undefined,
            },
            {
              name: ko ? "적용 키" : "Active key",
              value: keyLabel,
              tone: isCh ? undefined : isSh || isFlight ? "focus" : "teal",
              mono: false,
            },
            {
              name: ko ? "보안 성질" : "Security",
              value: isCh
                ? v.narrow
                  ? "0x0303 + ext 1.3"
                  : "legacy_version=0x0303, supported_versions=1.3"
                : ko
                  ? v.narrow
                    ? "정적 RSA 제거 -> 전방 보안"
                    : "정적 RSA 제거 -> 전방 보안 (RFC 9846 1.2절)"
                  : v.narrow
                    ? "No static RSA -> FS"
                    : "No static RSA -> forward secrecy (RFC 9846 1.2)",
              mono: isCh,
            },
          ];

          const toServer = isCh || isReq;
          const wireTone = isCh ? "active" : isSh || isFlight ? "focus" : "done";

          return (
            <>
              <Block
                key="b-cli"
                x={v.pick(190, 74)}
                y={v.pick(104, 78)}
                w={v.pick(220, 118)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isCh || isVerify || isReq ? "active" : isRes ? "done" : "idle"}
                lift={isCh || isVerify || isReq}
                label={ko ? "클라이언트" : "Client"}
                sub={isCh ? "x25519" : keyLabel}
                mono={isCh}
                size={v.pick(15.5, 12)}
              />
              <Wire
                key="w-cs"
                from={{ x: toServer ? v.pick(305, 136) : v.pick(655, 264), y: v.pick(104, 78) }}
                to={{ x: toServer ? v.pick(655, 264) : v.pick(305, 136), y: v.pick(104, 78) }}
                tone={wireTone}
                active={!isVerify}
                arrow={!isVerify}
              />
              <Pill
                key="pill-w-cs"
                x={v.pick(480, 200)}
                y={v.pick(66, 46)}
                tone={wireTone}
                size={v.pick(15, 12)}
                mono
                text={
                  isCh
                    ? "ClientHello"
                    : isSh
                      ? "ServerHello"
                      : isFlight
                        ? v.narrow
                          ? "EE..Fin"
                          : "EE + Cert + CV + Fin"
                        : isVerify
                          ? ko
                            ? "검증 중"
                            : "Verify"
                          : isReq
                            ? "Fin + GET"
                            : "200 OK"
                }
              />
              <Block
                key="b-srv"
                x={v.pick(770, 326)}
                y={v.pick(104, 78)}
                w={v.pick(220, 118)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isSh || isFlight ? "focus" : isRes ? "done" : "idle"}
                lift={isSh || isFlight || isRes}
                label={
                  ko ? (v.narrow ? "서버" : "서버 (nginx)") : v.narrow ? "Server" : "Server (nginx)"
                }
                sub="shop.example"
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-hs"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "TLS 1.3 핸드셰이크 진행" : "TLS 1.3 handshake progress"}
                tone={isReq || isRes ? "done" : isFlight ? "focus" : "active"}
                rows={rows}
              />

              <Pill
                key="pill-hs"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone={isReq || isRes ? "done" : "focus"}
                size={v.pick(15.5, 12)}
                text={
                  isReq || isRes
                    ? ko
                      ? v.narrow
                        ? `왕복 ${rttNum} 회 (1-RTT) -> 1391 / 409 B`
                        : `왕복 ${rttNum} 회 완료 (1-RTT) -> 핸드셰이크 1391 B / 409 B`
                      : v.narrow
                        ? `RTT ${rttNum} (1-RTT) -> 1391 / 409 B`
                        : `RTT ${rttNum} complete (1-RTT) -> handshake 1391 B / 409 B`
                    : ko
                      ? v.narrow
                        ? `키: ${keyLabel} | 왕복 0`
                        : `현재 보호 키: ${keyLabel} | 첫 요청 전 왕복 0`
                      : v.narrow
                        ? `Key: ${keyLabel} | RTT 0`
                        : `Active key: ${keyLabel} | RTT 0 before first HTTP request`
                }
              />
            </>
          );
        }

        const isCh1 = s.step === "ch1";
        const isHrr = s.step === "hrr";
        const isCh2 = s.step === "ch2";
        const isFlight = s.step === "flight";
        const isReq = s.step === "req";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "예상 그룹" : "Offered",
            value: isCh1 || isHrr ? "key_share: secp256r1" : "key_share: x25519",
            tone: isHrr ? "danger" : isCh2 ? "teal" : "active",
          },
          {
            name: ko ? "서버 요구" : "Server wants",
            value: "x25519 (RFC 9846 4.2.1)",
            tone: isHrr ? "focus" : undefined,
          },
          {
            name: ko ? "오간 메시지" : "Message",
            value: isCh1
              ? "ClientHello #1 (secp256r1)"
              : isHrr
                ? v.narrow
                  ? "HRR (ask x25519)"
                  : "HelloRetryRequest (ask x25519)"
                : isCh2
                  ? "ClientHello #2 (x25519)"
                  : isFlight
                    ? v.narrow
                      ? "SH + EE + Cert + CV + Fin"
                      : "ServerHello + EE + Cert + CV + Fin"
                    : "Client Finished + HTTP GET",
            tone: isHrr ? "danger" : isReq ? "done" : undefined,
          },
          {
            name: ko ? "누적 왕복" : "Round trips",
            value: isCh1
              ? "0 RTT"
              : isHrr || isCh2
                ? ko
                  ? "1 RTT (HRR 로 한 번 소모)"
                  : "1 RTT (spent on HRR)"
                : ko
                  ? "2 RTT (키 예측 실패 비용)"
                  : "2 RTT (cost of key guess miss)",
            tone: isReq ? "danger" : undefined,
            mono: isCh1,
          },
        ];

        const toServer = isCh1 || isCh2 || isReq;

        return (
          <>
            <Block
              key="b-cli-hrr"
              x={v.pick(190, 74)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isCh1 || isCh2 ? "active" : isReq ? "done" : "idle"}
              lift={isCh1 || isCh2 || isReq}
              label={ko ? "클라이언트" : "Client"}
              sub={isCh1 || isHrr ? "secp256r1" : "x25519"}
              mono
              size={v.pick(15.5, 12)}
            />
            <Wire
              key="w-hrr"
              from={{ x: toServer ? v.pick(305, 136) : v.pick(655, 264), y: v.pick(104, 78) }}
              to={{ x: toServer ? v.pick(655, 264) : v.pick(305, 136), y: v.pick(104, 78) }}
              tone={isHrr ? "danger" : isReq ? "done" : "active"}
              broken={isHrr}
              active
              arrow
            />
            <Pill
              key="pill-w-hrr"
              x={v.pick(480, 200)}
              y={v.pick(66, 46)}
              tone={isHrr ? "danger" : isReq ? "done" : "active"}
              size={v.pick(15, 12)}
              mono
              text={
                isCh1 ? "CH #1" : isHrr ? "HRR" : isCh2 ? "CH #2" : isFlight ? "SH..Fin" : "Fin+GET"
              }
            />
            <Block
              key="b-srv-hrr"
              x={v.pick(770, 326)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isHrr ? "danger" : isFlight ? "focus" : "idle"}
              lift={isHrr || isFlight}
              label={ko ? "서버" : "Server"}
              sub="x25519 only"
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-hrr"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "HelloRetryRequest 와 추가 왕복" : "HelloRetryRequest extra round trip"}
              tone={isHrr ? "danger" : isReq ? "done" : "active"}
              rows={rows}
            />

            <Pill
              key="pill-hrr"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone={isHrr || isReq ? "danger" : "focus"}
              size={v.pick(15.5, 12)}
              text={
                isReq
                  ? ko
                    ? v.narrow
                      ? "HRR 추가 -> 첫 요청까지 2-RTT"
                      : "예측 실패 -> HRR 추가 -> 첫 요청까지 2-RTT"
                    : v.narrow
                      ? "HRR added -> 2 RTT before GET"
                      : "Key guess miss -> HRR -> 2 RTT before first HTTP GET"
                  : ko
                    ? v.narrow
                      ? "key_share 불일치 -> 서버가 HRR"
                      : "key_share 가 맞지 않으면 서버가 HRR 로 재요청"
                    : v.narrow
                      ? "key_share miss -> server HRR"
                      : "When key_share misses, server asks again with HRR"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
