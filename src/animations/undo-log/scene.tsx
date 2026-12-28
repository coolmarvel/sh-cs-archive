"use client";

// 왼쪽(좁은 화면에서는 위)이 표의 줄, 오른쪽(아래)이 언두 로그다. 옛 값은 줄에 가까운 것이 새것이다.
// 아래(좁은 화면에서는 오른쪽)의 상자는 지금 일하는 쪽이고, 다루는 값 옆으로 옮겨 다닌다 (DB-005).
import { Block, Say, ScenePlayer, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type UndoState } from "./frames";

const DOING_TONE: Readonly<Record<UndoState["actor"]["doing"], Tone>> = {
  waits: "idle",
  keeps: "focus",
  writes: "focus",
  commits: "done",
  reads: "active",
  undoes: "danger",
  undone: "danger",
};

function draw(s: UndoState, v: StageView, ko: boolean) {
  // 값 하나의 자리. 0 이 표의 줄이고 1, 2 는 언두 로그에서 거슬러 가는 차례다
  const cell = {
    value: v.pick(128, 104),
    by: v.pick(86, 60),
    h: v.pick(84, 54),
    gap: v.pick(8, 6),
  };
  const unit = cell.value + cell.gap + cell.by;
  const at = [0, 1, 2].map((i) => ({
    x: v.pick([168, 492, 792][i], 124),
    y: v.pick(206, [100, 254, 366][i]),
  }));
  const zone = {
    row: { x: at[0].x, y: at[0].y - v.pick(20, 15), w: unit + v.pick(44, 24), h: v.pick(188, 112) },
    log: {
      x: v.pick((at[1].x + at[2].x) / 2, 124),
      y: v.pick(at[0].y, 310) - v.pick(20, 15),
      w: v.pick(at[2].x - at[1].x, 0) + unit + v.pick(44, 24),
      h: v.pick(188, 224),
    },
  };
  const { who, doing } = s.actor;
  const stands = doing === "commits" || doing === "undone" || doing === "waits";
  const actor = {
    x: v.pick(at[s.actor.at].x, 322),
    y: v.pick(422, at[s.actor.at].y),
    w: v.pick(210, 124),
    h: v.pick(92, 72),
  };
  const act = {
    waits: ko ? "아직 확정 안 함" : "not committed",
    keeps: ko ? "옛 값을 적음" : "keeps the old value",
    writes: ko ? "줄을 고침" : "changes the row",
    commits: ko ? "확정" : "commits",
    reads: ko ? "읽음" : "reads",
    undoes: ko ? "옛 값을 되살림" : "puts it back",
    undone: ko ? "되돌림" : "rolled back",
  }[doing];
  const note =
    s.upto !== null
      ? ko
        ? `스냅숏: ${s.upto}번까지`
        : `snapshot: up to ${s.upto}`
      : doing === "waits" && s.past.length === 0
        ? ko
          ? "시작하기 전"
          : "not started"
        : act;

  const item = (key: string, i: number, value: number, by: number) => {
    const seen = s.seen[i];
    const now = s.actor.at === i && !stands;
    const tone: Tone =
      seen === true
        ? "done"
        : now && (doing === "writes" || doing === "keeps")
          ? "focus"
          : now && doing === "undoes"
            ? "danger"
            : "idle";
    const p = at[i];
    const depth = v.pick(10, 6);
    return [
      <Block
        key={`${key}-value`}
        x={p.x - unit / 2 + cell.value / 2}
        y={p.y}
        w={cell.value}
        h={cell.h}
        depth={depth}
        mono={false}
        size={v.pick(28, 20)}
        tone={tone}
        label={`A ${value}`}
        lift={now && seen !== false}
        dim={seen === false}
      />,
      <Block
        key={`${key}-by`}
        x={p.x + unit / 2 - cell.by / 2}
        y={p.y}
        w={cell.by}
        h={cell.h}
        depth={depth}
        mono={false}
        size={v.pick(24, 17)}
        tone={now && doing === "reads" ? "active" : "idle"}
        label={String(by)}
        lift={now && doing === "reads"}
        dim={seen === false && !now}
      />,
    ];
  };
  const small = v.pick(17, 12);
  // 좁은 화면의 이음줄은 '언두 로그' 글자를 비켜 값 칸의 왼쪽으로 내려간다
  const down = at[0].x - unit / 2 + cell.value * 0.28;
  const link = (from: number, tone: Tone, active: boolean) => (
    <Wire
      key={`link-${from}`}
      from={
        v.narrow
          ? { x: down, y: at[from].y + cell.h / 2 + 3 }
          : { x: at[from].x + unit / 2 + 12, y: at[from].y }
      }
      to={
        v.narrow
          ? { x: down, y: at[from + 1].y - cell.h / 2 - 10 }
          : { x: at[from + 1].x - unit / 2 - 5, y: at[from + 1].y }
      }
      tone={tone}
      active={active}
      arrow
    />
  );
  const walked = (n: number) => doing === "reads" && s.actor.at >= n;

  return [
    <Zone
      key="row-zone"
      {...zone.row}
      size={small}
      label={ko ? "표의 줄" : "the row in the table"}
    />,
    <Zone key="log-zone" {...zone.log} size={small} label={ko ? "언두 로그" : "undo log"} />,
    v.narrow
      ? null
      : at.map((p, i) => [
          <Say
            key={`hv-${i}`}
            x={p.x - unit / 2 + cell.value / 2}
            y={p.y - cell.h / 2 - 24}
            size={small}
            dim
            text={i === 0 ? (ko ? "값" : "value") : ko ? "옛 값" : "old value"}
          />,
          <Say
            key={`hb-${i}`}
            x={p.x + unit / 2 - cell.by / 2}
            y={p.y - cell.h / 2 - 24}
            size={small}
            dim
            text={ko ? "쓴 번호" : "written by"}
          />,
        ]),
    [1, 2]
      .filter((i) => !s.past[i - 1])
      .map((i) => (
        <Block key={`empty-${i}`} x={at[i].x} y={at[i].y} w={unit} h={cell.h} tone="ghost" />
      )),
    item("row", 0, s.row.value, s.row.by),
    s.past.map((p, i) => item(`past-${p.no}`, i + 1, p.value, p.by)),
    s.past.length > 0 && doing !== "keeps"
      ? link(0, walked(1) ? "active" : "idle", walked(1))
      : null,
    s.past.length > 1 ? link(1, walked(2) ? "active" : "idle", walked(2)) : null,
    stands ? null : (
      <Wire
        key="to-item"
        from={
          v.narrow
            ? { x: actor.x - actor.w / 2 - 4, y: actor.y }
            : { x: actor.x, y: actor.y - actor.h / 2 - 16 }
        }
        to={
          v.narrow
            ? { x: at[s.actor.at].x + unit / 2 + 10, y: actor.y }
            : { x: actor.x, y: at[s.actor.at].y + cell.h / 2 + 8 }
        }
        tone={DOING_TONE[doing]}
        active
        arrow
      />
    ),
    <Block
      key="actor"
      {...actor}
      depth={v.pick(12, 7)}
      mono={false}
      size={v.pick(28, 19)}
      tone={DOING_TONE[doing]}
      label={who}
      sub={note}
      lift={!stands}
    />,
  ];
}

export function UndoLogScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "언두 로그로 옛 값을 보여 주고 되살리기" : "Old values from the undo log"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
