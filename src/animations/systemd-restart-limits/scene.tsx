"use client";

// 다시 띄우기의 한도 (OS-010). 첫 시나리오: 위가 app 의 상태와 센 횟수, 아래가 시간 줄과 10초 창이다.
// 둘째 시나리오: 막대 하나가 다시 띄우기 전에 쉬는 시간이다.
import {
  Block,
  Card,
  Cross,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  BACKOFF,
  BURST,
  INTERVAL,
  describe,
  scenarios,
  type BackoffState,
  type LimitState,
} from "./frames";

const TONE: Record<LimitState["service"], Tone> = {
  stopped: "idle",
  restarting: "active",
  failed: "danger",
  running: "done",
};

function Limit({ s, v, ko }: { s: LimitState; v: StageView; ko: boolean }) {
  const sec = v.pick(62, 26);
  const at = (t: number) => v.pick(96, 42) + t * sec;
  const y = v.pick(352, 306);
  const size = v.pick(46, 24);
  const used = Math.min(s.rl.num, BURST);
  /** 새 창은 시간 줄이 끝나는 데까지만 그린다 */
  const span = s.rl.begin ? 3 : INTERVAL;
  const status = ko
    ? { stopped: "멈춤", restarting: "죽고 다시 뜨기", failed: "실패", running: "도는 중" }
    : { stopped: "stopped", restarting: "dying, restarting", failed: "failed", running: "running" };
  const app = v.pick({ x: 236, y: 110 }, { x: 104, y: 76 });
  const count = v.pick({ x: 660, y: 116 }, { x: 294, y: 82 });
  return (
    <>
      <Block
        key="app"
        {...app}
        w={v.pick(280, 170)}
        h={v.pick(82, 62)}
        size={v.pick(22, 15)}
        label="app.service"
        sub={status[s.service]}
        tone={TONE[s.service]}
        lift={s.service === "failed" || s.service === "running"}
      />
      <Say
        key="counttext"
        x={count.x}
        y={count.y - v.pick(46, 34)}
        text={ko ? `창 안에서 센 시작 ${s.rl.num}번` : `starts counted: ${s.rl.num}`}
        size={v.pick(19, 13)}
      />
      {Array.from({ length: BURST }, (_, i) => (
        <Block
          key={`slot${i}`}
          x={spread(count.x, BURST, v.pick(66, 34), i)}
          y={count.y + v.pick(12, 8)}
          w={v.pick(52, 27)}
          h={v.pick(46, 28)}
          depth={v.pick(8, 5)}
          size={v.pick(20, 13)}
          label={`${i + 1}`}
          tone={i >= used ? "ghost" : s.rl.num > BURST ? "danger" : "active"}
        />
      ))}
      {s.rl.begin !== null ? (
        <Zone
          key={`window${s.rl.begin}`}
          x={at(s.rl.begin + span / 2)}
          y={y - v.pick(18, 14)}
          w={span * sec + size + 12}
          h={v.pick(142, 104)}
          label={
            s.rl.begin > 0 ? (ko ? "새 창" : "new window") : ko ? "10초 창" : "10-second window"
          }
          size={v.pick(18, 13)}
          tone="active"
          on
        />
      ) : null}
      <Wire
        key="axis"
        from={{ x: at(0) - v.pick(34, 20), y: y + v.pick(40, 26) }}
        to={{ x: at(12) + v.pick(34, 16), y: y + v.pick(40, 26) }}
        arrow
      />
      {[0, 5, 10].map((t) => (
        <Say
          key={`tick${t}`}
          x={at(t)}
          y={y + v.pick(76, 60)}
          text={ko ? `${t}초` : `${t}s`}
          size={v.pick(18, 13)}
        />
      ))}
      {s.tries.map((t, i) => (
        <Block
          key={`try${i}`}
          x={at(t.at)}
          y={y}
          w={size}
          h={size}
          depth={v.pick(8, 5)}
          size={v.pick(20, 13)}
          label={`${i + 1}`}
          from={app}
          tone={
            !t.ok
              ? "danger"
              : i === s.tries.length - 1 && s.service === "running"
                ? "done"
                : "active"
          }
          after={Math.max(0, i - 2) % 3}
        />
      ))}
      {s.tries.map((t, i) =>
        t.ok ? null : (
          <Cross
            key={`no${i}`}
            x={at(t.at) + size / 2}
            y={y - size / 2 - v.pick(4, 2)}
            r={v.pick(13, 8)}
          />
        ),
      )}
      {s.command ? (
        <Block
          key="command"
          x={v.cx}
          y={v.pick(214, 164)}
          w={v.pick(420, 280)}
          h={v.pick(48, 36)}
          size={v.pick(20, 14)}
          label={`systemctl ${s.command} app`}
          tone="focus"
        />
      ) : null}
    </>
  );
}

function Backoff({ s, v, ko }: { s: BackoffState; v: StageView; ko: boolean }) {
  const left = v.pick(196, 74);
  const px = v.pick(3.9, 1.58);
  const gap = v.pick(54, 42);
  const top = v.pick(210, 172);
  return (
    <>
      <Card
        key="file"
        x={v.cx}
        y={v.pick(100, 82)}
        w={v.pick(420, 300)}
        size={v.pick(18, 13.5)}
        title="app.service [Service]"
        tone="violet"
        rows={[
          `RestartSec=${BACKOFF.first}s`,
          `RestartSteps=${BACKOFF.steps}`,
          `RestartMaxDelaySec=${BACKOFF.max}s`,
        ].map((value) => ({ value }))}
      />
      {Array.from({ length: 6 }, (_, i) => {
        const delay = s.delays[i];
        const y = top + i * gap;
        const on = s.look.includes(i);
        return [
          <Say
            key={`name${i}`}
            x={left - v.pick(20, 12)}
            y={y}
            text={ko ? `${i + 1}번째` : `no. ${i + 1}`}
            size={v.pick(18, 13)}
            anchor="end"
            dim={delay === undefined}
          />,
          delay === undefined ? null : (
            <Block
              key={`bar${i}`}
              x={left + (delay * px) / 2}
              y={y}
              from={{ x: left, y }}
              w={delay * px}
              h={v.pick(34, 26)}
              depth={v.pick(6, 5)}
              tone={on ? "active" : "idle"}
            />
          ),
          delay === undefined ? null : (
            <Say
              key={`sec${i}`}
              x={left + delay * px + v.pick(20, 13)}
              y={y}
              text={ko ? `${delay}초` : `${delay}s`}
              size={v.pick(19, 13)}
              anchor="start"
            />
          ),
        ];
      })}
    </>
  );
}

export function SystemdRestartLimitsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "다시 띄우기: 10초에 다섯 번까지" : "Restarting: five starts in ten seconds"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "limit" ? Limit({ s, v, ko }) : Backoff({ s, v, ko }))}
    </ScenePlayer>
  );
}
