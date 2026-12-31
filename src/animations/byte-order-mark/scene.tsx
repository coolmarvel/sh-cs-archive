"use client";

// 글 앞의 표시 U+FEFF (NET-026): 두 차례로 적은 파일을 표시로 가려 읽고, 스크립트와 표의 앞에 붙었을 때를 본다.
// 주황은 표시(BOM), 파랑은 번호의 큰 쪽, 보라는 작은 쪽, 회색은 그 밖의 바이트다.
import { Fragment } from "react";
import {
  Block,
  Device,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  type StageView,
} from "@/components/stage";
import { codePoint, hex, hexOf } from "@/lib/bytes";
import { ORDERS, type Order } from "../utf-16-and-byte-order/frames";
import {
  BOM,
  GA,
  LINE,
  MARK,
  NAME,
  SCRIPT,
  WANTED,
  cellOf,
  describe,
  fileOf,
  same,
  scenarios,
  starts,
  textOf,
  tried,
  type OrderState,
  type ScriptState,
  type TableState,
} from "./frames";

function drawOrder(s: OrderState, v: StageView, ko: boolean) {
  const top = v.pick(94, 78);
  const head = lay(v.cx, [v.pick(190, 116), v.pick(190, 116)], v.pick(10, 7));
  const row = (i: number) => v.pick(242, 206) + i * v.pick(148, 150);
  const cell = { pitch: v.pick(74, 45), w: v.pick(68, 42), h: v.pick(72, 48) };
  const left = v.pick(248, 34);
  const out = { x: v.pick(822, 336), w: v.pick(178, 104) };
  const road = [left + cell.pitch * 3.5 + v.pick(6, 3), out.x - out.w / 2 - v.pick(8, 5)];
  const way = (o: Order, did: string) =>
    ko
      ? `${o === "be" ? "큰" : "작은"} 쪽부터 ${did}`
      : `${did} ${o === "be" ? "big" : "little"} first`;
  return (
    <>
      {[BOM, GA].map((c, i) => (
        <Block
          key={`head-${i}`}
          {...head[i]}
          y={top}
          h={v.pick(82, 56)}
          size={v.pick(30, 19)}
          label={codePoint(c)}
          sub={i ? GA : "BOM"}
          tone={i ? "dark" : "focus"}
        />
      ))}
      {ORDERS.slice(0, s.files).map((order, i) => {
        const bytes = fileOf(order);
        const big = (j: number) => (order === "be" ? j % 2 === 0 : j % 2 === 1);
        const first = tried(bytes);
        const good = s.read === "right" || first === 0xfeff;
        return (
          <Fragment key={order}>
            <Say
              key={`name-${order}`}
              x={v.pick(48, left - cell.w / 2)}
              y={v.pick(row(i), row(i) - 42)}
              text={way(order, ko ? "적음" : "written")}
              size={v.pick(20, 14)}
              anchor="start"
            />
            {bytes.map((b, j) => (
              <Block
                key={`byte-${order}-${j}`}
                x={left + j * cell.pitch}
                y={row(i)}
                w={cell.w}
                h={cell.h}
                size={v.pick(28, 19)}
                label={hex(b)}
                tone={j < 2 ? "focus" : big(j) ? "active" : "violet"}
                lift={s.read === "try" && j < 2}
                dim={s.read === "try" && j > 1}
                from={{ x: head[j < 2 ? 0 : 1].x, y: top }}
              />
            ))}
            {s.read === "none" ? null : (
              <>
                <Wire
                  key={`read-${order}-${s.read}`}
                  from={{ x: road[0], y: row(i) }}
                  to={{ x: road[1], y: row(i) }}
                  arrow
                  free
                  tone={good ? "done" : "danger"}
                  active
                />
                <Say
                  key={`reads-${order}-${s.read}`}
                  x={v.pick((road[0] + road[1]) / 2, out.x + out.w / 2)}
                  y={row(i) - v.pick(26, 48)}
                  text={way(s.read === "try" ? "be" : order, ko ? "읽음" : "read")}
                  size={v.pick(18, 14)}
                  anchor={v.pick("middle", "end")}
                  tone={good ? "done" : "danger"}
                />
                <Block
                  key={`got-${order}-${s.read}`}
                  x={out.x}
                  y={row(i)}
                  w={out.w}
                  h={v.pick(84, 60)}
                  size={v.pick(s.read === "try" ? 30 : 36, s.read === "try" ? 19 : 24)}
                  mono={s.read === "try"}
                  label={s.read === "try" ? `U+${hexOf(first, 4)}` : textOf(bytes)}
                  sub={s.read === "try" ? undefined : codePoint(textOf(bytes))}
                  tone={good ? "done" : "danger"}
                />
              </>
            )}
          </Fragment>
        );
      })}
    </>
  );
}

