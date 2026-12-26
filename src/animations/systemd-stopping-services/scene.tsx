"use client";

// 서비스 멈추기 (OS-010): 위가 systemd, 가운데 칸이 app.service 의 cgroup, 아래가 기다린 시간과 유닛의 상태다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PID, describe, scenarios, type Phase, type Role } from "./frames";

const TONE: Record<Phase, Tone> = {
  running: "done",
  cleaning: "focus",
  done: "ghost",
  killed: "danger",
  left: "danger",
};

export function SystemdStoppingServicesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const role: Record<Role, string> = ko
    ? { main: "주 프로세스", child: "자식" }
    : { main: "main", child: "child" };
  const what: Record<Exclude<Phase, "running">, string> = ko
    ? { cleaning: "정리하는 중", done: "끝남", killed: "강제로 끝남", left: "아직 돌고 있음" }
    : { cleaning: "cleaning up", done: "finished", killed: "killed", left: "still running" };
  return (
    <ScenePlayer
      title={ko ? "멈추기: 부탁하고, 기다리고, 끝낸다" : "Stopping: ask, wait, then kill"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const gear = v.pick({ x: 480, y: 92 }, { x: 200, y: 58 });
        const x: Record<Role, number> = { main: v.pick(300, 104), child: v.pick(660, 296) };
        const y = v.pick(314, 242);
        const h = v.pick(86, 66);
        const waited = s.elapsed ?? 0;
        const over = s.elapsed !== null && s.elapsed >= s.timeout;
        const state = s.unit.startsWith("active")
          ? "done"
          : s.unit.startsWith("failed")
            ? "danger"
            : s.unit.startsWith("inactive")
              ? "idle"
              : "focus";
        return (
          <>
            <Zone
              key="cgroup"
              x={v.cx}
              y={v.pick(322, 242)}
              w={v.pick(720, 384)}
              h={v.pick(190, 134)}
            />
            <Say
              key="cgroupname"
              x={v.cx}
              y={v.pick(394, 296)}
              text={
                v.narrow ? `KillMode=${s.killMode}` : `cgroup app.service, KillMode=${s.killMode}`
              }
              size={v.pick(19, 13.5)}
              mono
              dim
            />
            {(["main", "child"] as const).map((r) => {
              const on = s.to.includes(r);
              return (
                <Wire
                  key={`wire-${r}`}
                  from={{
                    x: gear.x + (r === "main" ? -1 : 1) * v.pick(58, 34),
                    y: gear.y + v.pick(14, 18),
                  }}
                  to={{ x: x[r], y: y - h / 2 - v.pick(18, 14) }}
                  active={on}
                  tone={s.signal === "SIGKILL" ? "danger" : "focus"}
                  dim={!on}
                  arrow
                />
              );
            })}
            <Device
              kind="gear"
              {...gear}
              size={v.pick(92, 54)}
              label="systemd"
              labelSize={v.pick(19, 13)}
              tone={s.signal ? "active" : "idle"}
            />
            {(["main", "child"] as const).map((r) => {
              const p = s.phase[r];
              return (
                <Block
                  key={r}
                  x={x[r]}
                  y={y}
                  w={v.pick(270, 172)}
                  h={h}
                  size={v.pick(21, 14)}
                  label={`${role[r]} ${PID[r]}`}
                  sub={p === "running" ? (r === "main" ? "server" : "helper") : what[p]}
                  mono={false}
                  tone={TONE[p]}
                  dim={p === "killed" && !s.signal}
                  lift={p === "cleaning" || p === "left"}
                />
              );
            })}
            {s.signal
              ? s.to.map((r) => (
                  <Block
                    key={`${s.signal}-${r}`}
                    x={(gear.x + x[r]) / 2 + (r === "main" ? -1 : 1) * v.pick(30, 20)}
                    y={v.pick(182, 138)}
                    from={gear}
                    w={v.pick(140, 92)}
                    h={v.pick(42, 32)}
                    size={v.pick(20, 14)}
                    depth={v.pick(8, 6)}
                    label={s.signal!}
                    tone={s.signal === "SIGKILL" ? "danger" : "focus"}
                  />
                ))
              : null}
            {s.phase.main === "killed" ? (
              <Cross
                key="killed"
                x={x.main + v.pick(135, 86)}
                y={y - h / 2 - 2}
                r={v.pick(17, 12)}
              />
            ) : null}
            <Gauge
              key="timeout"
              x={v.pick(310, 200)}
              y={v.pick(484, 366)}
              w={v.pick(380, 340)}
              h={v.pick(22, 16)}
              value={waited / s.timeout}
              tone={over ? "danger" : "focus"}
              label={
                ko
                  ? `TimeoutStopSec= ${s.timeout}초 가운데 ${waited}초`
                  : `TimeoutStopSec=: ${waited} of ${s.timeout} seconds`
              }
              size={v.pick(18, 13.5)}
            />
            <Block
              key="unit"
              x={v.pick(690, 200)}
              y={v.pick(472, 412)}
              w={v.pick(340, 300)}
              h={v.pick(52, 38)}
              size={v.pick(19, 14)}
              label={s.unit}
              tone={state}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
