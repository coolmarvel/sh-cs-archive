"use client";

// 세션 티켓, 0-RTT 와 X25519MLKEM768 장면 (NET-011).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type TicketPqcState } from "./frames";

export function TlsSessionTickets0rttScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "세션 티켓 재접속, 0-RTT 와 하이브리드 키" : "Ticket resumption, 0-RTT and PQC"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: TicketPqcState, v) => {
        if (s.mode === "resume") {
          const isNst = s.step === "nst";
          const isCh = s.step === "ch-psk";
          const isSkip = s.step === "skip-cert";
          const isDhe = s.step === "dhe";
          const isDone = s.step === "done";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "티켓 발급" : "Ticket",
              value: v.narrow
                ? "NST 298 B x2 (5m)"
                : "NewSessionTicket 298 B x2 (RFC 9846 4.7.1, 300s)",
              tone: isNst ? "active" : undefined,
            },
            {
              name: ko ? "ClientHello" : "ClientHello",
              value: isNst
                ? ko
                  ? "324 B (첫 연결)"
                  : "324 B (1st conn)"
                : ko
                  ? v.narrow
                    ? "612 B (+PSK 299 B)"
                    : "612 B (pre_shared_key 확장 299 B 포함)"
                  : v.narrow
                    ? "612 B (+PSK 299 B)"
                    : "612 B (carries 299 B pre_shared_key ext)",
              tone: isCh ? "focus" : undefined,
              mono: !ko,
            },
            {
              name: ko ? "서버 응답" : "Server flight",
              value:
                isSkip || isDhe || isDone
                  ? ko
                    ? v.narrow
                      ? "267 B (인증서 생략)"
                      : "267 B (1391 B 에서 축소, Cert/CV 생략)"
                    : v.narrow
                      ? "267 B (no Cert/CV)"
                      : "267 B (down from 1391 B, Cert + CV omitted)"
                  : ko
                    ? "1391 B (전체 핸드셰이크)"
                    : "1391 B (full handshake)",
              tone: isSkip ? "teal" : undefined,
              mono: !ko,
            },
            {
              name: ko ? "키 교환" : "Key mode",
              value:
                isDhe || isDone
                  ? ko
                    ? v.narrow
                      ? "psk_dhe_ke -> x25519 유지"
                      : "psk_dhe_ke -> 새 x25519 키 교환으로 전방 보안 유지"
                    : v.narrow
                      ? "psk_dhe_ke -> fresh x25519"
                      : "psk_dhe_ke -> fresh x25519 keeps forward secrecy"
                  : ko
                    ? "티켓 준비 중"
                    : "Preparing PSK ticket",
              tone: isDhe || isDone ? "done" : undefined,
              mono: false,
            },
          ];

          return (
            <>
              <Block
                key="b-c-res"
                x={v.pick(190, 74)}
                y={v.pick(104, 78)}
                w={v.pick(220, 118)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isCh || isDhe ? "active" : isDone ? "done" : "idle"}
                lift={isCh || isDone}
                label={ko ? "클라이언트" : "Client"}
                sub={isNst ? "Save NST" : "PSK + x25519"}
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-res"
                from={{
                  x: isNst || isSkip ? v.pick(655, 264) : v.pick(305, 136),
                  y: v.pick(104, 78),
                }}
                to={{
                  x: isNst || isSkip ? v.pick(305, 136) : v.pick(655, 264),
                  y: v.pick(104, 78),
                }}
                tone={isSkip || isDhe ? "teal" : isDone ? "done" : "active"}
                active
                arrow
              />
              <Pill
                key="pill-w-res"
                x={v.pick(480, 200)}
                y={v.pick(66, 46)}
                tone={isSkip || isDhe ? "teal" : isDone ? "done" : "active"}
                size={v.pick(15, 12)}
                mono
                text={
                  isNst
                    ? "NST 298 B"
                    : isCh
                      ? "CH 612 B"
                      : isSkip
                        ? "267 B"
                        : isDhe
                          ? "psk_dhe_ke"
                          : "Reused"
                }
              />
              <Block
                key="b-s-res"
                x={v.pick(770, 326)}
                y={v.pick(104, 78)}
                w={v.pick(220, 118)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isNst || isSkip ? "focus" : isDone ? "done" : "idle"}
                lift={isNst || isSkip}
                label="nginx"
                sub={isSkip || isDhe || isDone ? "No Cert!" : "tickets on"}
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-res"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "세션 티켓 재접속 비교" : "Session ticket resumption"}
                tone={isDone ? "done" : isSkip || isDhe ? "teal" : "active"}
                rows={rows}
              />

              <Pill
                key="pill-res"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone={isDone ? "done" : "teal"}
                size={v.pick(15.5, 12)}
                text={
                  ko
                    ? v.narrow
                      ? "서버 핸드셰이크 1391 B -> 267 B 축소"
                      : "인증서 생략으로 서버 핸드셰이크 1391 B -> 267 B (psk_dhe_ke 유지)"
                    : v.narrow
                      ? "Server flight 1391 B -> 267 B"
                      : "Skipping certs shrinks server flight 1391 B -> 267 B (psk_dhe_ke)"
                }
              />
            </>
          );
        }

        const isEarly = s.step === "early";
        const isReplay = s.step === "replay";
        const isOff = s.step === "nginx-off";
        const isPqc = s.step === "pqc-key";
        const isSize = s.step === "pqc-size";
        const pqcPhase = isPqc || isSize;

        const rows: readonly CardRow[] = pqcPhase
          ? [
              {
                name: ko ? "하이브리드" : "Hybrid group",
                value: "X25519MLKEM768 (IANA 4588)",
                tone: isPqc ? "teal" : "done",
              },
              {
                name: ko ? "구성 방식" : "Combined",
                value: v.narrow
                  ? "x25519 + ML-KEM-768"
                  : "Classical X25519 + NIST ML-KEM-768 (OpenSSL 3.5)",
                tone: isPqc ? "focus" : undefined,
              },
              {
                name: "ClientHello",
                value: v.narrow
                  ? "324 B -> 1558 B"
                  : "324 B (OpenSSL 3.0) -> 1558 B (OpenSSL 3.5 curl)",
                tone: isSize ? "active" : undefined,
              },
              {
                name: ko ? "왕복 횟수" : "Round trips",
                value: ko
                  ? "1-RTT 그대로 (순서 변화 없음)"
                  : "Still 1-RTT (handshake order unchanged)",
                tone: isSize ? "done" : undefined,
                mono: false,
              },
            ]
          : [
              {
                name: ko ? "전송 내용" : "Sent data",
                value: v.narrow ? "CH + 0-RTT early_data" : "ClientHello + 0-RTT early_data (POST)",
                tone: isEarly ? "active" : undefined,
              },
              {
                name: ko ? "전방 보안" : "Forward sec.",
                value: ko
                  ? v.narrow
                    ? "PSK 단독 암호화 -> 보장 약함"
                    : "PSK 키 단독 암호화 -> 클라이언트 전방 보안 보장 없음"
                  : v.narrow
                    ? "PSK-only -> weak FS guarantee"
                    : "PSK-only encryption -> no client-side FS guarantee",
                tone: isReplay ? "danger" : undefined,
                mono: false,
              },
              {
                name: ko ? "되풀이 공격" : "Replay risk",
                value: ko
                  ? v.narrow
                    ? "연결 간 재전송 차단 보장 없음"
                    : "공격자가 0-RTT 패킷을 다시 보낼 수 있음 (RFC 9846 2.3)"
                  : v.narrow
                    ? "No cross-conn replay protection"
                    : "Attacker can replay early flight across connections",
                tone: isReplay ? "danger" : undefined,
                mono: false,
              },
              {
                name: ko ? "서버 기본값" : "nginx default",
                value: v.narrow ? "ssl_early_data off" : "ssl_early_data off (Early data not sent)",
                tone: isOff ? "focus" : undefined,
              },
            ];

        return (
          <>
            <Block
              key="b-c-ep"
              x={v.pick(190, 74)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={pqcPhase ? "teal" : isReplay ? "danger" : "active"}
              lift
              label={pqcPhase ? "OpenSSL 3.5" : ko ? "클라이언트" : "Client"}
              sub={pqcPhase ? "CH 1558 B" : "0-RTT early"}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-ep"
              from={{ x: v.pick(305, 136), y: v.pick(104, 78) }}
              to={{ x: v.pick(655, 264), y: v.pick(104, 78) }}
              tone={pqcPhase ? "teal" : isReplay ? "danger" : "active"}
              broken={isReplay}
              active
              arrow
            />
            <Pill
              key="pill-w-ep"
              x={v.pick(480, 200)}
              y={v.pick(66, 46)}
              tone={pqcPhase ? "teal" : isReplay ? "danger" : "active"}
              size={v.pick(15, 12)}
              mono
              text={
                isEarly
                  ? "CH+early"
                  : isReplay
                    ? "Replay x2"
                    : isOff
                      ? "early off"
                      : isPqc
                        ? "ID 4588"
                        : "1558 B"
              }
            />
            <Block
              key="b-s-ep"
              x={v.pick(770, 326)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={pqcPhase ? "done" : isOff ? "focus" : isReplay ? "danger" : "idle"}
              lift={isOff || pqcPhase}
              label="nginx"
              sub={pqcPhase ? "ML-KEM OK" : isOff ? "early off" : "POST x2?"}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-ep"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={
                pqcPhase
                  ? ko
                    ? "양자 내성 하이브리드: X25519MLKEM768"
                    : "Hybrid post-quantum: X25519MLKEM768"
                  : ko
                    ? "0-RTT 조기 데이터의 보안 한계 (RFC 9846 2.3절)"
                    : "0-RTT early data trade-offs (RFC 9846 sec 2.3)"
              }
              tone={pqcPhase ? "teal" : isReplay ? "danger" : "focus"}
              rows={rows}
            />

            <Pill
              key="pill-ep"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone={pqcPhase ? "teal" : "danger"}
              size={v.pick(15.5, 12)}
              text={
                pqcPhase
                  ? ko
                    ? v.narrow
                      ? "X25519MLKEM768(4588): 1558 B, 1-RTT"
                      : "X25519MLKEM768(4588): ClientHello 1558 B 로 커져도 1-RTT"
                    : v.narrow
                      ? "X25519MLKEM768 (4588): 1558 B, 1-RTT"
                      : "X25519MLKEM768 (4588): 1558 B ClientHello, still 1-RTT"
                  : ko
                    ? v.narrow
                      ? "0-RTT 는 상태 변경 요청 금지, 기본 off"
                      : "0-RTT 는 되풀이 위험으로 상태 변경 요청 금지 (nginx 기본 off)"
                    : v.narrow
                      ? "Avoid 0-RTT for writes; nginx off"
                      : "Avoid 0-RTT for non-idempotent requests (nginx default off)"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
