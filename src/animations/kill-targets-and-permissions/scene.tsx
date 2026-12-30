"use client";

// kill: 대상 지정(PID, -PGID, 0, -1)과 보낼 권한 (레슨 kill-targets-and-permissions).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "kill 대상 지정과 권한 검사", en: "kill targets & permission rules" },
  { scenarios, describe },
  (s, _view, ko) =>
    s.mode === "targets" ? (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: ko ? "kill 호출과 pid 인자" : "kill call & pid argument",
            boxes: [
              {
                id: "command",
                tone: s.verdictTone === "danger" ? "danger" : "active",
                label: s.cmdLabel,
                sub: s.cmdSub,
              },
            ],
          },
          {
            label: ko ? "시그널을 받는 대상과 결과" : "Target processes & outcome",
            boxes: s.cells.map(({ id, label, sub, tone, hit }) => ({
              id,
              label,
              sub,
              tone,
              lift: hit,
            })),
          },
        ]}
        links={s.cells.map(({ id, hit }) => hit && { from: "command", to: id })}
      />
    ) : (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            chain: true,
            label: ko ? "보내는 쪽과 받는 쪽 자격 비교" : "Sender vs target credentials",
            boxes: [
              { id: "sender", tone: s.senderTone, label: s.senderLabel, sub: s.senderSub },
              { id: "target", tone: s.targetTone, label: s.targetLabel, sub: s.targetSub },
            ],
          },
          {
            label: ko ? "커널 권한 판정 결과" : "Kernel permission verdict",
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
            from: "sender",
            to: "target",
            tone: s.verdictTone === "focus" ? "focus" : "done",
            blocked: s.blocked,
          },
        ]}
      />
    ),
);
