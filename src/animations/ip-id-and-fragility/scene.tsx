"use client";

// 16비트 ID 고갈과 조각화의 약점 장면 (NET-012): RFC 4963 ID 충돌, RFC 6864, RFC 8900 방화벽/ECMP.
import {
  Block,
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FragileState } from "./frames";

export function IpIdAndFragilityScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "16비트 ID 고갈과 RFC 8900 조각화 약점" : "16-bit ID wraparound and RFC 8900 fragility"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: FragileState, v) => {
        if (s.mode === "idwrap") {
          const isLeft = s.step === "leftover";
          const isWrap = s.step === "wrap";
          const isBad = s.step === "corrupt";
          const isAtom = s.step === "atomic";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "한계" : "Limit",
              value: ko
                ? "16비트 = 65,536개 (30초 기준 약 26 Mbps)"
                : "16-bit = 65,536 (~26 Mbps at 30 s)",
              tone: isWrap ? "focus" : undefined,
            },
            {
              name: ko ? "충돌" : "Risk",
              value: isAtom
                ? ko
                  ? "DF=1 원자 패킷 -> 쪼개지지 않아 ID 무관"
                  : "DF=1 atomic -> never splits, ID unused"
                : ko
                  ? "옛 뒤 조각 + 새 첫 조각 (id 4201) 오결합"
                  : "Old tail + new head (id 4201) mis-join",
              tone: isBad ? "danger" : isAtom ? "done" : isLeft ? "active" : undefined,
            },
            {
              name: "IPv6",
              value: ko ? "32비트 ID -> 65,536배 넓은 공간" : "32-bit ID -> 65,536x wider space",
              tone: isAtom ? "teal" : undefined,
            },
          ];

          return (
            <>
              <Block
                key="b-old"
                x={v.pick(274, 110)}
                y={v.pick(114, 68)}
                w={v.pick(364, 168)}
                h={v.pick(68, 52)}
                depth={v.pick(8, 5)}
                tone={isAtom ? "idle" : isBad ? "danger" : "focus"}
                lift={isLeft || isBad}
                label={isAtom ? "DF=1 · MF=0 · off=0" : "Old frag 2 (id 4201)"}
                sub={
                  isAtom
                    ? ko
                      ? "원자 데이터그램"
                      : "Atomic datagram"
                    : v.narrow
                      ? ko
                        ? "버퍼 잔류"
                        : "Stale in RAM"
                      : ko
                        ? "첫 조각 잃고 버퍼에 남은 뒤 조각"
                        : "Leftover waiting in buffer"
                }
                mono
                size={v.pick(16, 12)}
              />
              <Block
                key="b-new"
                x={v.pick(686, 290)}
                y={v.pick(114, 68)}
                w={v.pick(364, 168)}
                h={v.pick(68, 52)}
                depth={v.pick(8, 5)}
                tone={isAtom ? "done" : isBad ? "danger" : isWrap ? "active" : "idle"}
                lift={isWrap || isBad || isAtom}
                label={isAtom ? "id = 0 (RFC 6864)" : "New frag 1 (id 4201)"}
                sub={
                  isAtom
                    ? v.narrow
                      ? ko
                        ? "조각화 없음"
                        : "No splitting"
                      : ko
                        ? "비연결 UDP DF=1 -> ID 0"
                        : "Unconnected UDP DF=1 -> ID 0"
                    : isWrap
                      ? v.narrow
                        ? "< 1 s @ 1 Gbps"
                        : "65,536 pkts < 1 s @ 1 Gbps"
                      : isBad
                        ? ko
                          ? "잘못 이어 붙어 오염!"
                          : "Mis-assembled!"
                        : v.narrow
                          ? ko
                            ? "번호 재사용"
                            : "ID wraps"
                          : ko
                            ? "65,536 패킷 뒤 번호 재사용"
                            : "Wraps after 65,536 pkts"
                }
                mono
                size={v.pick(16, 12)}
              />

              <Card
                key="card-wrap"
                x={v.pick(480, 200)}
                y={v.pick(292, 222)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "RFC 4963 ID 고갈과 RFC 6864 해법" : "RFC 4963 wrap & RFC 6864 fix"}
                rows={rows}
              />

              <Pill
                key="pill-wrap"
                x={v.pick(480, 200)}
                y={v.pick(436, 366)}
                text={
                  isAtom
                    ? v.narrow
                      ? ko
                        ? "원자 데이터그램 ID 는 아무 값"
                        : "Atomic ID has no meaning"
                      : ko
                        ? "RFC 6864: 원자 데이터그램의 ID 에는 뜻이 없으며 조각화 외 용도 금지"
                        : "RFC 6864: atomic datagram ID has no meaning; MUST NOT be reused"
                    : isBad
                      ? v.narrow
                        ? ko
                          ? "체크섬만으로 오결합 못 거름"
                          : "Checksums miss mis-assembly"
                        : ko
                          ? "고속 망에서는 TCP/UDP 16비트 체크섬만으로 잘못 맞춘 패킷을 못 거른다"
                          : "At high rates 16-bit TCP/UDP checksums miss corrupted reassembly"
                      : v.narrow
                        ? ko
                          ? "1 Gbps = 1초 안에 ID 소진"
                          : "1 Gbps wraps ID in < 1 s"
                        : ko
                          ? "1500B 패킷으로 1 Gbps 를 채우면 65,536개 ID 를 1초 안에 다 쓴다"
                          : "Filling 1 Gbps with 1500 B packets exhausts 65,536 IDs under 1 s"
                }
                tone={isAtom ? "done" : isBad ? "danger" : "focus"}
                size={v.pick(16, 12)}
              />
            </>
          );
        }

        // RFC 8900: Missing L4 ports, stateless firewall & ECMP split
        const src: Point = v.pick({ x: 164, y: 112 }, { x: 64, y: 66 });
        const mid: Point = v.pick({ x: 480, y: 112 }, { x: 200, y: 66 });
        const dst1: Point = v.pick({ x: 796, y: 74 }, { x: 336, y: 44 });
        const dst2: Point = v.pick({ x: 796, y: 162 }, { x: 336, y: 108 });
        const dsz = v.pick(58, 36);
        const off = v.pick(40, 22);

        const isF1 = s.step === "frag1-ports";
        const isF2 = s.step === "frag2-noports";
        const isFw = s.step === "fw-dilemma";
        const isEcmp = s.step === "ecmp-split";

        const rows: readonly CardRow[] = [
          {
            name: "frag 1",
            value: ko
              ? "IP + 포트 있음 -> 5-튜플 해시 · 규칙 통과"
              : "L4 ports -> 5-tuple hash · rule OK",
            tone: isF1 || isEcmp ? "done" : undefined,
          },
          {
            name: "frag 2+",
            value: isFw
              ? ko
                ? "포트 없음 -> 전부 허용 vs 전부 차단 딜레마"
                : "No ports -> allow-all vs drop-all"
              : ko
                ? "포트 없음 -> 3-튜플 해시 -> 다른 링크!"
                : "No ports -> 3-tuple -> split flow!",
            tone: isF2 || isFw || isEcmp ? "danger" : undefined,
          },
        ];

        return (
          <>
            <Wire
              key="w-in"
              from={{ x: src.x + off, y: src.y }}
              to={{ x: mid.x - off, y: mid.y }}
              tone={isF1 ? "done" : "danger"}
              active
              arrow
            />
            <Wire
              key="w-top"
              from={{ x: mid.x + off, y: mid.y - 10 }}
              to={{ x: dst1.x - off, y: dst1.y }}
              tone={isF1 || isEcmp ? "done" : "idle"}
              active={isF1 || isEcmp}
              arrow={isF1 || isEcmp}
            />
            <Wire
              key="w-bot"
              from={{ x: mid.x + off, y: mid.y + 10 }}
              to={{ x: dst2.x - off, y: dst2.y }}
              tone={isFw || isEcmp || isF2 ? "danger" : "idle"}
              active={!isF1}
              arrow={!isF1}
              broken={isFw}
            />

            <Device
              key="dev-src"
              kind="pc"
              x={src.x}
              y={src.y}
              size={dsz}
              label={ko ? "송신자" : "Sender"}
              labelSize={v.pick(15.5, 12)}
              tone="active"
            />
            <Device
              key="dev-mid"
              kind="router"
              x={mid.x}
              y={mid.y}
              size={dsz}
              label={isFw ? (ko ? "방화벽" : "Firewall") : "FW / ECMP"}
              labelSize={v.pick(15.5, 12)}
              tone={isFw || isEcmp ? "danger" : "teal"}
              lift
            />
            <Device
              key="dev-p1"
              kind="server"
              x={dst1.x}
              y={dst1.y}
              size={v.pick(46, 30)}
              label={ko ? "경로 1" : "Path 1"}
              labelSize={v.pick(15, 12)}
              tone={isF1 || isEcmp ? "done" : "idle"}
            />
            <Device
              key="dev-p2"
              kind="server"
              x={dst2.x}
              y={dst2.y}
              size={v.pick(46, 30)}
              label={ko ? "경로 2" : "Path 2"}
              labelSize={v.pick(15, 12)}
              tone={isEcmp || isFw ? "danger" : "idle"}
            />

            <Block
              key="pkt-8900"
              x={v.pick(480, 200)}
              y={v.pick(244, 184)}
              w={v.pick(372, 312)}
              h={v.pick(52, 40)}
              depth={v.pick(7, 4)}
              tone={isF1 ? "done" : "danger"}
              lift
              label={
                isF1
                  ? "frag 1: [ IP | TCP/UDP ports | data ]"
                  : isF2
                    ? "frag 2: [ IP | data (NO ports!) ]"
                    : isFw
                      ? ko
                        ? "상태 없는 방화벽: 포트 규칙 불가"
                        : "Stateless FW: no port to match"
                      : ko
                        ? "ECMP 해시 불일치 -> 같은 흐름 분리"
                        : "ECMP hash mismatch -> flow split"
              }
              sub={
                isF1
                  ? ko
                    ? "전송 계층 헤더는 첫 조각에만 존재"
                    : "Transport header exists only in frag 1"
                  : isF2
                    ? "tcpdump: ip-proto-1 (no L4 header)"
                    : isFw
                      ? "RFC 8900 sec 3.4"
                      : "5-tuple (frag 1) vs 3-tuple (frag 2+)"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-8900"
              x={v.pick(480, 200)}
              y={v.pick(386, 326)}
              w={v.pick(720, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title={
                ko ? "첫 조각 대 뒤 조각의 운명 (RFC 8900)" : "Frag 1 vs later frags (RFC 8900)"
              }
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
