"use client";

// 사용자의 번호와 이름 (OS-022): 왼쪽이 디스크의 파일(작은 글자가 임자의 번호), 가운데가 /etc/passwd, 오른쪽이 화면에 찍힌 임자다.
// 주황은 지금 찾는 번호, 보라는 방금 바뀐 줄, 초록은 찍힌 이름.
import { Block, Pill, Wire, Zone, scene, spread } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "파일에 적힌 번호에 이름이 붙는 길", en: "How a file's number gets a name" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const x = v.pick({ disk: 180, table: 490, seen: 790 }, { disk: 78, table: 209, seen: 334 });
    const w = v.pick({ disk: 280, table: 250, seen: 260 }, { disk: 132, table: 110, seen: 108 });
    const mid = v.pick(284, 232);
    const zone = { h: v.pick(286, 246), size: v.pick(18, 12.5) };
    const inner = v.pick(36, 16);
    const h = v.pick(60, 50);
    /** 이름표가 앉을 만큼 내려 놓는다 */
    const low = mid + v.pick(16, 12);
    const fileY = (i: number) => spread(low, s.files.length, v.pick(98, 82), i);
    const rowH = v.pick(52, 44);
    const lineY = (i: number) => low - v.pick(70, 60) + i * v.pick(70, 60);
    const place = (uid: number) => s.people.findIndex((p) => p.uid === uid);
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(72, 40)}
          w={v.pick(640, 376)}
          h={v.pick(54, 42)}
          size={s.command.length > 40 ? v.pick(21, 12) : v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Zone
          key="disk"
          x={x.disk}
          y={mid}
          w={w.disk}
          {...zone}
          label={say("디스크의 파일", "files on disk")}
        />
        <Zone key="table" x={x.table} y={mid} w={w.table} {...zone} label="/etc/passwd" />
        <Zone
          key="seen"
          x={x.seen}
          y={mid}
          w={w.seen}
          {...zone}
          label={say("화면의 임자", "owner on screen")}
        />
        {s.looking.flatMap((i) => {
          const { uid } = s.files[i];
          const line = place(uid);
          const found = line >= 0;
          const gap = v.pick(4, 2);
          const out = { x: x.disk + (w.disk - inner) / 2 + gap, y: fileY(i) };
          const into = { x: x.seen - (w.seen - inner) / 2 - gap, y: fileY(i) };
          const half = (w.table - inner) / 2 + gap;
          return [
            found ? (
              <Wire
                key={`find-${i}-${uid}`}
                from={out}
                to={{ x: x.table - half, y: lineY(line) }}
                free
                arrow
                active
                tone="focus"
              />
            ) : null,
            s.shown[i] ? (
              <Wire
                key={`print-${i}-${uid}-${found}`}
                from={found ? { x: x.table + half, y: lineY(line) } : out}
                to={into}
                free
                arrow
                active
                broken={!found}
                tone={found ? "done" : "danger"}
              />
            ) : null,
          ];
        })}
        {s.files.map(({ file, uid }, i) => (
          <Block
            key={`file-${file}`}
            x={x.disk}
            y={fileY(i)}
            w={w.disk - inner}
            h={h}
            size={v.pick(21, 14)}
            label={file}
            sub={String(uid)}
            tone={s.looking.includes(i) ? "focus" : "active"}
            lift={s.looking.includes(i)}
          />
        ))}
        {s.people.map(({ uid, name }, i) => (
          <Block
            key={`line-${uid}`}
            x={x.table}
            y={lineY(i)}
            w={w.table - inner}
            h={rowH}
            size={v.pick(20, 13)}
            label={`${uid} ${name}`}
            tone={
              s.fresh === uid
                ? "violet"
                : s.looking.some((k) => s.files[k].uid === uid)
                  ? "focus"
                  : "idle"
            }
            lift={s.fresh === uid}
          />
        ))}
        {s.shown.map((name, i) =>
          name === null ? (
            <Block
              key={`blank-${s.files[i].file}`}
              x={x.seen}
              y={fileY(i)}
              w={w.seen - inner}
              h={h}
              tone="ghost"
            />
          ) : (
            <Block
              key={`seen-${s.files[i].file}-${name}`}
              x={x.seen}
              y={fileY(i)}
              w={w.seen - inner}
              h={h}
              size={v.pick(22, 14)}
              label={name}
              tone={/^\d+$/.test(name) && s.command !== "ls -ln" ? "danger" : "done"}
            />
          ),
        )}
        {s.end ? (
          <Pill
            key={`end-${s.end.text}`}
            x={v.cx}
            y={v.pick(480, 404)}
            size={v.pick(20, 13.5)}
            text={s.end.text}
            mono={false}
            tone={s.end.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
