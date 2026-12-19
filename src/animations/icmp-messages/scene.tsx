"use client";

// ICMP 메시지와 오류 규칙 장면 (NET-010).
import {
  Block,
  Card,
  Cross,
  Device,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type IcmpMsgState } from "./frames";

export function IcmpMessagesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "ICMP 오류 메시지 구조와 금지 규칙" : "ICMP error quoting and suppression rules"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: IcmpMsgState, v) => {
        if (s.mode === "error") {
          const a: Point = v.pick({ x: 135, y: 114 }, { x: 52, y: 66 });
          const r1: Point = v.pick({ x: 365, y: 114 }, { x: 150, y: 66 });
          const r2: Point = v.pick({ x: 595, y: 114 }, { x: 250, y: 66 });
          const b: Point = v.pick({ x: 825, y: 114 }, { x: 348, y: 66 });
          const dsz = v.pick(62, 38);
          const off = v.pick(40, 24);

          const isSend = s.step === "send";
          const isDrop = s.step === "drop";
          const isQuote = s.step === "quote";
          const isArr = s.step === "arrive";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "바깥 IP" : "Outer",
              value: isSend
                ? "10.0.1.10 -> 10.0.3.10 (TTL 2 -> 1)"
                : isDrop
                  ? ko
                    ? "R2 에서 버림 (TTL <= 1)"
                    : "Dropped at R2 (TTL <= 1)"
                  : isQuote
                    ? "10.0.2.2 -> 10.0.1.10 (TTL 64, 0xc0)"
                    : "10.0.2.2 -> 10.0.1.10 (TTL 63, 112 B)",
              tone: isDrop ? "danger" : isQuote ? "focus" : isArr ? "done" : "active",
            },
            {
              name: "ICMP",
              value: isSend
                ? "Echo (Type 8, Code 0) · 84 B"
                : "Time Exceeded (Type 11, Code 0) · 8 B",
              tone: isQuote ? "focus" : isArr ? "done" : undefined,
            },
            {
              name: ko ? "원본" : "Quote",
              value: isSend
                ? "-"
                : isDrop
                  ? ko
                    ? "원래 IP 헤더 + 데이터 앞 8B+ 준비"
                    : "Preparing IP header + >= 8 B data"
                  : ko
                    ? "원래 패킷 84B 그대로 (담긴 TTL = 1)"
                    : "Original 84 B unchanged (quoted TTL = 1)",
              tone: isQuote || isArr ? "teal" : undefined,
            },
          ];

          return (
            <>
              <Wire
                key="w-a-r1"
                from={isArr ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
                to={isArr ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
                tone={isArr ? "done" : isSend ? "active" : "idle"}
                active={isSend || isArr}
                arrow={isSend || isArr}
              />
              <Wire
                key="w-r1-r2"
                from={isQuote || isArr ? { x: r2.x - off, y: r2.y } : { x: r1.x + off, y: r1.y }}
                to={isQuote || isArr ? { x: r1.x + off, y: r1.y } : { x: r2.x - off, y: r2.y }}
                tone={isArr ? "done" : isQuote ? "focus" : isSend ? "active" : "idle"}
                active={isSend || isQuote || isArr}
                arrow={isSend || isQuote || isArr}
              />
              <Wire
                key="w-r2-b"
                from={{ x: r2.x + off, y: r2.y }}
                to={{ x: b.x - off, y: b.y }}
                tone="idle"
                dim
              />

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label="A (.1.10)"
                labelSize={v.pick(16, 12)}
                tone={isArr ? "done" : isSend ? "active" : "idle"}
                lift={isSend || isArr}
              />
              <Device
                key="dev-r1"
                kind="router"
                x={r1.x}
                y={r1.y}
                size={dsz}
                label="R1"
                labelSize={v.pick(16, 12)}
                tone={isSend ? "active" : "teal"}
              />
              <Device
                key="dev-r2"
                kind="router"
                x={r2.x}
                y={r2.y}
                size={dsz}
                label="R2 (.2.2)"
                labelSize={v.pick(16, 12)}
                tone={isDrop ? "danger" : isQuote ? "focus" : "teal"}
                lift={isDrop || isQuote}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (.3.10)"
                labelSize={v.pick(16, 12)}
                tone="idle"
                dim
              />

              {isDrop ? <Cross key="x-r2" x={r2.x} y={r2.y} r={v.pick(18, 12)} /> : null}

              <Block
                key="pkt-err"
                x={v.narrow ? 200 : isSend ? 480 : isDrop || isQuote ? 595 : 250}
                y={v.pick(228, 152)}
                w={v.pick(344, 304)}
                h={v.pick(54, 42)}
                depth={v.pick(7, 4)}
                tone={isDrop ? "danger" : isQuote ? "focus" : isArr ? "done" : "active"}
                lift
                label={
                  isSend
                    ? "Echo Request (TTL 2 -> 1)"
                    : isDrop
                      ? ko
                        ? "TTL 만료 -> 패킷 버림"
                        : "TTL expired -> drop"
                      : isQuote
                        ? "Time Exceeded (11, 0)"
                        : ko
                          ? "A 수신 (112B · TTL 63)"
                          : "A receives (112 B, TTL 63)"
                }
                sub={
                  isSend
                    ? "10.0.1.10 -> 10.0.3.10 · 84 B"
                    : isDrop
                      ? ko
                        ? "R2 에서 0 으로 내리지 않고 버림"
                        : "R2 drops at TTL 1"
                      : isQuote
                        ? "IP 20 + ICMP 8 + orig 84 (TTL 1)"
                        : ko
                          ? "담긴 원래 헤더로 소켓 매칭"
                          : "Quoted header identifies socket"
                }
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-err"
                x={v.pick(480, 200)}
                y={v.pick(384, 318)}
                w={v.pick(720, 356)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "Time Exceeded (112바이트) 해부" : "Inside Time Exceeded (112 bytes)"}
                rows={rows}
              />
            </>
          );
        }

        // MUST NOT send error rules
        const src: Point = v.pick({ x: 180, y: 118 }, { x: 74, y: 68 });
        const rtr: Point = v.pick({ x: 480, y: 118 }, { x: 200, y: 68 });
        const dst: Point = v.pick({ x: 780, y: 118 }, { x: 326, y: 68 });
        const dsz = v.pick(68, 42);
        const off = v.pick(44, 26);

        const isQuery = s.step === "query";
        const isErr = s.step === "err-on-err";
        const isBcast = s.step === "bcast";
        const isFrag = s.step === "frag";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "입력" : "Input",
            value: isQuery
              ? ko
                ? "유니캐스트 Echo (유형 8 · 질의)"
                : "Unicast Echo (Type 8, query)"
              : isErr
                ? ko
                  ? "ICMP 오류 메시지 (유형 3, 11 등)"
                  : "ICMP error message (Type 3, 11)"
                : isBcast
                  ? ko
                    ? "IP·링크 브로드캐스트, 멀티캐스트"
                    : "IP/link broadcast or multicast"
                  : ko
                    ? "둘째 이후 조각 · 비단일 출발지"
                    : "Non-initial fragment / bad src",
            tone: isQuery ? "done" : "danger",
          },
          {
            name: ko ? "회신" : "Reply",
            value: isQuery
              ? ko
                ? "허용: Time Exceeded 돌려보냄"
                : "Allowed: returns Time Exceeded"
              : ko
                ? "금지 (MUST NOT): 조용히 버림"
                : "MUST NOT send error: silent drop",
            tone: isQuery ? "done" : "danger",
          },
          {
            name: ko ? "까닭" : "Why",
            value: isQuery
              ? ko
                ? "질의는 오류가 아니므로 추적 가능"
                : "Queries are not error messages"
              : isErr
                ? ko
                  ? "오류에 대한 오류 무한 순환 방지"
                  : "Stops infinite error loops"
                : isBcast
                  ? ko
                    ? "모든 호스트 응답 시 브로드캐스트 폭풍"
                    : "Stops LAN broadcast storms"
                  : ko
                    ? "포트 없음 · 응답 돌려줄 대상 불명"
                    : "No port bytes / no single host",
            tone: "teal",
          },
        ];

        return (
          <>
            <Wire
              key="w-s-r"
              from={isQuery ? { x: rtr.x - off, y: rtr.y } : { x: src.x + off, y: src.y }}
              to={isQuery ? { x: src.x + off, y: src.y } : { x: rtr.x - off, y: rtr.y }}
              tone={isQuery ? "done" : "danger"}
              active
              arrow
              broken={!isQuery}
            />
            <Wire
              key="w-r-d"
              from={{ x: rtr.x + off, y: rtr.y }}
              to={{ x: dst.x - off, y: dst.y }}
              tone={isBcast ? "danger" : "idle"}
              active={isBcast}
              arrow={isBcast}
              dim={!isBcast}
            />

            <Device
              key="dev-src"
              kind="pc"
              x={src.x}
              y={src.y}
              size={dsz}
              label={ko ? "출발지" : "Source"}
              labelSize={v.pick(16.5, 12.5)}
              tone={isQuery ? "done" : "active"}
              lift={isQuery}
            />
            <Device
              key="dev-rtr"
              kind="router"
              x={rtr.x}
              y={rtr.y}
              size={dsz}
              label={ko ? "라우터 / 호스트" : "Router / Host"}
              labelSize={v.pick(16.5, 12.5)}
              tone={isQuery ? "done" : "danger"}
              lift
            />
            <Device
              key="dev-dst"
              kind="pc"
              x={dst.x}
              y={dst.y}
              size={dsz}
              label={isBcast ? (ko ? "망 전체" : "All hosts") : ko ? "목적지" : "Target"}
              labelSize={v.pick(16.5, 12.5)}
              tone={isBcast ? "danger" : "idle"}
              dim={!isBcast}
            />

            {!isQuery ? (
              <Cross key="x-noerr" x={v.pick(330, 137)} y={v.pick(118, 68)} r={v.pick(18, 12)} />
            ) : null}

            <Block
              key="pkt-forbid"
              x={v.pick(480, 200)}
              y={v.pick(234, 154)}
              w={v.pick(364, 312)}
              h={v.pick(54, 42)}
              depth={v.pick(7, 4)}
              tone={isQuery ? "done" : "danger"}
              lift
              label={
                isQuery
                  ? ko
                    ? "Echo (질의) -> Time Exceeded"
                    : "Echo (query) -> Time Exceeded"
                  : isErr
                    ? ko
                      ? "ICMP 오류 -> 오류 회신 금지"
                      : "ICMP error -> no error reply"
                    : isBcast
                      ? ko
                        ? "255.255.255.255 -> 회신 금지"
                        : "255.255.255.255 -> silent"
                      : ko
                        ? "조각(offset>0) / 0.0.0.0 -> 금지"
                        : "Frag (off>0) / 0.0.0.0 -> silent"
              }
              sub={
                isQuery
                  ? ko
                    ? "RFC 1122: 질의 메시지에는 오류 가능"
                    : "RFC 1122: queries may get errors"
                  : ko
                    ? "RFC 1122 3.2.2절 MUST NOT"
                    : "RFC 1122 sec 3.2.2 MUST NOT"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-forbid"
              x={v.pick(480, 200)}
              y={v.pick(386, 320)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "ICMP 오류 회신 금지 규칙 (RFC 1122)" : "When NOT to send ICMP errors"}
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
