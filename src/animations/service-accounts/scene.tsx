"use client";

// 서비스 계정 (OS-022): 왼쪽(좁은 화면은 위)이 서비스와 그 번호, 오른쪽(아래)이 닿으려는 곳과 임자의 번호다.
// 빨간 선은 들어온 사람이 해 보는 것이다. 이어지면 잃은 것(빨강), 점선이면 막힌 것(초록)이다.
import {
  Block,
  Cross,
  Pill,
  Wire,
  Zone,
  scene,
  spread,
  type Point,
  type Tone,
} from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "뚫린 서비스가 닿는 곳", en: "How far a broken service can reach" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const n = s.targets.length;
    const mid = v.pick(312, 0);
    /** 좁은 화면에서 한 줄뿐이면 그만큼 내려 가운데에 둔다 */
    const down = v.narrow && n < 3 ? 24 : 0;
    const tile = v.pick({ w: 380, h: 68 }, { w: 150, h: 62 });
    const at = (i: number): Point =>
      v.pick(
        { x: 720, y: spread(mid, n, 88, i) },
        { x: i % 2 ? 313 : 87, y: 278 + (n > 2 ? 0 : 60) + Math.floor(i / 2) * 90 },
      );
    const service = v.pick(
      { x: 188, y: mid, w: 296, h: 250 },
      { x: 200, y: 148 + down, w: 376, h: 118 },
    );
    const chip = v.pick(
      { x: 188, y: mid - 8, w: 210, h: 84 },
      { x: 124, y: 158 + down, w: 150, h: 60 },
    );
    const who = say("번호", "number");
    /** 좁은 화면의 줄기는 지금까지 해 본 곳 가운데 가장 아래까지만 내려간다 */
    const tried = s.targets.flatMap(({ reached }, i) => (reached === null ? [] : [at(i).y]));
    const trunk = v.narrow && tried.length > 0;
    return (
      <>
        <Block
          key="unit"
          x={v.cx}
          y={v.pick(82, 44 + down)}
          w={v.pick(320, 220)}
          h={v.pick(54, 40)}
          size={v.pick(23, 14.5)}
          label={`User=${s.account.name}`}
          tone="dark"
        />
        <Zone
          key="service"
          {...service}
          size={v.pick(19, 12.5)}
          label={say("서비스 shop", "service shop")}
          tone={s.broken ? "danger" : "active"}
          on
        />
        {trunk ? (
          <Wire
            key="trunk"
            from={{ x: 200, y: service.y + service.h / 2 + 4 }}
            to={{ x: 200, y: Math.max(...tried) }}
            free
            active
            tone="danger"
          />
        ) : null}
        {s.targets.map(({ id, reached }, i) => {
          if (reached === null) return null;
          const to = at(i);
          return v.narrow ? (
            <Wire
              key={`try-${id}`}
              from={{ x: 200, y: to.y }}
              to={{ x: to.x + ((i % 2 ? -1 : 1) * tile.w) / 2 + (i % 2 ? -2 : 2), y: to.y }}
              free
              arrow={reached}
              active
              broken={!reached}
              tone="danger"
            />
          ) : (
            <Wire
              key={`try-${id}`}
              from={chip}
              to={to}
              arrow
              active
              broken={!reached}
              tone="danger"
            />
          );
        })}
        <Block
          key={`uid-${s.account.uid}`}
          {...chip}
          size={v.pick(28, 17)}
          mono={false}
          label={String(s.account.uid)}
          sub={who}
          tone={s.broken ? "danger" : "active"}
        />
        <Pill
          key={`state-${s.broken}`}
          x={v.pick(188, 288)}
          y={v.pick(mid + 82, 158 + down)}
          size={v.pick(19, 13)}
          text={s.broken ? say("뚫렸다", "broken into") : say("일하는 중", "working")}
          tone={s.broken ? "danger" : "done"}
        />
        {s.targets.map(({ id, label, owner, reached }, i) => (
          <Block
            key={`target-${id}-${owner.uid}`}
            {...at(i)}
            {...tile}
            size={v.pick(21, 13)}
            mono={false}
            label={label}
            sub={say(`임자 ${owner.uid} ${owner.name}`, `owner ${owner.uid} ${owner.name}`)}
            tone={((): Tone => (reached === null ? "idle" : reached ? "danger" : "done"))()}
          />
        ))}
        {s.targets.map(({ id, reached }, i) => {
          if (reached !== false) return null;
          const to = at(i);
          return (
            <Cross
              key={`stop-${id}`}
              x={v.pick(
                (chip.x + chip.w / 2 + to.x - tile.w / 2) / 2,
                (200 + to.x + ((i % 2 ? -1 : 1) * tile.w) / 2) / 2,
              )}
              y={v.pick((chip.y + to.y) / 2, to.y)}
              r={v.pick(12, 8)}
            />
          );
        })}
      </>
    );
  },
);
