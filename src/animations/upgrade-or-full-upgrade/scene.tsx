"use client";

// apt upgrade 를 했는데 안 올라가는 까닭 (OS-023). 첫 두 장면은 명령마다 해도 되는 일의 표다: 파랑은 허락된 일,
// 주황 테는 새 판에 필요한 일, 맨 오른쪽이 결과다. 셋째 장면은 새 판이 풀린 비율의 눈금과 이 컴퓨터의 자리다.
import { Block, Device, Gauge, Pill, Say, scene, type StageView } from "@/components/stage";
import {
  ACTS,
  MAY,
  TOOLS,
  describe,
  reached,
  scenarios,
  upgrades,
  type Act,
  type MatrixState,
  type PhaseState,
} from "./frames";

type Words = (ko: string, en: string) => string;

function matrix(s: MatrixState, v: StageView, say: Words) {
  const left = v.pick({ x: 180, w: 260 }, { x: 76, w: 128 });
  const cols = v.pick([400, 540, 680], [174, 236, 298]);
  const w = v.pick(124, 56);
  const end = v.pick({ x: 838, w: 160 }, { x: 360, w: 56 });
  const h = v.pick(66, 50);
  const row = (i: number) => v.pick(236, 196) + i * v.pick(80, 64);
  const names: Record<Act, string> = {
    up: say("올리기", "upgrade"),
    add: say("새로 깔기", "install"),
    remove: say("지우기", "remove"),
  };
  return (
    <>
      {s.target ? (
        <Block
          key={`target-${s.target.name}`}
          x={v.cx}
          y={v.pick(80, 62)}
          w={v.pick(420, 300)}
          h={v.pick(72, 56)}
          size={v.pick(22, 14)}
          label={s.target.name}
          sub={s.target.note}
          tone="focus"
        />
      ) : null}
      {ACTS.map((act, c) => (
        <Say
          key={`act-${act}`}
          x={cols[c]}
          y={v.pick(172, 142)}
          text={names[act]}
          size={v.pick(18, 12.5)}
          tone={s.needs.includes(act) ? "focus" : undefined}
          dim={!s.needs.includes(act)}
        />
      ))}
      {TOOLS.flatMap((tool, i) => {
        const tried = s.tried.includes(tool);
        const now = s.tried.at(-1) === tool;
        const ok = upgrades(tool, s.needs);
        return [
          <Block
            key={`tool-${tool}`}
            {...left}
            y={row(i)}
            h={h}
            size={v.pick(20, 13)}
            label={tool}
            tone="dark"
            lift={now}
          />,
          ...ACTS.map((act, c) => {
            const may = MAY[tool].includes(act);
            const need = s.needs.includes(act);
            return (
              <Block
                key={`cell-${tool}-${act}`}
                x={cols[c]}
                y={row(i)}
                w={w}
                h={h}
                size={v.pick(18, 12)}
                mono={false}
                label={may ? say("한다", "yes") : say("안 한다", "no")}
                tone={tried && need && !may ? "danger" : may ? "active" : "ghost"}
                lift={now && need}
                dim={s.needs.length > 0 && !need}
              />
            );
          }),
          tried ? (
            <Block
              key={`end-${tool}`}
              {...end}
              y={row(i)}
              h={h}
              size={v.pick(19, 12.5)}
              mono={false}
              label={ok ? say("올림", "done") : say("남김", "kept")}
              tone={ok ? "done" : "danger"}
            />
          ) : null,
        ];
      })}
    </>
  );
}

function phase(s: PhaseState, v: StageView, say: Words) {
  const w = v.pick(720, 340);
  const at = (place: number) => v.cx - w / 2 + (w * place) / 100;
  const y = v.pick(252, 212);
  const got = s.place !== null && reached(s.place, s.percent, s.security);
  return (
    <>
      <Block
        key={`target-${s.security}`}
        x={v.cx}
        y={v.pick(88, 72)}
        w={v.pick(420, 300)}
        h={v.pick(76, 58)}
        size={v.pick(22, 14)}
        label="shop 1.4"
        sub={s.security ? say("보안 판", "a security update") : say("새 판", "an ordinary update")}
        tone="focus"
      />
      <Say
        key="percent"
        x={v.cx}
        y={v.pick(192, 162)}
        text={say(`새 판이 풀린 비율 ${s.percent}%`, `open to ${s.percent}% of machines`)}
        size={v.pick(20, 13.5)}
      />
      <Gauge
        key="gauge"
        x={v.cx}
        y={y}
        w={w}
        h={v.pick(34, 24)}
        value={s.percent / 100}
        tone="done"
      />
      {s.place === null ? null : (
        <Device
          key="me"
          kind="pc"
          x={at(s.place)}
          y={v.pick(352, 298)}
          size={v.pick(84, 62)}
          tone={s.tried ? (got ? "done" : "danger") : "active"}
          label={say(`내 자리 ${s.place}`, `my place ${s.place}`)}
          labelSize={v.pick(18, 13)}
        />
      )}
    </>
  );
}

export default scene(
  {
    ko: "새 판에 필요한 일과 명령마다 해도 되는 일",
    en: "What an update needs and what each command may do",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return (
      <>
        {s.view === "matrix" ? matrix(s, v, say) : phase(s, v, say)}
        {s.said ? (
          <Pill
            key={`said-${s.said.text}`}
            x={v.cx}
            y={v.pick(488, 414)}
            size={v.pick(20, 13.5)}
            text={s.said.text}
            mono={false}
            tone={s.said.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
