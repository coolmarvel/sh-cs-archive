"use client";

// 답으로 이진 탐색 (DSA-007). 위의 줄이 답이 될 수 있는 값들이다. 초록은 되는 쪽(멀쩡한 쪽), 빨강은 안 되는 쪽(고장 난 쪽)이다.
// 트럭 시나리오의 아래는 지금 시험하는 크기로 날마다 실은 짐이다. 짐의 폭이 무게다.
import {
  Block,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { DAYS, LOADS, describe, scenarios, type AnswerState } from "./frames";

function draw(s: AnswerState, v: StageView, ko: boolean) {
  const truck = s.kind === "truck";
  const n = s.to - s.from + 1;
  const gap = truck ? v.pick(64, 28) : v.pick(56, 23.5);
  const cell = { w: gap - v.pick(6, 2.5), h: v.pick(62, 40) };
  const y = truck ? v.pick(140, 116) : v.pick(248, 216);
  const x = (value: number) => spread(v.cx, n, gap, value - s.from);
  const over = s.lo === s.hi;
  // 고장은 "예" 가 나쁜 쪽, 트럭은 "예" 가 좋은 쪽이다
  const yesTone: Tone = truck ? "done" : "danger";
  const noTone: Tone = truck ? "danger" : "done";
  const tone = (value: number): Tone =>
    value === s.mid && !over ? "focus" : value >= s.hi ? yesTone : value < s.lo ? noTone : "idle";
  const values = Array.from({ length: n }, (_, i) => s.from + i);

  const unit = v.pick(34, 20);
  const rowH = v.pick(54, 44);
  const top = v.pick(300, 250);
  const rows = s.days.length;
  const barX = v.cx - v.pick(140, 74);
  /** 짐마다 놓일 자리: 시작할 때는 한 줄, 시험할 때는 실은 날의 줄 */
  const place = LOADS.map((w, i) => {
    if (!rows) {
      const before = LOADS.slice(0, i).reduce((a, b) => a + b, 0);
      const all = LOADS.reduce((a, b) => a + b, 0);
      return { x: v.cx + (before + w / 2 - all / 2) * unit, y: v.pick(360, 300) };
    }
    let k = i;
    let day = 0;
    while (k >= s.days[day].length) k -= s.days[day++].length;
    const before = s.days[day].slice(0, k).reduce((a, b) => a + b, 0);
    return { x: barX + (before + w / 2) * unit, y: top + day * rowH };
  });
  const verdict = truck
    ? s.mid === null
      ? ko
        ? "차례대로 실을 짐"
        : "loads, in this order"
      : ko
        ? `크기 ${s.mid} 인 트럭: ${rows}일, ${s.ok ? "된다" : "안 된다"}`
        : `room for ${s.mid}: ${rows} days, ${s.ok ? "works" : "too long"}`
    : s.mid === null
      ? ko
        ? "16번은 고장"
        : "number 16 is broken"
      : ko
        ? `${s.mid}번은 ${s.ok ? "고장" : "멀쩡함"}`
        : `number ${s.mid} is ${s.ok ? "broken" : "fine"}`;
  return (
    <>
      {values.map((value) => (
        <Block
          key={`value${value}`}
          x={x(value)}
          y={y}
          {...cell}
          depth={v.pick(7, 3)}
          size={v.pick(22, 13)}
          label={String(value)}
          tone={tone(value)}
          lift={value === s.mid}
        />
      ))}
      {s.mid !== null ? (
        <Pointer
          key="try"
          x={x(s.mid)}
          y={y - cell.h / 2 - v.pick(16, 11)}
          side="above"
          label={ko ? "해 본 것" : "tried"}
          mono={false}
          size={v.pick(18, 13)}
          tone="focus"
        />
      ) : null}
      <Say
        key="verdict"
        x={v.cx}
        y={truck ? v.pick(226, 190) : y + v.pick(84, 62)}
        size={v.pick(22, 15)}
        text={verdict}
        tone={s.mid === null ? undefined : s.ok === truck ? "done" : "danger"}
      />
      {truck
        ? Array.from({ length: rows }, (_, d) => (
            <Block
              key={`day${d}`}
              x={barX + ((s.mid ?? 0) * unit) / 2}
              y={top + d * rowH}
              w={(s.mid ?? 0) * unit + v.pick(8, 6)}
              h={rowH - v.pick(8, 8)}
              depth={0}
              tone="ghost"
            />
          ))
        : null}
      {truck
        ? Array.from({ length: rows }, (_, d) => (
            <Say
              key={`name${d}`}
              x={barX - v.pick(20, 12)}
              y={top + d * rowH}
              size={v.pick(18, 13)}
              anchor="end"
              text={ko ? `${d + 1}일` : `day ${d + 1}`}
              tone={d >= DAYS ? "danger" : undefined}
            />
          ))
        : null}
      {truck
        ? LOADS.map((w, i) => (
            <Block
              key={`load${i}`}
              x={place[i].x}
              y={place[i].y}
              w={w * unit - v.pick(4, 3)}
              h={rowH - v.pick(18, 16)}
              depth={v.pick(5, 3)}
              size={v.pick(18, 13)}
              label={String(w)}
              tone="violet"
            />
          ))
        : null}
      {truck ? null : (
        <Pill
          key="left"
          x={v.cx}
          y={v.pick(404, 344)}
          text={
            over
              ? ko
                ? `처음 고장 난 판은 ${s.lo}번`
                : `first broken version: ${s.lo}`
              : ko
                ? `답은 ${s.lo}번부터 ${s.hi}번 사이`
                : `the answer is from ${s.lo} to ${s.hi}`
          }
          size={v.pick(22, 15)}
          tone={over ? "done" : "idle"}
        />
      )}
    </>
  );
}

export function SearchOnTheAnswerScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "안 되다가 되는 첫 값 찾기" : "Finding the first value that works"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
