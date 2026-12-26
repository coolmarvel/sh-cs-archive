"use client";

// 부르기와 순서 (OS-010): 위가 app.service 에 적은 줄, 아래가 상태 세 칸이다. db 와 app 이 칸을 옮겨 간다.
import { Block, Card, Cross, ScenePlayer, Wire, Zone, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, lines, scenarios, type Phase } from "./frames";

const TONE: Record<Phase, Tone> = {
  stopped: "idle",
  starting: "active",
  running: "done",
  failed: "danger",
};

export function SystemdWantsAndAfterScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const lane = ko
    ? { stopped: "멈춤", starting: "시작 중", running: "도는 중" }
    : { stopped: "stopped", starting: "starting", running: "running" };
  return (
    <ScenePlayer
      title={ko ? "Wants= 는 부르고 After= 는 줄을 세운다" : "Wants= calls, After= sets the order"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const col = {
          stopped: v.pick(180, 70),
          starting: v.pick(480, 200),
          running: v.pick(780, 330),
        };
        /** 실패한 유닛은 멈춤 칸으로 돌아가 붉게 남는다 */
        const x = (p: Phase) => (p === "failed" ? col.stopped : col[p]);
        const row = { db: v.pick(296, 232), app: v.pick(420, 342) };
        const w = v.pick(200, 108);
        const h = v.pick(76, 58);
        const size = v.pick(20, 13.5);
        const appSub = s.waiting
          ? ko
            ? "차례 기다림"
            : "waiting"
          : s.refused
            ? ko
              ? "시작 안 함"
              : "not started"
            : undefined;
        return (
          <>
            {(["stopped", "starting", "running"] as const).map((p) => (
              <Zone
                key={p}
                x={col[p]}
                y={v.pick(348, 280)}
                w={v.pick(272, 124)}
                h={v.pick(288, 240)}
                label={lane[p]}
                size={v.pick(20, 14)}
              />
            ))}
            <Card
              key="file"
              x={v.cx}
              y={v.pick(112, 88)}
              w={v.pick(420, 300)}
              size={v.pick(21, 15)}
              title="app.service [Unit]"
              tone="violet"
              rows={lines(s.relation).map((value) => ({ value }))}
            />
            {s.call ? (
              <Wire
                key="call"
                from={{ x: x(s.app) + v.pick(40, 20), y: row.app - h / 2 - v.pick(12, 8) }}
                to={{ x: x(s.db) + v.pick(40, 20), y: row.db + h / 2 + 4 }}
                active
                tone={s.call === "ok" ? "done" : "danger"}
                arrow
              />
            ) : null}
            <Block
              key="db"
              x={x(s.db)}
              y={row.db}
              w={w}
              h={h}
              size={size}
              label="db.service"
              sub={s.db === "failed" ? (ko ? "실패" : "failed") : undefined}
              tone={TONE[s.db]}
              lift={s.db === "starting" || s.db === "failed"}
            />
            <Block
              key="app"
              x={x(s.app)}
              y={row.app}
              w={w}
              h={h}
              size={size}
              label="app.service"
              sub={appSub}
              tone={s.waiting ? "focus" : TONE[s.app]}
              lift={s.app === "starting" || s.waiting}
            />
            {s.refused ? (
              <Cross
                x={col.stopped + v.pick(100, 52)}
                y={row.app - v.pick(38, 28)}
                r={v.pick(16, 11)}
              />
            ) : null}
            {s.call === "refused" ? (
              <Cross
                x={(x(s.app) + x(s.db)) / 2 + v.pick(40, 20)}
                y={(row.app + row.db) / 2 - 4}
                r={v.pick(17, 12)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
