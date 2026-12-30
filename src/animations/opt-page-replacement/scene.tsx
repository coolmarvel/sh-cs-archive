"use client";

// OPT: 가장 늦게 쓰일 페이지를 내보내는 최적 교체 (레슨 opt-page-replacement).
import { Cards, Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "OPT: 미래를 아는 최적 교체", en: "OPT: optimal replacement yardstick" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "yardstick" ? (
      <Cards
        tone={s.verdictTone}
        verdict={s.verdict}
        cards={[
          {
            id: "three",
            title: ko ? "Belady 참조열: 3칸" : "Belady trace: 3 frames",
            tone: s.stage === 1 ? "active" : s.stage === 3 ? "done" : "dark",
            lift: s.stage === 1,
            rows: [
              { name: "OPT", value: ko ? "부재 7 (최적)" : "7 faults (min)" },
              { name: "FIFO", value: ko ? "부재 9" : "9 faults" },
              { name: "LRU", value: ko ? "부재 10" : "10 faults" },
            ],
          },
          {
            id: "four",
            title: ko ? "Belady 참조열: 4칸" : "Belady trace: 4 frames",
            tone: s.stage === 2 ? "focus" : s.stage === 3 ? "done" : "dark",
            lift: s.stage === 2,
            rows: [
              { name: "OPT", value: ko ? "부재 6 (최적)" : "6 faults (min)" },
              { name: "LRU", value: ko ? "부재 8" : "8 faults" },
              { name: "FIFO", value: ko ? "부재 10 (증가!)" : "10 faults (up!)" },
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
            tone: s.verdictTone === "danger" || s.verdictTone === "done" ? s.verdictTone : "active",
            label: ko
              ? "OPT 3칸 프레임 (가장 늦게 쓰일 페이지 교체)"
              : "OPT 3 frames (evict furthest next use)",
            boxes: s.slots.map((slot, i) => ({ id: `frame-${i}`, ...slot })),
          },
          {
            bare: true,
            boxes: [
              {
                id: "ref",
                tone: s.verdictTone === "danger" ? "danger" : "active",
                label: s.refLabel,
              },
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
