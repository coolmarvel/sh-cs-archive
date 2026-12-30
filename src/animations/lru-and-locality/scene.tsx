"use client";

// LRU: 최근 사용 기록과 스택 성질 (레슨 lru-and-locality).
import { Cards, Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "LRU 최근 사용 갱신과 스택 성질", en: "LRU recency tracking and stack property" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "stack-prop") {
      const [three, four, nested] = ko
        ? ["3칸 C(3)", "4칸 C(4)", "포함?"]
        : ["3f C(3)", "4f C(4)", "subset?"];
      return (
        <Cards
          tone={s.verdictTone}
          verdict={s.verdict}
          cards={[
            {
              id: "lru",
              title: ko ? "LRU (참조 7 시점)" : "LRU (at ref 7)",
              tone: s.stage === 2 ? "dark" : "done",
              lift: s.stage <= 1,
              rows: [
                { name: three, value: "{ 5, 1, 2 }" },
                { name: four, value: "{ 5, 1, 2, 4 }" },
                { name: nested, value: ko ? "성립 (부재 10 -> 8)" : "yes (10 -> 8)" },
              ],
            },
            {
              id: "fifo",
              title: ko ? "FIFO (참조 7 시점)" : "FIFO (at ref 7)",
              tone: s.stage === 2 ? "danger" : s.stage === 3 ? "focus" : "dark",
              lift: s.stage === 2,
              rows: [
                { name: three, value: "{ 5, 1, 2 }" },
                { name: four, value: "{ 5, 2, 3, 4 }" },
                { name: nested, value: ko ? "깨짐! (1 없음)" : "broken! (no 1)" },
              ],
            },
          ]}
        />
      );
    }
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: s.verdictTone === "done" ? "done" : "active",
            label: ko
              ? "LRU 3칸 (가장 오래 안 쓴 페이지 교체)"
              : "LRU 3 frames (evict least recently used)",
            boxes: s.slots.map((slot, i) => ({ id: `frame-${i}`, ...slot })),
          },
          {
            bare: true,
            boxes: [
              { id: "ref", tone: "active", label: s.refLabel },
              {
                id: "count",
                tone: s.stage === 3 ? "done" : "dark",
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
