"use client";

// 하드 링크: 같은 inode 에 이름 하나 더 (레슨 hard-links-and-link-count).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "하드 링크 공유와 디렉터리 링크 수", en: "Hard link sharing & directory link count" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "hard-link") {
      const shared = s.step >= 1 && s.step <= 3;
      const now = s.step === 2 ? "done" : "active";
      return (
        <Rooms
          across
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: ko ? "디렉터리 이름표" : "Directory entries",
              boxes: [
                { id: "d0", ...s.dir0, lift: s.step === 0 || s.step === 4 },
                { id: "d1", ...s.dir1, lift: shared },
              ],
            },
            {
              label: ko ? "inode 표" : "Inode table",
              boxes: [
                { id: "i0", ...s.ino0, lift: shared },
                { id: "i1", ...s.ino1, lift: s.step === 4 },
              ],
            },
            {
              label: ko ? "데이터 블록" : "Data block",
              boxes: [{ id: "b0", ...s.blk0, lift: s.step === 2 }],
            },
          ]}
          links={[
            s.wire0 && { from: "d0", to: "i0", tone: now, blocked: s.wire0Broken },
            s.wire1 && { from: "d1", to: "i0", tone: s.step === 1 ? "focus" : now },
            s.wireBlk && { from: "i0", to: "b0", tone: now },
          ]}
        />
      );
    }
    const below = s.dirInoLinks - 2;
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko
              ? "디렉터리 d (#13) 를 가리키는 이름들"
              : "Entries pointing to directory d (#13)",
            boxes: s.refs.map(({ id, label, sub, tone }) => ({
              id,
              label,
              sub,
              tone,
              lift: tone === "focus" || tone === "active",
            })),
          },
          {
            label: ko
              ? "inode 상태: 일반 파일은 d 를 가리키지 않음"
              : "Inodes: regular file does not point to d",
            boxes: [
              {
                id: "dir",
                tone: s.step === 3 ? "done" : s.step === 2 ? "focus" : "active",
                label: `d (#13): links=${s.dirInoLinks}`,
                sub: ko ? `2 + 하위 ${below}개` : `2 + ${below} subdirs`,
                lift: s.step !== 1,
              },
              {
                id: "file",
                tone: !s.fileVisible ? "ghost" : s.step === 1 ? "focus" : "dark",
                label: s.fileVisible ? "d/f (#14)" : "-",
                sub: s.fileVisible
                  ? ko
                    ? "일반 파일 (.. 없음)"
                    : "regular (no ..)"
                  : ko
                    ? "없음"
                    : "none",
                lift: s.step === 1,
              },
            ],
          },
        ]}
        links={s.refs.map(
          ({ id, tone, connected }) =>
            connected && {
              from: id,
              to: "dir",
              tone: tone === "focus" || tone === "done" ? tone : "active",
            },
        )}
      />
    );
  },
);
