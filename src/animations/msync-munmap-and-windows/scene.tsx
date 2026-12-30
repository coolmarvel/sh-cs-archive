"use client";

// msync, munmap, 그리고 윈도우의 파일 매핑 (레슨 msync-munmap-and-windows).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "msync, munmap 과 윈도우 파일 매핑", en: "msync, munmap & Windows file mapping" },
  { scenarios, describe },
  (s, _view, ko) => {
    const boxes = {
      f0: { tone: s.f0Tone, label: s.f0Label, sub: s.f0Sub },
      f1: { tone: s.f1Tone, label: s.f1Label, sub: s.f1Sub },
      disk: { tone: s.diskTone, label: s.diskLabel, sub: s.diskSub },
    };
    if (s.mode === "windows-two-step")
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              chain: true,
              fold: 1,
              label: ko ? "윈도우 2단계 파일 매핑 흐름" : "Windows 2-step file mapping pipeline",
              boxes: [
                { id: "file", ...boxes.f0, lift: s.step === 0 || s.step === 3 },
                { id: "section", ...boxes.f1, lift: s.step === 1 },
                { id: "view", ...boxes.disk, lift: s.step === 2 || s.step === 3 },
              ],
            },
          ]}
          links={[
            (s.step === 1 || s.step === 2) && {
              from: "file",
              to: "section",
              tone: "active",
              active: s.step === 1,
            },
            s.step === 2 && { from: "section", to: "view", tone: "violet" },
          ]}
        />
      );
    const alive = s.vmaAlive;
    const freed = ko ? "VMA 해제됨" : "VMA unmapped";
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "프로세스 VMA 와 PTE" : "Process VMA & PTEs",
            tone: alive ? "active" : "danger",
            on: alive || s.step === 4,
            boxes: [
              {
                id: "shared",
                tone: alive ? "active" : s.step === 4 ? "danger" : "ghost",
                label: alive ? "MAP_SHARED (rw-s)" : freed,
                sub: alive ? "-> F0" : "munmap()",
                gone: !alive,
              },
              {
                id: "private",
                tone: alive ? "violet" : "ghost",
                label: alive ? "MAP_PRIVATE (rw-p)" : freed,
                sub: alive ? "-> F1" : "munmap()",
                gone: !alive,
              },
            ],
          },
          {
            label: ko ? "물리 프레임과 디스크의 운명" : "Fate of physical frames & disk",
            boxes: [
              { id: "f0", ...boxes.f0, lift: s.step === 2 || s.step === 3 },
              { id: "f1", ...boxes.f1, lift: s.step === 3 || s.step === 4 },
              { id: "disk", ...boxes.disk, lift: s.step === 2 },
            ],
          },
        ]}
        links={[
          alive && {
            from: "shared",
            to: "f0",
            tone: s.step === 2 ? "done" : "focus",
            active: s.step === 2,
          },
          alive && { from: "private", to: "f1", tone: "violet", active: false },
        ]}
      />
    );
  },
);
