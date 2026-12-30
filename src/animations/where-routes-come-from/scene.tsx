"use client";

// 표의 줄은 누가 적나 (NET-020): 청록은 카드, 보라는 사람, 파랑은 이웃이 적은 줄이다. 테를 두른 것이 방금 바뀐 줄이다.
import {
  Block,
  Board,
  Device,
  Pill,
  Wire,
  Zone,
  boardHeight,
  scene,
  type DeviceKind,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  best,
  describe,
  fits,
  follow,
  name,
  scenarios,
  type GrowState,
  type MatchState,
  type PickState,
  type Writer,
} from "./frames";

const TONE: Record<Writer, Tone> = { card: "teal", hand: "violet", ospf: "active", rip: "active" };
const HEARD = { ospf: "OSPF", rip: "RIP" } as const;

function Grow({ s, v, ko }: { s: GrowState; v: StageView; ko: boolean }) {
  const size = v.pick(21, 14.5);
  const slots = 4;
  const board = { x: v.pick(612, 200), y: v.pick(286, 304), w: v.pick(560, 344) };
  const tall = boardHeight(size, slots);
  // 표를 담은 라우터 A
  const box = {
    y: board.y - v.pick(22, 15),
    w: board.w + v.pick(48, 28),
    h: tall + v.pick(92, 58),
  };
  const writers: { id: Writer; kind: DeviceKind; label: string; short: string }[] = [
    { id: "card", kind: "chip", label: ko ? "내 카드" : "My cards", short: ko ? "카드" : "card" },
    { id: "hand", kind: "person", label: ko ? "사람" : "By hand", short: ko ? "사람" : "by hand" },
    {
      id: "ospf",
      kind: "router",
      label: ko ? "이웃 라우터" : "A neighbor",
      short: ko ? "이웃" : "neighbor",
    },
  ];
  const at = (i: number) =>
    v.pick({ x: 118, y: [110, 264, 418][i] }, { x: [70, 200, 330][i], y: 62 });
  return (
    <>
      <Zone
        key="a"
        x={board.x}
        y={box.y}
        w={box.w}
        h={box.h}
        label={ko ? "라우터 A 의 표" : "The table of router A"}
      />
      {writers.map((w, i) => (
        <Wire
          key={`wire-${w.id}`}
          from={v.pick({ x: at(i).x + 54, y: at(i).y }, { x: at(i).x, y: at(i).y + 57 })}
          to={v.pick(
            { x: board.x - box.w / 2 - 2, y: box.y + (i - 1) * 70 },
            { x: at(i).x, y: box.y - box.h / 2 - 2 },
          )}
          tone={TONE[w.id]}
          active={s.now === w.id && s.fresh !== null}
          arrow
          free
          dim={s.now !== null && s.now !== w.id}
        />
      ))}
      {writers.map((w, i) => (
        <Device
          key={w.id}
          kind={w.kind}
          {...at(i)}
          size={v.pick(84, 52)}
          label={w.label}
          labelSize={v.pick(20, 14)}
          tone={TONE[w.id]}
          lift={s.now === w.id && s.fresh !== null}
          dim={s.now !== null && s.now !== w.id}
        />
      ))}
      <Board
        key="table"
        x={board.x}
        y={board.y}
        size={size}
        slots={slots}
        cols={[
          { label: ko ? "목적지" : "Destination", w: v.pick(220, 140) },
          { label: ko ? "다음 홉" : "Next hop", w: v.pick(170, 100) },
          { label: ko ? "적은 쪽" : "Written by", w: v.pick(170, 104) },
        ]}
        rows={s.rows.map((r) => ({
          key: name(r),
          cells: [
            name(r),
            r.hop ?? (ko ? "바로" : "direct"),
            writers.find((w) => w.id === r.by)?.short ?? "",
          ],
          tone: TONE[r.by],
          lift: name(r) === s.fresh || (s.fresh === null && s.now === r.by),
          dim: s.now !== null && s.now !== r.by,
        }))}
      />
    </>
  );
}

