"use client";

// 실행과 source (OS-021): 가운데 위가 읽히는 파일, 아래 왼쪽이 내 셸, 오른쪽이 새로 뜬 셸이다.
// 지금 읽는 줄에서 읽는 셸로 선이 간다. 값은 그 줄을 읽은 셸에만 생긴다.
import { Block, Card, Cross, Wire, Zone, scene, spread, type Point } from "@/components/stage";
import { LINES, ROWS, START, describe, scenarios } from "./frames";

export default scene(
  { ko: "누가 파일을 읽었나", en: "Which shell read the file" },
  { scenarios, describe },
  (s, v, ko) => {
    const spot: Record<"mine" | "child", Point> = v.pick(
      { mine: { x: 252, y: 400 }, child: { x: 708, y: 400 } },
      { mine: { x: 104, y: 348 }, child: { x: 296, y: 348 } },
    );
    const zone = { w: v.pick(400, 184), h: v.pick(208, 164), size: v.pick(20, 13.5) };
    const name = {
      mine: ko ? "내 셸" : "my shell",
      child: ko
        ? s.view === "pipe"
          ? "자식 셸"
          : "새 셸"
        : s.view === "pipe"
          ? "child shell"
          : "new shell",
    };
    const command = (
      <Block
        key="command"
        x={v.cx}
        y={v.pick(66, 34)}
        w={v.pick(s.view === "pipe" ? 700 : 300, s.view === "pipe" ? 376 : 190)}
        h={v.pick(54, 40)}
        size={v.pick(22, 15)}
        label={`$ ${s.command}`.trim()}
        tone="dark"
      />
    );
    const live = { mine: true, child: s.child !== null };
    const zones = (["mine", "child"] as const).map((who) => {
      const reading = s.view === "file" ? s.reader === who : who === "child" && s.child !== null;
      return (
        <Zone
          key={who}
          {...spot[who]}
          {...zone}
          under
          label={name[who]}
          tone={reading ? "active" : "idle"}
          on={reading}
        />
      );
    });
    const gone = s.done && !live.child && (s.view === "pipe" ? s.mine === 0 : s.mine === START);

    if (s.view === "pipe") {
      const row = (i: number) => spread(v.cx, ROWS.length, v.pick(210, 96), i);
      const reader = s.command.startsWith("cat") ? "child" : "mine";
      return (
        <>
          {command}
          {zones}
          <Zone
            key="list"
            x={v.cx}
            y={v.pick(182, 148)}
            w={v.pick(660, 310)}
            h={v.pick(110, 88)}
            label="list"
            size={v.pick(18, 13)}
          />
          {live.child || reader === "mine" ? (
            <Wire
              key={`feed-${reader}`}
              from={{ x: spot[reader].x, y: v.pick(240, 194) }}
              to={{ x: spot[reader].x, y: v.pick(294, 264) }}
              free
              arrow
              active
              tone="active"
            />
          ) : null}
          {ROWS.map((text, i) => (
            <Block
              key={`row-${text}`}
              x={row(i)}
              y={v.pick(192, 156)}
              w={v.pick(180, 78)}
              h={v.pick(50, 40)}
              size={v.pick(21, 15)}
              label={text}
              tone={i < s.read ? "active" : "idle"}
            />
          ))}
          <Block
            key="n-mine"
            x={spot.mine.x}
            y={spot.mine.y - v.pick(10, 8)}
            w={v.pick(180, 110)}
            h={v.pick(76, 58)}
            size={v.pick(28, 20)}
            label={`n=${s.mine}`}
            tone={s.done ? (s.mine ? "done" : "danger") : "idle"}
            lift={s.done}
          />
          <Block
            key={live.child ? "n-child" : "n-none"}
            x={spot.child.x}
            y={spot.child.y - v.pick(10, 8)}
            from={live.child ? { x: spot.mine.x, y: spot.mine.y } : undefined}
            w={v.pick(180, 110)}
            h={v.pick(76, 58)}
            size={v.pick(28, 20)}
            label={s.child === null ? undefined : `n=${s.child}`}
            tone={s.child === null ? "ghost" : s.child ? "active" : "idle"}
          />
          {gone ? (
            <Cross
              key="gone"
              x={spot.child.x + v.pick(90, 55)}
              y={spot.child.y - v.pick(48, 37)}
              r={v.pick(14, 10)}
            />
          ) : null}
        </>
      );
    }

    const lineY = (i: number) => v.pick(174 + i * 54, 122 + i * 44);
    return (
      <>
        {command}
        {zones}
        {s.child && s.reader === null && !v.narrow ? (
          <Wire
            key="copy"
            from={{ x: spot.mine.x + zone.w / 2, y: spot.mine.y }}
            to={{ x: spot.child.x - zone.w / 2, y: spot.child.y }}
            free
            arrow
            active
            tone="active"
          />
        ) : null}
        {s.reader !== null && s.line !== null ? (
          <Wire
            key={`read-${s.reader}-${s.line}`}
            from={{
              x: v.cx + (s.reader === "mine" ? -1 : 1) * v.pick(134, 74),
              y: lineY(s.line),
            }}
            to={{ x: spot[s.reader].x, y: spot[s.reader].y - zone.h / 2 }}
            bend={[{ x: spot[s.reader].x, y: lineY(s.line) }]}
            arrow
            active
            tone={s.line === 0 ? "danger" : "teal"}
          />
        ) : null}
        <Card
          key="file"
          x={v.cx}
          y={v.pick(190, 134)}
          w={v.pick(260, 140)}
          size={v.pick(21, 15)}
          title="set.sh"
          rows={LINES.map((value, i) => ({
            value,
            tone: s.line === i ? (i === 0 ? ("danger" as const) : ("teal" as const)) : undefined,
          }))}
        />
        {(["mine", "child"] as const).flatMap((who) => {
          const held = who === "mine" ? s.mine : s.child;
          const { x, y } = spot[who];
          const box = {
            w: v.pick(290, 164),
            h: v.pick(56, 46),
            size: v.pick(21, 14.5),
          };
          const color = { x, y: y - v.pick(46, 40) };
          const cwd = { x, y: y + v.pick(24, 16) };
          if (!held)
            return [
              <Block key={`none-color-${who}`} {...color} {...box} tone="ghost" />,
              <Block key={`none-cwd-${who}`} {...cwd} {...box} tone="ghost" />,
            ];
          const born = who === "child";
          return [
            <Block
              key={`color-${who}`}
              {...color}
              {...box}
              from={born ? { x: spot.mine.x, y: color.y } : undefined}
              label={`COLOR=${held.color}`}
              tone={held.color === "red" ? "danger" : "active"}
              lift={(s.reader === who && s.line === 0) || (s.done && who === "mine")}
            />,
            <Block
              key={`cwd-${who}`}
              {...cwd}
              {...box}
              from={born ? { x: spot.mine.x, y: cwd.y } : undefined}
              label={held.cwd}
              tone={held.cwd === START.cwd ? "idle" : "teal"}
              lift={(s.reader === who && s.line === 1) || (s.done && who === "mine")}
            />,
          ];
        })}
        {gone ? (
          <Cross
            key="gone"
            x={spot.child.x + v.pick(145, 78)}
            y={spot.child.y - v.pick(74, 63)}
            r={v.pick(14, 10)}
          />
        ) : null}
      </>
    );
  },
);
