"use client";

// 앞의 두 시나리오는 번호 16개의 고리다. 맨 위 주황이 지금 번호이고, 왼쪽 회색이 과거, 오른쪽 점선이 미래다.
// 가운데는 표의 줄이다. 초록은 보이는 줄과 그 줄을 넣은 번호, 빨강은 안 보이는 줄과 그 번호, 어두운 칸은 얼림 표시다.
// 셋째 시나리오의 막대는 실제 비율이다. 파랑은 청소, 주황은 경고, 빨강은 거절이다 (DB-005).
import { Block, Gauge, Pill, Say, ScenePlayer, Wire, Zone } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type AgeState, type RingState, type WrapState } from "./frames";
import { FORCE, isPast, isVisible, LIMIT, offset, RING, STOP, WARN, YOUNG } from "./xid-ring";

function drawRing(s: RingState, v: StageView, ko: boolean) {
  const mid = { x: v.cx, y: v.pick(278, 226) };
  const r = { x: v.pick(344, 160), y: v.pick(192, 170) };
  /** 지금 번호가 맨 위. 앞으로 쓸 번호는 오른쪽, 지나온 번호는 왼쪽이다 */
  const at = (d: number) => {
    const a = (d / RING) * 2 * Math.PI - Math.PI / 2;
    return { x: mid.x + r.x * Math.cos(a), y: mid.y + r.y * Math.sin(a) };
  };
  const steps = offset(s.now, s.was);
  const tone = (n: number): Tone => {
    if (n === s.now) return "focus";
    const row = s.rows.find((x) => x.by === n && !x.frozen);
    if (row) return isVisible(row, s.now) ? "done" : "danger";
    return s.split && !isPast(n, s.now) ? "ghost" : "idle";
  };
  const cell = {
    h: v.pick(50, 34),
    value: v.pick(126, 78),
    by: v.pick(92, 62),
    mark: v.pick(92, 62),
    gap: v.pick(6, 5),
  };
  const width = cell.value + cell.by + cell.mark + cell.gap * 2;
  const left = mid.x - width / 2;
  const col = [
    left + cell.value / 2,
    left + cell.value + cell.gap + cell.by / 2,
    left + width - cell.mark / 2,
  ];
  const pitch = v.pick(62, 42);
  const top = mid.y - ((s.rows.length - 1) * pitch) / 2 + v.pick(4, 4);
  const small = v.pick(17, 12);
  const seen = s.rows.filter((x) => isVisible(x, s.now)).map((x) => x.name);
  const lost = s.rows.length > 0 && seen.length === 0;
  const heads = ko ? ["값", "넣은 번호", "표시"] : ["value", "added by", "mark"];
  return [
    Array.from({ length: RING }, (_, n) => {
      const d = offset(n, s.now);
      const now = d === 0;
      const p = at(d);
      const via =
        steps === 0 ? undefined : Array.from({ length: steps + 1 }, (_, k) => at(d + steps - k));
      return (
        <Block
          key={`n-${n}`}
          x={p.x}
          y={p.y}
          w={v.pick(now ? 70 : 56, now ? 44 : 36)}
          h={v.pick(now ? 52 : 42, now ? 38 : 30)}
          depth={v.pick(8, 5)}
          size={v.pick(21, 15)}
          tone={tone(n)}
          label={String(n)}
          sub={now ? (ko ? "지금" : "now") : undefined}
          lift={now || (!s.split ? false : s.rows.some((x) => x.by === n && !x.frozen))}
          via={via}
        />
      );
    }),
    s.split
      ? [
          <Say
            key="past"
            x={mid.x - v.pick(222, 84)}
            y={mid.y - v.pick(92, 86)}
            size={v.pick(20, 14)}
            text={ko ? "과거" : "past"}
          />,
          <Say
            key="future"
            x={mid.x + v.pick(222, 84)}
            y={mid.y - v.pick(92, 86)}
            size={v.pick(20, 14)}
            text={ko ? "미래" : "future"}
          />,
        ]
      : null,
    s.rows.length
      ? heads.map((h, i) => (
          <Say
            key={`head-${i}`}
            x={col[i]}
            y={top - cell.h / 2 - v.pick(20, 14)}
            size={small}
            text={h}
            dim
          />
        ))
      : null,
    s.rows.map((x, i) => {
      const y = top + i * pitch;
      const shown = isVisible(x, s.now);
      const tint: Tone = shown ? "done" : "danger";
      const common = { y, h: cell.h, depth: v.pick(8, 5) };
      return [
        <Block
          key={`value-${x.name}`}
          {...common}
          x={col[0]}
          w={cell.value}
          size={v.pick(23, 16)}
          tone={tint}
          label={`${x.name} ${x.value}`}
        />,
        <Block
          key={`by-${x.name}`}
          {...common}
          x={col[1]}
          w={cell.by}
          size={v.pick(21, 15)}
          tone={x.frozen ? "idle" : tint}
          label={String(x.by)}
          dim={x.frozen}
        />,
        x.frozen ? (
          <Block
            key={`mark-${x.name}`}
            {...common}
            x={col[2]}
            w={cell.mark}
            size={v.pick(18, 13)}
            mono={false}
            tone="dark"
            label={ko ? "얼림" : "frozen"}
            lift={s.marked === x.name}
          />
        ) : (
          <Block key={`blank-${x.name}`} {...common} x={col[2]} w={cell.mark} tone="ghost" />
        ),
      ];
    }),
    s.rows.length ? (
      <Pill
        key="verdict"
        x={mid.x}
        y={top + (s.rows.length - 1) * pitch + cell.h / 2 + v.pick(38, 27)}
        size={v.pick(18, 14)}
        tone={lost ? "danger" : "done"}
        text={
          lost
            ? ko
              ? "A 안 보임"
              : "A not visible"
            : ko
              ? `${seen.join(", ")} 보임`
              : `${seen.join(", ")} visible`
        }
      />
    ) : null,
  ];
}

