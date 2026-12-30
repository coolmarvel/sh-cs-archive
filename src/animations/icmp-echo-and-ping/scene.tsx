"use client";

// ping: Echo 와 Echo Reply 왕복 및 리눅스 핑 소켓 장면 (NET-010).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type IcmpPingState } from "./frames";

export default scene(
  { ko: "ping 왕복과 리눅스 핑 소켓", en: "ping round trip and Linux ping sockets" },
  { scenarios, describe },
  (s: IcmpPingState, v, ko) => {
    if (s.mode === "rtt") {
      const isSend = s.step === "send";
      const isHop = s.step === "hop";
      const isReply = s.step === "reply";
      const isBack = s.step === "back";
      const isDone = s.step === "done";
      const returning = isReply || isBack || isDone;
      const way = (near: string, far: string) =>
        returning ? { from: far, to: near } : { from: near, to: far };

      const rows: readonly CardRow[] = [
        {
          name: "IP",
          value: isSend
            ? "10.0.1.10 -> 10.0.3.10, TTL 64, DF=1"
            : isHop
              ? "10.0.1.10 -> 10.0.3.10, TTL 64->62"
              : isReply
                ? "10.0.3.10 -> 10.0.1.10, TTL 64, DF=0"
                : "10.0.3.10 -> 10.0.1.10, TTL 64->62",
          tone: isReply || isDone ? "done" : "active",
        },
        {
          name: "ICMP",
          value: returning ? "Type 0/0, csum 0x68e5 (+0x0800)" : "Type 8/0, csum 0x60e5",
          tone: isReply ? "focus" : isDone ? "done" : "active",
        },
        {
          name: ko ? "유지" : "Kept",
          value: isDone
            ? "64B from 10.0.3.10: seq=1 ttl=62"
            : "ID 28200 (0x6e28), seq 1, data 56 B",
          tone: isDone ? "done" : "teal",
        },
      ];
      const parcel = {
        send: { label: "Echo Request (8, 0)", sub: "ID 28200, seq 1, DF=1, 84 B" },
        hop: { label: "TTL 64 -> 63 -> 62", sub: "csum 0x60e5, data 56 B" },
        reply: { label: "Echo Reply (0, 0)", sub: "csum 0x68e5 (+0x0800), DF=0" },
        back: { label: "Reply TTL 64 -> 62", sub: "ID 28200, seq 1, data 56 B" },
        done: {
          label: ko ? "RTT 계산 완료 (ttl=62)" : "RTT computed (ttl=62)",
          sub: "10.0.3.10 -> 10.0.1.10 (84 B)",
        },
      }[s.step as "send" | "hop" | "reply" | "back" | "done"];

      return (
        <Lineup
          items={[
            {
              id: "a",
              kind: "pc",
              label: "A (.1.10)",
              tone: isDone ? "done" : isSend ? "active" : "idle",
              lift: isSend || isDone,
            },
            ...["r1", "r2"].map((id) => ({
              id,
              kind: "router" as const,
              label: id.toUpperCase(),
              tone: isHop ? ("active" as const) : isBack ? ("done" as const) : ("teal" as const),
            })),
            {
              id: "b",
              kind: "server",
              label: "B (.3.10)",
              tone: isReply ? "done" : isHop ? "active" : "teal",
              lift: isReply,
            },
          ]}
          roads={[
            {
              ...way("a", "r1"),
              tone: isReply ? "idle" : returning ? "done" : "active",
              active: !isReply,
            },
            {
              ...way("r1", "r2"),
              tone: isBack || isDone ? "done" : isHop ? "active" : "idle",
              active: isHop || isBack || isDone,
            },
            {
              ...way("r2", "b"),
              tone: returning ? "done" : isHop ? "active" : "idle",
              active: !isSend,
            },
          ]}
          parcel={{
            ...parcel,
            at: isHop ? "r2" : isReply ? ["r2", "b"] : isBack ? ["r1", "r2"] : ["a", "r1"],
            by: isSend ? "a" : "b",
            tone: isReply ? "focus" : returning ? "done" : "active",
          }}
          cards={[
            {
              id: "echo",
              title: ko ? "Echo 요청과 응답 비교 (84바이트)" : "Echo Request vs Reply (84 bytes)",
              rows,
            },
          ]}
        />
      );
    }

    // 핑 소켓: 커널이 식별자로 응답을 가른다
    const isOpen = s.step === "p-open";
    const isAlloc = s.step === "p-alloc";
    const isSend = s.step === "p-send";
    const isDemux = s.step === "p-demux";
    const way = (near: string, far: string) =>
      isDemux ? { from: far, to: near } : { from: near, to: far };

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
      <Lineup
        items={[
          [
            {
              id: "p1",
              kind: "terminal",
              label: "ping #1",
              tone: isDemux ? "done" : "active",
              lift: isOpen || isDemux,
            },
            {
              id: "p2",
              kind: "terminal",
              label: "ping #2",
              tone: isDemux ? "done" : "focus",
              lift: isOpen || isDemux,
            },
          ],
          {
            id: "kernel",
            kind: "gear",
            label: ko ? "커널 ping.c" : "Kernel ping.c",
            tone: isAlloc ? "focus" : isDemux ? "done" : "teal",
            lift: isAlloc || isDemux,
          },
          {
            id: "b",
            kind: "server",
            label: "B (.3.10)",
            tone: isSend || isDemux ? "done" : "idle",
            lift: isSend,
          },
        ]}
        roads={[
          { ...way("p1", "kernel"), tone: isDemux ? "done" : "active", active: !isOpen },
          { ...way("p2", "kernel"), tone: isDemux ? "done" : "focus", active: !isOpen },
          {
            ...way("kernel", "b"),
            tone: isDemux ? "done" : isSend ? "active" : "idle",
            active: isSend || isDemux,
          },
        ]}
        parcel={{
          at: ["kernel", "b"],
          tone: isDemux ? "done" : isAlloc ? "focus" : "active",
          label: isOpen
            ? "SOCK_DGRAM + IPPROTO_ICMP"
            : isAlloc
              ? ko
                ? "커널이 ID 28201, 28202 배정"
                : "Kernel picks ID 28201, 28202"
              : isSend
                ? "Echo ID=28201 / ID=28202"
                : ko
                  ? "식별자로 각 ping 에 분리 전달"
                  : "Demux reply by Echo ID",
          sub: isOpen
            ? "ping_group_range = 0 2147483647"
            : isAlloc
              ? ko
                ? "원시 소켓 PID 규칙과 다름"
                : "Overrides user PID field"
              : isSend
                ? ko
                  ? "포트 없는 ICMP 의 세션 번호"
                  : "Session key for portless ICMP"
                : "/proc/net/raw empty",
        }}
        cards={[
          {
            id: "sockets",
            title: ko ? "리눅스 핑 소켓과 식별자 배정" : "Linux ping socket ID assignment",
            rows,
          },
        ]}
      />
    );
  },
);
