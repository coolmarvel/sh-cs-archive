"use client";

// smaps 의 네 분류와 RSS, PSS (레슨 maps-smaps-and-pss).
import { Cards, Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "smaps 분류 전환과 RSS 대 PSS", en: "smaps classification & RSS vs PSS" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "smaps-flip") {
      const shared = s.step === 1 ? "active" : undefined;
      const copied = s.step === 3 ? "violet" : undefined;
      return (
        <Cards
          tone={s.verdictTone}
          verdict={s.verdict}
          cards={[
            {
              id: "maps",
              title: ko ? "maps 권한과 Rss / Pss" : "maps perms & Rss / Pss",
              tone: s.step === 1 ? "active" : s.step === 0 ? "focus" : "dark",
              rows: [
                { name: "maps", value: `${s.perms} /tmp/data.bin` },
                {
                  name: ko ? "매핑 수" : "PTEs",
                  value: `${s.procsSharing} ${ko ? "프로세스" : "proc(s)"}`,
                  mono: false,
                },
                { name: "Rss", value: `${s.rssKb} kB` },
                { name: "Pss", value: `${s.pssKb} kB`, tone: shared },
              ],
            },
            {
              id: "smaps",
              title: ko ? "smaps 상세 (8 kB 파일)" : "smaps breakdown (8 kB file)",
              tone: copied ?? shared ?? "dark",
              rows: [
                { name: "Shared_Clean", value: `${s.sharedCleanKb} kB`, tone: shared },
                {
                  name: "Private_Clean",
                  value: `${s.privateCleanKb} kB`,
                  tone: s.step === 0 ? "focus" : undefined,
                },
                { name: "Private_Dirty", value: `${s.privateDirtyKb} kB`, tone: copied },
                { name: "Anonymous", value: `${s.anonKb} kB`, tone: copied },
              ],
            },
          ]}
        />
      );
    }
    const each = s.step === 1 ? `RSS ${s.rssEach}k` : s.step >= 2 ? `PSS ${s.pssEach}k` : "12+4k";
    const real = s.step === 0 || s.step === 3;
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            tone: s.step === 1 ? "danger" : s.step >= 2 ? "active" : "idle",
            label: ko
              ? "4개 프로세스 (공유 12 kB + 개인 4 kB)"
              : "4 processes (12 kB shared + 4 kB priv)",
            boxes: [1, 2, 3, 4].map((n) => ({
              id: `P${n}`,
              label: `P${n}`,
              sub: each,
              tone: s.step === 1 ? "danger" : s.step >= 2 ? "active" : "dark",
              lift: s.step === 1 || s.step === 2,
            })),
          },
          {
            tone: s.step === 3 ? "done" : s.step === 1 ? "danger" : "idle",
            on: s.step > 0,
            label: ko ? "전체 메모리 합계 비교" : "Total memory sum comparison",
            boxes: [
              {
                id: "rss",
                label: ko ? "RSS 합" : "Sum RSS",
                sub: `${s.sumRss} kB`,
                tone: s.step === 1 ? "danger" : "dark",
                lift: s.step === 1,
              },
              {
                id: "ram",
                label: ko ? "실제 RAM" : "Real RAM",
                sub: `${s.actualRam} kB`,
                tone: real ? "done" : "active",
                lift: real,
              },
              {
                id: "pss",
                label: ko ? "PSS 합" : "Sum PSS",
                sub: `${s.sumPss} kB`,
                tone: s.step === 3 ? "done" : s.step === 2 ? "active" : "dark",
                lift: s.step >= 2,
              },
            ],
          },
        ]}
      />
    );
  },
);
