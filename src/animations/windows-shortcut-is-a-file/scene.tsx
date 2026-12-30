"use client";

// 바로 가기는 파일 (OS-025). 보라는 바로 가기와 심볼릭 링크, 회색은 대상 파일이다.
// 첫 장면은 왼쪽(좁은 화면에서는 위)부터 여는 쪽, 바로 가기, 대상이다. 파란 화살표가 지금까지 간 길이다.
import {
  Block,
  Card,
  Cross,
  Pill,
  Wire,
  Zone,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { cardHeight } from "@/components/stage/boards";
import {
  LNK_SIZE,
  TARGET,
  describe,
  scenarios,
  type CarryState,
  type MoveState,
  type OpenState,
} from "./frames";

type Words = (ko: string, en: string) => string;

function Bar({ v, y, text }: { v: StageView; y: number; text: string }) {
  return (
    <Block
      key={`bar-${text}`}
      x={v.cx}
      y={y}
      w={v.pick(640, 372)}
      h={v.pick(52, 38)}
      size={v.pick(20, 13.5)}
      mono={false}
      label={text}
      tone="dark"
    />
  );
}

function open(s: OpenState, v: StageView, say: Words) {
  const explorer = s.opener === "explorer";
  const size = v.pick(18, 13.5);
  const lnk = {
    h: cardHeight(2, size, true),
    ...v.pick({ x: 440, y: 262, w: 330 }, { x: v.cx, y: 190, w: 300 }),
  };
  const target = {
    h: cardHeight(1, size, true),
    ...v.pick({ x: 806, y: 262, w: 236 }, { x: v.cx, y: 316, w: 300 }),
  };
  const who = v.pick({ x: 126, y: 262, w: 164, h: 72 }, { x: v.cx, y: 96, w: 150, h: 44 });
  const line = (key: string, from: typeof lnk, to: typeof lnk) => (
    <Wire
      key={key}
      from={v.pick(
        { x: from.x + from.w / 2 + 5, y: from.y },
        { x: v.cx, y: from.y + from.h / 2 + 4 },
      )}
      to={v.pick({ x: to.x - to.w / 2 - 5, y: to.y }, { x: v.cx, y: to.y - to.h / 2 - 4 })}
      free
      arrow
      active
    />
  );
  return (
    <>
      <Bar
        v={v}
        y={v.pick(92, 34)}
        text={
          explorer
            ? say("탐색기에서 note.lnk 를 두 번 누른다", "double-click note.lnk in Explorer")
            : say("프로그램이 note.lnk 를 연다", "a program opens note.lnk")
        }
      />
      {s.at > 0 ? line(`read-${s.opener}`, who, lnk) : null}
      {s.at > 1 ? line("follow", lnk, target) : null}
      <Block
        key={`who-${s.opener}`}
        {...who}
        size={v.pick(20, 14)}
        mono={false}
        label={explorer ? say("탐색기", "Explorer") : say("프로그램", "program")}
        tone="dark"
      />
      <Card
        key="lnk"
        x={lnk.x}
        y={lnk.y}
        w={lnk.w}
        size={size}
        title={say(`note.lnk (${LNK_SIZE}바이트)`, `note.lnk (${LNK_SIZE} bytes)`)}
        rows={[
          {
            name: say("대상", "target"),
            value: TARGET,
            tone: explorer && s.at > 0 ? "focus" : undefined,
          },
          { name: say("시작 위치", "start in"), value: String.raw`C:\work` },
        ]}
        tone="violet"
        lift={s.at === 1}
      />
      <Card
        key="target"
        x={target.x}
        y={target.y}
        w={target.w}
        size={size}
        title="note.txt"
        rows={[{ value: "hello" }]}
        tone="idle"
        lift={s.at === 2}
      />
      {s.result ? (
        <Pill
          key={`result-${s.opener}`}
          x={explorer ? target.x : lnk.x}
          y={v.pick(420, 420)}
          size={v.pick(19, 13.5)}
          mono={false}
          text={
            explorer
              ? say("hello 가 열린다", "hello opens")
              : say("받은 것: 4C 00 00 00 ...", "received: 4C 00 00 00 ...")
          }
          tone={explorer ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function carry(s: CarryState, v: StageView, say: Words) {
  const home = s.place === "home";
  const pc = v.pick({ x: 264, y: 270, w: 432, h: 224 }, { x: v.cx, y: 132, w: 360, h: 134 });
  const usb = v.pick({ x: 736, y: 270, w: 372, h: 224 }, { x: v.cx, y: 316, w: 360, h: 134 });
  const row = (zone: { y: number; h: number }, i: number) =>
    zone.y - zone.h / 2 + v.pick(84, 54) + i * v.pick(76, 48);
  const box = { h: v.pick(58, 38), size: v.pick(18, 13.5) };
  const has = (what: "lnk" | "txt") => s.usb.includes(what);
  const copied = home && has("lnk");
  const missing = s.open !== null && !s.open.ok;
  return (
    <>
      <Zone
        key={`pc-${s.place}`}
        {...pc}
        size={v.pick(18, 13)}
        label={home ? say("내 컴퓨터", "my computer") : say("다른 컴퓨터", "another computer")}
      />
      <Zone key="usb" {...usb} size={v.pick(18, 13)} label={say("USB (E:)", "USB stick (E:)")} />
      {copied ? (
        <Wire
          key="copy"
          from={v.pick(
            { x: pc.x + pc.w / 2 - 24, y: row(pc, 0) },
            { x: v.cx, y: pc.y + pc.h / 2 + 5 },
          )}
          to={v.pick(
            { x: usb.x - usb.w / 2 + 24, y: row(usb, 0) },
            { x: v.cx, y: usb.y - usb.h / 2 - 5 },
          )}
          free
          arrow
          active
        />
      ) : null}
      {missing ? (
        <>
          <Wire
            key="look"
            from={v.pick(
              { x: usb.x - usb.w / 2 + 24, y: row(usb, 0) },
              { x: v.cx, y: usb.y - usb.h / 2 - 5 },
            )}
            to={v.pick(
              { x: pc.x + pc.w / 2 - 24, y: row(pc, 1) },
              { x: v.cx, y: pc.y + pc.h / 2 + 5 },
            )}
            free
            active
            broken
            tone="danger"
          />
          <Cross
            key="none"
            x={v.pick(515, v.cx)}
            y={v.pick((row(usb, 0) + row(pc, 1)) / 2, 224)}
            r={v.pick(12, 8)}
          />
        </>
      ) : null}
      {home ? (
        <Block
          key="desktop"
          x={pc.x}
          y={row(pc, 0)}
          w={pc.w - 48}
          {...box}
          label={String.raw`Desktop\note.lnk`}
          tone="violet"
          lift={copied}
        />
      ) : null}
      <Block
        key={`work-${s.place}`}
        x={pc.x}
        y={row(pc, 1)}
        w={pc.w - 48}
        {...box}
        label={home ? TARGET : say(`${TARGET} 없음`, `no ${TARGET}`)}
        mono={home}
        tone={home ? "idle" : "ghost"}
      />
      {(["lnk", "txt"] as const).map((what, i) => (
        <Block
          key={`usb-${what}-${has(what)}`}
          x={usb.x}
          y={row(usb, i)}
          w={usb.w - 48}
          {...box}
          label={has(what) ? `E:\\note.${what}` : ""}
          tone={has(what) ? (what === "lnk" ? "violet" : "idle") : "ghost"}
          lift={s.open?.what === what || (copied && what === "lnk")}
        />
      ))}
      {s.open ? (
        <Pill
          key={`open-${s.open.what}`}
          x={v.cx}
          y={v.pick(440, 416)}
          size={v.pick(19, 13.5)}
          mono={false}
          text={
            s.open.ok
              ? say("note.txt 가 열린다", "note.txt opens")
              : say("대상이 없어 열리지 않는다", "no target, nothing opens")
          }
          tone={s.open.ok ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function move(s: MoveState, v: StageView, say: Words) {
  const links = v.pick({ x: 254, w: 372 }, { x: 98, w: 172 });
  const folder = v.pick({ x: 736, y: 262, w: 372, h: 256 }, { x: 304, y: 208, w: 168, h: 212 });
  const h = v.pick(78, 62);
  const row = (i: number) => folder.y - folder.h / 2 + v.pick(94, 78) + i * v.pick(104, 84);
  const renamed = s.name !== "note.txt";
  const file = s.name ? { y: row(renamed ? 1 : 0), name: s.name } : null;
  const right = links.x + links.w / 2 + v.pick(5, 3);
  const left = folder.x - (folder.w - v.pick(48, 20)) / 2 - v.pick(5, 3);
  const both = s.asked === null && s.symlink === true;
  const apart = v.pick(18, 14);
  const lines: { key: string; from: number; to: number; ok: boolean }[] = [
    ...(both ? [{ key: "both-symlink", from: row(0), to: row(0) - apart, ok: true }] : []),
    ...(both ? [{ key: "both-shortcut", from: row(1), to: row(0) + apart, ok: true }] : []),
    ...(s.asked === "symlink" ? [{ key: "symlink", from: row(0), to: row(0), ok: false }] : []),
    ...(s.asked === "shortcut"
      ? [{ key: `shortcut-${s.shortcut}`, from: row(1), to: row(1), ok: s.shortcut === true }]
      : []),
  ];
  const answer: { text: string; tone: Tone } | null = both
    ? { text: say("둘 다 열린다", "both open"), tone: "done" }
    : s.asked === "symlink"
      ? { text: say("심볼릭 링크: 끊겼다", "symbolic link: broken"), tone: "danger" }
      : s.asked === "shortcut"
        ? s.shortcut
          ? { text: say("바로 가기: 찾아서 열린다", "shortcut: found, it opens"), tone: "done" }
          : { text: say("바로 가기: 찾지 못한다", "shortcut: nothing found"), tone: "danger" }
        : null;
  return (
    <>
      <Zone
        key="folder"
        {...folder}
        size={v.pick(18, 13)}
        label={say(String.raw`폴더 C:\work`, String.raw`folder C:\work`)}
      />
      {lines.map(({ key, from, to, ok }) => (
        <Wire
          key={key}
          from={{ x: right, y: from }}
          to={{ x: left, y: to }}
          free
          active
          arrow={ok}
          broken={!ok}
          tone={ok ? "active" : "danger"}
        />
      ))}
      {lines.map(({ key, from, to, ok }) =>
        ok ? null : (
          <Cross key={`stop-${key}`} x={(left + right) / 2} y={(from + to) / 2} r={v.pick(12, 7)} />
        ),
      )}
      {(["symlink", "shortcut"] as const).map((key, i) => (
        <Block
          key={key}
          x={links.x}
          y={row(i)}
          w={links.w}
          h={h}
          size={v.pick(19, 13.5)}
          mono={false}
          label={
            key === "symlink" ? say("심볼릭 링크", "symbolic link") : say("바로 가기", "shortcut")
          }
          sub={key === "symlink" ? TARGET : s.written}
          tone="violet"
          lift={s.asked === key}
        />
      ))}
      {renamed ? (
        <Block
          key="old-name"
          x={folder.x}
          y={row(0)}
          w={folder.w - v.pick(48, 20)}
          h={h}
          size={v.pick(17, 12.5)}
          mono={false}
          label={say("note.txt 없음", "no note.txt")}
          tone="ghost"
        />
      ) : null}
      {file ? (
        <Block
          key="file"
          x={folder.x}
          y={file.y}
          w={folder.w - v.pick(48, 20)}
          h={h}
          size={v.pick(20, 14)}
          label={file.name}
          tone="idle"
          lift={(s.asked === "shortcut" && s.shortcut === true) || (renamed && s.asked === null)}
        />
      ) : (
        <Block
          key="deleted"
          x={folder.x}
          y={row(1)}
          w={folder.w - v.pick(48, 20)}
          h={h}
          size={v.pick(17, 12.5)}
          mono={false}
          label={say("지워짐", "deleted")}
          tone="ghost"
        />
      )}
      {answer ? (
        <Pill
          key={answer.text}
          x={v.cx}
          y={v.pick(446, 366)}
          size={v.pick(19, 13.5)}
          mono={false}
          {...answer}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "바로 가기는 파일이다", en: "A shortcut is a file" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "open"
      ? open(s, v, say)
      : s.view === "carry"
        ? carry(s, v, say)
        : move(s, v, say);
  },
);
