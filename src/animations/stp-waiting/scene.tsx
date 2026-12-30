"use client";

// 30초와 50초 (NET-017): 고리로 이은 스위치 셋에서 막아 둔 포트가 열릴 때까지. 왼쪽 위의 시계가 지난 시간이다.
// 가운데 표는 시각마다 포트가 어떤 상태인지다. 지금 줄에 색을 칠하고 흰 테를 두른다.
import { Board, Device, scene, type Tone } from "@/components/stage";
import { PortTags, roleWidth, type PortTag } from "../blocked-port/roles";
import { claim } from "../root-bridge/claim";
import { Ring, Words, crossing, ringPlaces, route } from "../switch-loop/ring-art";
import type { Port } from "../switch-loop/ring";
import { describe, scenarios } from "./frames";
import { planFrom, type Phase } from "./timer";

const TONE: Record<Phase, Tone> = {
  blocked: "danger",
  listening: "focus",
  learning: "active",
  forwarding: "done",
};

export default scene(
  { ko: "막힌 포트가 열리기까지", en: "Until a blocked port opens" },
  { scenarios, describe },
  (s, v, ko) => {
    const at = ringPlaces(v);
    const name: Record<Phase, string> = ko
      ? { blocked: "막힘", listening: "듣기", learning: "배우기", forwarding: "전달" }
      : {
          blocked: "blocked",
          listening: "listening",
          learning: "learning",
          forwarding: "forwarding",
        };
    const work: Record<Phase, string> = ko
      ? {
          blocked: "옛 알림을 믿는다",
          listening: "알림만 듣는다",
          learning: "표만 채운다",
          forwarding: "데이터도 나른다",
        }
      : {
          blocked: "trusts old news",
          listening: "hears BPDUs",
          learning: "fills the table",
          forwarding: "carries data",
        };
    const time = (from: number, to: number | null) =>
      to === null
        ? ko
          ? `${from}초부터`
          : `from ${from} s`
        : ko
          ? `${from} ~ ${to}초`
          : `${from} - ${to} s`;
    const words = s.notes.map((n) => claim(n, ko));
    const tags = Object.fromEntries(
      Object.entries(s.ports).map(([port, phase]) => [
        port,
        { label: name[phase], tone: TONE[phase] },
      ]),
    ) as Partial<Record<Port, PortTag>>;
    return (
      <>
        <Ring
          v={v}
          links={s.links}
          cut={s.cut}
          lit={[...route(s.way), ...crossing(words)]}
          tones={{
            ...Object.fromEntries(s.way.map((n) => [n, "done"])),
            ...Object.fromEntries(s.alone.map((h) => [h, "danger"])),
          }}
        />
        {s.clock === null ? null : (
          <Device
            key="clock"
            kind="clock"
            x={v.pick(236, 64)}
            y={v.pick(78, 40)}
            size={v.pick(66, 42)}
            minutes={s.clock}
            label={ko ? `${s.clock}초` : `${s.clock} s`}
            labelSize={v.pick(20, 14)}
            tone="violet"
          />
        )}
        {s.rows.length ? (
          <Board
            key="plan"
            {...at.inside}
            y={at.inside.y - (s.start ? 0 : v.pick(0, 12))}
            size={v.pick(16, 12)}
            mono={false}
            cols={[
              { label: ko ? "지난 시간" : "Time", w: v.pick(104, 64) },
              { label: ko ? "포트" : "Port", w: v.pick(100, 66) },
              { label: ko ? "하는 일" : "What it does", w: v.pick(150, 96) },
            ]}
            rows={planFrom(s.start).map(({ from, to, phase }, i) => ({
              key: phase,
              cells: [time(from, to), name[phase], work[phase]],
              tone: s.rows.includes(i) ? TONE[phase] : "dark",
              lift: s.rows.includes(i),
            }))}
          />
        ) : null}
        <PortTags v={v} tags={tags} />
        <Words
          v={v}
          words={words}
          lost={s.ignored && claim(s.ignored, ko)}
          short={roleWidth(v, name.blocked) + v.pick(8, 6)}
        />
      </>
    );
  },
);
