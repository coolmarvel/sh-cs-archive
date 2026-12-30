"use client";

// 페이지 회수와 부재 세기 (레슨 page-fault-counting).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

/** 회수하는 길마다의 색: 버림, 파일 되쓰기, 스왑 */
const PATHS = ["done", "focus", "violet"] as const;

export default scene(
  { ko: "페이지 회수 경로와 필수 부재", en: "Page reclaim paths and compulsory misses" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "compulsory")
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              tone: s.activeIdx >= 3 ? "done" : "active",
              on: s.activeIdx > 0,
              label: ko
                ? "물리 프레임 3칸 (참조열 1 2 3 4 5)"
                : "3 physical frames (trace 1 2 3 4 5)",
              boxes: s.slots.map((slot, i) => ({ id: `frame-${i}`, ...slot })),
            },
            {
              bare: true,
              boxes: [
                {
                  id: "distinct",
                  tone: "active",
                  label: ko ? `처음 본 페이지: ${s.distinct}종` : `Distinct pages: ${s.distinct}`,
                },
                {
                  id: "faults",
                  tone: s.faults >= 5 ? "done" : "focus",
                  label: ko ? `필수 부재: ${s.faults}번` : `Compulsory misses: ${s.faults}`,
                },
              ],
            },
          ]}
        />
      );
    const all = s.activeIdx < 0;
    const paths = ko
      ? [
          ["즉시 버림", "쓰기 0 I/O"],
          ["파일 되쓰기", "장치에 저장"],
          ["스왑 저장", "스왑 공간"],
        ]
      : [
          ["Drop now", "0 disk I/O"],
          ["File flush", "write back"],
          ["Swap out", "swap space"],
        ];
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: "idle",
            on: !all,
            label: ko ? "가득 찬 물리 메모리 (빈 프레임 0)" : "Full physical RAM (0 free frames)",
            boxes: s.slots.map((slot, i) => ({
              id: `page-${i}`,
              ...slot,
              lift: s.activeIdx === i,
            })),
          },
          {
            tone: PATHS[s.activeIdx] ?? "idle",
            on: !all,
            label: ko ? "페이지 종류별 회수 경로" : "Reclaim path by page kind",
            boxes: paths.map(([label, sub], i) => ({
              id: `path-${i}`,
              label,
              sub,
              tone: s.activeIdx === i ? PATHS[i] : "dark",
              lift: s.activeIdx === i,
            })),
          },
        ]}
        links={PATHS.map((tone, i) => ({
          from: `page-${i}`,
          to: `path-${i}`,
          tone: all || s.activeIdx === i ? tone : "idle",
          active: s.activeIdx === i,
        }))}
      />
    );
  },
);
