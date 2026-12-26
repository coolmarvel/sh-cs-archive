"use client";

// 저장된 환경 변수 (OS-005). 첫 시나리오는 왼쪽(좁은 화면은 위)에서 오른쪽으로 레지스트리, 탐색기, 창들이 놓이고,
// 초록은 새 값을 가진 곳이다. 둘째는 두 목록을 한 목록으로 합친다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  HOLDERS,
  merge,
  PARENT,
  scenarios,
  SYSTEM,
  USER,
  VALUE,
  type Holder,
  type MergeState,
  type RouteState,
} from "./frames";

/** 첫 시나리오의 자리 */
const holderAt = (v: StageView, h: Holder) =>
  ({
    registry: v.pick({ x: 152, y: 316 }, { x: 200, y: 118 }),
    explorer: v.pick({ x: 456, y: 316 }, { x: 200, y: 206 }),
    new: v.pick({ x: 790, y: 180 }, { x: 294, y: 302 }),
    old: v.pick({ x: 790, y: 316 }, { x: 106, y: 302 }),
    child: v.pick({ x: 790, y: 452 }, { x: 106, y: 394 }),
  })[h];

function Route({ s, v, ko }: { s: RouteState; v: StageView; ko: boolean }) {
  const names: Record<Holder, string> = ko
    ? {
        registry: "레지스트리",
        explorer: "탐색기",
        old: "먼저 연 창",
        new: "새로 연 창",
        child: "먼저 연 창의 자식",
      }
    : {
        registry: "registry",
        explorer: "File Explorer",
        old: "window opened before",
        new: "newly opened window",
        child: "child of the old window",
      };
  const w = v.pick(220, 172);
  const h = v.pick(72, 52);
  const wire = (to: Holder) => {
    const from = to === "explorer" ? "registry" : PARENT[to];
    if (!from || s.has[to] === undefined) return null;
    const a = holderAt(v, from);
    const b = holderAt(v, to);
    const on = s.now === to && s.from === from;
    // 넓은 화면은 옆으로, 좁은 화면은 아래로 간다. 자식은 두 화면 다 바로 아래에 있다
    const down = v.narrow || to === "child";
    const lean = Math.sign(b.x - a.x);
    const points = down
      ? {
          from: { x: a.x + lean * 44, y: a.y + h / 2 + 5 },
          to: { x: b.x - lean * 20, y: b.y - h / 2 - v.pick(15, 9) },
        }
      : {
          from: { x: a.x + w / 2 + 20, y: a.y + Math.sign(b.y - a.y) * 12 },
          to: { x: b.x - w / 2 - 6, y: b.y },
        };
    return (
      <Wire
        key={`wire${to}`}
        {...points}
        tone={on ? (s.has[to] ? "done" : "danger") : "idle"}
        active={on}
        dim={!on}
        arrow
      />
    );
  };
  return (
    <>
      <Block
        key={`command${s.command}`}
        x={v.cx}
        y={v.pick(74, 48)}
        w={v.pick(520, 350)}
        h={v.pick(56, 42)}
        size={v.pick(21, 14)}
        mono={/^(echo|setx) /.test(s.command)}
        label={s.command}
        tone="dark"
      />
      {HOLDERS.map(wire)}
      {HOLDERS.map((who) => {
        const at = holderAt(v, who);
        const has = s.has[who];
        const now = s.now === who;
        const tone: Tone = has === undefined ? "ghost" : has ? "done" : now ? "danger" : "idle";
        return (
          <Block
            key={`${who}${has === undefined}`}
            x={at.x}
            y={at.y}
            w={w}
            h={h}
            size={v.pick(20, 14)}
            mono={false}
            label={names[who]}
            sub={has === undefined ? undefined : has ? VALUE : ko ? "없음" : "not there"}
            tone={tone}
            lift={now}
          />
        );
      })}
    </>
  );
}

