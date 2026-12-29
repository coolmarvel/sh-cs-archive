// 확정과 그 답을 그리는 배치: 위가 주 서버, 아래가 대기 서버 하나나 둘. 로그의 상자 하나가 확정 하나다 (DB-008).
import { Block, Pill, Shelf, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import type { Answer, Kept } from "./cluster";
import type { CommitState } from "./commit-state";

const KEPT_TONE: Record<Kept, Tone> = { here: "focus", received: "active", kept: "done" };

export function answerText(answer: Answer, ko: boolean) {
  if (ko) return { wait: "기다림", told: "확정했다", warned: "경고" }[answer];
  return { wait: "waiting", told: "committed", warned: "warning" }[answer];
}
const ANSWER_TONE: Record<Answer, Tone> = { wait: "focus", told: "done", warned: "danger" };

export function commitTape(v: StageView, standbys: number) {
  const slots = 3;
  const y = { primary: v.pick(140, 112), standby: v.pick(400, 348) };
  const zoneH = v.pick(200, 196);
  const left = v.pick(292, 110);
  const right = v.pick(906, 372);
  const step = (right - left) / slots;
  const two = standbys === 2;
  const half = { x: v.pick([255, 705], [104, 296]), w: v.pick(430, 184) };
  const inner = (half.w - v.pick(40, 20)) / slots;
  /** 받침은 오른쪽으로 두께만큼 더 나오므로, 좁은 화면에서는 칸의 왼쪽에 붙인다 */
  const innerX = (i: number) => half.x[i] - v.pick(0, 6);
  const at = (id: number) => left + step * (id + 0.5);
  return {
    slots,
    y,
    zoneH,
    wideZone: { x: v.cx, w: v.pick(880, 376) },
    halfZone: (i: number) => ({ x: half.x[i], w: half.w }),
    reads: { x: v.pick(164, 60), w: v.pick(176, 82), h: v.pick(76, 60) },
    shelf: { x: (left + right) / 2, w: right - left },
    tape: { primary: y.primary + v.pick(20, 16), standby: y.standby + v.pick(16, 12) },
    record: { w: Math.min(step - v.pick(20, 8), v.pick(170, 82)), h: v.pick(76, 58) },
    small: { w: inner - v.pick(12, 6), h: v.pick(70, 54) },
    at,
    standbyAt: (i: number, id: number) =>
      two ? innerX(i) - (inner * slots) / 2 + inner * (id + 0.5) : at(id),
    innerShelf: (i: number) => (two ? { x: innerX(i), w: inner * slots } : null),
    two,
  };
}

export function drawCommits(s: CommitState, v: StageView, ko: boolean) {
  const L = commitTape(v, s.standbys.length);
  const zoneName = (name: string, on: boolean) => (on ? name : `${name}${ko ? ": 꺼짐" : ": off"}`);
  const gap = { top: L.y.primary + L.zoneH / 2, bottom: L.y.standby - L.zoneH / 2 };
  const reads = (
    key: string,
    where: "primary" | "standby",
    text: string,
    on: boolean,
    lost: boolean,
  ) => (
    <Block
      key={key}
      x={L.reads.x}
      y={L.tape[where]}
      w={L.reads.w}
      h={L.reads.h}
      size={v.pick(24, 16)}
      depth={v.pick(10, 6)}
      dim={!on}
      tone={lost ? "danger" : "idle"}
      label={text}
      sub={ko ? "읽으면" : "a read gets"}
    />
  );
  return [
    <Zone
      key="zone-primary"
      {...L.wideZone}
      y={L.y.primary}
      h={L.zoneH}
      size={v.pick(18, 13)}
      on={!s.primary.on}
      tone={s.primary.on ? undefined : "danger"}
      label={zoneName(ko ? "주 서버" : "primary", s.primary.on)}
    />,
    <Shelf
      key="shelf-primary"
      x={L.shelf.x}
      y={L.tape.primary + L.record.h / 2 + 5}
      w={L.shelf.w}
    />,
    reads("reads-primary", "primary", s.primary.reads, s.primary.on, false),
    ...s.standbys.flatMap((b, i) => {
      const zone = L.two ? L.halfZone(i) : L.wideZone;
      const name = ko ? "대기 서버" : "standby";
      const shelf = L.innerShelf(i) ?? L.shelf;
      return [
        <Zone
          key={`zone-standby-${i}`}
          {...zone}
          y={L.y.standby}
          h={L.zoneH}
          size={v.pick(18, 13)}
          on={!b.on}
          tone={b.on ? undefined : "danger"}
          label={zoneName(L.two ? `${name} ${i + 1}` : name, b.on)}
        />,
        <Shelf
          key={`shelf-standby-${i}`}
          x={shelf.x}
          y={L.tape.standby + (L.two ? L.small.h : L.record.h) / 2 + 5}
          w={shelf.w}
        />,
        b.reads === null ? null : reads(`reads-standby-${i}`, "standby", b.reads, b.on, b.lost),
      ];
    }),
    ...s.commits.flatMap((c) => {
      const x = L.at(c.id);
      return [
        <Block
          key={`commit-${c.id}`}
          x={x}
          y={L.tape.primary}
          {...L.record}
          size={v.pick(26, 17)}
          depth={v.pick(10, 6)}
          dim={!s.primary.on}
          tone={KEPT_TONE[c.kept]}
          label={c.text}
          sub={c.who}
        />,
        <Pill
          key={`answer-${c.id}`}
          x={x}
          y={L.tape.primary - L.record.h / 2 - v.pick(27, 20)}
          size={v.pick(17, 12)}
          text={answerText(c.answer, ko)}
          tone={ANSWER_TONE[c.answer]}
        />,
        ...s.standbys.map((b, i) =>
          c.id < b.has ? (
            <Block
              key={`copy-${i}-${c.id}`}
              x={L.standbyAt(i, c.id)}
              y={L.tape.standby}
              {...(L.two ? L.small : L.record)}
              size={L.two ? v.pick(22, 14) : v.pick(26, 17)}
              depth={v.pick(9, 5)}
              from={{ x, y: L.tape.primary }}
              dim={!b.on}
              tone={L.two ? "done" : KEPT_TONE[c.kept]}
              label={c.text}
              sub={L.two && v.narrow ? undefined : c.who}
            />
          ) : null,
        ),
      ];
    }),
    ...s.crossing.map((m) => (
      <Wire
        key={`cross-${m.to}-${m.commit}`}
        from={{ x: L.at(m.commit), y: gap.top - v.pick(20, 20) }}
        to={{ x: L.standbyAt(m.to, m.commit), y: gap.bottom + v.pick(8, 6) }}
        tone="active"
        active
        arrow
      />
    )),
    ...s.reports.flatMap((m) => {
      // 답은 기록 하나가 아니라 대기 서버가 보내는 것이라 곧게 올라간다. 오른쪽 끝에서는 글을 왼쪽에 둔다
      const x = L.two ? L.halfZone(m.from).x + v.pick(116, 46) : L.at(m.commit) + v.pick(46, 24);
      const side = !L.two && m.commit === L.slots - 1 ? -1 : 1;
      return [
        <Wire
          key={`report-${m.from}`}
          from={{ x, y: gap.bottom + v.pick(8, 6) }}
          to={{ x, y: gap.top - v.pick(20, 20) }}
          tone="done"
          active
          arrow
        />,
        <Pill
          key={`report-text-${m.from}`}
          x={x + side * v.pick(50, L.two ? -40 : 38)}
          y={v.cy}
          size={v.pick(17, 12)}
          text={ko ? "내렸다" : "flushed"}
          tone="done"
        />,
      ];
    }),
  ];
}
