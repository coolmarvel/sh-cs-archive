"use client";

// 심볼릭 링크: 경로 파일, 매달린 링크, 끝 슬래시 함정 (레슨 symbolic-links-and-traps).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "심볼릭 링크, 매달린 링크와 끝 슬래시", en: "Symbolic links, dangling & trailing slash" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "dangling") {
      const now = s.step === 5 ? "done" : s.step === 2 ? "focus" : "active";
      const link = s.symLookup === "broken" ? "danger" : s.step === 5 ? "done" : "violet";
      const opened = s.step === 2 || s.step === 5;
      return (
        <Rooms
          across
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: ko ? "디렉터리 이름표" : "Directory entries",
              boxes: [
                { id: "d0", ...s.dir0, lift: opened },
                { id: "d1", ...s.dir1, lift: s.step >= 1 },
              ],
            },
            {
              label: ko ? "inode 표" : "Inode table",
              boxes: [
                { id: "i0", ...s.ino0, lift: opened },
                { id: "i1", ...s.ino1, lift: s.step >= 1 },
              ],
            },
            {
              label: ko ? "데이터 블록" : "Data block",
              boxes: [{ id: "b0", ...s.blk0, lift: opened }],
            },
          ]}
          links={[
            s.wireDir0Ino0 && { from: "d0", to: "i0", tone: now },
            s.wireDir1Ino1 && { from: "d1", to: "i1", tone: link },
            s.wireIno0Blk0 && { from: "i0", to: "b0", tone: now },
            s.symLookup !== "none" && {
              from: "i1",
              to: "d0",
              tone: link,
              dashed: true,
              blocked: s.symLookup === "broken",
            },
          ]}
        />
      );
    }
    const bad = s.relFailed || s.slashDanger;
    const side = s.step < 2 ? "l" : "r";
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            chain: true,
            label:
              s.step < 2
                ? ko
                  ? "상대 경로 심볼릭 링크 (/srv 에서 실행)"
                  : "Relative symlink (run from /srv)"
                : ko
                  ? "디렉터리 심볼릭 링크 지우기 (dl -> real)"
                  : "Removing directory symlink (dl -> real)",
            boxes: [
              { id: "tl", ...s.topLeft, lift: s.step >= 2 },
              { id: "tr", ...s.topRight, lift: s.step < 2 || s.step === 3 },
            ],
          },
          {
            label:
              s.step < 2
                ? ko
                  ? "커널이 실제로 찾는 경로"
                  : "Path the kernel actually looks up"
                : ko
                  ? "대상 디렉터리 real/ 와 안의 파일 f"
                  : "Target directory real/ and file real/f",
            boxes: [
              { id: "bl", ...s.botLeft, lift: s.step < 2 },
              { id: "br", ...s.botRight, lift: s.step === 3 },
            ],
          },
        ]}
        links={[
          { from: "tl", to: "tr", tone: bad ? "danger" : "active" },
          {
            from: `t${side}`,
            to: `b${side}`,
            tone: bad ? "danger" : "done",
            blocked: s.relFailed,
            dashed: s.step === 2,
            active: !s.relFailed && s.step !== 2,
          },
        ]}
      />
    );
  },
);
