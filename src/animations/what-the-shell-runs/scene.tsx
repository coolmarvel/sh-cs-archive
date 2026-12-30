"use client";

// 이름 하나에 후보가 여럿일 때 (OS-021): 왼쪽이 셸이 보는 다섯 곳(위가 먼저), 오른쪽이 거기 적힌 것이다.
// 봤지만 없던 곳은 흐리고, 이 적는 법이 보지 않는 곳은 점선이다. 나온 자리에 흰 테를 두른다.
import { Block, Pill, Wire, scene, type Tone } from "@/components/stage";
import { PLACES, describe, scenarios, type Place } from "./frames";

const NAME: Record<Place, readonly [string, string]> = {
  alias: ["별칭", "alias"],
  function: ["함수", "function"],
  builtin: ["내장 명령", "built-in"],
  hash: ["기억한 자리", "remembered"],
  path: ["PATH", "PATH"],
};

export default scene(
  { ko: "이름 하나를 찾는 다섯 곳", en: "Five places for one name" },
  { scenarios, describe },
  (s, v, ko) => {
    const rowY = (i: number) => v.pick(150 + i * 66, 106 + i * 60);
    const h = v.pick(48, 44);
    const nameAt = v.pick({ x: 262, w: 220 }, { x: 82, w: 128 });
    const textAt = v.pick({ x: 618, w: 420 }, { x: 274, w: 232 });
    const size = v.pick(21, 14);
    const good: Tone = s.end && !s.end.ok ? "danger" : "done";
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(68, 42)}
          w={v.pick(420, 260)}
          h={v.pick(52, 42)}
          size={v.pick(23, 15.5)}
          label={`$ ${s.command}`.trim()}
          tone="dark"
        />
        {PLACES.slice(1).map((place, i) => {
          const until = s.hit ? PLACES.indexOf(s.hit) : -1;
          const walked = s.passed.includes(PLACES[i]) && (until > i || s.passed.includes(place));
          return (
            <Wire
              key={`down-${place}`}
              from={{ x: nameAt.x, y: rowY(i) + h / 2 + 2 }}
              to={{ x: nameAt.x, y: rowY(i + 1) - h / 2 - 2 }}
              free
              active={walked}
              tone="focus"
            />
          );
        })}
        {PLACES.flatMap((place, i) => {
          const text = s.known[place];
          const hit = s.hit === place;
          const skipped = s.skipped.includes(place);
          const passed = s.passed.includes(place);
          const color = place === "alias" && !s.end ? "focus" : good;
          return [
            <Block
              key={`name-${place}`}
              x={nameAt.x}
              y={rowY(i)}
              w={nameAt.w}
              h={h}
              size={size}
              label={NAME[place][ko ? 0 : 1]}
              mono={place === "path"}
              tone={hit ? color : skipped ? "ghost" : "idle"}
              dim={passed || skipped}
              lift={hit}
            />,
            <Block
              key={`text-${place}`}
              x={textAt.x}
              y={rowY(i)}
              w={textAt.w}
              h={h}
              size={size}
              label={text}
              tone={hit ? color : text ? (s.fresh === place ? "focus" : "active") : "ghost"}
              dim={!hit && !!text && (skipped || s.hit !== null)}
              lift={hit || s.fresh === place}
            />,
          ];
        })}
        {s.end ? (
          <Pill
            key={`end-${s.command}-${s.end.text}`}
            x={v.cx}
            y={v.pick(478, 408)}
            size={v.pick(20, 13.5)}
            text={s.end.text}
            mono={/^[\x20-\x7e]+$/.test(s.end.text) && s.end.text.includes("/")}
            tone={good}
          />
        ) : null}
      </>
    );
  },
);
