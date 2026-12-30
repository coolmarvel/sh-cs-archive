"use client";

// ls -l 읽기와 9개 권한 비트 (레슨 ls-and-mode-bits).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "ls -l 권한 표와 root, 링크 예외", en: "ls -l mode bits, root & symlink rules" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "ls-columns" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "ls -l 맨 앞 10글자 (-rw-r-----)" : "First 10 chars of ls -l (-rw-r-----)",
            boxes: s.cells.map((c) => ({ ...c, lift: c.tone !== "dark" })),
          },
          {
            label: ko ? "해석 결과 (예시: sh:dev report.txt)" : "Decoded meaning (example sh:dev)",
            boxes: [
              { id: "meta", tone: s.verdictTone, label: s.metaLabel, sub: s.metaSub, lift: true },
            ],
          },
        ]}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            chain: true,
            label:
              s.step < 3
                ? ko
                  ? "root(CAP_DAC_OVERRIDE) 접근 검사"
                  : "root (CAP_DAC_OVERRIDE) access check"
                : ko
                  ? "심볼릭 링크에 chmod 적용"
                  : "Running chmod on a symlink",
            boxes: [
              { id: "actor", tone: s.actorTone, label: s.actorLabel, sub: s.actorSub },
              { id: "target", tone: s.targetTone, label: s.targetLabel, sub: s.targetSub },
            ],
          },
          {
            label: ko ? "커널 판정 및 변경 결과" : "Kernel decision & result",
            boxes: [
              {
                id: "result",
                tone: s.resultTone,
                label: s.resultLabel,
                sub: s.resultSub,
                lift: true,
              },
            ],
          },
        ]}
        links={[
          {
            from: "actor",
            to: "target",
            tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
            blocked: s.blocked,
          },
        ]}
      />
    ),
);