function Merge({ s, v, ko }: { s: MergeState; v: StageView; ko: boolean }) {
  const all = merge(SYSTEM, USER);
  const zones = [
    {
      key: "system",
      label: ko ? "시스템 변수" : "system variables",
      ...v.pick({ x: 247, y: 146 }, { x: 200, y: 82 }),
      tone: "active" as Tone,
      vars: SYSTEM,
    },
    {
      key: "user",
      label: ko ? "사용자 변수" : "user variables",
      ...v.pick({ x: 713, y: 146 }, { x: 200, y: 212 }),
      tone: "focus" as Tone,
      vars: USER,
    },
  ];
  const zw = v.pick(424, 368);
  const zh = v.pick(186, 116);
  const row = (name: "TEMP" | "Path") => (name === "TEMP" ? v.pick(-18, -8) : v.pick(46, 32));
  const result = v.pick({ x: 480, y: 394 }, { x: 200, y: 362 });
  const tag = (x: number, name: "TEMP" | "Path", y: number) => (
    <Say
      key={`tag${x}${y}${name}`}
      x={x}
      y={y}
      text={name}
      size={v.pick(18, 13)}
      mono
      tone={s.look === name ? "teal" : undefined}
      dim={s.look !== null && s.look !== name}
    />
  );
  return (
    <>
      {zones.map((z) => (
        <Zone
          key={z.key}
          x={z.x}
          y={z.y}
          w={zw}
          h={zh}
          label={z.label}
          size={v.pick(19, 13.5)}
          tone={z.tone}
          on
        />
      ))}
      {zones.map((z) =>
        (["TEMP", "Path"] as const).map((name) => {
          const loses = name === "TEMP" && z.key === "system" && s.done.includes("TEMP");
          return (
            <Block
              key={`${z.key}${name}`}
              x={z.x + v.pick(42, 30)}
              y={z.y + row(name)}
              w={v.pick(310, 268)}
              h={v.pick(48, 32)}
              depth={v.pick(8, 5)}
              size={v.pick(19, 13.5)}
              label={name === "TEMP" ? z.vars.TEMP : z.vars.Path[0]}
              tone={loses ? "dark" : z.tone}
              dim={loses || (s.look !== null && s.look !== name)}
              lift={s.look === name && !loses}
            />
          );
        }),
      )}
      {zones.map((z) =>
        (["TEMP", "Path"] as const).map((name) =>
          tag(z.x - v.pick(166, 146), name, z.y + row(name)),
        ),
      )}
      <Zone
        key="result"
        x={result.x}
        y={result.y}
        w={v.pick(800, 368)}
        h={v.pick(220, 156)}
        label={ko ? "새 창이 받는 목록" : "the list a new window receives"}
        size={v.pick(19, 13.5)}
        tone="done"
        on={s.done.length > 0}
      />
      {tag(v.pick(result.x - 336, 54), "TEMP", result.y + v.pick(-30, -28))}
      {tag(v.pick(result.x - 336, 54), "Path", result.y + v.pick(44, 14))}
      {s.done.includes("TEMP") ? (
        <Block
          key="temp"
          x={v.pick(result.x - 112, 212)}
          y={result.y + v.pick(-30, -28)}
          w={v.pick(310, 232)}
          h={v.pick(48, 32)}
          depth={v.pick(8, 5)}
          size={v.pick(19, 13.5)}
          label={all.TEMP}
          tone="focus"
          lift={s.look === "TEMP"}
          dim={s.look === "Path"}
          from={v.pick({ x: 755, y: 128 }, { x: 230, y: 204 })}
        />
      ) : null}
      {s.done.includes("Path")
        ? all.Path!.map((folder, i) => (
            <Block
              key={`path${i}`}
              x={v.pick(result.x - 112 + i * 312, 212)}
              y={result.y + v.pick(44, 14 + i * 38)}
              w={v.pick(i ? 210 : 310, 232)}
              h={v.pick(48, 32)}
              depth={v.pick(8, 5)}
              size={v.pick(19, 13.5)}
              label={folder}
              tone={i ? "focus" : "active"}
              lift={s.order ? i === 0 : true}
              dim={s.order && i > 0}
              after={i * 0.35}
              from={v.pick({ x: i ? 755 : 289, y: 192 }, { x: 230, y: i ? 244 : 114 })}
            />
          ))
        : null}
      {s.order
        ? all.Path!.map((_, i) => (
            <Pill
              key={`rank${i}`}
              x={v.pick(result.x - 112 + i * 312, 356)}
              y={result.y + v.pick(86, 14 + i * 38)}
              text={ko ? `${i + 1}번째` : i ? "2nd" : "1st"}
              tone={i ? "idle" : "done"}
              size={v.pick(16, 12)}
            />
          ))
        : null}
    </>
  );
}

export function WindowsPersistentVariablesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "저장된 변수가 창에 닿기까지" : "How stored variables reach a window"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "route" ? Route({ s, v, ko }) : Merge({ s, v, ko }))}
    </ScenePlayer>
  );
}
