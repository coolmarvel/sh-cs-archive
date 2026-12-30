"use client";

// 환경에 둔 비밀 (OS-021): 왼쪽이 도는 프로그램(위가 인자, 아래가 환경)과 그것이 띄운 프로그램, 오른쪽이 들여다보는 사람들이다.
// 빨강은 비밀이 보이는 자리, 초록은 막힌 자리다. 아래 왼쪽은 물려받은 프로그램, 아래 오른쪽은 기록으로 남은 것이나 비밀을 둔 파일이다.
import { Block, Device, Say, Wire, Zone, scene, type Tone } from "@/components/stage";
import { HANDED, PID, SECRET, describe, scenarios, type Who } from "./frames";

const PEOPLE: readonly Who[] = ["lee", "kim", "root"];

export default scene(
  { ko: "비밀이 보이는 자리", en: "Where a secret shows" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const { args, env } = HANDED[s.way];
    const leaky = (text: string): Tone => (text.includes(SECRET) ? "danger" : "idle");
    const left = v.pick(248, 200);
    const w = v.pick(368, 330);
    const h = v.pick(52, 34);
    const size = v.pick(19, 13);
    const y = v.pick(
      { tool: 177, args: 160, env: 246, box: 424 },
      { tool: 82, args: 68, env: 112, box: 212 },
    );
    const note = { size: v.pick(16, 12), dim: true };
    const seatY = (i: number) => v.pick(146 + i * 88, 290 + i * 54);
    const eye = v.pick({ x: 532, text: 740, w: 356 }, { x: 40, text: 230, w: 312 });
    /** 프로그램의 칸: 좁은 화면은 칸의 왼쪽에, 넓은 화면은 칸의 위에 이름을 적는다 */
    const slot = v.pick({ x: left, w }, { x: 228, w: 264 });
    const tag = (key: string, at: number, text: string) =>
      v.narrow ? (
        <Say key={key} x={34} y={at} anchor="start" text={text} {...note} />
      ) : (
        <Say key={key} x={left} y={at - 38} text={text} {...note} />
      );
    return (
      <>
        <Zone
          key="tool"
          x={left}
          y={y.tool}
          w={w + v.pick(40, 22)}
          h={v.pick(226, 126)}
          label={say(`tool (kim 이 띄움, ${PID}번)`, `tool (started by kim, ${PID})`)}
          size={v.pick(18, 12.5)}
          tone="active"
          on
        />
        {tag("note-args", y.args, say("인자", v.narrow ? "args" : "arguments"))}
        {tag("note-env", y.env, say("환경", v.narrow ? "env" : "environment"))}
        <Block key="args" {...slot} y={y.args} h={h} size={size} label={args} tone={leaky(args)} />
        <Block key="env" {...slot} y={y.env} h={h} size={size} label={env} tone={leaky(env)} />
        {s.child ? (
          <Wire
            key="hand"
            from={{ x: v.pick(left, 110), y: y.tool + v.pick(113, 63) }}
            to={{ x: v.pick(left, 110), y: y.box - v.pick(35, 26) }}
            free
            arrow
            active
            tone={leaky(s.child) === "danger" ? "danger" : "active"}
          />
        ) : null}
        {s.child ? (
          <Block
            key="child"
            x={v.pick(left, 110)}
            y={y.box}
            w={v.pick(w, 188)}
            h={v.pick(64, 46)}
            size={v.pick(19, 12.5)}
            from={{ x: v.pick(left, 110), y: y.env }}
            label={s.child}
            sub={say("tool 이 띄운 프로그램", "a program tool started")}
            tone={leaky(s.child) === "danger" ? "danger" : "done"}
          />
        ) : null}
        {s.way === "file" ? (
          <Block
            key="file"
            x={v.pick(740, 302)}
            y={y.box}
            w={v.pick(356, 176)}
            h={v.pick(64, 46)}
            size={v.pick(19, 12.5)}
            label="/etc/tool.key"
            sub="rw------- kim"
            tone={s.opened ? "done" : "teal"}
          />
        ) : null}
        {s.opened ? (
          <Wire
            key="open"
            from={v.pick({ x: 562, y: y.box }, { x: 302, y: y.box - 23 })}
            bend={v.pick(
              [
                { x: 482, y: y.box },
                { x: 482, y: y.env },
              ],
              [],
            )}
            to={v.pick({ x: 454, y: y.env }, { x: 302, y: y.tool + 65 })}
            free
            arrow
            active
            tone="done"
          />
        ) : null}
        {s.trace ? (
          <Block
            key="trace"
            x={v.pick(740, 302)}
            y={y.box}
            w={v.pick(356, 176)}
            h={v.pick(64, 46)}
            size={v.pick(17, 12)}
            label={s.trace.text}
            sub={s.trace.file}
            tone="danger"
          />
        ) : null}
        {PEOPLE.map((who, i) => {
          const look = s.looks.find((one) => one.who === who);
          return (
            <Device
              key={`person-${who}`}
              kind="person"
              x={eye.x}
              y={seatY(i) - v.pick(8, 5)}
              size={v.pick(54, 26)}
              label={who}
              labelSize={v.pick(17, 12)}
              tone={look ? (look.open ? "danger" : "done") : "idle"}
            />
          );
        })}
        {PEOPLE.map((who, i) => {
          const look = s.looks.find((one) => one.who === who);
          return (
            <Block
              key={`sees-${who}`}
              x={eye.text}
              y={seatY(i)}
              w={eye.w}
              h={v.pick(66, 42)}
              size={v.pick(18, 12.5)}
              label={look?.sees}
              sub={look ? `$ ${look.how}` : undefined}
              tone={look ? (look.open ? "danger" : "done") : "ghost"}
              lift={!!look && s.looks.length === 1}
            />
          );
        })}
      </>
    );
  },
);
