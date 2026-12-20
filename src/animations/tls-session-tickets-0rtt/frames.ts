// 세션 티켓, 0-RTT 와 X25519MLKEM768 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type TicketPqcState =
  | { mode: "resume"; step: "nst" | "ch-psk" | "skip-cert" | "dhe" | "done" }
  | { mode: "early-pqc"; step: "early" | "replay" | "nginx-off" | "pqc-key" | "pqc-size" };

export function describe(s: TicketPqcState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<TicketPqcState>[] {
  const ko = locale === "ko";

  const resume: readonly Frame<TicketPqcState>[] = [
    {
      state: { mode: "resume", step: "nst" },
      caption: ko
        ? "첫 연결 뒤 서버가 NewSessionTicket(298 B) 두 개를 보낸다."
        : "After the first handshake, the server issues two 298 B tickets.",
    },
    {
      state: { mode: "resume", step: "ch-psk" },
      caption: ko
        ? "다시 붙을 때 ClientHello(612 B) 가 pre_shared_key 로 티켓을 낸다."
        : "Reconnecting ClientHello (612 B) offers the ticket via pre_shared_key.",
    },
    {
      state: { mode: "resume", step: "skip-cert" },
      caption: ko
        ? "서버는 Certificate 와 CertificateVerify 를 빼고 267 B 만 보낸다."
        : "Server omits Certificate and CertificateVerify, sending just 267 B.",
    },
    {
      state: { mode: "resume", step: "dhe" },
      caption: ko
        ? "psk_dhe_ke 모드라 x25519 키 교환을 함께 해 전방 보안을 지킨다."
        : "With psk_dhe_ke, fresh x25519 exchange preserves forward secrecy.",
    },
    {
      state: { mode: "resume", step: "done" },
      caption: ko
        ? "s_client 는 Reused, TLSv1.3 을 찍고 바로 HTTP 요청을 보낸다."
        : "s_client reports Reused, TLSv1.3 and sends HTTP immediately.",
    },
  ];

  const earlyPqc: readonly Frame<TicketPqcState>[] = [
    {
      state: { mode: "early-pqc", step: "early" },
      caption: ko
        ? "0-RTT 는 재접속 ClientHello 에 첫 요청까지 붙여 보낸다."
        : "0-RTT attaches early HTTP data right onto the resuming ClientHello.",
    },
    {
      state: { mode: "early-pqc", step: "replay" },
      caption: ko
        ? "공격자가 0-RTT 패킷을 다시 보내도 막는 보장이 없고 전방 보안도 약하다."
        : "0-RTT lacks cross-connection replay protection and forward secrecy.",
    },
    {
      state: { mode: "early-pqc", step: "nginx-off" },
      caption: ko
        ? "그래서 상태를 바꾸는 요청엔 위험해 nginx 기본값 ssl_early_data 는 off 다."
        : "Unsafe for state-changing requests, so nginx sets ssl_early_data off.",
    },
    {
      state: { mode: "early-pqc", step: "pqc-key" },
      caption: ko
        ? "OpenSSL 3.5 는 x25519 와 ML-KEM-768 을 합친 그룹(4588)을 먼저 낸다."
        : "OpenSSL 3.5 defaults to hybrid X25519MLKEM768 (IANA group 4588).",
    },
    {
      state: { mode: "early-pqc", step: "pqc-size" },
      caption: ko
        ? "ClientHello 가 324 B 에서 1558 B 로 커지지만 핸드셰이크 왕복은 같다."
        : "ClientHello grows from 324 B to 1558 B, while round trips stay 1 RTT.",
    },
  ];

  return [
    {
      label: ko ? "티켓 재접속" : "Ticket resume",
      frames: resume,
    },
    {
      label: ko ? "0-RTT 와 PQC" : "0-RTT & PQC",
      frames: earlyPqc,
    },
  ];
}
