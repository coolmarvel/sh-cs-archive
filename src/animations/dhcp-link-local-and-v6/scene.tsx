"use client";

// 169.254 링크 로컬(APIPA) 자가 할당과 DHCPv6 비교 장면 (NET-015).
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
import { describe, scenarios, type DhcpFallbackState } from "./frames";

export function DhcpLinkLocalAndV6Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "169.254 링크 로컬 주소와 DHCPv6 비교" : "169.254 link-local fallback and DHCPv6"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DhcpFallbackState, v) => {
        if (s.mode === "apipa") {
          const pc: Point = v.pick({ x: 180, y: 120 }, { x: 72, y: 68 });
          const peer: Point = v.pick({ x: 480, y: 120 }, { x: 200, y: 68 });
          const rtr: Point = v.pick({ x: 780, y: 120 }, { x: 328, y: 68 });
          const dsz = v.pick(70, 44);
          const off = v.pick(46, 28);

          const isTo = s.step === "timeout";
          const isProbe = s.step === "probe";
          const isAss = s.step === "assign";
          const isLoc = s.step === "local-only";
          const isKeep = s.step === "keep-asking";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "주소" : "IP",
              value: isTo
                ? ko
                  ? "없음 (DHCP 무응답)"
                  : "None (no DHCP reply)"
                : isProbe
                  ? ko
                    ? "후보: 169.254.78.126 (ARP 검사)"
                    : "Candidate: 169.254.78.126"
                  : "169.254.78.126 / 16 (RFC 3927)",
              tone: isTo ? "danger" : isProbe ? "focus" : "teal",
            },
            {
              name: ko ? "범위" : "Scope",
              value: isLoc
                ? ko
                  ? "같은 링크만 가능 · 라우터 차단"
                  : "Same link only · router drops"
                : ko
                  ? "169.254.1.0 ~ 169.254.254.255 선택"
                  : "Pick in 169.254.1.0 ~ .254.255",
              tone: isLoc ? "danger" : undefined,
            },
            {
              name: ko ? "진단" : "Check",
              value: isKeep
                ? ko
                  ? "DISCOVER 계속 송신 (서버 복구 대기)"
                  : "Keep sending DISCOVER in background"
                : ko
                  ? "169.254 + 인터넷 불통 = DHCP 의심!"
                  : "169.254 + no Internet = check DHCP!",
              tone: isKeep ? "active" : "focus",
            },
          ];

          return (
            <>
              <Wire
                key="w-p-n"
                from={{ x: pc.x + off, y: pc.y }}
                to={{ x: peer.x - off, y: peer.y }}
                tone={
                  isLoc || isAss ? "done" : isProbe || isKeep ? "active" : isTo ? "danger" : "idle"
                }
                active={isTo || isProbe || isLoc || isKeep}
                arrow={isTo || isProbe || isLoc || isKeep}
              />
              <Wire
                key="w-n-r"
                from={{ x: peer.x + off, y: peer.y }}
                to={{ x: rtr.x - off, y: rtr.y }}
                tone={isTo || isLoc ? "danger" : isKeep ? "active" : "idle"}
                active={isKeep}
                arrow={isKeep}
                broken={isTo || isLoc}
                dim={isProbe || isAss}
              />

              <Device
                key="dev-pc"
                kind="pc"
                x={pc.x}
                y={pc.y}
                size={dsz}
                label={ko ? "내 PC" : "My PC"}
                labelSize={v.pick(17, 12.5)}
                tone={
                  isTo ? "danger" : isAss || isLoc ? "teal" : isProbe || isKeep ? "active" : "idle"
                }
                lift={isProbe || isAss || isKeep}
              />
              <Device
                key="dev-peer"
                kind="pc"
                x={peer.x}
                y={peer.y}
                size={dsz}
                label={ko ? "이웃 PC" : "Peer PC"}
                labelSize={v.pick(17, 12.5)}
                tone={isLoc ? "done" : "idle"}
                lift={isLoc}
                dim={isTo}
              />
              <Device
                key="dev-rtr"
                kind="router"
                x={rtr.x}
                y={rtr.y}
                size={dsz}
                label={ko ? "라우터 / 서버" : "Router / Srv"}
                labelSize={v.pick(17, 12.5)}
                tone={isTo || isLoc ? "danger" : "idle"}
                dim={isTo || isLoc}
              />

              {isTo || isLoc ? (
                <Cross key="x-block" x={v.pick(630, 264)} y={v.pick(120, 68)} r={v.pick(18, 12)} />
              ) : null}

              <Block
                key="pkt-apipa"
                x={v.narrow ? 200 : isLoc ? 330 : 480}
                y={v.pick(236, 156)}
                w={v.pick(356, 268)}
                h={v.pick(54, 42)}
                depth={v.pick(7, 4)}
                tone={isTo ? "danger" : isProbe ? "focus" : isAss || isLoc ? "teal" : "active"}
                lift
                label={
                  isTo
                    ? ko
                      ? "DISCOVER 무응답"
                      : "DISCOVER timeout"
                    : isProbe
                      ? "ARP Probe (x3)"
                      : isAss
                        ? "169.254.78.126/16"
                        : isLoc
                          ? ko
                            ? "이웃 OK · 라우터 차단"
                            : "Link OK · Router drops"
                          : "DISCOVER (retry)"
                }
                sub={
                  isTo
                    ? "0.0.0.0 -> 255.255.255.255"
                    : isProbe
                      ? "who-has 169.254.78.126 tell 0.0.0.0"
                      : isAss
                        ? ko
                          ? "ARP 알림 2회 후 적용"
                          : "2 ARP announcements"
                        : isLoc
                          ? ko
                            ? "비라우팅 링크 로컬 주소"
                            : "Non-routable link-local"
                          : ko
                            ? "13.2초 뒤에도 계속 탐색"
                            : "Still polling for DHCP"
                }
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-apipa"
                x={v.pick(480, 200)}
                y={v.pick(392, 324)}
                w={v.pick(720, 356)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "RFC 3927 링크 로컬 (윈도우 APIPA)" : "RFC 3927 Link-local (Windows APIPA)"
                }
                rows={rows}
              />
            </>
          );
        }

        // DHCPv4 vs DHCPv6 comparison scenario
        const isCast = s.step === "v6-cast";
        const isPort = s.step === "v6-port";
        const isMsg = s.step === "v6-msg";
        const isSlaac = s.step === "v6-slaac";

        const v4Rows: readonly CardRow[] = [
          {
            name: ko ? "전송" : "Cast",
            value: ko ? "브로드캐스트 (255.255.255.255)" : "Broadcast (255.255.255.255)",
            tone: isCast ? "active" : undefined,
          },
          {
            name: ko ? "포트" : "Ports",
            value: ko ? "UDP 68 (PC) / 67 (서버)" : "UDP 68 (client) / 67 (server)",
            tone: isPort ? "active" : undefined,
          },
          {
            name: ko ? "메시지" : "Msgs",
            value: "DISCOVER, OFFER, REQUEST, ACK",
            tone: isMsg ? "active" : undefined,
          },
        ];

        const v6Rows: readonly CardRow[] = [
          {
            name: ko ? "전송" : "Cast",
            value: ko ? "멀티캐스트 (브로드캐스트 없음)" : "Multicast (no broadcast)",
            tone: isCast ? "teal" : undefined,
          },
          {
            name: ko ? "포트" : "Ports",
            value: ko ? "UDP 546 (PC) / 547 (서버)" : "UDP 546 (client) / 547 (server)",
            tone: isPort ? "teal" : undefined,
          },
          {
            name: ko ? "메시지" : "Msgs",
            value: "Solicit, Advertise, Req, Reply",
            tone: isMsg ? "teal" : undefined,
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
                  tone={isSlaac ? "idle" : "active"}
                  lift={!isSlaac}
                  label="DHCPv4 (RFC 2131)"
                  sub={ko ? "IPv4 주소와 옵션 배정" : "IPv4 address and options"}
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
                  label="DHCPv6 (RFC 9915)"
                  sub={ko ? "2026년 1월 RFC 8415 대체" : "Replaced RFC 8415 (Jan 2026)"}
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
              title="DHCPv4 (IPv4 · RFC 2131)"
              rows={v4Rows}
            />
            <Card
              key="card-v6"
              x={v.pick(698, 200)}
              y={v.pick(254, 266)}
              w={v.pick(392, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title="DHCPv6 (IPv6 · RFC 9915)"
              rows={v6Rows}
            />

            <Pill
              key="slaac-pill"
              x={v.pick(480, 200)}
              y={v.pick(418, 386)}
              text={
                isSlaac
                  ? v.narrow
                    ? ko
                      ? "SLAAC: 라우터 광고로 IPv6 자가 설정"
                      : "SLAAC: IPv6 self-config via RA"
                    : ko
                      ? "IPv6 SLAAC: 라우터 광고로 주소 자가 생성 · DHCPv6 와 선택 또는 병행"
                      : "IPv6 SLAAC: self-address via Router Advertisements, alone or with DHCPv6"
                  : v.narrow
                    ? ko
                      ? "DHCPv4 와 v6 는 별도 규약"
                      : "DHCPv4 & DHCPv6 are separate"
                    : ko
                      ? "DHCPv4 와 DHCPv6 는 포트와 메시지 이름이 다른 별도 규약"
                      : "DHCPv4 and DHCPv6 are distinct protocols with different ports and messages"
              }
              tone={isSlaac ? "violet" : "teal"}
              size={v.pick(16.5, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
