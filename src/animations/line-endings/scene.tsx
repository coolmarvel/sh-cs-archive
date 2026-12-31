"use client";

// 줄의 끝 (NET-025): 두 파일의 바이트 줄, 커널이 읽는 첫 줄, 윈도우와 저장소와 리눅스 사이를 오가는 파일.
import { Fragment } from "react";
import {
  Block,
  Card,
  Device,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  describe,
  fileBytes,
  firstLine,
  found,
  interpreter,
  isEnd,
  nameOf,
  scenarios,
  splitAtLf,
  type FileState,
  type GitState,
  type RunState,
  type Style,
} from "./frames";

const STYLES: readonly Style[] = ["LF", "CRLF"];

function drawFile(s: FileState, v: StageView, ko: boolean) {
  const rows = v.pick({ LF: 164, CRLF: 366 }, { LF: 146, CRLF: 334 });
  const cell = { w: v.pick(56, 40), h: v.pick(62, 44) };
  const pitch = v.pick(63, 45);
  const moved = s.shown.length > 0;
  return (
    <>
      {STYLES.map((style) => {
        const y = rows[style];
        const bytes = fileBytes(style);
        return (
          <Fragment key={style}>
            <Card
              key={`card-${style}`}
              x={v.pick(moved ? 125 : v.cx, s.read ? 106 : v.cx)}
              y={v.pick(y, y - 62)}
              w={v.pick(170, 164)}
              size={v.pick(21, 14)}
              title={
                style === "LF" ? (ko ? "리눅스, macOS" : "Linux, macOS") : ko ? "윈도우" : "Windows"
              }
              rows={v.narrow ? [{ value: "hi / yo" }] : [{ value: "hi" }, { value: "yo" }]}
            />
            {s.shown.includes(style)
              ? bytes.map((b, i) => (
                  <Block
                    key={`${style}-${i}`}
                    x={v.narrow ? spread(v.cx, bytes.length, pitch, i) : 266 + pitch * i}
                    y={v.pick(y, y + 20)}
                    {...cell}
                    size={v.pick(23, 15)}
                    label={hex(b)}
                    sub={nameOf(b)}
                    tone={b === 0x0d ? "focus" : isEnd(b) ? "teal" : "idle"}
                    lift={nameOf(b) === s.lit}
                  />
                ))
              : null}
            {s.read ? (
              <Card
                key={`read-${style}`}
                x={v.pick(842, 294)}
                y={v.pick(y, y - 62)}
                w={v.pick(150, 164)}
                size={v.pick(21, 14)}
                tone={style === "LF" ? "done" : "danger"}
                title={ko ? "읽은 줄" : "lines read"}
                rows={
                  v.narrow
                    ? [{ value: splitAtLf(bytes).join(" / ") }]
                    : splitAtLf(bytes).map((value) => ({ value }))
                }
              />
            ) : null}
          </Fragment>
        );
      })}
    </>
  );
}

