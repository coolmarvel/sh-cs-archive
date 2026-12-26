"use client";

// target (OS-010): 세로 칸마다 위가 유닛들, 아래 보라색이 그 유닛들을 묶은 지점이다. 부팅은 왼쪽에서 오른쪽으로 간다.
import {
  Block,
  Card,
  Cross,
  Device,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  GATES,
  UNITS,
  describe,
  scenarios,
  type BootState,
  type NetworkState,
  type Phase,
} from "./frames";

const TONE: Record<Phase, Tone> = {
  waiting: "dark",
  starting: "active",
  done: "done",
  failed: "danger",
};

/** 좁은 화면에서는 이름의 꼬리(.target)를 아래 줄로 내린다 */
function gateName(v: StageView, name: string) {
  return v.narrow ? { label: name.replace(".target", ""), sub: "target" } : { label: name };
}

function layout(v: StageView) {
  return {
    x: [v.pick(180, 70), v.pick(480, 200), v.pick(780, 330)],
    gateY: v.pick(436, 376),
    gate: { w: v.pick(236, 116), h: v.pick(62, 50), size: v.pick(19, 13.5) },
  };
}

function Boot({ s, v, ko }: { s: BootState; v: StageView; ko: boolean }) {
  const { x, gateY, gate } = layout(v);
  const what: Record<string, string> = ko
    ? {
        "var.mount": "디스크 붙이기",
        udevd: "장치 관리",
        "ssh.socket": "소켓",
        "dbus.socket": "소켓",
      }
    : {
        "var.mount": "mounts a disk",
        udevd: "manages devices",
        "ssh.socket": "socket",
        "dbus.socket": "socket",
      };
  const status: Partial<Record<Phase, string>> = ko
    ? { starting: "시작 중", done: "시작 끝", failed: "실패" }
    : { starting: "starting", done: "started", failed: "failed" };
  return (
    <>
      {GATES.map((name, g) => (
        <Zone
          key={`zone-${name}`}
          x={x[g]}
          y={v.pick(214, 174)}
          w={v.pick(272, 124)}
          h={v.pick(312, 284)}
          on={s.reached === g}
        />
      ))}
      {GATES.slice(1).map((name, i) => (
        <Wire
          key={`wire-${name}`}
          from={{ x: x[i] + gate.w / 2 + 2, y: gateY }}
          to={{ x: x[i + 1] - gate.w / 2 - 2, y: gateY }}
          active={s.reached === i + 1}
          tone="violet"
          arrow
        />
      ))}
      {UNITS.map((u) => {
        const group = UNITS.filter((o) => o.gate === u.gate);
        const row = group.indexOf(u) + (3 - group.length) / 2;
        const phase = s.phase[u.name];
        return (
          <Block
            key={u.name}
            x={x[u.gate]}
            y={v.pick(122, 84) + row * v.pick(94, 88)}
            w={v.pick(216, 108)}
            h={v.pick(66, 58)}
            size={v.pick(19, 13)}
            label={u.name}
            sub={status[phase] ?? what[u.name] ?? (ko ? "기다림" : "waiting")}
            tone={TONE[phase]}
            lift={phase === "starting"}
          />
        );
      })}
      {GATES.map((name, g) => (
        <Block
          key={name}
          x={x[g]}
          y={gateY}
          {...gate}
          {...gateName(v, name)}
          tone={g < s.reached ? "violet" : "dark"}
          lift={g === s.reached - 1}
        />
      ))}
    </>
  );
}

