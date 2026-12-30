"use client";

// IPv6 조각화 장면 (NET-012): 라우터 Packet Too Big 뒤 출발지 직접 분할(1232+228)과 IPv4 비교.
import { Cards, Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type V6FragState } from "./frames";

export default scene(
  {
    ko: "IPv6 조각화: 출발지 직접 분할과 IPv4 비교",
    en: "IPv6 fragmentation: source-only splitting vs IPv4",
  },
  { scenarios, describe },
  (s: V6FragState, v, ko) => {
    if (s.mode === "source") {
      const isSend = s.step === "v6-send";
      const isPtb = s.step === "v6-ptb";
      const isCache = s.step === "v6-cache";
      const isSplit = s.step === "v6-src-split";
      const isDir = s.step === "v6-dir";
      /** 조각이 끝까지 오가는 두 단계 */
      const through = isSplit || isDir;

      const rows: readonly CardRow[] = [
        {
          name: ko ? "경로" : "Route",
          value:
            isSend || isPtb
              ? ko
                ? "캐시 없음 (첫 링크 1500 가정)"
                : "No cache (assumes 1500)"
              : "mtu 1280 (expires 599sec, RFC 8201)",
          tone: isCache ? "focus" : isSplit || isDir ? "teal" : undefined,
        },
        {
          name: ko ? "조각" : "Frags",
          value: isSplit
            ? "NH 44, 0xad935ec6, 1232 + 228 B"
            : isDir
              ? "Reply: R2->B PTB -> B 1232 + 228"
              : isPtb
                ? "R1 -> A: Packet Too Big (mtu=1280)"
                : "1280 - 40 (IPv6) - 8 (Frag) = 1232",
          tone: isPtb ? "danger" : isSplit || isDir ? "done" : "active",
        },
      ];

      return (
        <Lineup
          items={[
            {
              id: "a",
              kind: "pc",
              label: "A (fd00:1)",
              tone: isCache ? "focus" : through ? "done" : "active",
              lift: isCache || isSplit,
            },
            {
              id: "r1",
              kind: "router",
              label: "R1",
              tone: isPtb ? "danger" : "teal",
              lift: isPtb,
              wrong: isPtb,
            },
            { id: "r2", kind: "router", label: "R2", tone: isDir ? "focus" : "teal", lift: isDir },
            {
              id: "b",
              kind: "server",
              label: "B (fd00:3)",
              tone: through ? "done" : "idle",
              lift: isDir,
            },
          ]}
          roads={[
            {
              ...(isPtb || isDir ? { from: "r1", to: "a" } : { from: "a", to: "r1" }),
              sign: { text: "1500" },
              tone: isPtb ? "danger" : through ? "done" : "active",
              active: !isCache,
            },
            {
              ...(isDir ? { from: "r2", to: "r1" } : { from: "r1", to: "r2" }),
              sign: { text: "MTU 1280", tone: "focus" },
              tone: through ? "done" : "idle",
              active: through,
              broken: isPtb,
            },
            {
              ...(isDir ? { from: "b", to: "r2" } : { from: "r2", to: "b" }),
              sign: { text: "1500" },
              tone: through ? "done" : "idle",
              active: through,
            },
          ]}
          parcel={{
            at: isPtb ? "r1" : through ? ["r1", "r2"] : ["a", "r1"],
            by: isPtb ? "r1" : isDir ? "b" : "a",
            tone: isPtb ? "danger" : isCache ? "focus" : through ? "done" : "active",
            label: isSend
              ? "ping -6 -M dont -s 1452 (1500 B)"
              : isPtb
                ? "Packet Too Big (Type 2, mtu=1280)"
                : isCache
                  ? "A cache: mtu 1280 (599sec)"
                  : isSplit
                    ? "A splits: frag 0|1232 + 1232|228"
                    : ko
                      ? "방향마다 따로: B 도 1232 + 228"
                      : "Per direction: B splits 1232 + 228",
            sub: isSend
              ? ko
                ? "-M dont 여도 IPv6 라우터는 안 쪼갬"
                : "IPv6 routers never split (-M dont)"
              : isPtb
                ? "RFC 8200 sec 4.5 (source-only)"
                : isCache
                  ? "ip -6 route get fd00:3::10"
                  : isSplit
                    ? "Next Header 44, 32b ID 0xad935ec6"
                    : "32b ID 0x0f14f6e2, 60 s reasm timer",
          }}
          cards={[
            {
              id: "source",
              title: ko ? "IPv6 출발지 조각화 실험 (MTU 1280)" : "IPv6 source fragmentation lab",
              rows,
            },
          ]}
        />
      );
    }

    // IPv4 vs IPv6 fragmentation comparison
    const isWho = s.step === "cmp-who";
    const isMtu = s.step === "cmp-mtu";
    const isHdr = s.step === "cmp-hdr";
    const isId = s.step === "cmp-id";

    const v4Rows: readonly CardRow[] = [
      {
        name: ko ? "분할" : "Split",
        value: ko ? "출발지 + 중간 라우터" : "Source + routers",
        tone: isWho ? "focus" : undefined,
      },
      {
        name: "MTU",
        value: ko ? "전달 68B, 수신 576B" : "Fwd 68 B, Rx 576 B",
        tone: isMtu ? "active" : undefined,
      },
      {
        name: ko ? "헤더" : "Hdr",
        value: ko ? "기본 20B 안에 항상 포함" : "Always in 20 B base",
        tone: isHdr ? "active" : undefined,
      },
      {
        name: "ID/DF",
        value: ko ? "16비트 ID, DF 깃발 있음" : "16-bit ID, has DF",
        tone: isId ? "active" : undefined,
      },
    ];

    const v6Rows: readonly CardRow[] = [
      {
        name: ko ? "분할" : "Split",
        value: ko ? "출발지 노드만 (라우터 금지)" : "Source only (no routers)",
        tone: isWho ? "done" : undefined,
      },
      {
        name: "MTU",
        value: ko ? "모든 링크 1280B 이상 필수" : "All links >= 1280 B",
        tone: isMtu ? "teal" : undefined,
      },
      {
        name: ko ? "헤더" : "Hdr",
        value: ko ? "8B 확장 헤더 (Next Header 44)" : "8 B ext hdr (NH 44)",
        tone: isHdr ? "teal" : undefined,
      },
      {
        name: "ID/DF",
        value: ko ? "32비트 ID, DF 없음 (M 깃발)" : "32-bit ID, no DF (M)",
        tone: isId ? "done" : undefined,
      },
    ];

    return (
      <Cards
        cards={[
          {
            id: "v4",
            title: "IPv4 (RFC 791)",
            rows: v4Rows,
            head: {
              label: "IPv4 (RFC 791)",
              sub: ko ? "라우터 분할 허용, 16비트 ID" : "Router split, 16-bit ID",
              tone: "active",
            },
          },
          {
            id: "v6",
            title: "IPv6 (RFC 8200)",
            rows: v6Rows,
            head: {
              label: "IPv6 (RFC 8200)",
              sub: ko ? "출발지만 분할, 32비트 ID" : "Source only, 32-bit ID",
              tone: "teal",
              lift: true,
            },
          },
        ]}
        tone={isMtu ? "danger" : isId ? "done" : "teal"}
        verdict={
          isMtu
            ? v.narrow
              ? ko
                ? "MTU 576 에는 IPv6 주소 불가"
                : "No IPv6 addr on MTU 576"
              : ko
                ? "리눅스는 MTU 576 링크에 IPv6 주소 할당 자체를 거절한다(Invalid argument)"
                : "Linux refuses to add an IPv6 address to an MTU 576 link (Invalid argument)"
            : isId
              ? v.narrow
                ? ko
                  ? "32비트 ID = 65,536배 공간"
                  : "32-bit ID = 65,536x space"
                : ko
                  ? "IPv6 는 라우터가 쪼개지 않아 모든 패킷이 늘 DF 인 셈이며 ID 는 32비트다"
                  : "IPv6 packets are effectively always DF, and 32-bit ID avoids fast wraparound"
              : v.narrow
                ? ko
                  ? "PMTUD 없으면 최대 1280 B"
                  : "Without PMTUD: max 1280 B"
                : ko
                  ? "RFC 8201: PMTUD 를 구현하지 않은 IPv6 노드는 최대 1280B 까지만 보내야 한다"
                  : "RFC 8201: IPv6 nodes without PMTUD must cap packets at 1280 bytes"
        }
      />
    );
  },
);
