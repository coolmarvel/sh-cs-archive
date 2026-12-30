"use client";

// FIFO 와 Belady 의 이상 현상 (레슨 fifo-and-belady-anomaly).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "FIFO 3칸 대 4칸: Belady 의 이상 현상", en: "FIFO 3 vs 4 frames: Belady's anomaly" },
  { scenarios, describe },
  (s, _view, ko) => {
    const bad = s.verdictTone === "danger";
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: bad || s.verdictTone === "done" ? s.verdictTone : "active",
            fold: s.slots.length > 3 ? 2 : undefined,
            label:
              s.mode === "fifo3"
                ? ko
                  ? "FIFO 3칸 (가장 먼저 들어온 페이지 교체)"
                  : "FIFO 3 frames (evict oldest loaded)"
                : ko
                  ? "FIFO 4칸 (칸을 하나 늘렸을 때)"
                  : "FIFO 4 frames (one extra frame)",
            boxes: s.slots.map((slot, i) => ({ id: `${s.mode}-${i}`, ...slot })),
          },
          {
            bare: true,
            boxes: [
              { id: "ref", tone: bad ? "danger" : "active", label: s.refLabel },
              {
                id: "count",
                tone: bad ? "danger" : "done",
                label: ko
                  ? `부재 ${s.faults} | 적중 ${s.hits}`
                  : `Faults ${s.faults} | Hits ${s.hits}`,
              },
            ],
          },
        ]}
      />
    );
  },
);