function drawRun(s: RunState, v: StageView, ko: boolean) {
  const bytes = firstLine(s);
  const y = v.pick({ line: 154, name: 316, said: 436 }, { line: 120, name: 252, said: 360 });
  const w = v.pick(62, 30.5);
  const spots = lay(
    v.cx,
    bytes.map(() => w),
    v.pick(7, 3.5),
  );
  const last = bytes.indexOf(0x0a);
  const read = s.at !== "open";
  const mid = (spots[2].x + spots[last - 1].x) / 2;
  const nameH = v.pick(66, 46);
  const ok = found(s);
  return (
    <>
      <Say
        key="file"
        x={v.cx}
        y={y.line - v.pick(68, 48)}
        text={ko ? "run.sh 의 첫 줄" : "first line of run.sh"}
        size={v.pick(21, 14)}
      />
      {read ? (
        <>
          <Zone
            key="range"
            x={mid}
            y={y.line}
            w={spots[last - 1].x - spots[2].x + w + v.pick(10, 5)}
            h={v.pick(88, 58)}
            tone="active"
            on
          />
          <Wire
            key="read"
            from={{ x: mid, y: y.line + v.pick(48, 32) }}
            to={{ x: mid, y: y.name - nameH / 2 - 7 }}
            arrow
            free
            tone="active"
            active={s.at === "name"}
          />
        </>
      ) : null}
      {bytes.map((b, i) => (
        <Block
          key={isEnd(b) ? nameOf(b) : `c-${i}`}
          {...spots[i]}
          y={y.line}
          h={v.pick(66, 44)}
          size={v.pick(24, 14)}
          label={isEnd(b) ? nameOf(b) : String.fromCharCode(b)}
          sub={v.narrow ? undefined : hex(b)}
          tone={b === 0x0d ? "focus" : b === 0x0a ? "teal" : "idle"}
          lift={b === 0x0d}
        />
      ))}
      {read ? (
        <Block
          key="name"
          x={mid}
          y={y.name}
          w={v.pick(260, 160)}
          h={nameH}
          size={v.pick(28, 18)}
          label={interpreter(s)}
          tone={s.at === "look" ? (ok ? "done" : "danger") : "active"}
        />
      ) : null}
      {s.at === "look" ? (
        <Pill
          key="said"
          x={v.cx}
          y={y.said}
          text={ok ? "ok" : "bad interpreter: No such file or directory"}
          size={v.pick(21, 12.5)}
          mono
          tone={ok ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function drawGit(s: GitState, v: StageView, ko: boolean) {
  // 넓은 쪽은 옆으로, 좁은 쪽은 아래로 늘어선다
  const at = v.pick(
    { windows: { x: 170, y: 306 }, store: { x: 480, y: 306 }, linux: { x: 790, y: 306 } },
    { windows: { x: 214, y: 84 }, store: { x: 214, y: 206 }, linux: { x: 214, y: 328 } },
  );
  const icon = v.pick({ x: 0, y: -128, size: 84 }, { x: -112, y: -10, size: 42 });
  const box = { w: v.pick(150, 104), h: v.pick(70, 48) };
  const toneOf = (style: Style | null): Tone =>
    style === "CRLF" ? "focus" : style ? "teal" : "ghost";
  const kinds = { windows: "pc", store: "db", linux: "server" } as const;
  const names = {
    windows: ko ? "윈도우" : "Windows",
    store: ko ? "저장소" : "repository",
    linux: ko ? "리눅스" : "Linux",
  };
  const trip = {
    up: { from: at.windows, to: at.store, does: ko ? "0D 를 뺀다" : "drops 0D" },
    "to-linux": { from: at.store, to: at.linux, does: ko ? "그대로" : "as it is" },
    "to-windows": {
      from: at.store,
      to: at.windows,
      does: s.rule ? (ko ? "그대로" : "as it is") : ko ? "0D 를 붙인다" : "adds 0D",
    },
  }[s.move ?? "up"];
  // 설정은 윈도우의 것, 규칙은 저장소의 것이다. 넓은 쪽은 저마다의 아래에, 좁은 쪽은 맨 아래에 나란히 놓는다
  const notes = [
    {
      key: "setting",
      x: v.pick(at.windows.x, s.rule ? 118 : v.cx),
      name: ko ? "윈도우 쪽 설정" : "setting on Windows",
      text: "core.autocrlf = true",
      tone: "idle" as const,
    },
    {
      key: "rule",
      x: v.pick(at.store.x, 298),
      name: ko ? "저장소의 규칙" : "rule in the repository",
      text: "*.sh text eol=lf",
      tone: "done" as const,
    },
  ].slice(0, s.rule ? 2 : 1);
  return (
    <>
      {s.move ? (
        <>
          <Wire
            key={`trip-${s.move}`}
            from={trip.from}
            to={trip.to}
            arrow
            active
            tone={toneOf(s.move === "to-windows" ? s.windows : "LF")}
          />
          <Say
            key={`does-${s.move}-${s.rule}`}
            x={v.pick((trip.from.x + trip.to.x) / 2, at.store.x + 16)}
            y={v.pick(at.store.y - 26, (trip.from.y + trip.to.y) / 2)}
            anchor={v.pick("middle", "start")}
            text={trip.does}
            size={v.pick(19, 14)}
          />
        </>
      ) : null}
      {(["windows", "store", "linux"] as const).map((who) => (
        <Fragment key={who}>
          <Device
            key={`d-${who}`}
            kind={kinds[who]}
            x={at[who].x + icon.x}
            y={at[who].y + icon.y}
            size={icon.size}
            label={names[who]}
            labelSize={v.pick(20, 14.5)}
            tone="idle"
          />
          <Block
            key={who === "windows" && s.move === "to-windows" ? `again-${s.rule}` : `f-${who}`}
            {...at[who]}
            {...box}
            size={v.pick(24, 16)}
            label={s[who] ?? ""}
            sub={s[who] ? "run.sh" : undefined}
            tone={toneOf(s[who])}
            from={who === "windows" ? (s.move === "to-windows" ? at.store : undefined) : undefined}
          />
        </Fragment>
      ))}
      {notes.map((n) => (
        <Fragment key={n.key}>
          <Say
            key={`${n.key}-name`}
            x={n.x}
            y={v.pick(398, 386)}
            text={n.name}
            size={v.pick(18, 13)}
            tone={n.tone}
          />
          <Pill
            key={n.key}
            x={n.x}
            y={v.pick(434, 413)}
            text={n.text}
            size={v.pick(18, 13)}
            mono
            tone={n.tone}
          />
        </Fragment>
      ))}
    </>
  );
}

export default scene(
  { ko: "줄의 끝", en: "How a line ends" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "file"
      ? drawFile(s, v, ko)
      : s.kind === "run"
        ? drawRun(s, v, ko)
        : drawGit(s, v, ko),
);
