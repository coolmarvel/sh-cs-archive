"use client";

// 디스크가 아닌 곳: /proc, /sys, /dev, tmpfs (레슨 virtual-filesystems).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

const PATHS = [
  { path: "/proc", type: "proc", tone: "violet" },
  { path: "/sys", type: "sysfs", tone: "active" },
  { path: "/dev", type: "devtmpfs", tone: "focus" },
  { path: "/run", type: "tmpfs", tone: "done" },
] as const;

export default scene(
  { ko: "가상 파일 시스템과 메모리 파일 시스템", en: "Virtual & memory-backed filesystems" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "proc-read" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "사용자 프로세스" : "User process",
            on: s.step > 0,
            boxes: [
              {
                id: "caller",
                tone: s.step === 1 ? "active" : "dark",
                label: s.procCaller,
                sub: ko ? "호출자" : "caller",
                lift: s.step === 1,
              },
              {
                id: "out",
                tone: s.step === 3 ? "done" : s.step === 0 ? "idle" : "active",
                label: s.procOutput,
                sub: "/proc/self/status",
                lift: s.step === 3,
              },
            ],
          },
          {
            label: ko ? "커널 메모리 (디스크 I/O 없음)" : "Kernel memory (0 disk I/O)",
            boxes: [
              {
                id: "self",
                tone: s.step === 1 ? "active" : s.step >= 2 ? "violet" : "dark",
                label: s.selfTarget,
                sub: ko ? "동적 심볼릭 링크" : "dynamic symlink",
                lift: s.step === 1,
              },
              {
                id: "task",
                tone: s.step === 2 ? "violet" : s.step === 3 ? "done" : "dark",
                label: s.kernState,
                sub: "procfs",
                lift: s.step >= 2,
              },
            ],
          },
        ]}
        links={[
          s.step >= 1 && { from: "caller", to: "self", tone: "active", active: s.step === 1 },
          s.step >= 2 && { from: "task", to: "out", tone: s.step === 3 ? "done" : "violet" },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "디스크에 없는 네 가지 경로" : "Four non-disk paths in the tree",
            boxes: PATHS.map(({ path, type, tone }, i) => ({
              id: `path${i}`,
              label: path,
              sub: type,
              tone: s.activeIdx === i ? tone : "dark",
              lift: s.activeIdx === i,
            })),
          },
          {
            label: ko ? "선택한 경로의 실체와 예시" : "Backing store & example of selected path",
            boxes: [
              { id: "where", tone: s.verdictTone, label: s.fsType, sub: s.fsWhere, lift: true },
              { id: "example", tone: "dark", label: s.fsExample, sub: s.fsBehavior },
            ],
          },
        ]}
        links={[
          {
            from: `path${s.activeIdx}`,
            to: "where",
            tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
          },
        ]}
      />
    ),
);
