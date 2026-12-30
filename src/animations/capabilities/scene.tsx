"use client";

// root 의 힘을 나눈 조각들 (OS-022): 위가 돌린 명령과 사람, 가운데 칸 마흔한 개가 조각(숫자는 커널의 번호)이다.
// 켜진 칸은 파랑, 하려는 일에 필요한 칸은 흰 테다. 초록이면 있어서 된 것, 빨강이면 없어서 거절된 것이다.
import { Block, Pill, Zone, scene, spread } from "@/components/stage";
import { COUNT, describe, scenarios } from "./frames";

export default scene(
  { ko: "root 의 힘 마흔한 조각", en: "The forty-one pieces of root's power" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const cols = v.pick(14, 9);
    const grid = v.pick({ y: 294, h: 188 }, { y: 240, h: 184 });
    const cell = v.pick({ w: 46, h: 36, gx: 60, gy: 46 }, { w: 34, h: 24, gx: 40, gy: 30 });
    const lines = Math.ceil(COUNT / cols);
    const at = (i: number) => ({
      x: spread(v.cx, cols, cell.gx, i % cols),
      y: spread(grid.y + v.pick(16, 11), lines, cell.gy, Math.floor(i / cols)),
    });
    const two = v.pick({ w: 300, h: 58, y: 151, d: 160 }, { w: 180, h: 50, y: 108, d: 98 });
    const need = s.want?.need;
    const verdict = s.ok ? "done" : "danger";
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(74, 44)}
          w={v.pick(620, 376)}
          h={v.pick(52, 42)}
          size={v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Block
          key={`who-${s.who.uid}`}
          x={v.cx - two.d}
          y={two.y}
          w={two.w}
          h={two.h}
          size={v.pick(20, 13.5)}
          mono={false}
          label={`${s.who.uid} ${s.who.name}`}
          sub={say("돌리는 사용자", "running as")}
          tone={s.who.uid === 0 ? "focus" : "idle"}
        />
        <Block
          key={`file-${s.attached}`}
          x={v.cx + two.d}
          y={two.y}
          w={two.w}
          h={two.h}
          size={v.pick(20, 13.5)}
          mono={false}
          label={s.attached === null ? say("없음", "none") : say("10번 조각", "piece 10")}
          sub={say("파일에 붙은 것", "attached to the file")}
          tone={s.attached === null ? "idle" : "violet"}
        />
        <Zone
          key="grid"
          x={v.cx}
          y={grid.y}
          w={v.pick(880, 376)}
          h={grid.h}
          size={v.pick(18, 12.5)}
          label={say(
            `켜진 조각 ${s.on.length} / ${COUNT}`,
            `pieces switched on: ${s.on.length} of ${COUNT}`,
          )}
        />
        {Array.from({ length: COUNT }, (_, i) => {
          const on = s.on.includes(i);
          const asked = i === need && s.ok !== null;
          return (
            <Block
              key={`piece-${i}`}
              {...at(i)}
              w={cell.w}
              h={cell.h}
              size={v.pick(17, 12)}
              label={String(i)}
              tone={asked ? verdict : on ? "active" : "dark"}
              lift={asked}
            />
          );
        })}
        {s.want ? (
          <Block
            key={`want-${s.want.need}-${s.want.what}`}
            x={v.pick(330, 142)}
            y={v.pick(446, 378)}
            w={v.pick(580, 260)}
            h={v.pick(64, 56)}
            size={v.pick(20, 13.5)}
            mono={false}
            label={s.want.what}
            sub={say(
              `필요한 조각: ${s.want.need} CAP_${s.want.name}`,
              `needs ${s.want.need} CAP_${s.want.name}`,
            )}
            tone={s.ok === null ? "idle" : verdict}
          />
        ) : null}
        {s.ok !== null ? (
          <Pill
            key={`verdict-${s.ok}`}
            x={v.pick(770, 330)}
            y={v.pick(446, 378)}
            size={v.pick(20, 13.5)}
            text={s.ok ? say("된다", "allowed") : say("거절", "refused")}
            tone={verdict}
          />
        ) : null}
      </>
    );
  },
);
