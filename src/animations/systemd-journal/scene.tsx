"use client";

// 저널 (OS-010): 위가 쓰는 쪽(모을 때)이나 친 명령(골라 볼 때), 아래 표가 저널이다. 조건에 맞지 않는 줄은 흐려진다.
import { Block, Board, Wire, Zone, scene, spread } from "@/components/stage";
import { LINES, command, describe, match, scenarios } from "./frames";

const WRITERS = ["server", "systemd", "db"] as const;

export default scene(
  { ko: "저널: 한곳에 모으고 골라 본다", en: "The journal: gathered in one place" },
  { scenarios, describe },
  (s, v, ko) => {
    const who: Record<(typeof WRITERS)[number], string> = ko
      ? { server: "app 의 프로세스", systemd: "서비스 관리자", db: "다른 서비스" }
      : { server: "app's process", systemd: "service manager", db: "another service" };
    const heads = ko
      ? ["부팅", "유닛", "쓴 쪽", "중요도", "글"]
      : ["boot", "unit", "from", "level", "text"];

    const fresh = s.lines.find((l) => l.id === s.fresh);
    const top = v.pick(106, 80);
    const gap = v.pick(290, 130);
    const journal = v.pick({ y: 353, h: 314 }, { y: 299, h: 230 });
    return (
      <>
        {s.filter ? (
          <Block
            key="command"
            x={v.cx}
            y={top}
            w={v.pick(560, 340)}
            h={v.pick(62, 44)}
            size={v.pick(24, 15)}
            label={command(s.filter)}
            tone="active"
            lift
          />
        ) : (
          WRITERS.map((name, i) => {
            const x = spread(v.cx, WRITERS.length, gap, i);
            const on = fresh?.from === name;
            return [
              <Wire
                key={`wire-${name}`}
                from={{ x, y: top }}
                to={{ x, y: journal.y - journal.h / 2 }}
                active={on}
                tone="focus"
                dim={!on}
                arrow
              />,
              <Block
                key={name}
                x={x}
                y={top}
                w={v.pick(236, 116)}
                h={v.pick(74, 54)}
                size={v.pick(21, 15)}
                label={name}
                sub={who[name]}
                tone={on ? "focus" : "dark"}
                lift={on}
              />,
            ];
          })
        )}
        <Zone
          key="journal-zone"
          x={v.cx}
          {...journal}
          w={v.pick(872, 376)}
          size={v.pick(19, 13.5)}
          label={ko ? "저널" : "Journal"}
        />
        <Board
          key="journal"
          x={v.cx}
          y={v.pick(366, 306)}
          size={v.pick(19, 12.5)}
          slots={LINES.length}
          cols={v
            .pick([100, 100, 150, 160, 330], [40, 44, 72, 70, 134])
            .map((w, i) => ({ w, label: heads[i] }))}
          rows={s.lines.map((l) => {
            const shown = s.filter ? match(l, s.filter) : true;
            return {
              key: `${l.id}`,
              cells: [`${l.boot}`, l.unit, l.from, l.priority, l.text],
              tone: l.id === s.fresh ? "focus" : s.filter && shown ? "done" : undefined,
              lift: l.id === s.fresh,
              dim: !shown,
            };
          })}
        />
      </>
    );
  },
);
