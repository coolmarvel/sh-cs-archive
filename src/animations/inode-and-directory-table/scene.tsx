"use client";

// 이름은 파일 밖에: 디렉터리 표와 inode (레슨 inode-and-directory-table).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  {
    ko: "디렉터리 표, inode 분리와 inode 고갈",
    en: "Directory table, inode separation & exhaustion",
  },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "lookup-reuse") {
      const used = s.step === 1 || s.step === 2 || s.step === 4;
      const on = s.step > 0;
      return (
        <Rooms
          across
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              on,
              label: ko ? "디렉터리 표 (/work)" : "Directory (/work)",
              boxes: [
                { id: "d0", ...s.dir0, lift: used },
                { id: "d1", ...s.dir1 },
              ],
            },
            {
              on,
              label: ko ? "inode 표 (이름 없음)" : "Inode table (no name)",
              boxes: [
                { id: "i0", ...s.ino0, lift: used },
                { id: "i1", ...s.ino1 },
              ],
            },
            {
              on,
              label: ko ? "데이터 블록" : "Data blocks",
              boxes: [
                { id: "b0", ...s.blk0, lift: s.step === 2 || s.step === 4 },
                { id: "b1", ...s.blk1 },
              ],
            },
          ]}
          links={[
            s.wireDirIno && { from: "d0", to: "i0", tone: s.wireTone },
            s.wireInoBlk && { from: "i0", to: "b0", tone: s.wireTone },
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
            tone: s.enospcHit ? "danger" : undefined,
            label: ko ? "inode 표: df -i (예시 한도 3칸)" : "Inode table: df -i (example limit 3)",
            boxes: s.inoSlots.map(({ id, owner, tone }) => ({
              id: `ino-${id}`,
              tone,
              label: id,
              sub: owner,
              lift: tone === "focus" || tone === "danger",
            })),
          },
          {
            tone: s.enospcHit ? "done" : undefined,
            label: ko
              ? "데이터 블록: df -h (예시 4칸, 빈 자리 남음)"
              : "Data blocks: df -h (example 4 slots, space left)",
            boxes: s.blkSlots.map(({ id, owner, tone }) => ({
              id: `blk-${id}`,
              tone,
              label: id,
              sub: owner,
              lift: tone === "done",
            })),
          },
        ]}
      />
    );
  },
);