function drawScript(s: ScriptState, v: StageView, ko: boolean) {
  const y = v.pick(
    { look: 96, bytes: 170, letters: 232, out: 400 },
    { look: 92, bytes: 148, letters: 192, out: 332 },
  );
  const cell = { pitch: v.pick(66, 31), w: v.pick(60, 28), h: v.pick(68, 46) };
  const all = [...(s.bom ? MARK : []), ...SCRIPT];
  const xOf = (i: number) => v.cx + (i - (all.length - 1) / 2) * cell.pitch;
  const ok = starts(s);
  const gear = v.pick(250, 66);
  const out = { x: v.pick(620, 262), w: v.pick(340, 216) };
  return (
    <>
      {s.look ? (
        <>
          <Zone
            key="look"
            x={(xOf(0) + xOf(1)) / 2}
            y={y.bytes}
            w={cell.pitch + cell.w + v.pick(6, 3)}
            h={cell.h + v.pick(20, 14)}
            tone={ok ? "done" : "danger"}
            on
          />
          <Say
            key="look-name"
            x={xOf(0) - cell.w / 2}
            y={y.look}
            text={ko ? "커널이 보는 둘" : "the kernel looks here"}
            size={v.pick(19, 14)}
            anchor="start"
            tone={ok ? "done" : "danger"}
          />
        </>
      ) : null}
      {all.map((b, i) => {
        const j = s.bom ? i - MARK.length : i;
        return (
          <Fragment key={j}>
            <Block
              key={`byte-${j}`}
              x={xOf(i)}
              y={y.bytes}
              w={cell.w}
              h={cell.h}
              size={v.pick(26, 14.5)}
              label={hex(b)}
              tone={j < 0 ? "focus" : "idle"}
            />
            {j >= 0 ? (
              <Say
                key={`letter-${j}`}
                x={xOf(i)}
                y={y.letters}
                text={LINE[j]}
                size={v.pick(24, 16)}
                mono
              />
            ) : null}
          </Fragment>
        );
      })}
      {s.bom ? (
        <Say key="bom" x={xOf(1)} y={y.letters} text="BOM" size={v.pick(20, 14)} tone="focus" />
      ) : null}
      <Device
        key="kernel"
        kind="gear"
        x={gear}
        y={y.out - v.pick(10, 8)}
        size={v.pick(100, 64)}
        tone={s.look ? "active" : "idle"}
        label={ko ? "커널" : "kernel"}
        labelSize={v.pick(20, 14.5)}
      />
      {s.look ? (
        <>
          <Wire
            key={`tell-${s.bom}`}
            from={{ x: gear + v.pick(62, 38), y: y.out - v.pick(10, 8) }}
            to={{ x: out.x - out.w / 2 - v.pick(8, 5), y: y.out - v.pick(10, 8) }}
            arrow
            free
            tone={ok ? "done" : "danger"}
            active
          />
          <Block
            key={`out-${s.bom}`}
            x={out.x}
            y={y.out - v.pick(10, 8)}
            w={out.w}
            h={v.pick(84, 60)}
            size={v.pick(28, 18)}
            label={ok ? "/bin/sh" : "Exec format error"}
            sub={
              ok
                ? ko
                  ? "실행됨"
                  : "starts"
                : ko
                  ? "실행할 수 없는 형식"
                  : "cannot run this format"
            }
            tone={ok ? "done" : "danger"}
          />
        </>
      ) : null}
    </>
  );
}

function drawTable(s: TableState, v: StageView, ko: boolean) {
  const y = v.pick(
    { head: 104, want: 176, file: 300, said: 424 },
    { head: 72, want: 144, file: 258, said: 368 },
  );
  const cell = { pitch: v.pick(76, 44), w: v.pick(70, 41), h: v.pick(74, 50) };
  const left = v.pick(296, 36);
  const screen = v.pick(800, 328);
  const xOf = (i: number) => left + i * cell.pitch;
  const small = v.pick(20, 14);
  const rows = [
    {
      key: "want",
      y: y.want,
      name: ko ? "찾는 이름" : "wanted name",
      bytes: [...WANTED],
      bom: false,
    },
    {
      key: "file",
      y: y.file,
      name: ko ? "파일의 첫 칸" : "first cell in file",
      bytes: cellOf(s),
      bom: s.bom,
    },
  ];
  const good = same(s);
  return (
    <>
      <Say key="head-bytes" x={xOf(2)} y={y.head} text={ko ? "바이트" : "bytes"} size={small} dim />
      <Say
        key="head-screen"
        x={screen}
        y={y.head}
        text={ko ? "화면" : "on screen"}
        size={small}
        dim
      />
      {rows.slice(0, s.file ? 2 : 1).map((row) => (
        <Fragment key={row.key}>
          <Say
            key={`name-${row.key}`}
            x={v.pick(48, left - cell.w / 2)}
            y={v.pick(row.y, row.y - 40)}
            text={row.name}
            size={small}
            anchor="start"
          />
          {row.bytes.map((b, i) => {
            const j = row.bom ? i - MARK.length : i;
            return (
              <Block
                key={`byte-${row.key}-${j}`}
                x={xOf(i)}
                y={row.y}
                w={cell.w}
                h={cell.h}
                size={v.pick(28, 19)}
                label={hex(b)}
                tone={j < 0 ? "focus" : "idle"}
              />
            );
          })}
          <Block
            key={`screen-${row.key}`}
            x={screen}
            y={row.y}
            w={v.pick(150, 96)}
            h={cell.h}
            size={v.pick(30, 20)}
            label={NAME}
            tone="dark"
          />
        </Fragment>
      ))}
      {s.compared ? (
        <Pill
          key={`said-${s.bom}`}
          x={v.cx}
          y={y.said}
          text={
            good
              ? ko
                ? "같은 이름: id 칸을 찾음"
                : "same name: id found"
              : ko
                ? "다른 이름: id 칸이 없음"
                : "different name: no id column"
          }
          size={v.pick(22, 15)}
          tone={good ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "글 앞의 표시 BOM", en: "The BOM in front of a text" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "order"
      ? drawOrder(s, v, ko)
      : s.kind === "script"
        ? drawScript(s, v, ko)
        : drawTable(s, v, ko),
);
