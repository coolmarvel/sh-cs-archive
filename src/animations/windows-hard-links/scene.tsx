"use client";

// 하드 링크 (OS-025). 왼쪽의 보라가 폴더에 적힌 이름, 오른쪽의 회색 카드가 번호가 붙은 파일이다. 주황은 방금 바뀐 줄이다.
// 셋째 장면은 위가 폴더에서 보이는 이름과 크기, 아래가 디스크에서 쓰는 자리다. 점선은 빈자리다.
import { Block, Card, Pill, Wire, Zone, lay, scene, type StageView } from "@/components/stage";
import { cardHeight } from "@/components/stage/boards";
import { BIG, MB, describe, scenarios, sum, used, type NamesState, type SizeState } from "./frames";

type Words = (ko: string, en: string) => string;

function names(s: NamesState, v: StageView, say: Words) {
  const three = s.slots.length === 3;
  const left = v.pick({ x: 236, w: 300 }, { x: 78, w: 132 });
  const right = v.pick({ x: 708, w: 384 }, { x: 286, w: 204 });
  const size = v.pick(18, 13);
  const pitch = v.pick(three ? 116 : 124, three ? 92 : 104);
  const middle = v.pick(three ? 296 : 270, three ? 224 : 206);
  const row = (i: number) => middle + (i - (s.slots.length - 1) / 2) * pitch;
  const bar = v.pick(three ? 88 : 104, three ? 46 : 60);
  const foot = v.pick(three ? 474 : 420, three ? 396 : 340);
  const h = v.pick(64, 46);
  /** 40번은 a.txt 와 b.txt 사이, 41번은 a.tmp 와 a.txt 사이 */
  const cardY = (id: number) => (three ? row(id === 40 ? 1.5 : 0.5) : row(0.5));
  const from = left.x + left.w / 2 + v.pick(5, 3);
  const to = right.x - right.w / 2 - v.pick(5, 3);
  const apart = v.pick(20, 16);
  const ids = three ? [41, 40] : [40];
  const hotId = s.hotName === null ? null : (s.names[s.hotName] ?? null);
  return (
    <>
      <Block
        key="bar"
        x={v.cx}
        y={bar}
        w={v.pick(640, 372)}
        h={v.pick(52, 38)}
        size={v.pick(20, 13.5)}
        mono={s.bar.command}
        label={s.bar.command ? `> ${s.bar.text}` : s.bar.text}
        tone="dark"
      />
      {s.slots.map((name, i) => {
        const id = s.names[name];
        if (id === undefined) return null;
        const y = cardY(id);
        return (
          <Wire
            key={`wire-${name}`}
            from={{ x: from, y: row(i) }}
            to={{ x: to, y: y + Math.sign(row(i) - y) * apart }}
            free
            arrow
            active={s.hotName === name}
          />
        );
      })}
      {s.slots.map((name, i) => {
        const here = s.names[name] !== undefined;
        return (
          <Block
            key={`name-${name}`}
            x={left.x}
            y={row(i)}
            w={left.w}
            h={h}
            size={v.pick(20, 13.5)}
            label={here ? name : ""}
            tone={here ? "violet" : "ghost"}
            lift={here && s.hotName === name}
          />
        );
      })}
      {ids.map((id) => {
        const file = s.files.find((one) => one.id === id);
        const box = { x: right.x, y: cardY(id), w: right.w };
        if (!file)
          return (
            <Block
              key={`file-${id}`}
              {...box}
              h={cardHeight(2, size, true)}
              label=""
              tone="ghost"
            />
          );
        const hot = (part: "text" | "list") =>
          hotId === id && s.hot === part ? "focus" : undefined;
        return (
          <Card
            key={`file-${id}`}
            {...box}
            size={size}
            title={say(`파일 ${id}번`, `file ${id}`)}
            rows={[
              { name: say("내용", "contents"), value: file.text, tone: hot("text") },
              { name: say("권한", "permissions"), value: file.list.join(", "), tone: hot("list") },
            ]}
            tone="idle"
            lift={hotId === id}
          />
        );
      })}
      {s.note ? (
        <Pill
          key={s.note}
          x={v.cx}
          y={foot}
          size={v.pick(19, 13.5)}
          mono={false}
          text={s.note}
          tone={s.files.length === 0 ? "danger" : three ? "focus" : "done"}
        />
      ) : null}
    </>
  );
}

function sizes(s: SizeState, v: StageView, say: Words) {
  const zone = { x: v.cx, w: v.pick(800, 376), h: v.pick(136, 112), size: v.pick(18, 13) };
  const ys = v.pick([164, 336], [120, 254]);
  const cols = lay(
    v.cx,
    BIG.map(() => v.pick(172, 82)),
    v.pick(16, 8),
  );
  const row = (i: number) => ys[i] + v.pick(20, 14);
  const h = v.pick(68, 54);
  const size = v.pick(18, 12.5);
  return (
    <>
      <Zone
        key="folder"
        {...zone}
        y={ys[0]}
        label={say(
          `폴더에 보이는 크기: 더하면 ${sum(s)}MB`,
          `sizes the folder shows: ${sum(s)} MB in all`,
        )}
      />
      <Zone
        key="disk"
        {...zone}
        y={ys[1]}
        label={say(`디스크에서 쓰는 자리: ${used(s)}MB`, `space used on the disk: ${used(s)} MB`)}
      />
      {BIG.map((name, i) => {
        const here = s.names.includes(name);
        return (
          <Block
            key={`name-${name}`}
            {...cols[i]}
            y={row(0)}
            h={h}
            size={size}
            label={here ? name : ""}
            sub={here ? `${MB} MB` : undefined}
            tone={here ? "violet" : "ghost"}
          />
        );
      })}
      {BIG.map((name, i) => {
        const here = i === 0 && used(s) > 0;
        return (
          <Block
            key={`disk-${name}`}
            {...cols[i]}
            y={row(1)}
            h={h}
            size={size}
            mono={false}
            label={here ? say("파일 하나", "one file") : ""}
            sub={here ? `${MB} MB` : undefined}
            tone={here ? "idle" : "ghost"}
          />
        );
      })}
      {s.freed === null ? null : (
        <Pill
          key={`freed-${s.freed}`}
          x={v.cx}
          y={v.pick(456, 358)}
          size={v.pick(19, 13.5)}
          mono={false}
          text={say(`늘어난 빈 자리: ${s.freed}MB`, `space freed: ${s.freed} MB`)}
          tone={s.freed > 0 ? "done" : "danger"}
        />
      )}
    </>
  );
}

export default scene(
  { ko: "파일 하나에 이름 둘", en: "One file, two names" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "size" ? sizes(s, v, say) : names(s, v, say);
  },
);