function drawAge(s: AgeState, v: StageView, ko: boolean) {
  const bar = { y: v.pick(264, 222), w: v.pick(800, 344), h: v.pick(34, 26) };
  const x0 = v.cx - bar.w / 2;
  const at = (n: number) => x0 + (n / LIMIT) * bar.w;
  const small = v.pick(17, 12);
  const { fill, act }: { fill: Tone; act: string } = {
    calm: {
      fill: "done" as const,
      act: s.cleaning === "done" ? (ko ? "얼리기 끝" : "freezing done") : ko ? "평소" : "as usual",
    },
    force: { fill: "active" as const, act: ko ? "얼리는 청소" : "a cleaning that freezes" },
    warn: { fill: "focus" as const, act: ko ? "경고" : "warnings" },
    stop: { fill: "danger" as const, act: ko ? "새 번호를 주지 않음" : "no new numbers" },
  }[s.alarm];
  const age =
    {
      [YOUNG]: ko ? "나이 5천만" : "age 50 million",
      [FORCE]: ko ? "나이 2억" : "age 200 million",
      [WARN]: ko ? "나이 약 20억 5천만" : "age about 2.05 billion",
      [STOP]: ko ? "나이 약 21억 4천만" : "age about 2.14 billion",
    }[s.age] ?? (ko ? "나이 1억" : "age 100 million");
  const writes = {
    calm: ko ? "됨" : "work",
    force: ko ? "됨" : "work",
    warn: ko ? "됨, 경고가 붙음" : "work, with a warning",
    stop: ko ? "거절" : "refused",
  }[s.alarm];
  const door = { y: v.pick(440, 372), w: v.pick(300, 170), h: v.pick(70, 54), dx: v.pick(170, 92) };
  const marks = [
    { n: FORCE, text: ko ? "2억: 얼리는 청소" : "200 million: freeze", up: true, end: false },
    { n: WARN, text: ko ? "1억 남음: 경고" : "100 million left: warn", up: true, end: true },
    { n: STOP, text: ko ? "3백만 남음: 거절" : "3 million left: refuse", up: false, end: true },
  ];
  return [
    <Block
      key="act"
      x={v.cx}
      y={v.pick(80, 56)}
      w={v.pick(330, 230)}
      h={v.pick(66, 52)}
      depth={v.pick(9, 6)}
      mono={false}
      size={v.pick(20, 15)}
      tone={s.alarm === "calm" ? (s.cleaning === "done" ? "active" : "idle") : fill}
      label={act}
      sub={age}
      lift={s.alarm !== "calm" || s.cleaning === "done"}
    />,
    <Zone
      key="zone"
      x={v.cx}
      y={v.pick(248, 212)}
      w={v.pick(880, 384)}
      h={v.pick(216, 184)}
      size={small}
      label={
        ko
          ? "얼리지 않은 가장 오래된 번호의 나이 (끝은 약 21억)"
          : "age of the oldest number not frozen (ends at 2.1 billion)"
      }
    />,
    <Gauge key="bar" x={v.cx} y={bar.y} w={bar.w} h={bar.h} value={s.age / LIMIT} tone={fill} />,
    marks.map((m) => {
      const x = at(m.n);
      const y1 = m.up ? bar.y - bar.h / 2 - v.pick(26, 24) : bar.y - bar.h / 2;
      const y2 = m.up ? bar.y + bar.h / 2 : bar.y + bar.h / 2 + v.pick(26, 24);
      return [
        <Wire key={`mark-${m.n}`} from={{ x, y: y1 }} to={{ x, y: y2 }} tone="idle" />,
        <Say
          key={`mark-text-${m.n}`}
          x={x + (m.end ? v.pick(4, 3) : v.pick(-4, -3))}
          y={m.up ? y1 - v.pick(15, 11) : y2 + v.pick(15, 11)}
          size={small}
          anchor={m.end ? "end" : "start"}
          text={m.text}
        />,
      ];
    }),
    <Block
      key="reads"
      x={v.cx - door.dx}
      y={door.y}
      w={door.w}
      h={door.h}
      depth={v.pick(10, 6)}
      mono={false}
      size={v.pick(21, 16)}
      tone="done"
      label={ko ? "읽기 SELECT" : "reads"}
      sub={ko ? "됨" : "work"}
    />,
    <Block
      key="writes"
      x={v.cx + door.dx}
      y={door.y}
      w={door.w}
      h={door.h}
      depth={v.pick(10, 6)}
      mono={false}
      size={v.pick(21, 16)}
      tone={s.alarm === "stop" ? "danger" : s.alarm === "warn" ? "focus" : "done"}
      label={ko ? "쓰기 INSERT" : "writes"}
      sub={writes}
      lift={s.alarm === "stop" || s.alarm === "warn"}
    />,
  ];
}

const draw = (s: WrapState, v: StageView, ko: boolean) =>
  s.kind === "ring" ? drawRing(s, v, ko) : drawAge(s, v, ko);

export function TransactionIdWraparoundScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "고리처럼 도는 번호와 얼리기" : "Numbers that go round, and freezing"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
