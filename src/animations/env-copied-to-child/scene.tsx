"use client";

// 환경 변수의 복사 (OS-021): 왼쪽(좁은 화면은 위)이 셸, 오른쪽(아래)이 셸이 띄운 프로그램이다.
// 셸의 아래 목록만 옆으로 베껴진다. 칸의 색은 COLOR 의 값과 같다.
import { Block, Device, Say, Wire, Zone, scene, type Point, type Tone } from "@/components/stage";
import { PATH, describe, scenarios, type Color } from "./frames";

const TONE: Record<Color, Tone> = { blue: "active", red: "danger", green: "done" };

export default scene(
  { ko: "셸의 변수와 자식이 받는 목록", en: "A shell's variables and the list a child gets" },
  { scenarios, describe },
  (s, v, ko) => {
    const { shell, child, command, now } = s;
    const at: Record<"own" | "color" | "path" | "childColor" | "childPath", Point> = v.pick(
      {
        own: { x: 262, y: 236 },
        color: { x: 262, y: 366 },
        path: { x: 262, y: 436 },
        childColor: { x: 746, y: 366 },
        childPath: { x: 746, y: 436 },
      },
      {
        own: { x: 200, y: 156 },
        color: { x: 108, y: 230 },
        path: { x: 292, y: 230 },
        childColor: { x: 108, y: 386 },
        childPath: { x: 292, y: 386 },
      },
    );
    const box = { w: v.pick(292, 168), h: v.pick(56, 42), size: v.pick(22, 14.5) };
    const note = { size: v.pick(17, 12.5), dim: true };
    const empty = ko ? "없음" : "none";
    return (
      <>
        <Zone
          key="shell"
          {...v.pick({ x: 262, y: 309, w: 432, h: 382 }, { x: 200, y: 174, w: 376, h: 180 })}
          label={ko ? "셸" : "shell"}
          size={v.pick(20, 14)}
        />
        <Zone
          key="child"
          {...v.pick({ x: 746, y: 309, w: 348, h: 382 }, { x: 200, y: 368, w: 376, h: 124 })}
          label={ko ? "프로그램 ./app" : "program ./app"}
          size={v.pick(20, 14)}
          tone={child ? "active" : "idle"}
          on={!!child}
        />
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 48)}
          w={v.pick(360, 230)}
          h={v.pick(56, 40)}
          size={v.pick(24, 16)}
          label={`$ ${command}`.trim()}
          tone="dark"
        />
        <Say
          key="note-own"
          x={at.own.x}
          y={at.own.y - v.pick(44, 31)}
          text={ko ? "셸만 아는 변수" : "known to the shell only"}
          {...note}
        />
        <Say
          key="note-list"
          x={v.pick(262, 200)}
          y={at.color.y - v.pick(44, 31)}
          text={ko ? "자식에게 건넬 목록 (환경)" : "list for children (environment)"}
          {...note}
        />
        <Say
          key="note-got"
          x={v.pick(746, 200)}
          y={at.childColor.y - v.pick(44, 31)}
          text={ko ? "받은 목록" : "the list it received"}
          {...note}
        />
        {v.narrow ? null : (
          <Device
            key="app"
            kind="gear"
            x={746}
            y={232}
            size={84}
            tone={child ? "active" : "idle"}
          />
        )}
        <Wire
          key="hand"
          from={v.pick({ x: 482, y: 401 }, { x: 200, y: 268 })}
          to={v.pick({ x: 568, y: 401 }, { x: 200, y: 302 })}
          free
          arrow
          active={now === "copy"}
          tone="active"
          dim={now !== "copy"}
        />
        {(["own", "color"] as const).map((slot) =>
          shell.color && shell.exported === (slot === "color") ? null : (
            <Block key={`slot-${slot}`} {...at[slot]} {...box} tone="ghost" />
          ),
        )}
        {shell.color ? (
          <Block
            key="COLOR"
            {...(shell.exported ? at.color : at.own)}
            {...box}
            label={`COLOR=${shell.color}`}
            tone={TONE[shell.color]}
            lift={now === "shell" || now === "list"}
          />
        ) : null}
        <Block key="PATH" {...at.path} {...box} label={`PATH=${PATH}`} tone="idle" />
        {(["childColor", "childPath"] as const).map((slot) => {
          const color = slot === "childColor";
          const value = child && (color ? child.env.COLOR : child.env.PATH);
          return value ? (
            <Block
              key={`${slot}-${child.id}`}
              {...at[slot]}
              {...box}
              from={at[color ? "color" : "path"]}
              after={now === "copy" ? 0.4 : 0}
              label={`${color ? "COLOR" : "PATH"}=${value}`}
              tone={color ? TONE[value as Color] : "idle"}
              lift={color && now === "child"}
            />
          ) : (
            <Block
              key={`slot-${slot}`}
              {...at[slot]}
              {...box}
              tone="ghost"
              mono={false}
              label={child ? `${color ? "COLOR" : "PATH"} ${empty}` : undefined}
            />
          );
        })}
      </>
    );
  },
);
