"use client";

// ping: Echo 와 Echo Reply 왕복 및 리눅스 핑 소켓 장면 (NET-010).
import {
  Block,
  Card,
  Device,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type IcmpPingState } from "./frames";

export function IcmpEchoAndPingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "ping 왕복과 리눅스 핑 소켓" : "ping round trip and Linux ping sockets"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: IcmpPingState, v) => {
        if (s.mode === "rtt") {
          const a: Point = v.pick({ x: 135, y: 114 }, { x: 52, y: 66 });
          const r1: Point = v.pick({ x: 365, y: 114 }, { x: 150, y: 66 });
          const r2: Point = v.pick({ x: 595, y: 114 }, { x: 250, y: 66 });
          const b: Point = v.pick({ x: 825, y: 114 }, { x: 348, y: 66 });
          const dsz = v.pick(62, 38);
          const off = v.pick(40, 24);

          const isSend = s.step === "send";
          const isHop = s.step === "hop";
          const isReply = s.step === "reply";
          const isBack = s.step === "back";
          const isDone = s.step === "done";
          const returning = isReply || isBack || isDone;

          const rows: readonly CardRow[] = [
            {
              name: "IP",
              value: isSend
                ? "10.0.1.10 -> 10.0.3.10 · TTL 64 · DF=1"
                : isHop
                  ? "10.0.1.10 -> 10.0.3.10 · TTL 64->62"
                  : isReply
                    ? "10.0.3.10 -> 10.0.1.10 · TTL 64 · DF=0"
                    : "10.0.3.10 -> 10.0.1.10 · TTL 64->62",
              tone: isReply || isDone ? "done" : "active",
            },
            {
              name: "ICMP",
              value: returning ? "Type 0/0 · csum 0x68e5 (+0x0800)" : "Type 8/0 · csum 0x60e5",
              tone: isReply ? "focus" : isDone ? "done" : "active",
            },
            {
              name: ko ? "유지" : "Kept",
              value: isDone
                ? "64B from 10.0.3.10: seq=1 ttl=62"
                : "ID 28200 (0x6e28) · seq 1 · data 56 B",
              tone: isDone ? "done" : "teal",
            },
          ];

          return (
            <>
              <Wire
                key="w-a-r1"
                from={returning ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
                to={returning ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
                tone={isDone || isBack ? "done" : isSend || isHop ? "active" : "idle"}
                active={isSend || isHop || isBack || isDone}
                arrow={isSend || isHop || isBack || isDone}
              />
              <Wire
                key="w-r1-r2"
                from={returning ? { x: r2.x - off, y: r2.y } : { x: r1.x + off, y: r1.y }}
                to={returning ? { x: r1.x + off, y: r1.y } : { x: r2.x - off, y: r2.y }}
                tone={isDone || isBack ? "done" : isHop ? "active" : "idle"}
                active={isHop || isBack || isDone}
                arrow={isHop || isBack || isDone}
              />
              <Wire
                key="w-r2-b"
                from={returning ? { x: b.x - off, y: b.y } : { x: r2.x + off, y: r2.y }}
                to={returning ? { x: r2.x + off, y: r2.y } : { x: b.x - off, y: b.y }}
                tone={isReply || isBack || isDone ? "done" : isHop ? "active" : "idle"}
                active={isHop || isReply || isBack || isDone}
                arrow={isHop || isReply || isBack || isDone}
              />

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label="A (.1.10)"
                labelSize={v.pick(16, 12)}
                tone={isDone ? "done" : isSend ? "active" : "idle"}
                lift={isSend || isDone}
              />
              <Device
                key="dev-r1"
                kind="router"
                x={r1.x}
                y={r1.y}
                size={dsz}
                label="R1"
                labelSize={v.pick(16, 12)}
                tone={isHop ? "active" : isBack ? "done" : "teal"}
              />
              <Device
                key="dev-r2"
                kind="router"
                x={r2.x}
                y={r2.y}
                size={dsz}
                label="R2"
                labelSize={v.pick(16, 12)}
                tone={isHop ? "active" : isBack ? "done" : "teal"}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (.3.10)"
                labelSize={v.pick(16, 12)}
                tone={isReply ? "done" : isHop ? "active" : "teal"}
                lift={isReply}
              />

              <Block
                key="pkt-ping"
                x={v.narrow ? 200 : isSend ? 250 : isHop ? 595 : isReply ? 710 : isBack ? 480 : 250}
                y={v.pick(228, 152)}
                w={v.pick(336, 300)}
                h={v.pick(54, 42)}
                depth={v.pick(7, 4)}
                tone={isReply ? "focus" : isBack || isDone ? "done" : "active"}
                lift
                label={
                  isSend
                    ? "Echo Request (8, 0)"
                    : isHop
                      ? "TTL 64 -> 63 -> 62"
                      : isReply
                        ? "Echo Reply (0, 0)"
                        : isBack
                          ? "Reply TTL 64 -> 62"
                          : ko
                            ? "RTT 계산 완료 (ttl=62)"
                            : "RTT computed (ttl=62)"
                }
                sub={
                  isSend
                    ? "ID 28200 · seq 1 · DF=1 · 84 B"
                    : isHop
                      ? "csum 0x60e5 · data 56 B"
                      : isReply
                        ? "csum 0x68e5 (+0x0800) · DF=0"
                        : isBack
                          ? "ID 28200 · seq 1 · data 56 B"
                          : "10.0.3.10 -> 10.0.1.10 (84 B)"
                }
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-ping"
                x={v.pick(480, 200)}
                y={v.pick(384, 318)}
                w={v.pick(720, 356)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "Echo 요청과 응답 비교 (84바이트)" : "Echo Request vs Reply (84 bytes)"}
                rows={rows}
              />
            </>
          );
        }

        // Ping socket & identifier demux
        const p1: Point = v.pick({ x: 170, y: 92 }, { x: 66, y: 58 });
        const p2: Point = v.pick({ x: 170, y: 224 }, { x: 66, y: 164 });
        const kern: Point = v.pick({ x: 480, y: 158 }, { x: 200, y: 112 });
        const srv: Point = v.pick({ x: 790, y: 158 }, { x: 332, y: 112 });
        const dsz = v.pick(62, 38);
        const off = v.pick(42, 24);

        const isOpen = s.step === "p-open";
        const isAlloc = s.step === "p-alloc";
        const isSend = s.step === "p-send";
        const isDemux = s.step === "p-demux";

        const rows: readonly CardRow[] = [
          {
            name: "ping #1",
            value: isOpen
              ? ko
                ? "핑 소켓 생성 (root 불필요)"
                : "Opens ping socket (no root)"
              : isDemux
                ? "Echo Reply ID=28201 -> ping #1"
                : "/proc/net/icmp port 0x6E29 (ID=28201)",
            tone: isDemux ? "done" : isAlloc || isSend ? "active" : undefined,
          },
          {
            name: "ping #2",
            value: isOpen
              ? ko
                ? "핑 소켓 생성 (ping_group_range)"
                : "Opens ping socket (ping_group_range)"
              : isDemux
                ? "Echo Reply ID=28202 -> ping #2"
                : "/proc/net/icmp port 0x6E2A (ID=28202)",
            tone: isDemux ? "done" : isAlloc || isSend ? "focus" : undefined,
          },
        ];

        return (
          <>
            <Wire
              key="w-p1-k"
              from={isDemux ? { x: kern.x - off, y: kern.y - 10 } : { x: p1.x + off, y: p1.y }}
              to={isDemux ? { x: p1.x + off, y: p1.y } : { x: kern.x - off, y: kern.y - 10 }}
              tone={isDemux ? "done" : "active"}
              active={!isOpen}
              arrow={!isOpen}
            />
            <Wire
              key="w-p2-k"
              from={isDemux ? { x: kern.x - off, y: kern.y + 10 } : { x: p2.x + off, y: p2.y }}
              to={isDemux ? { x: p2.x + off, y: p2.y } : { x: kern.x - off, y: kern.y + 10 }}
              tone={isDemux ? "done" : "focus"}
              active={!isOpen}
              arrow={!isOpen}
            />
            <Wire
              key="w-k-s"
              from={isDemux ? { x: srv.x - off, y: srv.y } : { x: kern.x + off, y: kern.y }}
              to={isDemux ? { x: kern.x + off, y: kern.y } : { x: srv.x - off, y: srv.y }}
              tone={isDemux ? "done" : isSend ? "active" : "idle"}
              active={isSend || isDemux}
              arrow={isSend || isDemux}
            />

            <Device
              key="dev-p1"
              kind="terminal"
              x={p1.x}
              y={p1.y}
              size={dsz}
              label="ping #1"
              labelSize={v.pick(16, 12)}
              tone={isDemux ? "done" : "active"}
              lift={isOpen || isDemux}
            />
            <Device
              key="dev-p2"
              kind="terminal"
              x={p2.x}
              y={p2.y}
              size={dsz}
              label="ping #2"
              labelSize={v.pick(16, 12)}
              tone={isDemux ? "done" : "focus"}
              lift={isOpen || isDemux}
            />
            <Device
              key="dev-kern"
              kind="gear"
              x={kern.x}
              y={kern.y}
              size={dsz}
              label={ko ? "커널 ping.c" : "Kernel ping.c"}
              labelSize={v.pick(16, 12)}
              tone={isAlloc ? "focus" : isDemux ? "done" : "teal"}
              lift={isAlloc || isDemux}
            />
            <Device
              key="dev-srv"
              kind="server"
              x={srv.x}
              y={srv.y}
              size={dsz}
              label="B (.3.10)"
              labelSize={v.pick(16, 12)}
              tone={isSend || isDemux ? "done" : "idle"}
              lift={isSend}
            />

            <Block
              key="pkt-sock"
              x={v.pick(624, 200)}
              y={v.pick(274, 246)}
              w={v.pick(328, 308)}
              h={v.pick(52, 42)}
              depth={v.pick(7, 4)}
              tone={isDemux ? "done" : isAlloc ? "focus" : "active"}
              lift
              label={
                isOpen
                  ? "SOCK_DGRAM + IPPROTO_ICMP"
                  : isAlloc
                    ? ko
                      ? "커널이 ID 28201, 28202 배정"
                      : "Kernel picks ID 28201, 28202"
                    : isSend
                      ? "Echo ID=28201 / ID=28202"
                      : ko
                        ? "식별자로 각 ping 에 분리 전달"
                        : "Demux reply by Echo ID"
              }
              sub={
                isOpen
                  ? "ping_group_range = 0 2147483647"
                  : isAlloc
                    ? ko
                      ? "원시 소켓 PID 규칙과 다름"
                      : "Overrides user PID field"
                    : isSend
                      ? ko
                        ? "포트 없는 ICMP 의 세션 번호"
                        : "Session key for portless ICMP"
                      : "/proc/net/raw empty"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-sock"
              x={v.pick(480, 200)}
              y={v.pick(406, 358)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "리눅스 핑 소켓과 식별자 배정" : "Linux ping socket ID assignment"}
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
