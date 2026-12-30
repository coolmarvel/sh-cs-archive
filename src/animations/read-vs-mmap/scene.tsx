"use client";

// read 와 mmap: 복사하느냐, 붙이느냐 (레슨 read-vs-mmap).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "read 복사와 mmap 매핑, 그리고 시그널", en: "read vs mmap and boundary signals" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode === "copy-vs-map") {
      const mapped = s.step >= 2;
      return (
        <Rooms
          tone={s.verdictTone}
          verdict={s.verdict}
          rooms={[
            {
              label: ko ? "프로세스 주소 공간" : "Process address space",
              tone: mapped ? "active" : "focus",
              on: s.step > 0,
              boxes: [
                {
                  id: "fd",
                  tone: s.fdOpen ? "dark" : "ghost",
                  label: s.fdOpen ? "fd = 3" : "fd closed",
                  sub: s.fdOpen ? "data.bin" : "close(3)",
                  gone: !s.fdOpen,
                },
                {
                  id: "buf",
                  tone: s.step === 1 ? "focus" : "ghost",
                  label: ko ? "buf (사본)" : "buf (copy)",
                  sub: s.userBuf,
                  lift: s.step === 1,
                },
                {
                  id: "pte",
                  tone: s.step >= 3 ? "done" : mapped ? "active" : "ghost",
                  label: "VMA + PTE",
                  sub: s.pteTarget,
                  lift: mapped,
                },
              ],
            },
            {
              chain: true,
              label: ko ? "커널 페이지 캐시와 디스크" : "Kernel page cache & disk",
              tone: mapped ? "active" : "idle",
              on: s.step > 0,
              boxes: [
                {
                  id: "cache",
                  tone: s.step === 1 ? "focus" : mapped ? "done" : "active",
                  label: `F0: '${s.cacheData}'`,
                  sub: ko ? "페이지 캐시" : "page cache",
                  lift: s.step >= 1,
                },
                { id: "disk", tone: "dark", label: `disk: '${s.diskData}'`, sub: "data.bin" },
              ],
            },
          ]}
          links={[
            { from: "disk", to: "cache", tone: "idle", active: false },
            s.step === 1 && { from: "cache", to: "buf", tone: "focus" },
            mapped && { from: "pte", to: "cache", tone: s.step >= 3 ? "done" : "active" },
          ]}
        />
      );
    }
    const hit = s.signal !== "none";
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label:
              s.step <= 1
                ? ko
                  ? "100 B 파일의 1페이지 매핑 (4,096 B)"
                  : "1-page mapping of a 100 B file (4,096 B)"
                : s.step <= 3
                  ? ko
                    ? "8,192 B 매핑 뒤 ftruncate(4096)"
                    : "8,192 B mapping after ftruncate(4096)"
                  : ko
                    ? "읽기 전용 매핑 (PROT_READ)"
                    : "Read-only mapping (PROT_READ)",
            tone: hit ? "danger" : "active",
            boxes: [
              {
                id: "left",
                tone: s.leftTone,
                label: s.leftLabel,
                sub: s.leftSub,
                lift: s.step === 0 || s.step === 4,
              },
              {
                id: "right",
                tone: s.rightTone,
                label: s.rightLabel,
                sub: s.rightSub,
                lift: s.step === 1 || s.step === 3 || s.step === 4,
              },
            ],
          },
          {
            label: ko ? "잘못된 접근이 내는 두 시그널" : "Two signals on invalid access",
            tone: hit ? "danger" : "idle",
            on: hit,
            boxes: [
              {
                id: "sigbus",
                tone: s.signal === "sigbus" ? "danger" : "dark",
                label: "SIGBUS (7)",
                sub: ko ? "파일 끝 너머 페이지" : "page past EOF",
                lift: s.signal === "sigbus",
              },
              {
                id: "sigsegv",
                tone: s.signal === "sigsegv" ? "danger" : "dark",
                label: "SIGSEGV (11)",
                sub: ko ? "권한 위반/미매핑" : "prot/unmapped",
                lift: s.signal === "sigsegv",
              },
            ],
          },
        ]}
        links={[hit && { from: "right", to: s.signal }]}
      />
    );
  },
);
