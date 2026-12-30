"use client";

// 시계 알고리즘과 리눅스 활성/비활성 목록 (레슨 clock-and-two-lists).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "시계 알고리즘과 리눅스 두 목록", en: "Clock algorithm and Linux two-list LRU" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "linux-lists" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: "done",
            label: ko
              ? "활성 목록 Active (자주 쓰는 페이지 보호)"
              : "Active list (protects hot pages)",
            boxes: s.activeList.map((page, i) => ({ id: `active-${i}`, ...page })),
          },
          {
            tone: s.stage === 3 ? "danger" : "active",
            label: ko
              ? "비활성 목록 Inactive (머리 진입 -> 꼬리 회수)"
              : "Inactive list (enter head -> reclaim tail)",
            boxes: s.inactiveList.map((page, i) => ({ id: `inactive-${i}`, ...page })),
          },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: s.verdictTone === "danger" || s.verdictTone === "done" ? s.verdictTone : "active",
            label: ko
              ? "시계 원형 프레임 (A=1 -> 0 기회, A=0 -> 교체)"
              : "Clock frames (A=1 -> clear, A=0 -> evict)",
            boxes: s.slots.map((slot, i) => ({ id: `frame-${i}`, ...slot })),
            hand: { at: `frame-${s.handIdx}`, label: ko ? "바늘" : "hand" },
          },
          {
            bare: true,
            boxes: [
              { id: "ref", tone: "active", label: s.refLabel },
              {
                id: "count",
                tone: s.stage === 4 ? "done" : "dark",
                label: ko
                  ? `부재 ${s.faults} | 적중 ${s.hits}`
                  : `Faults ${s.faults} | Hits ${s.hits}`,
              },
            ],
          },
        ]}
      />
    ),
);
