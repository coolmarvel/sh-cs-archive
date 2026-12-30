"use client";

// 169.254 링크 로컬(APIPA) 자가 할당과 DHCPv6 비교 장면 (NET-015).
import { Cards, Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type DhcpFallbackState } from "./frames";

export default scene(
  { ko: "169.254 링크 로컬 주소와 DHCPv6 비교", en: "169.254 link-local fallback and DHCPv6" },
  { scenarios, describe },
  (s: DhcpFallbackState, v, ko) => {
    if (s.mode === "apipa") {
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
              ? "같은 링크만 가능, 라우터 차단"
              : "Same link only, router drops"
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
        <Lineup
          items={[
            {
              id: "pc",
              kind: "pc",
              label: ko ? "내 PC" : "My PC",
              tone: isTo ? "danger" : isAss || isLoc ? "teal" : "active",
              lift: isProbe || isAss || isKeep,
            },
            {
              id: "peer",
              kind: "pc",
              label: ko ? "이웃 PC" : "Peer PC",
              tone: isLoc ? "done" : "idle",
              lift: isLoc,
              dim: isTo,
            },
            {
              id: "router",
              kind: "router",
              label: ko ? "라우터 / 서버" : "Router / Srv",
              tone: isTo || isLoc ? "danger" : "idle",
              dim: isTo || isLoc,
            },
          ]}
          roads={[
            {
              from: "pc",
              to: "peer",
              tone: isLoc || isAss ? "done" : isTo ? "danger" : "active",
              active: !isAss,
            },
            {
              from: "peer",
              to: "router",
              tone: isTo || isLoc ? "danger" : isKeep ? "active" : "idle",
              active: isKeep,
              blocked: isTo || isLoc,
              dim: isProbe || isAss,
            },
          ]}
          parcel={{
            at: isLoc ? ["pc", "peer"] : "peer",
            by: "pc",
            tone: isTo ? "danger" : isProbe ? "focus" : isAss || isLoc ? "teal" : "active",
            label: isTo
              ? ko
                ? "DISCOVER 무응답"
                : "DISCOVER timeout"
              : isProbe
                ? "ARP Probe (x3)"
                : isAss
                  ? "169.254.78.126/16"
                  : isLoc
                    ? ko
                      ? "이웃 OK, 라우터 차단"
                      : "Link OK, Router drops"
                    : "DISCOVER (retry)",
            sub: isTo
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
                      : "Still polling for DHCP",
          }}
          cards={[
            {
              id: "apipa",
              title: ko
                ? "RFC 3927 링크 로컬 (윈도우 APIPA)"
                : "RFC 3927 Link-local (Windows APIPA)",
              rows,
            },
          ]}
        />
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
      <Cards
        cards={[
          {
            id: "v4",
            title: "DHCPv4 (IPv4, RFC 2131)",
            rows: v4Rows,
            head: {
              label: "DHCPv4 (RFC 2131)",
              sub: ko ? "IPv4 주소와 옵션 배정" : "IPv4 address and options",
              tone: isSlaac ? "idle" : "active",
              lift: !isSlaac,
            },
          },
          {
            id: "v6",
            title: "DHCPv6 (IPv6, RFC 9915)",
            rows: v6Rows,
            head: {
              label: "DHCPv6 (RFC 9915)",
              sub: ko ? "2026년 1월 RFC 8415 대체" : "Replaced RFC 8415 (Jan 2026)",
              tone: "teal",
              lift: true,
            },
          },
        ]}
        tone={isSlaac ? "violet" : "teal"}
        verdict={
          isSlaac
            ? v.narrow
              ? ko
                ? "SLAAC: 라우터 광고로 IPv6 자가 설정"
                : "SLAAC: IPv6 self-config via RA"
              : ko
                ? "IPv6 SLAAC: 라우터 광고로 주소 자가 생성, DHCPv6 와 선택 또는 병행"
                : "IPv6 SLAAC: self-address via Router Advertisements, alone or with DHCPv6"
            : v.narrow
              ? ko
                ? "DHCPv4 와 v6 는 별도 규약"
                : "DHCPv4 & DHCPv6 are separate"
              : ko
                ? "DHCPv4 와 DHCPv6 는 포트와 메시지 이름이 다른 별도 규약"
                : "DHCPv4 and DHCPv6 are distinct protocols with different ports and messages"
        }
      />
    );
  },
);
