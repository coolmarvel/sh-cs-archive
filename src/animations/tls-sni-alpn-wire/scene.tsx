"use client";

// SNI, ALPN 과 줄에서 보이는 것 장면 (NET-011).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type SniAlpnState } from "./frames";

export function TlsSniAlpnWireScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={ko ? "SNI, ALPN 선택과 중간 엿보기" : "SNI, ALPN choice and wire observer"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SniAlpnState, v) => {
        if (s.mode === "sni-ok") {
          const isCh = s.step === "ch";
          const isObs = s.step === "observer";
          const isPick = s.step === "pick";
          const isEe = s.step === "ee";
          const isHttp = s.step === "http";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "SNI (평문)" : "SNI (plain)",
              value: "shop.example (RFC 6066, no IP)",
              tone: isCh || isObs ? "focus" : undefined,
            },
            {
              name: ko ? "ALPN 협상" : "ALPN",
              value:
                isCh || isObs
                  ? v.narrow
                    ? "offer [h2, http/1.1]"
                    : "Client offer: [h2, http/1.1] (plaintext)"
                  : v.narrow
                    ? "chosen http/1.1 (enc)"
                    : "Chosen http/1.1 in encrypted EE (0 extra RTT)",
              tone: isPick || isEe ? "teal" : undefined,
            },
            {
              name: ko ? "감춰지는 것" : "Hidden",
              value:
                isEe || isHttp
                  ? ko
                    ? v.narrow
                      ? "인증서, 고른 ALPN, 경로, Host"
                      : "TLS 1.3 인증서, 고른 ALPN, HTTP 경로, Host, 본문"
                    : v.narrow
                      ? "Cert, chosen ALPN, path, Host"
                      : "TLS 1.3 cert, chosen ALPN, HTTP path, Host, body"
                  : ko
                    ? "아직 암호화 전"
                    : "Before encryption",
              tone: isEe || isHttp ? "done" : undefined,
              mono: false,
            },
            {
              name: ko ? "엿보는 쪽" : "Observer",
              value: isHttp
                ? ko
                  ? v.narrow
                    ? "SNI + 길이(83 B, 259 B)만 보임"
                    : "SNI, ALPN 목록, 레코드 길이(83 B, 259 B)만 읽음"
                  : v.narrow
                    ? "Only SNI + sizes (83 B, 259 B)"
                    : "Reads SNI, ALPN offer and sizes (83 B, 259 B)"
                : ko
                  ? "ClientHello 평문 확장만 읽음"
                  : "Reads plaintext ClientHello extensions",
              tone: isObs ? "danger" : undefined,
              mono: false,
            },
          ];

          return (
            <>
              <Block
                key="b-c-sni"
                x={v.pick(175, 64)}
                y={v.pick(104, 78)}
                w={v.pick(205, 100)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isCh ? "active" : isHttp ? "done" : "idle"}
                lift={isCh || isHttp}
                label={ko ? "클라이언트" : "Client"}
                sub="SNI + ALPN"
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-co"
                from={{ x: v.pick(282, 118), y: v.pick(104, 78) }}
                to={{ x: v.pick(372, 146), y: v.pick(104, 78) }}
                tone={isObs ? "danger" : isHttp ? "done" : "active"}
                active
                arrow
              />
              <Block
                key="b-obs"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(205, 100)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isObs ? "danger" : "idle"}
                lift={isObs}
                label={ko ? "엿보는 쪽" : "Observer"}
                sub={isHttp ? "83 B / 259 B" : "SNI plain"}
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-os"
                from={{ x: isEe ? v.pick(678, 282) : v.pick(588, 254), y: v.pick(104, 78) }}
                to={{ x: isEe ? v.pick(588, 254) : v.pick(678, 282), y: v.pick(104, 78) }}
                tone={isEe || isHttp ? "done" : isPick ? "teal" : "active"}
                active
                arrow
              />
              <Block
                key="b-s-sni"
                x={v.pick(785, 336)}
                y={v.pick(104, 78)}
                w={v.pick(205, 100)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isPick ? "teal" : isEe || isHttp ? "done" : "idle"}
                lift={isPick || isEe}
                label="nginx"
                sub={v.narrow ? "shop / blog" : "shop.ex / blog.ex"}
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-sni"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "SNI 와 ALPN, 줄에서 보이는 것" : "SNI, ALPN and wire visibility"}
                tone={isObs ? "danger" : isHttp ? "done" : "active"}
                rows={rows}
              />

              <Pill
                key="pill-sni"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone={isObs ? "danger" : isHttp ? "done" : "focus"}
                size={v.pick(15.5, 12)}
                text={
                  isHttp
                    ? ko
                      ? v.narrow
                        ? "Host, 경로 숨김 / SNI, 길이 노출"
                        : "HTTP Host 와 경로는 감춤 / SNI 와 레코드 길이는 노출"
                      : v.narrow
                        ? "Host & path hidden / SNI & size shown"
                        : "HTTP Host and path hidden / SNI and record sizes visible"
                    : ko
                      ? "SNI 는 HTTP Host 보다 먼저 핸드셰이크에서 전송"
                      : "SNI runs in the handshake before HTTP Host exists"
                }
              />
            </>
          );
        }

        const isConn = s.step === "connect";
        const isDef = s.step === "default";
        const isMis = s.step === "mismatch";
        const isAlert = s.step === "alert";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "접속 목표" : "Target",
            value: "https://api.shop.example/hello.txt",
            tone: isConn ? "active" : undefined,
          },
          {
            name: ko ? "nginx 선택" : "nginx pick",
            value: isConn
              ? "-"
              : ko
                ? v.narrow
                  ? "기본 서버 인증서 (shop.example)"
                  : "server_name 불일치 -> default_server (shop.example)"
                : v.narrow
                  ? "default_server (shop.example)"
                  : "No matching server_name -> default_server cert",
            tone: isDef ? "focus" : undefined,
            mono: false,
          },
          {
            name: ko ? "SAN 비교" : "SAN check",
            value:
              isMis || isAlert
                ? v.narrow
                  ? "shop.ex != api.shop.ex"
                  : "SAN [shop.example, www...] != api.shop.example"
                : "-",
            tone: isMis || isAlert ? "danger" : undefined,
          },
          {
            name: ko ? "클라이언트" : "Client",
            value: isAlert
              ? v.narrow
                ? "bad_certificate(42) / curl 60"
                : "Alert bad_certificate(42) -> close (curl exit 60)"
              : isMis
                ? ko
                  ? "이름 불일치 감지 -> 연결 거절 준비"
                  : "Name mismatch detected -> aborting"
                : ko
                  ? "인증서 대기 중"
                  : "Waiting for certificate",
            tone: isMis || isAlert ? "danger" : undefined,
            mono: isAlert,
          },
        ];

        return (
          <>
            <Block
              key="b-c-mis"
              x={v.pick(190, 74)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isMis || isAlert ? "danger" : "active"}
              lift={isConn || isAlert}
              label={ko ? "클라이언트" : "Client"}
              sub={v.narrow ? "api.shop" : "api.shop.example"}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-mis"
              from={{ x: isDef ? v.pick(655, 264) : v.pick(305, 136), y: v.pick(104, 78) }}
              to={{ x: isDef ? v.pick(305, 136) : v.pick(655, 264), y: v.pick(104, 78) }}
              tone={isMis || isAlert ? "danger" : "active"}
              broken={isAlert}
              active={!isMis}
              arrow={!isMis}
            />
            <Pill
              key="pill-w-mis"
              x={v.pick(480, 200)}
              y={v.pick(66, 46)}
              tone={isMis || isAlert ? "danger" : "active"}
              size={v.pick(15, 12)}
              mono={!isMis}
              text={
                isConn
                  ? "SNI api"
                  : isDef
                    ? "default cert"
                    : isMis
                      ? ko
                        ? "SAN 검사"
                        : "Check SAN"
                      : "Alert 42"
              }
            />
            <Block
              key="b-s-mis"
              x={v.pick(770, 326)}
              y={v.pick(104, 78)}
              w={v.pick(220, 118)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isDef ? "focus" : "idle"}
              lift={isDef}
              label="nginx"
              sub="default_server"
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-mis"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "SNI 불일치와 기본 서버 인증서" : "SNI mismatch and default server cert"}
              tone={isMis || isAlert ? "danger" : "active"}
              rows={rows}
            />

            <Pill
              key="pill-mis"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone="danger"
              size={v.pick(15.5, 12)}
              text={
                ko
                  ? v.narrow
                    ? "맞는 사이트 없음 -> 기본 인증서 -> 이름 실패"
                    : "SNI 누락 또는 불일치 -> nginx 기본 인증서 -> bad_certificate(42)"
                  : v.narrow
                    ? "No match -> default cert -> name fail"
                    : "Missing or unmatched SNI -> default cert -> bad_certificate(42)"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