function Network({ s, v, ko }: { s: NetworkState; v: StageView; ko: boolean }) {
  const { x, gateY, gate } = layout(v);
  const names = ["network.target", "network-online.target"] as const;
  const online = s.after === names[1];
  const mark = names.indexOf(s.after);
  const appY = v.pick(330, 290);
  const low = v.pick(496, 428);
  return (
    <>
      <Wire
        key="gates"
        from={{ x: x[0] + gate.w / 2 + 2, y: gateY }}
        to={{ x: x[1] - gate.w / 2 - 2, y: gateY }}
        active={s.net === 2}
        tone="violet"
        arrow
      />
      <Wire
        key="after"
        from={{ x: x[mark], y: gateY + gate.h / 2 + 4 }}
        bend={[
          { x: x[mark], y: low },
          { x: x[2], y: low },
        ]}
        to={{ x: x[2], y: appY + v.pick(44, 36) }}
        active={s.net > mark}
        broken={s.net <= mark}
        tone="violet"
        arrow
      />
      <Wire
        key="call"
        from={{ x: x[2], y: appY - v.pick(48, 38) }}
        to={{ x: x[2], y: v.pick(206, 208) }}
        active={s.app !== "waiting"}
        tone={s.app === "running" ? "done" : "danger"}
        broken={s.app === "waiting"}
        dim={s.app === "waiting"}
        arrow
      />
      <Card
        key="file"
        x={v.pick(330, 200)}
        y={v.pick(150, 58)}
        w={v.pick(440, 320)}
        size={v.pick(20, 14)}
        title="app.service"
        tone={online ? "violet" : "dark"}
        rows={[...(online ? [`Wants=${s.after}`] : []), `After=${s.after}`].map((value) => ({
          value,
        }))}
      />
      <Block
        key="manager"
        x={x[0]}
        y={appY}
        w={v.pick(216, 112)}
        h={v.pick(76, 62)}
        size={v.pick(19, 12.5)}
        label={ko ? "네트워크 관리" : v.narrow ? "net service" : "network service"}
        sub={s.net > 0 ? (ko ? "떴음" : "up") : ko ? "아직" : "not yet"}
        mono={false}
        tone={s.net > 0 ? "done" : "dark"}
      />
      <Block
        key="address"
        x={x[1]}
        y={appY}
        w={v.pick(216, 112)}
        h={v.pick(76, 62)}
        size={v.pick(19, 13)}
        label={s.net === 2 ? "192.0.2.10" : ko ? "주소 없음" : "no address"}
        sub={s.net === 2 ? (ko ? "받은 주소" : "address") : undefined}
        mono={s.net === 2}
        tone={s.net === 2 ? "done" : "dark"}
        lift={s.net === 2 && s.app === "waiting"}
      />
      <Block
        key="app"
        x={x[2]}
        y={appY}
        w={v.pick(216, 112)}
        h={v.pick(76, 62)}
        size={v.pick(20, 13.5)}
        label="app.service"
        sub={
          ko
            ? { waiting: "기다림", failed: "접속 실패", running: "접속됨" }[s.app]
            : { waiting: "waiting", failed: "cannot connect", running: "connected" }[s.app]
        }
        tone={s.app === "running" ? "done" : s.app === "failed" ? "danger" : "idle"}
        lift={s.app !== "waiting"}
      />
      <Device
        key="db"
        kind="db"
        x={x[2]}
        y={v.pick(124, 156)}
        size={v.pick(92, 52)}
        label={ko ? "먼 컴퓨터의 db" : "db far away"}
        labelSize={v.pick(17, 12)}
        tone="idle"
      />
      {s.app === "failed" ? (
        <Cross key="cross" x={x[2]} y={v.pick(244, 232)} r={v.pick(16, 11)} />
      ) : null}
      {names.map((name, g) => (
        <Block
          key={name}
          x={x[g]}
          y={gateY}
          {...gate}
          {...gateName(v, name)}
          tone={g < s.net ? "violet" : "dark"}
          lift={g === mark && g < s.net && s.app === "waiting"}
        />
      ))}
    </>
  );
}

export function SystemdTargetsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "target: 부팅이 맞춰 서는 지점" : "Targets: the points a boot passes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "boot" ? Boot({ s, v, ko }) : Network({ s, v, ko }))}
    </ScenePlayer>
  );
}
