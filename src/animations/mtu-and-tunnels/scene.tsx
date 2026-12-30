"use client";

// MTU 와 터널 오버헤드 장면 (NET-012): 터널 캡슐화로 줄어드는 MTU 와 경로 MTU / 68, 576 바닥.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type MtuState } from "./frames";

export default scene(
  { ko: "MTU 와 터널 오버헤드, 경로 MTU", en: "MTU, tunnel overhead and Path MTU" },
  { scenarios, describe },
  (s: MtuState, v, ko) => {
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
        <Lineup
          items={[
            {
              id: "outer",
              label: isEth
                ? ko
                  ? "바깥 터널 없음"
                  : "No outer tunnel"
                : isPpp
                  ? "PPPoE (-8 B)"
                  : isGre
                    ? "IP + GRE (-24 B)"
                    : "VXLAN (-50 B)",
              sub: isEth
                ? ko
                  ? "이더넷 헤더는 MTU 밖"
                  : "L2 header outside MTU"
                : isPpp
                  ? "RFC 2516"
                  : isGre
                    ? "RFC 2784"
                    : "RFC 7348",
              tone: isEth ? "idle" : isPpp ? "active" : isGre ? "focus" : "danger",
              lift: !isEth,
            },
            {
              id: "inner",
              label: `MTU ${s.mtu} B`,
              sub: v.narrow
                ? `1500 - ${1500 - s.mtu}`
                : ko
                  ? `안쪽 IP 데이터그램 최대 ${s.mtu} B`
                  : `Max inner IP datagram: ${s.mtu} B`,
              tone: isEth ? "done" : "teal",
              lift: true,
            },
          ]}
          level={{
            label: ko
              ? `1500바이트 중 안쪽 데이터그램 몫: ${s.mtu} / 1500 B`
              : `Inner IP budget out of 1500 B: ${s.mtu} / 1500 B`,
            value: s.mtu / 1500,
            tone: isEth ? "done" : isPpp ? "active" : isGre ? "focus" : "teal",
          }}
          cards={[
            {
              id: "tunnels",
              title: ko ? "이더넷 1500 위 장치별 기본 MTU" : "Default MTU over Ethernet 1500",
              rows,
            },
          ]}
        />
      );
    }

    // Path MTU & RFC 791 floors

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
        value: ko ? "전달 최소 68B (60+8), 수신 576B" : "Forward >= 68 B, Receive >= 576 B",
        tone: isFloors ? "teal" : undefined,
      },
      {
        name: "DF",
        value: ko ? "DF=0 -> 쪼갬, DF=1 -> Frag Needed" : "DF=0 -> split, DF=1 -> Frag Needed",
        tone: isFork ? "active" : undefined,
      },
    ];

    return (
      <Lineup
        items={[
          { id: "a", kind: "pc", label: "A (.1.10)", tone: "active" },
          {
            id: "r1",
            kind: "router",
            label: "R1",
            tone: isMin || isFork ? "focus" : "teal",
            lift: isMin || isFork,
          },
          { id: "r2", kind: "router", label: "R2", tone: "teal" },
          { id: "b", kind: "server", label: "B (.3.10)", tone: "idle" },
        ]}
        roads={[
          {
            from: "a",
            to: "r1",
            sign: { text: "1500" },
            tone: isLinks ? "active" : "idle",
            active: isLinks || isMin,
          },
          {
            from: "r1",
            to: "r2",
            sign: { text: "MTU 576", tone: "focus" },
            tone: isMin || isFork ? "focus" : "danger",
            active: true,
          },
          {
            from: "r2",
            to: "b",
            sign: { text: "1500" },
            tone: isLinks ? "active" : "idle",
            active: isLinks,
          },
        ]}
        cards={[
          {
            id: "path",
            title: ko ? "경로 MTU, 최소 바닥, DF 갈림길" : "Path MTU, floors and DF fork",
            rows,
          },
        ]}
        tone={isFloors ? "teal" : isFork ? "active" : "focus"}
        verdict={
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
                  ? "DF 끔 = 조각화, DF 켬 = PMTUD"
                  : "DF=0: split, DF=1: PMTUD"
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
      />
    );
  },
);
