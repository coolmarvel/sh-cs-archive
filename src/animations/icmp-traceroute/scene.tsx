"use client";

// 리눅스 traceroute 장면 (NET-010): TTL 1, 2, 3 UDP 탐침과 Time Exceeded / Port Unreachable.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type IcmpTraceState } from "./frames";

export default scene(
  {
    ko: "리눅스 traceroute: Time Exceeded 와 Port Unreachable",
    en: "Linux traceroute: Time Exceeded and Port Unreachable",
  },
  { scenarios, describe },
  (s: IcmpTraceState, v, ko) => {
    /** 몇 번째 탐침인가. 답이 돌아오는 단계는 back */
    const probe = Number(s.step[1]);
    const back = !s.step.endsWith("send");
    const isB = s.step === "t3-b";
    const color = isB ? "done" : back ? "focus" : "active";
    const stops = ["a", "r1", "r2", "b"];
    const names = ["A (.1.10)", "R1 (.1.1)", "R2 (.2.2)", "B (.3.10)"];

    /** 홉마다의 결과: 아직이면 "-", 보내는 중이면 탐침, 돌아왔으면 답한 곳 */
    const rows: readonly CardRow[] = [
      "10.0.1.1 (Time Exceeded 11/0, :33434)",
      "10.0.2.2 (Time Exceeded 11/0, :33435)",
      "10.0.3.10 (Port Unreach 3/3, :33436)",
    ].map((answer, i) => {
      const hop = i + 1;
      const now = hop === probe;
      const wait = `${ko ? "탐침 중" : "Probing"} (TTL ${hop}, UDP :${33433 + hop})`;
      return {
        name: ko ? `${hop}홉` : `Hop ${hop}`,
        value: hop > probe ? "-" : now && !back ? wait : answer,
        tone: hop > probe ? undefined : now ? color : "teal",
      };
    });
    const parcel = {
      "t1-send": { label: "UDP :33434 (TTL 1, 60 B)", sub: "A -> B, DF=0" },
      "t1-r1": { label: "Time Exceeded (11, 0), 88 B", sub: "10.0.1.1 -> A, quoted TTL=1, :33434" },
      "t2-send": { label: "UDP :33435 (TTL 2 -> 1)", sub: "A -> R1 -> R2, DF=0" },
      "t2-r2": { label: "Time Exceeded (11, 0), 88 B", sub: "10.0.2.2 -> A, quoted TTL=1, :33435" },
      "t3-send": {
        label: "UDP :33436 (TTL 3 -> 1)",
        sub: ko ? "목적지 B 도착 (포트 닫힘)" : "Reaches B (port closed)",
      },
      "t3-b": { label: "Port Unreachable (3, 3), 88 B", sub: "10.0.3.10 -> A, quoted :33436" },
    }[s.step];

    return (
      <Lineup
        items={stops.map((id, i) => {
          const here = i === probe && back;
          return {
            id,
            kind: i === 0 ? "pc" : i === 3 ? "server" : "router",
            label: names[i],
            tone:
              i === 0
                ? isB
                  ? "done"
                  : "active"
                : here
                  ? color
                  : i === 3
                    ? probe === 3
                      ? color
                      : "idle"
                    : "teal",
            lift: here || (i === 0 && (!back || isB)),
            dim: i > probe && i > 1,
            wrong: here && !isB,
          };
        })}
        roads={stops.slice(1).map((far, i) => {
          const used = i < probe;
          return {
            ...(back && used ? { from: far, to: stops[i] } : { from: stops[i], to: far }),
            tone: used ? color : "idle",
            active: used,
            dim: !used,
          };
        })}
        parcel={{
          ...parcel,
          at: [stops[probe - 1], stops[probe]],
          by: back ? stops[probe] : "a",
          tone: color,
        }}
        cards={[
          {
            id: "output",
            title: ko
              ? "A 의 traceroute -n -q 1 10.0.3.10 결과"
              : "traceroute -n -q 1 10.0.3.10 on A",
            rows,
          },
        ]}
      />
    );
  },
);
