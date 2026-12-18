"use client";

// UDP 53, EDNS, TCP (NET-007): 512B 한도 초과 -> TC=1 -> TCP 2B 길이 재질의, 그리고 EDNS OPT 1232B.
import {
  Block,
  Device,
  Gauge,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type TransportState } from "./frames";

export function DnsUdpAndTcpScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "UDP 512바이트, TCP 재질의, EDNS" : "UDP 512 bytes, TCP retry, and EDNS"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: TransportState, v) => {
        const resPos: Point = v.pick({ x: 126, y: 146 }, { x: 76, y: 74 });
        const rootPos: Point = v.pick({ x: 834, y: 146 }, { x: 324, y: 74 });
        const dsz = v.pick(76, 46);
        const off = v.pick(50, 32);

        if (s.mode === "tcp") {
          const isQuery = s.step === "udp-query";
          const isOver = s.step === "overflow";
          const isTrunc = s.step === "truncated";
          const isRetry = s.step === "tcp-retry";
          const isFull = s.step === "tcp-full";
          const useTcp = isRetry || isFull;
          const replyDir = isTrunc || isFull;

          return (
            <>
              <Wire
                key="w-net"
                from={
                  replyDir
                    ? { x: rootPos.x - off, y: rootPos.y }
                    : { x: resPos.x + off, y: resPos.y }
                }
                to={
                  replyDir
                    ? { x: resPos.x + off, y: resPos.y }
                    : { x: rootPos.x - off, y: rootPos.y }
                }
                tone={isFull ? "done" : isTrunc ? "danger" : "active"}
                active={!isOver}
                arrow={!isOver}
              />

              <Pill
                key="proto"
                x={v.pick(480, 200)}
                y={v.pick(92, 140)}
                text={
                  useTcp
                    ? ko
                      ? "TCP 포트 53 (경계 없음 -> 2B 길이 부착)"
                      : "TCP port 53 (2-byte length prefix)"
                    : ko
                      ? "UDP 포트 53 (기본 한도 512B)"
                      : "UDP port 53 (512-byte limit)"
                }
                tone={isFull ? "done" : isTrunc ? "danger" : "active"}
                size={v.pick(17, 12.5)}
              />

              <Device
                key="dev-res"
                kind="router"
                x={resPos.x}
                y={resPos.y}
                size={dsz}
                label={ko ? "재귀 리졸버" : "Resolver"}
                labelSize={v.pick(17, 13)}
                tone={isFull ? "done" : isRetry || isQuery ? "active" : "teal"}
                lift={isQuery || isRetry || isFull}
              />
              <Device
                key="dev-root"
                kind="server"
                x={rootPos.x}
                y={rootPos.y}
                size={dsz}
                label={
                  v.narrow ? (ko ? "루트" : "Root") : ko ? "루트 · 198.41.0.4" : "Root · 198.41.0.4"
                }
                labelSize={v.pick(16, 13)}
                tone={isOver || isTrunc ? "danger" : isFull ? "done" : "violet"}
                lift={isOver || isTrunc || isFull}
              />

              <Zone
                key="vessel"
                x={v.pick(480, 200)}
                y={v.pick(354, 308)}
                w={useTcp ? v.pick(624, 356) : v.pick(364, 252)}
                h={v.pick(224, 214)}
                label={
                  useTcp
                    ? ko
                      ? "TCP 53 메시지 프레임"
                      : "TCP 53 framed message"
                    : ko
                      ? "UDP 512B 그릇"
                      : "UDP 512B container"
                }
                tone={isFull ? "done" : isOver || isTrunc ? "danger" : "active"}
                on={isOver || isTrunc || isFull}
                size={v.pick(17, 13)}
              />

              {isQuery ? (
                <Block
                  key="msg-q"
                  x={v.pick(480, 200)}
                  y={v.pick(352, 302)}
                  w={v.pick(268, 216)}
                  h={v.pick(66, 54)}
                  depth={v.pick(8, 6)}
                  tone="active"
                  lift
                  label="www.example.com A"
                  sub={ko ? "질의 (EDNS 없음)" : "Query (no EDNS)"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={resPos}
                />
              ) : null}

              {isOver ? (
                <>
                  <Block
                    key="msg-over"
                    x={v.pick(480, 200)}
                    y={v.pick(344, 296)}
                    w={v.pick(548, 344)}
                    h={v.pick(68, 56)}
                    depth={v.pick(9, 6)}
                    tone="danger"
                    lift
                    label={
                      ko ? "840B 전체 응답 (NS 13 + 주소 26)" : "840B full reply (13 NS + 26 IPs)"
                    }
                    sub={ko ? "512바이트 그릇을 넘김" : "Exceeds 512-byte limit"}
                    mono
                    size={v.pick(18, 13.5)}
                    from={rootPos}
                  />
                  <Pill
                    key="over-pill"
                    x={v.pick(480, 200)}
                    y={v.pick(424, 376)}
                    text={ko ? "840B > 512B -> 잘라야 함" : "840B > 512B -> must truncate"}
                    tone="danger"
                    size={v.pick(16, 12.5)}
                  />
                </>
              ) : null}

              {isTrunc ? (
                <>
                  <Block
                    key="msg-trunc"
                    x={v.pick(480, 200)}
                    y={v.pick(344, 296)}
                    w={v.pick(320, 224)}
                    h={v.pick(68, 56)}
                    depth={v.pick(9, 6)}
                    tone="danger"
                    lift
                    label="493B · TC=1"
                    sub={ko ? "NS 13 + 주소 11 (잘림)" : "13 NS + 11 IPs (truncated)"}
                    mono
                    size={v.pick(18, 13.5)}
                    from={rootPos}
                  />
                  <Pill
                    key="trunc-pill"
                    x={v.pick(480, 200)}
                    y={v.pick(424, 376)}
                    text={ko ? "헤더 TC=1 켜짐" : "Header TC=1 set"}
                    tone="danger"
                    size={v.pick(16, 12.5)}
                  />
                </>
              ) : null}

              {isRetry ? (
                <>
                  <Block
                    key="len-q"
                    x={v.pick(298, 84)}
                    y={v.pick(352, 304)}
                    w={v.pick(124, 86)}
                    h={v.pick(66, 54)}
                    depth={v.pick(8, 5)}
                    tone="focus"
                    lift
                    label={ko ? "2B 길이" : "2B len"}
                    mono
                    size={v.pick(17, 13)}
                  />
                  <Block
                    key="tcp-q"
                    x={v.pick(554, 248)}
                    y={v.pick(352, 304)}
                    w={v.pick(356, 222)}
                    h={v.pick(66, 54)}
                    depth={v.pick(8, 5)}
                    tone="active"
                    lift
                    label="www.example.com A"
                    sub={ko ? "TCP 로 같은 질의 재전송" : "Same query retried on TCP"}
                    mono
                    size={v.pick(17, 13.5)}
                    from={resPos}
                  />
                </>
              ) : null}

              {isFull ? (
                <>
                  <Block
                    key="len-a"
                    x={v.pick(262, 74)}
                    y={v.pick(344, 298)}
                    w={v.pick(124, 76)}
                    h={v.pick(68, 56)}
                    depth={v.pick(8, 5)}
                    tone="focus"
                    label="840"
                    sub={ko ? "2B 길이" : "2B len"}
                    mono
                    size={v.pick(17, 13)}
                  />
                  <Block
                    key="tcp-a"
                    x={v.pick(548, 240)}
                    y={v.pick(344, 298)}
                    w={v.pick(416, 236)}
                    h={v.pick(68, 56)}
                    depth={v.pick(9, 5)}
                    tone="done"
                    lift
                    label={ko ? "840B 전체 응답 · TC=0" : "840B full reply · TC=0"}
                    sub={ko ? "NS 13 + 주소 26 온전히 도착" : "13 NS + 26 IPs intact"}
                    mono
                    size={v.pick(18, 13.5)}
                    from={rootPos}
                  />
                  <Pill
                    key="full-pill"
                    x={v.pick(480, 200)}
                    y={v.pick(426, 378)}
                    text={ko ? "잘림 없이 완료" : "Complete without truncation"}
                    tone="done"
                    size={v.pick(16, 12.5)}
                  />
                </>
              ) : null}
            </>
          );
        }

        // EDNS scenario
        const isEdnsQ = s.step === "edns-query";
        const isWiden = s.step === "widen";
        const isFits = s.step === "udp-fits";
        const isNoCache = s.step === "no-cache-opt";
        const wideVessel = !isEdnsQ;
        const replyDir = isFits || isNoCache;

        return (
          <>
            <Wire
              key="w-edns"
              from={
                replyDir ? { x: rootPos.x - off, y: rootPos.y } : { x: resPos.x + off, y: resPos.y }
              }
              to={
                replyDir ? { x: resPos.x + off, y: resPos.y } : { x: rootPos.x - off, y: rootPos.y }
              }
              tone={replyDir ? "done" : "active"}
              active={!isWiden}
              arrow={!isWiden}
            />

            <Pill
              key="edns-proto"
              x={v.pick(480, 200)}
              y={v.pick(92, 140)}
              text={
                wideVessel
                  ? ko
                    ? "UDP 53 + EDNS(0): 한도 1232B"
                    : "UDP 53 + EDNS(0): 1232B limit"
                  : ko
                    ? "UDP 53 질의에 OPT(TYPE 41) 추가"
                    : "UDP 53 query adds OPT (TYPE 41)"
              }
              tone={replyDir ? "done" : "focus"}
              size={v.pick(17, 12.5)}
            />

            <Device
              key="dev-res"
              kind="router"
              x={resPos.x}
              y={resPos.y}
              size={dsz}
              label={ko ? "재귀 리졸버" : "Resolver"}
              labelSize={v.pick(17, 13)}
              tone={replyDir ? "done" : "active"}
              lift={isEdnsQ || isNoCache}
            />
            <Device
              key="dev-root"
              kind="server"
              x={rootPos.x}
              y={rootPos.y}
              size={dsz}
              label={
                v.narrow ? (ko ? "루트" : "Root") : ko ? "루트 · 198.41.0.4" : "Root · 198.41.0.4"
              }
              labelSize={v.pick(16, 13)}
              tone={isFits ? "done" : isWiden ? "focus" : "violet"}
              lift={isWiden || isFits}
            />

            <Zone
              key="edns-vessel"
              x={v.pick(480, 200)}
              y={v.pick(354, 308)}
              w={wideVessel ? v.pick(624, 356) : v.pick(388, 280)}
              h={v.pick(224, 214)}
              label={
                wideVessel
                  ? ko
                    ? "EDNS UDP 1232B 그릇"
                    : "EDNS UDP 1232B container"
                  : ko
                    ? "기존 UDP 512B 그릇"
                    : "Classic UDP 512B container"
              }
              tone={replyDir ? "done" : "focus"}
              on={isWiden || isFits}
              size={v.pick(17, 13)}
            />

            {isEdnsQ ? (
              <Block
                key="edns-q"
                x={v.pick(480, 200)}
                y={v.pick(354, 304)}
                w={v.pick(324, 248)}
                h={v.pick(70, 56)}
                depth={v.pick(9, 6)}
                tone="focus"
                lift
                label="OPT · TYPE 41 · 1232B"
                sub={ko ? "Additional 구역에 실어 전송" : "Carried in Additional section"}
                mono
                size={v.pick(17, 13.5)}
                from={resPos}
              />
            ) : null}

            {isWiden ? (
              <Block
                key="edns-widen"
                x={v.pick(480, 200)}
                y={v.pick(354, 304)}
                w={v.pick(440, 316)}
                h={v.pick(68, 56)}
                depth={v.pick(9, 6)}
                tone="focus"
                lift
                label={ko ? "UDP 상한: 512B -> 1232B" : "UDP cap: 512B -> 1232B"}
                sub={ko ? "512 미만 값은 512 로 취급" : "Values below 512 count as 512"}
                mono
                size={v.pick(18, 13.5)}
              />
            ) : null}

            {isFits || isNoCache ? (
              <>
                <Block
                  key="edns-ans"
                  x={v.pick(480, 200)}
                  y={v.pick(326, 282)}
                  w={v.pick(480, 324)}
                  h={v.pick(66, 54)}
                  depth={v.pick(9, 6)}
                  tone="done"
                  lift={isFits}
                  label={ko ? "840B 전체 응답 · TC=0" : "840B full reply · TC=0"}
                  sub={ko ? "NS 13 + 주소 26 + OPT" : "13 NS + 26 IPs + OPT"}
                  mono
                  size={v.pick(18, 13.5)}
                  from={rootPos}
                />
                {isFits ? (
                  <Gauge
                    key="edns-gauge"
                    x={v.pick(480, 200)}
                    y={v.pick(422, 376)}
                    w={v.pick(440, 300)}
                    h={v.pick(20, 16)}
                    value={840 / 1232}
                    tone="done"
                    label={
                      ko
                        ? "840 / 1232바이트 (UDP 한 통으로 충분)"
                        : "840 / 1232 bytes (fits in 1 UDP)"
                    }
                    size={v.pick(16, 12.5)}
                  />
                ) : (
                  <Pill
                    key="opt-nocache"
                    x={v.pick(480, 200)}
                    y={v.pick(420, 374)}
                    text={ko ? "OPT 는 캐시하지 않고 버림" : "OPT is never cached"}
                    tone="teal"
                    size={v.pick(17, 12.5)}
                  />
                )}
              </>
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