function Pick({ s, v, ko }: { s: PickState; v: StageView; ko: boolean }) {
  const size = v.pick(22, 15);
  const win = s.decided ? best(s.offers) : undefined;
  const list = { x: v.pick(270, 200), y: v.pick(270, 150), w: v.pick(460, 368) };
  // 두 표의 위쪽을 맞춘다
  const lower = (boardHeight(size, s.offers.length, true) - boardHeight(size, 1, true)) / 2;
  const table = { x: v.pick(766, 200), y: v.pick(list.y - lower, 304), w: v.pick(308, 368) };
  const step = size * 2.4;
  const rowY = (i: number) =>
    list.y - boardHeight(size, s.offers.length, true) / 2 + size * (1.7 + 1.75 + 0.95) + i * step;
  const slotY = table.y - boardHeight(size, 1, true) / 2 + size * (1.7 + 1.75 + 0.95);
  const label = (by: Writer) =>
    by === "ospf" || by === "rip" ? HEARD[by] : ko ? "사람" : "by hand";
  const from = win ? s.offers.indexOf(win) : -1;
  return (
    <>
      {win ? (
        <Wire
          key={`in-${win.by}`}
          from={v.pick(
            { x: list.x + list.w / 2 + 3, y: rowY(from) },
            { x: 200, y: list.y + boardHeight(size, 3, true) / 2 + 4 },
          )}
          to={v.pick(
            { x: table.x - table.w / 2 - 3, y: slotY },
            { x: 200, y: table.y - boardHeight(size, 1, true) / 2 - 6 },
          )}
          tone={TONE[win.by]}
          active
        />
      ) : null}
      <Board
        key="offers"
        x={list.x}
        y={list.y}
        size={size}
        title={ko ? "10.9.0.0/24 로 가는 길" : "Ways to 10.9.0.0/24"}
        cols={[
          { label: ko ? "알려 준 쪽" : "Source", w: v.pick(170, 136) },
          { label: ko ? "우선값" : "Value", w: v.pick(140, 112) },
          { label: ko ? "다음 홉" : "Next hop", w: v.pick(150, 120) },
        ]}
        rows={s.offers.map((r) => ({
          key: r.by,
          cells: [
            label(r.by),
            s.prefs ? String(r.pref) : "?",
            r.gone ? (ko ? "끊김" : "gone") : (r.hop ?? ""),
          ],
          tone: r.gone ? "idle" : r.by === s.changed ? "focus" : TONE[r.by],
          lift: win?.by === r.by || r.by === s.changed,
          dim: r.gone || (win !== undefined && win.by !== r.by && r.by !== s.changed),
        }))}
      />
      <Board
        key="table"
        x={table.x}
        y={table.y}
        size={size}
        slots={1}
        title={ko ? "라우팅 표" : "Routing table"}
        cols={[
          { label: ko ? "목적지" : "Destination", w: v.pick(188, 220) },
          { label: ko ? "다음 홉" : "Next hop", w: v.pick(120, 148) },
        ]}
        rows={
          win
            ? [
                {
                  key: win.by,
                  cells: [name(win), win.hop ?? ""],
                  tone: "done" as const,
                  lift: true,
                },
              ]
            : []
        }
      />
      {win && win.by === "hand" && win.pref > 100 ? (
        <Pill
          key="spare"
          x={table.x}
          y={table.y + v.pick(98, 60)}
          text={ko ? "예비 길" : "the spare way"}
          tone="done"
          size={v.pick(21, 14)}
          mono={false}
        />
      ) : null}
    </>
  );
}

function Match({ s, v, ko }: { s: MatchState; v: StageView; ko: boolean }) {
  const size = v.pick(22, 15);
  const board = { x: v.pick(336, 200), y: v.pick(286, 200), w: v.pick(500, 372) };
  const half = boardHeight(size, 2, true) / 2;
  const rowY = (i: number) => board.y - half + size * (1.7 + 1.75 + 0.95) + i * size * 2.4;
  const hit = s.dst && s.step === "sent" ? follow(s.rows, s.dst) : undefined;
  const exit = (i: number) => v.pick({ x: 836, y: [168, 392][i] }, { x: [104, 296][i], y: 392 });
  const wait = v.pick({ x: 336, y: 116 }, { x: 200, y: 46 });
  const out = (i: number) => v.pick({ x: 694, y: exit(i).y }, { x: exit(i).x, y: 316 });
  const chosen = hit ? s.rows.indexOf(hit) : -1;
  const goal = hit ? out(chosen) : wait;
  const right = board.x + board.w / 2;
  return (
    <>
      {s.rows.map((r, i) => (
        <Wire
          key={`out-${r.hop}`}
          from={v.pick({ x: right + 5, y: rowY(i) }, { x: exit(i).x, y: board.y + half + 4 })}
          bend={
            v.narrow
              ? undefined
              : [
                  { x: right + 30, y: rowY(i) },
                  { x: right + 50, y: exit(i).y },
                ]
          }
          to={exit(i)}
          tone={TONE[r.by]}
          active={hit === r}
          dim={hit !== undefined && hit !== r}
        />
      ))}
      <Board
        key="table"
        x={board.x}
        y={board.y}
        size={size}
        title={ko ? "A 의 라우팅 표" : "A's routing table"}
        cols={[
          { label: ko ? "목적지" : "Destination", w: v.pick(200, 146) },
          { label: ko ? "다음 홉" : "Next hop", w: v.pick(130, 98) },
          { label: ko ? "우선값" : "Value", w: v.pick(170, 128) },
        ]}
        rows={s.rows.map((r) => ({
          key: name(r),
          cells: [
            name(r),
            r.hop ?? "",
            `${r.by === "rip" ? "RIP" : ko ? "사람" : "by hand"} ${r.pref}`,
          ],
          tone: TONE[r.by],
          lift: hit === r || (s.step === "come" && s.dst !== null && fits(r, s.dst)),
          dim: s.dst !== null && (hit ? hit !== r : !fits(r, s.dst)),
        }))}
      />
      {s.rows.map((r, i) => (
        <Device
          key={`exit-${r.hop}`}
          kind="router"
          {...exit(i)}
          size={v.pick(88, 56)}
          label={r.hop ?? ""}
          labelSize={v.pick(22, 15)}
          tone={hit === r ? "done" : "idle"}
          lift={hit === r}
          dim={hit !== undefined && hit !== r}
        />
      ))}
      {s.dst ? (
        <Block
          key={`packet-${s.dst}`}
          x={goal.x}
          y={goal.y}
          w={v.pick(150, 104)}
          h={v.pick(52, 34)}
          tone="focus"
          label={s.dst}
          size={v.pick(22, 14.5)}
          lift
          via={hit ? [wait, { x: board.x, y: rowY(chosen) }, goal] : undefined}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "라우팅 표의 줄은 누가 적나", en: "Who writes the rows of a routing table" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "grow" ? (
      <Grow s={s} v={v} ko={ko} />
    ) : s.view === "pick" ? (
      <Pick s={s} v={v} ko={ko} />
    ) : (
      <Match s={s} v={v} ko={ko} />
    ),
);
