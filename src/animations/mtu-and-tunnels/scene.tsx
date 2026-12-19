"use client";

// MTU 와 터널 오버헤드 장면 (NET-012): 터널 캡슐화로 줄어드는 MTU 와 경로 MTU / 68, 576 바닥.
import {
  Block,
  Card,
  Device,
  Gauge,
  Pill,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MtuState } from "./frames";

export function MtuAndTunnelsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "MTU 와 터널 오버헤드, 경로 MTU" : "MTU, tunnel overhead and Path MTU"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MtuState, v) => {
        if (s.mode === "tunnel") {
          const isEth = s.step === "eth";
          const isPpp = s.step === "pppoe";
          const isGre = s.step === "gre";
          const isVx = s.step === "vxlan";

          const rows: readonly CardRow[] = [
            {
              name: "Eth",
              value: ko ? "1500 B (기본 링크 페이로드)" : "1500 B (base Ethernet payload)",
              tone: isEth ? "done" : undefined,
            },
            {
              name: "PPPoE",
              value: "1492 B (-6 PPPoE -2 PPP)",
              tone: isPpp ? "active" : undefined,
            },
            {
              name: "GRE",
              value: "1476 B (-20 IPv4 -4 GRE)",
              tone: isGre ? "focus" : undefined,
            },
            {
              name: "VXLAN",
              value: "1450 B (-20 IP -8 UDP -8 VX -14 Eth)",
              tone: isVx ? "teal" : undefined,
            },
          ];

          return (
            <>
              <Block
                key="b-outer"
                x={v.pick(274, 110)}
                y={v.pick(104, 64)}
                w={v.pick(364, 168)}
                h={v.pick(66, 50)}
                depth={v.pick(8, 5)}
                tone={isEth ? "idle" : isPpp ? "active" : isGre ? "focus" : "danger"}
                lift={!isEth}
                label={
                  isEth
                    ? ko
                      ? "바깥 터널 없음"
                      : "No outer tunnel"
                    : isPpp
                      ? "PPPoE (-8 B)"
                      : isGre
                        ? "IP + GRE (-24 B)"
                        : "VXLAN (-50 B)"
                }
                sub={
                  isEth
                    ? ko
                      ? "이더넷 헤더는 MTU 밖"
                      : "L2 header outside MTU"
                    : isPpp
                      ? "RFC 2516"
                      : isGre
                        ? "RFC 2784"
                        : "RFC 7348"
                }
                mono
                size={v.pick(16, 12)}
              />
              <Block
                key="b-inner"
                x={v.pick(686, 290)}
                y={v.pick(104, 64)}
                w={v.pick(364, 168)}
                h={v.pick(66, 50)}
                depth={v.pick(8, 5)}
                tone={isEth ? "done" : "teal"}
                lift
                label={`MTU ${s.mtu} B`}
                sub={
                  v.narrow
                    ? ko
                      ? `1500 - ${1500 - s.mtu}`
                      : `1500 - ${1500 - s.mtu}`
                    : ko
                      ? `안쪽 IP 데이터그램 최대 ${s.mtu} B`
                      : `Max inner IP datagram: ${s.mtu} B`
                }
                mono
                size={v.pick(16, 12)}
              />

              <Gauge
                key="mtu-gauge"
                x={v.pick(480, 200)}
                y={v.pick(210, 152)}
                w={v.pick(720, 340)}
                h={v.pick(22, 16)}
                value={s.mtu / 1500}
                tone={isEth ? "done" : isPpp ? "active" : isGre ? "focus" : "teal"}
                label={
                  ko
                    ? `1500바이트 중 안쪽 데이터그램 몫: ${s.mtu} / 1500 B`
                    : `Inner IP budget out of 1500 B: ${s.mtu} / 1500 B`
                }
                size={v.pick(16, 12)}
              />

              <Card
                key="card-tunnels"
                x={v.pick(480, 200)}
                y={v.pick(366, 306)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "이더넷 1500 위 장치별 기본 MTU" : "Default MTU over Ethernet 1500"}
                rows={rows}
              />
            </>
          );
        }

        // Path MTU & RFC 791 floors
        const a: Point = v.pick({ x: 135, y: 112 }, { x: 52, y: 66 });
        const r1: Point = v.pick({ x: 365, y: 112 }, { x: 150, y: 66 });
        const r2: Point = v.pick({ x: 595, y: 112 }, { x: 250, y: 66 });
        const b: Point = v.pick({ x: 825, y: 112 }, { x: 348, y: 66 });
        const dsz = v.pick(60, 38);
        const off = v.pick(40, 24);

        const isLinks = s.step === "path-links";
        const isMin = s.step === "path-min";
        const isFloors = s.step === "floors";
        const isFork = s.step === "df-fork";

        const rows: readonly CardRow[] = [
          {
            name: "PMTU",
            value: ko ? "min(1500, 576, 1500) = 576 B" : "min(1500, 576, 1500) = 576 B",
            tone: isLinks || isMin ? "focus" : undefined,
          },
          {
            name: "RFC 791",
            value: ko ? "전달 최소 68B (60+8) · 수신 576B" : "Forward >= 68 B · Receive >= 576 B",
            tone: isFloors ? "teal" : undefined,
          },
          {
            name: "DF",
            value: ko
              ? "DF=0 -> 쪼갬 · DF=1 -> Frag Needed"
              : "DF=0 -> split · DF=1 -> Frag Needed",
            tone: isFork ? "active" : undefined,
          },
        ];

        return (
          <>
            <Wire
              key="w-a-r1"
              from={{ x: a.x + off, y: a.y }}
              to={{ x: r1.x - off, y: r1.y }}
              tone={isLinks ? "active" : "idle"}
              active={isLinks || isMin}
              arrow={isLinks || isMin}
            />
            <Wire
              key="w-r1-r2"
              from={{ x: r1.x + off, y: r1.y }}
              to={{ x: r2.x - off, y: r2.y }}
              tone={isMin || isFork ? "focus" : "danger"}
              active
              arrow
            />
            <Wire
              key="w-r2-b"
              from={{ x: r2.x + off, y: r2.y }}
              to={{ x: b.x - off, y: b.y }}
              tone={isLinks ? "active" : "idle"}
              active={isLinks}
              arrow={isLinks}
            />

            <text
              x={v.pick(250, 101)}
              y={v.pick(74, 38)}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize={v.pick(15, 12)}
              fontFamily="var(--sh-font-family-mono)"
            >
              1500
            </text>
            <text
              x={v.pick(480, 200)}
              y={v.pick(74, 38)}
              textAnchor="middle"
              fill="#fbbf24"
              fontSize={v.pick(15.5, 12)}
              fontFamily="var(--sh-font-family-mono)"
            >
              MTU 576
            </text>
            <text
              x={v.pick(710, 299)}
              y={v.pick(74, 38)}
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
              label="A (.1.10)"
              labelSize={v.pick(16, 12)}
              tone="active"
            />
            <Device
              key="dev-r1"
              kind="router"
              x={r1.x}
              y={r1.y}
              size={dsz}
              label="R1"
              labelSize={v.pick(16, 12)}
              tone={isMin || isFork ? "focus" : "teal"}
              lift={isMin || isFork}
            />
            <Device
              key="dev-r2"
              kind="router"
              x={r2.x}
              y={r2.y}
              size={dsz}
              label="R2"
              labelSize={v.pick(16, 12)}
              tone="teal"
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
            />

            <Card
              key="card-path"
              x={v.pick(480, 200)}
              y={v.pick(298, 224)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "경로 MTU, 최소 바닥, DF 갈림길" : "Path MTU, floors and DF fork"}
              rows={rows}
            />

            <Pill
              key="pill-path"
              x={v.pick(480, 200)}
              y={v.pick(438, 366)}
              text={
                isFloors
                  ? v.narrow
                    ? ko
                      ? "리눅스 mtu 67 거절, 68 허용"
                      : "Linux rejects 67, allows 68"
                    : ko
                      ? "리눅스 veth 는 mtu 67 을 거절하고 68 부터 받아들인다"
                      : "Linux veth rejects mtu 67 (device minimum) and accepts 68"
                  : isFork
                    ? v.narrow
                      ? ko
                        ? "DF 끔 = 조각화 · DF 켬 = PMTUD"
                        : "DF=0: split · DF=1: PMTUD"
                      : ko
                        ? "큰 패킷의 운명은 DF 비트가 가른다 (쪼개기 대 Frag Needed)"
                        : "DF decides the fate of oversized packets: fragment vs Frag Needed"
                    : v.narrow
                      ? ko
                        ? "가장 좁은 링크가 경로 MTU"
                        : "Narrowest link sets Path MTU"
                      : ko
                        ? "가장 낮은 터널이 트럭 높이를 정하듯 가장 작은 링크가 경로 MTU 다"
                        : "Just as the lowest tunnel caps truck height, the smallest link sets Path MTU"
              }
              tone={isFloors ? "teal" : isFork ? "active" : "focus"}
              size={v.pick(16, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
