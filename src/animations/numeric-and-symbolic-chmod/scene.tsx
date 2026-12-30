"use client";

// 8진수 권한 계산과 기호 모드 chmod (레슨 numeric-and-symbolic-chmod).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "8진수 계산과 기호 모드 chmod", en: "Octal math & symbolic chmod" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "octal" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "8진수 세 자리 (chmod 754)" : "Three octal digits (chmod 754)",
            boxes: s.cells.map((c) => ({
              id: `digit-${c.id}`,
              tone: c.tone,
              label: c.digit,
              sub: c.who,
              lift: c.tone !== "dark",
            })),
          },
          {
            label: ko
              ? "2진수 3비트와 rwx 변환 (r=4, w=2, x=1)"
              : "3-bit binary & rwx (r=4, w=2, x=1)",
            boxes: s.cells.map((c) => ({
              id: `rwx-${c.id}`,
              tone: c.tone,
              label: c.rwx,
              sub: c.bits,
              lift: c.rwx !== "?",
            })),
          },
        ]}
        links={s.cells.map(({ id, rwx, tone }) => ({
          from: `digit-${id}`,
          to: `rwx-${id}`,
          tone: rwx === "?" ? "idle" : tone,
          active: rwx !== "?",
        }))}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "원래 권한과 기호 명령" : "Initial mode & symbolic command",
            boxes: [
              { id: "before", tone: s.beforeTone, label: s.beforeLabel, sub: s.beforeSub },
              { id: "command", tone: s.cmdTone, label: s.cmdLabel, sub: s.cmdSub },
            ],
          },
          {
            label: ko ? "적용 규칙과 변경 후 권한" : "Applied rule & resulting mode",
            boxes: [
              { id: "rule", tone: s.ruleTone, label: s.ruleLabel, sub: s.ruleSub },
              { id: "after", tone: s.afterTone, label: s.afterLabel, sub: s.afterSub, lift: true },
            ],
          },
        ]}
        links={[
          { from: "before", to: "rule", tone: "active" },
          { from: "command", to: "after", tone: s.afterTone === "focus" ? "focus" : "done" },
        ]}
      />
    ),
);
