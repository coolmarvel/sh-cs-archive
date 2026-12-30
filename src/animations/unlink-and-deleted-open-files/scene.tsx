"use client";

// rm 이 지우는 것: unlink 와 열린 채 지운 파일 (레슨 unlink-and-deleted-open-files).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "열린 채 지운 파일: df 대 du 와 회수", en: "Deleted open files: df vs du & reclaim" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "df-vs-du" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "참조: 디렉터리 이름표와 열린 서술자" : "References: dir entry & open fd",
            boxes: [
              { id: "dir", ...s.dirEntry, lift: s.step === 0 || s.step === 3 },
              { id: "fd", ...s.procFd, lift: s.step === 1 || s.step === 2 },
            ],
          },
          {
            label: ko
              ? "해제 조건: links = 0 이고 opens = 0 일 때만 반환"
              : "Free rule: only when links = 0 AND opens = 0",
            boxes: [
              { id: "i13", ...s.ino13, lift: s.step === 1 || s.step === 2 },
              { id: "i14", ...s.ino14, lift: s.step === 3 || s.step === 4 },
            ],
          },
          {
            label: ko ? "사용량 계산 비교: df 대 du" : "Disk usage view: df vs du",
            boxes: [
              {
                id: "df",
                tone: s.dfTone,
                label: `df: ${s.dfBlocks} blk`,
                sub: ko ? "FS 할당 블록" : "allocated blocks",
                lift: s.dfBlocks !== s.duBlocks,
              },
              {
                id: "du",
                tone: s.duTone,
                label: `du: ${s.duBlocks} blk`,
                sub: ko ? "이름표 블록" : "named blocks",
                lift: s.dfBlocks !== s.duBlocks,
              },
            ],
          },
        ]}
        links={[
          s.wireDir13 && { from: "dir", to: "i13", tone: "active" },
          s.wireFd13 && {
            from: "fd",
            to: "i13",
            tone: s.step === 1 || s.step === 2 ? "danger" : "active",
          },
          s.wireDir14 && { from: "dir", to: "i14", tone: s.step === 4 ? "done" : "active" },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            chain: true,
            label: s.blocked
              ? ko
                ? "윈도우 NTFS: 열린 파일 삭제 시도"
                : "Windows NTFS: delete while open"
              : ko
                ? "리눅스: 재시작 없이 공간 회수"
                : "Linux: reclaim space without restart",
            boxes: [
              { id: "action", tone: s.actionTone, label: s.actionLabel, sub: s.actionSub },
              { id: "target", tone: s.targetTone, label: s.targetLabel, sub: s.targetSub },
            ],
          },
          {
            label: ko ? "디스크 및 파일 이름 결과" : "Result on disk & file name",
            boxes: [
              {
                id: "disk",
                tone: s.diskTone,
                label: s.diskLabel,
                sub: s.diskSub,
                lift: s.step === 1 || s.step === 3,
              },
            ],
          },
        ]}
        links={[
          {
            from: "action",
            to: "target",
            tone: s.step === 1 ? "focus" : "active",
            blocked: s.blocked,
          },
        ]}
      />
    ),
);
