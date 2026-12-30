"use client";

// 그룹과 로그인 (OS-022): 왼쪽(좁은 화면은 위)이 /etc/group, 가운데가 떠 있는 셸과 지닌 번호, 오른쪽(아래)이 그 번호를 보는 곳이다.
// 보라는 방금 바뀐 줄과 로그인하며 읽은 줄, 초록은 들어간 길, 빨강은 거절이다.
import {
  Block,
  Cross,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type Point,
  type Tone,
} from "@/components/stage";
import { LEE, NAMES, NEEDS, describe, scenarios, type Shell } from "./frames";

export default scene(
  { ko: "파일의 줄과 셸이 지닌 번호", en: "Lines in a file and numbers in a shell" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const titles: Record<Shell["id"], string> = {
      old: say("떠 있던 셸", "running shell"),
      child: say("그 셸이 띄운 셸", "shell it started"),
      new: say("새로 로그인한 셸", "new login shell"),
    };
    const need = NEEDS[s.door];
    const judged: Tone = s.ok === null ? "idle" : s.ok ? "done" : "danger";
    const n = s.shells.length;
    const letter = v.pick(18, 12.5);
    const chip = { w: v.pick(82, 54), h: v.pick(64, 44), size: v.pick(21, 14) };
    /** 이름표가 앉을 만큼 내려 놓는다 */
    const low = v.pick(18, 10);

    const [file, , door] = v.pick(
      lay(v.cx, [264, 290, 200], 63).map(({ x, w }) => ({ x, w, y: 282, h: 308 })),
      [
        { x: 200, y: 104, w: 376, h: 78 },
        { x: 200, y: 226, w: 376, h: 100 },
        { x: 200, y: 354, w: 376, h: 80 },
      ],
    );
    const shellAt = (i: number) =>
      v.pick(
        { x: v.cx + 32, y: spread(282, n, 162, i), w: 290, h: 146 },
        { x: spread(200, n, 192, i), y: 226, w: n > 1 ? 184 : 250, h: 100 },
      );
    const chipsOf = ({ gids }: Shell, i: number): Point[] => {
      const room = shellAt(i);
      return lay(
        room.x,
        gids.map(() => chip.w),
        v.pick(8, 6),
      ).map(({ x }) => ({ x, y: room.y + low }));
    };
    const lineAt = (i: number) =>
      v.pick(
        { x: file.x, y: spread(file.y + low, s.file.length, 96, i), w: 236 },
        {
          x: spread(200, s.file.length, 184, i),
          y: file.y + low,
          w: s.file.length > 1 ? 172 : 220,
        },
      );
    /** 두 구역의 마주 보는 테 사이 */
    const edge = v.pick(5, 3);
    const between = (a: { x: number; y: number; w: number; h: number }, b: typeof a, at: Point) =>
      v.narrow
        ? {
            from: { x: at.x, y: a.y + a.h / 2 + edge },
            to: { x: at.x, y: b.y - b.h / 2 - edge },
          }
        : {
            from: { x: a.x + a.w / 2 + edge, y: at.y },
            to: { x: b.x - b.w / 2 - edge, y: at.y },
          };
    const reader = s.shells.findIndex(({ id }) => id === s.reading);
    const caller = s.shells.findIndex(({ id }) => id === s.tried);
    const read = reader < 0 ? null : between(file, shellAt(reader), shellAt(reader));
    const knock = caller < 0 ? null : between(shellAt(caller), door, shellAt(caller));

    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 32)}
          w={v.pick(600, 350)}
          h={v.pick(54, 40)}
          size={v.pick(22, 14)}
          label={`${s.who}$ ${s.command}`}
          tone="dark"
        />
        <Zone key="file" {...file} label="/etc/group" size={letter} />
        {s.shells.map((shell, i) => (
          <Zone
            key={`shell-${shell.id}`}
            {...shellAt(i)}
            label={titles[shell.id]}
            size={letter}
            tone="active"
            on={i === caller || i === reader}
          />
        ))}
        <Zone key="door" {...door} label={s.door} size={letter} tone={judged} on={caller >= 0} />
        {read ? <Wire key={`read-${n}`} {...read} free arrow active tone="violet" /> : null}
        {knock ? (
          <Wire
            key={`knock-${s.tried}`}
            {...knock}
            free
            arrow={!!s.ok}
            active
            broken={!s.ok}
            tone={judged}
          />
        ) : null}
        {knock && !s.ok ? (
          <Cross
            key={`stop-${s.tried}`}
            x={(knock.from.x + knock.to.x) / 2}
            y={(knock.from.y + knock.to.y) / 2}
            r={v.pick(13, 9)}
          />
        ) : null}
        {s.file.map(({ gid, name, members }, i) => {
          const hot = s.fresh.includes(gid);
          return (
            <Block
              key={`line-${name}`}
              {...lineAt(i)}
              h={v.pick(60, 38)}
              size={v.pick(20, 13)}
              label={`${name}:x:${gid}:${members.join(",")}`}
              tone={hot || (reader >= 0 && members.includes("lee")) ? "violet" : "idle"}
              lift={hot}
            />
          );
        })}
        {s.shells.flatMap((shell, i) =>
          chipsOf(shell, i).map((at, k) => {
            const gid = shell.gids[k];
            const line = s.file.findIndex((group) => group.gid === gid);
            return (
              <Block
                key={`${shell.id}-${gid}`}
                {...at}
                {...chip}
                from={
                  shell.id === "child"
                    ? chipsOf(s.shells[0], 0)[k]
                    : shell.id === "new" && line >= 0
                      ? lineAt(line)
                      : undefined
                }
                label={String(gid)}
                sub={NAMES[gid]}
                tone={
                  i === caller && s.ok && gid === need
                    ? "done"
                    : i === reader && gid !== LEE
                      ? "violet"
                      : "idle"
                }
                lift={i === caller && !!s.ok && gid === need}
              />
            );
          }),
        )}
        <Say
          key="need"
          x={v.pick(door.x, door.x - chip.w / 2 - 12)}
          y={v.pick(door.y + low - chip.h / 2 - 24, door.y + low)}
          text={say("필요한 번호", "number needed")}
          size={v.pick(16, 12)}
          anchor={v.pick("middle", "end")}
          dim
        />
        <Block
          key={`need-${need}`}
          x={door.x}
          y={door.y + low}
          {...chip}
          label={String(need)}
          sub={NAMES[need]}
          tone={judged === "idle" ? "focus" : judged}
        />
        {s.ok === null ? null : (
          <Pill
            key={`end-${s.ok}`}
            x={v.cx}
            y={v.pick(488, 430)}
            size={v.pick(20, 13.5)}
            text={
              s.ok
                ? say(`${need} 있음. 들어간다`, `holds ${need}: let in`)
                : say(`${need} 없음. 거절`, `no ${need}: refused`)
            }
            mono={false}
            tone={judged}
          />
        )}
      </>
    );
  },
);
