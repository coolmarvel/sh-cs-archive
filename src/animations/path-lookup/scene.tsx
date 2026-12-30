"use client";

// PATH 로 명령 찾기 (OS-021): 왼쪽 줄이 디렉터리(위가 먼저), 오른쪽이 그 안의 파일이다. 점선은 PATH 에 없는 디렉터리다.
// 뒤져서 없던 줄은 흐리고, 띄운 파일은 초록이다. 맨 아래에 셸이 띄운 것이나 받은 말을 적는다.
import { Block, Cross, Pill, Say, Wire, scene, type Tone } from "@/components/stage";
import { DISK, EXIT, HERE, describe, scenarios } from "./frames";

export default scene(
  { ko: "PATH 를 앞에서부터 뒤진다", en: "Searching PATH from the front" },
  { scenarios, describe },
  (s, v, ko) => {
    const { command, path, others, looked, found, changed } = s;
    const name = command.replace("./", "");
    const rows = [
      ...path.map((entry) => ({ dir: entry || HERE, on: true })),
      ...others.map((dir) => ({ dir, on: false })),
    ];
    const rowY = (i: number) => v.pick(212 + i * 86, 158 + i * 70);
    const dirAt = v.pick({ x: 256, w: 344 }, { x: 106, w: 180 });
    const fileAt = v.pick({ x: 542, w: 180, gap: 202 }, { x: 250, w: 84, gap: 96 });
    const h = v.pick(62, 48);
    const size = v.pick(22, 14);
    const color: Tone = found?.outcome === "run" ? "done" : "danger";
    const last = found?.outcome === "run" ? `${found.dir}/${name}` : null;
    const note = {
      size: v.pick(17, 12.5),
      dim: true,
    };
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 44)}
          w={v.pick(420, 260)}
          h={v.pick(56, 42)}
          size={v.pick(23, 15.5)}
          label={`$ ${command}`.trim()}
          tone="dark"
        />
        <Say
          key="path"
          x={v.cx}
          y={v.pick(134, 92)}
          text={`PATH=${path.join(":")}`}
          size={v.pick(19, 12.5)}
          mono
          tone={changed ? "focus" : undefined}
        />
        {path.slice(1).map((dir, i) => (
          <Wire
            key={`next-${i}`}
            from={{ x: dirAt.x, y: rowY(i) + h / 2 + 2 }}
            to={{ x: dirAt.x, y: rowY(i + 1) - h / 2 - 2 }}
            free
            active={looked > i + 1 || (looked === i + 1 && !found)}
            tone="focus"
          />
        ))}
        {rows.flatMap(({ dir, on }, i) => {
          const hit = found?.dir === dir;
          const missed = on && i < looked && !hit;
          return [
            <Block
              key={`dir-${dir}`}
              x={dirAt.x}
              y={rowY(i)}
              w={dirAt.w}
              h={h}
              size={size}
              label={dir}
              tone={hit ? color : on ? "idle" : "ghost"}
              dim={missed || (!!found && !hit)}
              lift={hit}
            />,
            ...DISK[dir].map(({ file, exec }, j) => {
              const mine = hit && file === name;
              return (
                <Block
                  key={`file-${dir}-${file}`}
                  x={fileAt.x + j * fileAt.gap}
                  y={rowY(i)}
                  w={fileAt.w}
                  h={h}
                  size={size}
                  label={file}
                  sub={exec ? undefined : "rw-r--r--"}
                  tone={mine ? color : "active"}
                  dim={!mine && (missed || !!found)}
                  lift={mine}
                />
              );
            }),
            missed ? (
              <Cross
                key={`no-${dir}`}
                x={dirAt.x + dirAt.w / 2 - v.pick(6, 4)}
                y={rowY(i) - h / 2 + v.pick(4, 3)}
                r={v.pick(13, 9)}
              />
            ) : null,
          ];
        })}
        {others.length ? (
          <Say
            key="outside"
            x={dirAt.x}
            y={rowY(rows.length - 1) + h / 2 + v.pick(20, 15)}
            text={
              others.includes(HERE)
                ? ko
                  ? "지금 폴더. PATH 에 없음"
                  : "current folder, not on PATH"
                : ko
                  ? "PATH 에 없음"
                  : "not on PATH"
            }
            {...note}
          />
        ) : null}
        {path.includes("") ? (
          <Say
            key="blank"
            x={fileAt.x + fileAt.gap}
            y={rowY(0)}
            text={ko ? "빈 칸 = 지금 폴더" : "empty = here"}
            {...note}
          />
        ) : null}
        {found ? (
          <Pill
            key={`end-${found.outcome}-${command}-${path.length}`}
            x={v.cx}
            y={v.pick(480, 418)}
            size={v.pick(20, 13.5)}
            text={
              last ??
              (found.outcome === "denied"
                ? `Permission denied (${EXIT.denied})`
                : `command not found (${EXIT.none})`)
            }
            tone={color}
          />
        ) : null}
      </>
    );
  },
);
