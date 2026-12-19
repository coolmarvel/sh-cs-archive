"use client";

// IPv6 조각화 장면 (NET-012): 라우터 Packet Too Big 뒤 출발지 직접 분할(1232+228)과 IPv4 비교.
import {
  Block,
  Card,
  Cross,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type V6FragState } from "./frames";

export function Ipv6FragmentationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "IPv6 조각화: 출발지 직접 분할과 IPv4 비교"
          : "IPv6 fragmentation: source-only splitting vs IPv4"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: V6FragState, v) => {
        if (s.mode === "source") {
          const a: Point = v.pick({ x: 135, y: 112 }, { x: 52, y: 94 });
          const r1: Point = v.pick({ x: 365, y: 112 }, { x: 150, y: 94 });
          const r2: Point = v.pick({ x: 595, y: 112 }, { x: 250, y: 94 });
          const b: Point = v.pick({ x: 825, y: 112 }, { x: 348, y: 94 });
          const dsz = v.pick(60, 38);
          const off = v.pick(40, 24);

          const isSend = s.step === "v6-send";
          const isPtb = s.step === "v6-ptb";
          const isCache = s.step === "v6-cache";
          const isSplit = s.step === "v6-src-split";
          const isDir = s.step === "v6-dir";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "경로" : "Route",
              value:
                isSend || isPtb
                  ? ko
                    ? "캐시 없음 (첫 링크 1500 가정)"
                    : "No cache (assumes 1500)"
                  : "mtu 1280 (expires 599sec · RFC 8201)",
              tone: isCache ? "focus" : isSplit || isDir ? "teal" : undefined,
            },
            {
              name: ko ? "조각" : "Frags",
              value: isSplit
                ? "NH 44 · 0xad935ec6 · 1232 + 228 B"
                : isDir
                  ? "Reply: R2->B PTB -> B 1232 + 228"
                  : isPtb
                    ? "R1 -> A: Packet Too Big (mtu=1280)"
                    : "1280 - 40 (IPv6) - 8 (Frag) = 1232",
              tone: isPtb ? "danger" : isSplit || isDir ? "done" : "active",
            },
          ];

          return (
            <>
              <Wire
                key="w-a-r1"
                from={isPtb || isDir ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
                to={isPtb || isDir ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
                tone={isPtb ? "danger" : isSplit || isDir ? "done" : "active"}
                active={!isCache}
                arrow={!isCache}
              />
              <Wire
                key="w-r1-r2"
                from={isDir ? { x: r2.x - off, y: r2.y } : { x: r1.x + off, y: r1.y }}
                to={isDir ? { x: r1.x + off, y: r1.y } : { x: r2.x - off, y: r2.y }}
                tone={isSplit || isDir ? "done" : "idle"}
                active={isSplit || isDir}
                arrow={isSplit || isDir}
                broken={isPtb}
              />
              <Wire
                key="w-r2-b"
                from={isDir ? { x: b.x - off, y: b.y } : { x: r2.x + off, y: r2.y }}
                to={isDir ? { x: r2.x + off, y: r2.y } : { x: b.x - off, y: b.y }}
                tone={isSplit || isDir ? "done" : "idle"}
                active={isSplit || isDir}
                arrow={isSplit || isDir}
              />

              <text
                x={v.pick(250, 101)}
                y={v.pick(74, 62)}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={v.pick(15, 12)}
                fontFamily="var(--sh-font-family-mono)"
              >
                1500
              </text>
              <text
                x={v.pick(480, 200)}
                y={v.pick(74, 62)}
                textAnchor="middle"
                fill="#fbbf24"
                fontSize={v.pick(15.5, 12)}
                fontFamily="var(--sh-font-family-mono)"
              >
                MTU 1280
              </text>
              <text
                x={v.pick(710, 299)}
                y={v.pick(74, 62)}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={v.pick(15, 12)}
                fontFamily="var(--sh-font-family-mono)"
              >
                1500
              </text>

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label="A (fd00:1)"
                labelSize={v.pick(15, 12)}
                tone={isCache ? "focus" : isSplit || isDir ? "done" : "active"}
                lift={isCache || isSplit}
              />
              <Device
                key="dev-r1"
                kind="router"
                x={r1.x}
                y={r1.y}
                size={dsz}
                label="R1"
                labelSize={v.pick(15, 12)}
                tone={isPtb ? "danger" : "teal"}
                lift={isPtb}
              />
              <Device
                key="dev-r2"
                kind="router"
                x={r2.x}
                y={r2.y}
                size={dsz}
                label="R2"
                labelSize={v.pick(15, 12)}
                tone={isDir ? "focus" : "teal"}
                lift={isDir}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (fd00:3)"
                labelSize={v.pick(15, 12)}
                tone={isSplit || isDir ? "done" : "idle"}
                lift={isDir}
              />

              {isPtb ? <Cross key="x-r1" x={r1.x} y={r1.y} r={v.pick(17, 11)} /> : null}

              <Block
                key="pkt-v6"
                x={v.narrow ? 200 : isSend ? 250 : isPtb ? 365 : isCache ? 220 : 480}
                y={v.pick(228, 188)}
                w={v.pick(372, 312)}
                h={v.pick(54, 42)}
                depth={v.pick(7, 4)}
                tone={isPtb ? "danger" : isCache ? "focus" : isSplit || isDir ? "done" : "active"}
                lift
                label={
                  isSend
                    ? "ping -6 -M dont -s 1452 (1500 B)"
                    : isPtb
                      ? "Packet Too Big (Type 2 · mtu=1280)"
                      : isCache
                        ? "A cache: mtu 1280 (599sec)"
                        : isSplit
                          ? "A splits: frag 0|1232 + 1232|228"
                          : ko
                            ? "방향마다 따로: B 도 1232 + 228"
                            : "Per direction: B splits 1232 + 228"
                }
                sub={
                  isSend
                    ? ko
                      ? "-M dont 여도 IPv6 라우터는 안 쪼갬"
                      : "IPv6 routers never split (-M dont)"
                    : isPtb
                      ? "RFC 8200 sec 4.5 (source-only)"
                      : isCache
                        ? "ip -6 route get fd00:3::10"
                        : isSplit
                          ? "Next Header 44 · 32b ID 0xad935ec6"
                          : "32b ID 0x0f14f6e2 · 60 s reasm timer"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-v6"
                x={v.pick(480, 200)}
                y={v.pick(386, 356)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "IPv6 출발지 조각화 실험 (MTU 1280)" : "IPv6 source fragmentation lab"}
                rows={rows}
              />
            </>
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
            value: ko ? "전달 68B · 수신 576B" : "Fwd 68 B · Rx 576 B",
            tone: isMtu ? "active" : undefined,
          },
          {
            name: ko ? "헤더" : "Hdr",
            value: ko ? "기본 20B 안에 항상 포함" : "Always in 20 B base",
            tone: isHdr ? "active" : undefined,
          },
          {
            name: "ID/DF",
            value: ko ? "16비트 ID · DF 깃발 있음" : "16-bit ID · has DF",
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
            value: ko ? "32비트 ID · DF 없음 (M 깃발)" : "32-bit ID · no DF (M)",
            tone: isId ? "done" : undefined,
          },
        ];

        return (
          <>
            {!v.narrow ? (
              <>
                <Block
                  key="b-v4"
                  x={274}
                  y={90}
                  w={372}
                  h={58}
                  depth={8}
                  tone="active"
                  label="IPv4 (RFC 791)"
                  sub={ko ? "라우터 분할 허용 · 16비트 ID" : "Router split · 16-bit ID"}
                  mono
                  size={16}
                />
                <Block
                  key="b-v6"
                  x={686}
                  y={90}
                  w={372}
                  h={58}
                  depth={8}
                  tone="teal"
                  lift
                  label="IPv6 (RFC 8200)"
                  sub={ko ? "출발지만 분할 · 32비트 ID" : "Source only · 32-bit ID"}
                  mono
                  size={16}
                />
              </>
            ) : null}

            <Card
              key="card-v4"
              x={v.pick(274, 200)}
              y={v.pick(276, 108)}
              w={v.pick(372, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title="IPv4 (RFC 791)"
              rows={v4Rows}
            />
            <Card
              key="card-v6-cmp"
              x={v.pick(686, 200)}
              y={v.pick(276, 276)}
              w={v.pick(372, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title="IPv6 (RFC 8200)"
              rows={v6Rows}
            />

            <Pill
              key="pill-v6"
              x={v.pick(480, 200)}
              y={v.pick(446, 404)}
              text={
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
              tone={isMtu ? "danger" : isId ? "done" : "teal"}
              size={v.pick(15.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
