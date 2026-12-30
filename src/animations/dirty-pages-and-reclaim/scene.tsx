"use client";

// 더티 페이지와 리눅스 회수 (레슨 dirty-pages-and-reclaim).
import { Cards, Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "더티 페이지 되쓰기와 리눅스 워터마크", en: "Dirty page writeback and Linux watermarks" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "dirty-evict") {
      const evict = ko ? "회수 방법" : "evict";
      const lab = ko ? "64 MiB 실측" : "64 MiB lab";
      const flush = ko
        ? s.stage >= 2
          ? "되쓰기 완료 (wb 1)"
          : "먼저 디스크에 쓰기"
        : s.stage >= 2
          ? "flushed (wb 1)"
          : "flush to disk first";
      return (
        <Cards
          tone={s.verdictTone}
          verdict={s.verdict}
          cards={[
            {
              id: "clean",
              title: ko ? "깨끗한 페이지 (D=0)" : "Clean page (D=0)",
              tone: s.stage === 0 || s.stage === 3 ? "done" : "dark",
              lift: s.stage === 0,
              rows: [
                { name: "D bit", value: "0 (clean)" },
                { name: evict, value: ko ? "즉시 버림 (0 I/O)" : "drop now (0 I/O)", mono: false },
                { name: lab, value: "1.0 ~ 2.0 ms" },
              ],
            },
            {
              id: "dirty",
              title: ko ? "더티 페이지 (D=1, 페이지 3)" : "Dirty page (D=1, page 3)",
              tone: s.stage === 1 ? "danger" : s.stage >= 2 ? "focus" : "dark",
              lift: s.stage === 1 || s.stage === 2,
              rows: [
                { name: "D bit", value: "1 (dirty)" },
                { name: evict, value: flush, mono: false },
                { name: lab, value: "39 ~ 44 ms" },
              ],
            },
          ]}
        />
      );
    }
    const now = (["done", "focus", "danger"] as const)[s.stage] ?? "active";
    const percent = Math.round(s.freeRatio * 100);
    const marks = [
      { id: "high", sub: ko ? "즉시 할당" : "fast alloc" },
      { id: "low", sub: ko ? "kswapd 깨움" : "wake kswapd" },
      { id: "min", sub: ko ? "직접 회수!" : "direct stall!" },
    ];
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        level={{
          label: ko ? `빈 메모리 수준: ${percent}%` : `Free memory level: ${percent}%`,
          value: s.freeRatio,
          tone: now,
        }}
        rooms={[
          {
            tone: now,
            label: ko ? "리눅스 회수 워터마크 세 단계" : "Three Linux reclaim watermarks",
            boxes: marks.map(({ id, sub }, i) => ({
              id,
              label: id,
              sub,
              tone: s.stage === i ? now : "dark",
              lift: s.stage === i,
            })),
          },
        ]}
      />
    );
  },
);
