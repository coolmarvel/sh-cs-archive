"use client";

// 다음 손님은 누구에게 (NET-023): 파랑은 하는 중, 주황은 기다리는 것과 방금 온 것, 회색은 끝난 것과 전부터 있던 것, 초록은 모두 끝난 뒤, 빨강은 몰린 서버다.
import {
  Block,
  Device,
  Gauge,
  Pill,
  Say,
  Waterfall,
  Zone,
  lay,
  scene,
  waterfallHeight,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  FOUR,
  SIZES,
  THREE,
  describe,
  heldBy,
  holding,
  scenarios,
  type FreshState,
  type Job,
  type LineState,
} from "./frames";

/** 시간 줄의 끝. 두 방법을 같은 자로 견준다 */
const END = 18;

function Line({ s, v, ko }: { s: LineState; v: StageView; ko: boolean }) {
  const came = s.jobs.length;
  const unit = v.pick(24, 12.5);
  const gap = v.pick(8, 4);
  const h = v.pick(40, 27);
  const widths = SIZES.map((size) => size * unit);
  const total = widths.reduce((a, b) => a + b, 0) + (SIZES.length - 1) * gap;
  const yard = { w: total + v.pick(36, 18), h: h + v.pick(62, 44) };
  const between = v.pick(40, 34);
  const top = v.cy - (yard.h + between + waterfallHeight(v, THREE.length)) / 2;
  const y = top + yard.h - v.pick(18, 11) - h / 2;
  const strip = lay(v.cx, widths, gap).map((at, i) => ({ ...at, size: SIZES[i], i }));
  const tone = (job: Job): Tone => {
    if (s.done) return "done";
    if (job.until <= s.now) return "idle";
    return job.from > s.now ? "focus" : "active";
  };
  return (
    <>
      <Zone
        key="yard"
        x={v.cx}
        y={top + yard.h / 2}
        {...yard}
        label={ko ? "오는 차례" : "arriving in this order"}
        size={v.pick(17, 13)}
      />
      {strip.map((job) => (
        <Block
          key={`next-${job.i}`}
          x={job.x}
          y={y}
          w={job.w}
          h={h}
          size={v.pick(17, 12)}
          label={String(job.i + 1)}
          tone={job.i < came ? "ghost" : "idle"}
          dim={job.i < came}
        />
      ))}
      <Waterfall
        top={top + yard.h + between}
        end={END}
        ticks={[0, 6, 12, 18]}
        now={s.now}
        clock={(at) => (ko ? `지금 ${at}` : `now ${at}`)}
        room={v.pick(118, 62)}
        rows={THREE.map((id) => ({
          id,
          name: id,
          mono: true,
          note: ko ? `연결 ${holding(s.jobs, id, s.now)}` : `holds ${holding(s.jobs, id, s.now)}`,
          bars: s.jobs
            .filter((job) => job.to === id)
            .map((job) => ({
              id: String(job.id),
              from: job.from,
              until: job.until,
              tone: tone(job),
              // 지금 시각의 선이 지나가는 막대에는 번호를 적지 않는다
              label:
                Math.abs((job.from + job.until) / 2 - s.now) < 0.4 ? undefined : String(job.id),
              mono: true,
              lift: job.id === came && !s.done && came > 0,
            })),
        }))}
      />
    </>
  );
}

function Fresh({ s, v, ko }: { s: FreshState; v: StageView; ko: boolean }) {
  const step = { x: v.pick(66, 43), y: v.pick(98, 86) };
  const chip = { w: v.pick(56, 36), h: v.pick(46, 32) };
  const most = 6;
  const left = v.pick(196, 104);
  const row = { w: left + most * step.x, h: 3 * step.y };
  const gauge = v.pick(82, 68);
  const x0 = v.cx - row.w / 2;
  const top = v.cy - (row.h + gauge) / 2;
  const at = (i: number) => top + i * step.y;
  return (
    <>
      {FOUR.map((id, i) => {
        const fresh = id === "s4";
        const crowded = fresh && s.crowded;
        const mine = s.given.flatMap((to, k) => (to === id ? [k] : []));
        const tone: Tone = crowded
          ? "danger"
          : s.done
            ? "done"
            : fresh || mine.some((k) => k >= s.since)
              ? "active"
              : "idle";
        return [
          <Device
            key={`server-${id}`}
            kind="server"
            x={x0 + v.pick(60, 20)}
            y={at(i) - v.pick(6, 5)}
            size={v.pick(62, 40)}
            label={id}
            labelSize={v.pick(18, 13.5)}
            tone={tone}
            lift={crowded}
          />,
          Array.from({ length: s.held[id] }, (_, k) => (
            <Block
              key={`old-${id}-${k}`}
              x={x0 + left + (k + 0.5) * step.x}
              y={at(i)}
              {...chip}
              tone={s.done ? "done" : "idle"}
            />
          )),
          mine.map((k, n) => (
            <Block
              // 몫을 줄여 다시 나눠 볼 때는 새로 온 연결이다. 열린 연결은 다른 서버로 옮겨 가지 않는다
              key={`${s.weight === null ? "new" : "again"}-${k}`}
              x={x0 + left + (s.held[id] + n + 0.5) * step.x}
              y={at(i)}
              {...chip}
              size={v.pick(19, 13)}
              label={String(k + 1)}
              tone={crowded ? "danger" : s.done ? "done" : k >= s.since ? "focus" : "active"}
              from={{ x: v.cx, y: top - v.pick(60, 40) }}
              after={(k - s.since) * 0.4}
            />
          )),
          <Say
            key={`count-${id}`}
            x={x0 + left - v.pick(20, 7)}
            y={at(i)}
            anchor="end"
            size={v.pick(17, 12.5)}
            text={ko ? `연결 ${heldBy(s, id)}` : `holds ${heldBy(s, id)}`}
          />,
        ];
      })}
      {s.weight === null ? (
        <Pill
          key="full"
          x={v.cx}
          y={at(3) + gauge}
          size={v.pick(17, 12.5)}
          text={
            s.crowded
              ? ko
                ? "s4 가 한꺼번에 넷을 시작"
                : "s4 starts four at once"
              : ko
                ? "s4 의 몫 100%"
                : "share of s4: 100%"
          }
          tone={s.crowded ? "danger" : "idle"}
        />
      ) : (
        <Gauge
          key="weight"
          x={v.cx}
          y={at(3) + gauge}
          w={v.pick(420, 250)}
          h={v.pick(26, 19)}
          value={s.weight / 100}
          tone={s.done ? "done" : "focus"}
          label={ko ? `s4 의 몫 ${s.weight}%` : `share of s4: ${s.weight}%`}
          size={v.pick(17, 12.5)}
        />
      )}
    </>
  );
}

export default scene(
  { ko: "다음 손님은 누구에게", en: "Who gets the next customer" },
  { scenarios, describe },
  (s, v, ko) => (s.view === "line" ? <Line s={s} v={v} ko={ko} /> : <Fresh s={s} v={v} ko={ko} />),
);
