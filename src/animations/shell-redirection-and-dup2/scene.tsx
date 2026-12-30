"use client";

// 리다이렉션: 셸이 실행 전에 fd 표를 고치는 법 (레슨 shell-redirection-and-dup2).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "셸 리다이렉션 세 걸음과 실행 전 함정", en: "Shell redirection steps & pre-exec traps" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "three-steps" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: s.actionTitle,
            boxes: s.childSlots.map(({ fd, target, tone }) => ({
              id: `fd${fd}`,
              tone,
              label: `fd ${fd}`,
              sub: target,
              lift: tone === "active" || tone === "focus" || tone === "done",
            })),
          },
          {
            label: ko ? "부모 셸 표와 파일 상태" : "Parent shell table & file state",
            boxes: [
              {
                id: "shell",
                tone: "dark",
                label: s.shellNote,
                sub: ko ? "부모 셸 불변" : "shell unchanged",
              },
              {
                id: "file",
                tone: s.verdictTone,
                label: s.outText,
                sub: "out.txt",
                lift: s.step > 0,
              },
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
            label: s.cmdLine,
            boxes: [
              {
                id: "shell",
                tone: s.verdictTone === "danger" ? "danger" : "active",
                label: s.shellStep,
                sub: ko ? "셸 (exec 전)" : "shell (pre-exec)",
              },
              {
                id: "command",
                tone: s.verdictTone === "danger" ? "dark" : "done",
                label: s.cmdStep,
                sub: ko ? "명령" : "command",
              },
            ],
          },
          {
            label: ko ? "최종 결과" : "Final outcome",
            boxes: [{ id: "result", tone: s.verdictTone, label: s.outcome, lift: true }],
          },
        ]}
        links={[
          {
            from: s.verdictTone === "danger" ? "shell" : "command",
            to: "result",
            tone: s.verdictTone === "idle" ? "active" : s.verdictTone,
          },
        ]}
      />
    ),
);
