"use client";

// 스래싱과 메모리 한도 (레슨 thrashing-and-oom).
import { Cards, Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "스래싱과 cgroup OOM killer", en: "Thrashing and cgroup OOM killer" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "cgroup-oom" ? (
      <Cards
        tone={s.verdictTone}
        verdict={s.verdict}
        level={{
          label: `cgroup memory.current: ${Math.round(s.usageRatio * 100)}%`,
          value: s.usageRatio,
          tone: s.stage === 0 ? "done" : s.stage === 1 ? "focus" : "danger",
        }}
        cards={[
          {
            id: "high",
            title: "memory.high (soft)",
            tone: s.stage === 1 ? "focus" : s.stage === 0 ? "done" : "dark",
            lift: s.stage === 1,
            rows: [
              {
                name: "memory.high",
                value: ko ? "초과 시 회수, 지연" : "throttle & reclaim",
                mono: false,
              },
              { name: "OOM killer", value: ko ? "호출 안 함" : "not invoked", mono: false },
              {
                name: ko ? "상태" : "status",
                value: s.stage !== 1 ? "OK" : ko ? "느려지며 생존" : "slow, alive",
                mono: false,
              },
            ],
          },
          {
            id: "max",
            title: "memory.max (hard)",
            tone: s.stage >= 2 ? "danger" : "dark",
            lift: s.stage >= 2,
            rows: [
              {
                name: "memory.max",
                value: ko ? "회수 불가 시 OOM" : "OOM if unreclaimable",
                mono: false,
              },
              { name: "oom_kill", value: String(s.oomKills) },
              {
                name: ko ? "종료" : "exit",
                value: s.stage >= 3 ? "SIGKILL (137)" : s.stage === 2 ? "OOM killer!" : "-",
              },
            ],
          },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: s.stage >= 1 ? "danger" : "active",
            label:
              s.stage === 3
                ? ko
                  ? "작업 집합 > RAM: 스래싱과 64 MiB 실측 비교"
                  : "Working set > RAM: thrashing & 64 MiB lab"
                : ko
                  ? "LRU 3칸 프레임 (순차 반복 1 2 3 4 1 2 3 4)"
                  : "LRU 3 frames (sequential loop 1 2 3 4 1 2 3 4)",
            boxes: s.slots.map((slot, i) => ({ id: `frame-${i}`, ...slot })),
          },
          {
            bare: true,
            boxes: [
              {
                id: "set",
                tone: "danger",
                label: ko ? "작업 집합 4 > 프레임 3" : "Working set 4 > 3 frames",
              },
              {
                id: "count",
                tone: "danger",
                label: ko
                  ? `부재 ${s.faults} | 적중 ${s.hits} (0%)`
                  : `Faults ${s.faults} | Hits ${s.hits} (0%)`,
              },
            ],
          },
        ]}
      />
    ),
);
