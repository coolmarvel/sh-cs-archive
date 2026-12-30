"use client";

// 이름 바꾸기와 바꿔치기: rename, current 배포, 로그 교체 (레슨 rename-atomic-replace-and-logrotate).
import { Rooms, scene, type Tone } from "@/components/stage";
import { describe, scenarios } from "./frames";

/** 이 단계에서 바뀐 칸 */
const isNow = (tone: Tone) => tone === "focus" || tone === "done" || tone === "danger";

export default scene(
  { ko: "로그 교체와 원자적 바꿔치기", en: "Log rotation & atomic replace" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "logrotate" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko
              ? "디렉터리 이름표와 서버의 열린 fd 3"
              : "Directory entries & server open fd 3",
            boxes: [
              { id: "d0", ...s.dir0, lift: s.step === 1 || s.step === 3 },
              { id: "d1", ...s.dir1, lift: s.step === 2 || s.step === 4 },
              { id: "fd", ...s.procFd, lift: s.step === 3 || s.step === 4 },
            ],
          },
          {
            label: ko ? "실제 inode 와 쌓이는 로그 내용" : "Inodes & log lines written",
            boxes: [
              { id: "i13", ...s.ino13, lift: s.step === 1 || s.step === 3 },
              { id: "i14", ...s.ino14, lift: s.step === 2 || s.step === 4 },
            ],
          },
        ]}
        links={[
          s.dir0Target && {
            from: "d0",
            to: `i${s.dir0Target}`,
            tone: s.step === 3 ? "danger" : s.step === 1 ? "focus" : "active",
          },
          s.dir1Target && {
            from: "d1",
            to: `i${s.dir1Target}`,
            tone: s.step === 4 ? "done" : "active",
          },
          {
            from: "fd",
            to: `i${s.fdTarget}`,
            tone: s.step === 3 ? "danger" : s.step === 4 ? "done" : "active",
          },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label:
              s.step < 3
                ? ko
                  ? "디렉터리 이름표 (임시 파일 -> rename)"
                  : "Directory entries (temp file -> rename)"
                : ko
                  ? "배포 current 링크 전환"
                  : "Deploy current symlink switch",
            boxes: s.slotsTop.map((slot) => ({ ...slot, lift: isNow(slot.tone) })),
          },
          {
            label:
              s.step < 3
                ? ko
                  ? "inode: 바꿔치기하면 새 inode 가 됨"
                  : "Inodes: atomic replace creates a new inode"
                : ko
                  ? "릴리스 디렉터리 rel/1 과 rel/2"
                  : "Release directories rel/1 and rel/2",
            boxes: s.slotsBot.map((slot) => ({ ...slot, lift: isNow(slot.tone) })),
          },
        ]}
        links={s.links.map(({ fromIdx, toIdx, tone }) => ({
          from: s.slotsTop[fromIdx].id,
          to: s.slotsBot[toIdx].id,
          tone,
        }))}
      />
    ),
);
