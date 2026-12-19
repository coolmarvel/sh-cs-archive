"use client";

// PMTUD 블랙홀과 ICMPv6 비교 장면 (NET-010).
import {
  Block,
  Card,
  Cross,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type IcmpBhV6State } from "./frames";

export function IcmpBlackholeAndV6Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "PMTUD 블랙홀과 ICMPv6 비교" : "PMTUD black holes and ICMPv6"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: IcmpBhV6State, v) => {
        if (s.mode === "bh") {
          const a: Point = v.pick({ x: 180, y: 122 }, { x: 72, y: 74 });
          const r2: Point = v.pick({ x: 480, y: 122 }, { x: 200, y: 74 });
          const b: Point = v.pick({ x: 780, y: 122 }, { x: 328, y: 74 });
          const dsz = v.pick(68, 42);
          const off = v.pick(46, 26);
          const mtuY = v.pick(72, 34);

          const isHdr = s.step === "hdr-ok";
          const isDrop = s.step === "seg-drop";
          const isIcmp = s.step === "icmp-drop";
          const isStall = s.step === "stall";
          const isFix = s.step === "fix";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "R2 규칙" : "R2 rule",
              value: isFix
                ? ko
                  ? "Frag Needed 허용 (또는 PLPMTUD)"
                  : "Allow Frag Needed (or PLPMTUD)"
                : isIcmp || isStall
                  ? "iptables DROP fragmentation-needed"
                  : ko
                    ? "앞 링크 MTU 1400 (B 쪽 1500)"
                    : "Left link MTU 1400 (right 1500)",
              tone: isIcmp || isStall ? "danger" : isFix ? "done" : "teal",
            },
            {
              name: ko ? "B 동작" : "Server B",
              value: isHdr
                ? ko
                  ? "작은 HTTP 200 OK 헤더 전송"
                  : "Sends small HTTP 200 OK header"
                : isDrop
                  ? ko
                    ? "1500B TCP 본문 전송 (DF=1)"
                    : "Sends 1500 B TCP body (DF=1)"
                  : isIcmp || isStall
                    ? ko
                      ? "1500B 무한 재전송 (MTU 모름)"
                      : "Keeps resending 1500 B (blind)"
                    : ko
                      ? "mtu 1400 반영 -> 세그먼트 축소"
                      : "Shrinks TCP segments to 1400",
              tone: isStall ? "danger" : isFix ? "done" : "active",
            },
            {
              name: "curl",
              value: isHdr
                ? ko
                  ? "200 OK 헤더 수신 (본문 대기)"
                  : "Got 200 OK header (waiting body)"
                : isStall
                  ? "200 0 bytes 10.026s (exit 28 timeout)"
                  : isFix
                    ? "200 200000 bytes 0.004s (OK)"
                    : ko
                      ? "본문 수신 대기 중..."
                      : "Waiting for HTTP body...",
              tone: isStall ? "danger" : isFix ? "done" : isHdr ? "done" : undefined,
            },
          ];

          return (
            <>
              <Say
                key="m-left"
                x={(a.x + r2.x) / 2}
                y={mtuY}
                text="MTU 1400"
                size={v.pick(15, 12)}
                mono
                tone={isDrop || isStall ? "danger" : "focus"}
              />
              <Say
                key="m-right"
                x={(r2.x + b.x) / 2}
                y={mtuY}
                text="MTU 1500"
                size={v.pick(15, 12)}
                mono
                dim
              />

              <Wire
                key="w-a-r2"
                from={{ x: r2.x - off, y: r2.y }}
                to={{ x: a.x + off, y: a.y }}
                tone={isHdr || isFix ? "done" : isDrop || isStall ? "danger" : "idle"}
                active={isHdr || isFix}
                arrow={isHdr || isFix}
                broken={isDrop || isStall}
                dim={isIcmp}
              />
              <Wire
                key="w-r2-b"
                from={isIcmp ? { x: r2.x + off, y: r2.y } : { x: b.x - off, y: b.y }}
                to={isIcmp ? { x: b.x - off, y: b.y } : { x: r2.x + off, y: r2.y }}
                tone={isFix || isHdr ? "done" : isIcmp || isDrop || isStall ? "danger" : "active"}
                active={isHdr || isDrop || isStall || isFix}
                arrow
                broken={isIcmp}
              />

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label={ko ? "클라이언트 A" : "Client A"}
                labelSize={v.pick(16.5, 12)}
                tone={isHdr || isFix ? "done" : isStall ? "danger" : "idle"}
                lift={isHdr || isFix || isStall}
              />
              <Device
                key="dev-r2"
                kind="router"
                x={r2.x}
                y={r2.y}
                size={dsz}
                label="R2 (FW)"
                labelSize={v.pick(16.5, 12)}
                tone={isDrop || isIcmp || isStall ? "danger" : isFix ? "done" : "teal"}
                lift={isDrop || isIcmp}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label={ko ? "HTTP 서버 B" : "HTTP srv B"}
                labelSize={v.pick(16.5, 12)}
                tone={isFix ? "done" : isStall ? "danger" : "active"}
                lift={isDrop || isStall || isFix}
              />

              {isDrop ? <Cross key="x-seg" x={r2.x} y={r2.y} r={v.pick(17, 11)} /> : null}
              {isIcmp ? (
                <Cross key="x-icmp" x={v.pick(630, 264)} y={v.pick(122, 74)} r={v.pick(17, 11)} />
              ) : null}

              <Block
                key="pkt-bh"
                x={v.pick(480, 200)}
                y={v.pick(232, 158)}
                w={v.pick(364, 308)}
                h={v.pick(52, 42)}
                depth={v.pick(7, 4)}
                tone={isHdr || isFix ? "done" : "danger"}
                lift
                label={
                  isHdr
                    ? ko
                      ? "작은 HTTP 200 OK 헤더 통과"
                      : "Small HTTP 200 OK passes"
                    : isDrop
                      ? ko
                        ? "1500B 본문 세그먼트 드롭"
                        : "1500 B body dropped at R2"
                      : isIcmp
                        ? ko
                          ? "Frag Needed 방화벽 차단!"
                          : "Frag Needed dropped by FW!"
                        : isStall
                          ? ko
                            ? "PMTUD 블랙홀 (본문 0B)"
                            : "PMTUD black hole (0 B)"
                          : ko
                            ? "200,000 B 전송 성공 (4 ms)"
                            : "200,000 B delivered (4 ms)"
                }
                sub={
                  isHdr
                    ? "< 1400 B -> A receives header"
                    : isDrop
                      ? "DF=1 · 1500 > 1400"
                      : isIcmp
                        ? "8 Frag Needed packets dropped"
                        : isStall
                          ? "curl exit 28 after 10.0 s"
                          : "Allow 3/4 or tcp_mtu_probing"
                }
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-bh"
                x={v.pick(480, 200)}
                y={v.pick(388, 322)}
                w={v.pick(720, 356)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "200KB HTTP 내려받기 블랙홀 실험" : "200 KB HTTP black-hole lab"}
                rows={rows}
              />
            </>
          );
        }

        // ICMPv4 vs ICMPv6 comparison
        const isHdr = s.step === "v6-hdr";
        const isTypes = s.step === "v6-types";
        const isPtb = s.step === "v6-ptb";
        const isNdp = s.step === "v6-ndp";

        const v4Rows: readonly CardRow[] = [
          {
            name: ko ? "번호" : "Proto",
            value: "Protocol 1 (Error / Query)",
            tone: isHdr ? "active" : undefined,
          },
          {
            name: ko ? "유형" : "Types",
            value: "3/4 Frag · 11 TTL · 8/0 Echo",
            tone: isTypes ? "active" : undefined,
          },
          {
            name: ko ? "이웃" : "Link",
            value: ko ? "별도 ARP · 라우터 조각 가능" : "Separate ARP · router frags",
            tone: isPtb || isNdp ? "active" : undefined,
          },
        ];

        const v6Rows: readonly CardRow[] = [
          {
            name: ko ? "번호" : "Next",
            value: "Next Header 58 (0..127 / 128..)",
            tone: isHdr ? "teal" : undefined,
          },
          {
            name: ko ? "유형" : "Types",
            value: "2 PTB · 3 TTL · 128/129 Echo",
            tone: isTypes ? "teal" : undefined,
          },
          {
            name: ko ? "이웃" : "Link",
            value: ko ? "NDP (133~137) · 최소 MTU 1280" : "NDP (133..137) · min MTU 1280",
            tone: isPtb || isNdp ? "teal" : undefined,
          },
        ];

        return (
          <>
            {!v.narrow ? (
              <>
                <Block
                  key="hdr-v4"
                  x={262}
                  y={104}
                  w={392}
                  h={56}
                  depth={8}
                  tone={isNdp ? "idle" : "active"}
                  lift={!isNdp}
                  label="ICMPv4 (RFC 792)"
                  sub={ko ? "IPv4 오류와 질의 메시지" : "IPv4 error and query messages"}
                  mono
                  size={17}
                />
                <Block
                  key="hdr-v6"
                  x={698}
                  y={104}
                  w={392}
                  h={56}
                  depth={8}
                  tone="teal"
                  lift
                  label="ICMPv6 (RFC 4443)"
                  sub={ko ? "오류 + PMTUD + 이웃 찾기" : "Errors + PMTUD + Neighbor Disc."}
                  mono
                  size={17}
                />
              </>
            ) : null}

            <Card
              key="card-v4"
              x={v.pick(262, 200)}
              y={v.pick(254, 114)}
              w={v.pick(392, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title="ICMPv4 (IPv4 · RFC 792)"
              rows={v4Rows}
            />
            <Card
              key="card-v6"
              x={v.pick(698, 200)}
              y={v.pick(254, 266)}
              w={v.pick(392, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title="ICMPv6 (IPv6 · RFC 4443)"
              rows={v6Rows}
            />

            <Pill
              key="v6-pill"
              x={v.pick(480, 200)}
              y={v.pick(418, 386)}
              text={
                isNdp
                  ? v.narrow
                    ? ko
                      ? "ICMPv6 차단 -> 이웃도 못 찾음"
                      : "Block ICMPv6 -> no neighbors"
                    : ko
                      ? "ICMPv6 를 통째로 막으면 ARP 대신 쓰는 이웃 찾기(133~137)까지 끊긴다"
                      : "Blocking all ICMPv6 breaks Neighbor Discovery (133..137), stopping local LANs"
                  : isPtb
                    ? v.narrow
                      ? ko
                        ? "Packet Too Big 회신 필수(MUST)"
                        : "Packet Too Big is MUST"
                      : ko
                        ? "IPv6 라우터는 쪼개지 않아 Packet Too Big 회신이 필수(멀티캐스트 포함)"
                        : "IPv6 routers never fragment; Packet Too Big is MUST (even for multicast)"
                    : v.narrow
                      ? ko
                        ? "RFC 4890: 핵심 오류 차단 금지"
                        : "RFC 4890: keep key errors"
                      : ko
                        ? "RFC 4890: Dest Unreach, Packet Too Big, Time Exceeded 0 차단 금지"
                        : "RFC 4890: never drop Dest Unreachable, Packet Too Big, Time Exceeded 0"
              }
              tone={isNdp ? "danger" : isPtb ? "violet" : "teal"}
              size={v.pick(16, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
