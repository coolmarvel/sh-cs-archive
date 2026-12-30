"use client";

// 폴더의 줄이 아래로 내려가는 법 (OS-024). 첫 장면: 회색은 폴더의 줄, 파랑은 베껴 온 줄, 주황은 파일에 직접 준 줄, 흰 테는 방금 적힌 줄.
// 둘째 장면: 초록은 여기서 걸리는 줄, 보라는 건네기만 하는 줄, 점선은 줄이 없는 것. 셋째 장면: 폴더의 문과 파일의 문이 따로 있다.
import {
  Block,
  Cross,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { aceText, type Ace } from "../windows-acl/ace";
import {
  TREE,
  counts,
  describe,
  has,
  reachDown,
  scenarios,
  treeAce,
  type CopyState,
  type DoorState,
  type TreeState,
} from "./frames";

type Words = (ko: string, en: string) => string;

/** lee 가 하는 일은 명령 표시 없이 적는다 */
const command = (v: StageView, y: number, text: string) => (
  <Block
    key="command"
    x={v.cx}
    y={y}
    w={v.pick(640, 372)}
    h={v.pick(52, 38)}
    size={v.pick(20, 12.5)}
    label={text.startsWith("lee") ? text : `> ${text}`}
    tone="dark"
  />
);
const originOf = ({ inherited }: Ace): Tone => (inherited ? "active" : "focus");

function copying(s: CopyState, v: StageView, say: Words) {
  const zoneW = v.pick(398, 376);
  const row = v.pick({ h: 52, step: 64, size: 20 }, { h: 34, step: 42, size: 13.5 });
  const label = v.pick(48, 34);
  const zoneH = (slots: number) => label + slots * row.step - (row.step - row.h) + v.pick(18, 10);
  const slots = { folder: v.pick(3, 2), file: 3 };
  const total = v.pick(52 + 26 + zoneH(3) + 24 + 36, 38 + 12 + zoneH(2) + 28 + zoneH(3) + 12 + 24);
  const top = v.cy - total / 2;
  const folderAt = { x: v.pick(v.cx - 241, v.cx), top: top + v.pick(78, 50) };
  const fileAt = v.pick(
    { x: v.cx + 241, top: folderAt.top },
    { x: v.cx, top: folderAt.top + zoneH(2) + 28 },
  );
  const lineY = (at: { top: number }, i: number) => at.top + label + row.h / 2 + i * row.step;
  const w = zoneW - v.pick(40, 24);
  const file = s.file ?? [];
  const pairs = s.linked
    ? file.flatMap((ace, j) => {
        const i = ace.inherited ? s.folder.findIndex(({ who }) => who === ace.who) : -1;
        return i < 0 ? [] : [{ ace, i, j }];
      })
    : [];
  const edge = w / 2 + 5;
  const middle = fileAt.top - 14;
  return (
    <>
      {command(v, top + v.pick(26, 19), s.command)}
      <Zone
        key="folder"
        x={folderAt.x}
        y={folderAt.top + zoneH(slots.folder) / 2}
        w={zoneW}
        h={zoneH(slots.folder)}
        size={v.pick(18, 13)}
        label={say("폴더 share 의 명단", "list of the folder share")}
      />
      <Zone
        key="file"
        x={fileAt.x}
        y={fileAt.top + zoneH(slots.file) / 2}
        w={zoneW}
        h={zoneH(slots.file)}
        size={v.pick(18, 13)}
        label={say("파일 a.txt 의 명단", "list of the file a.txt")}
      />
      {s.file ? null : (
        <Say
          key="no-file"
          x={fileAt.x}
          y={lineY(fileAt, 1)}
          text={say("a.txt 는 아직 없다", "there is no a.txt yet")}
          size={v.pick(18, 13)}
          dim
        />
      )}
      {v.narrow
        ? pairs.length > 0 && (
            <Wire
              key="down"
              from={{ x: v.cx, y: middle - 12 }}
              to={{ x: v.cx, y: middle + 12 }}
              free
              arrow
              active={s.fresh.length > 0 && !s.aside}
              dim={s.aside}
              tone="active"
            />
          )
        : pairs.map(({ ace, i, j }) => (
            <Wire
              key={`copy-${ace.who}`}
              from={{ x: folderAt.x + edge, y: lineY(folderAt, i) }}
              to={{ x: fileAt.x - edge, y: lineY(fileAt, j) }}
              free
              arrow
              active={s.fresh.includes(aceText(ace))}
              dim={s.aside}
              tone="active"
            />
          ))}
      {s.linked ? null : (
        <Pill
          key="cut"
          x={v.cx}
          y={v.pick(lineY(folderAt, 2), middle)}
          size={v.pick(16, 12)}
          mono={false}
          text={say("끊음", "cut")}
          tone="danger"
        />
      )}
      {s.folder.map((ace, i) => (
        <Block
          key={`folder-${ace.who}`}
          x={folderAt.x}
          y={lineY(folderAt, i)}
          w={w}
          h={row.h}
          size={row.size}
          label={aceText(ace)}
          tone="idle"
          dim={s.aside}
        />
      ))}
      {file.map((ace, j) => {
        const i = s.folder.findIndex(({ who }) => who === ace.who);
        const fresh = s.fresh.includes(aceText(ace));
        return (
          <Block
            key={`file-${ace.who}`}
            from={ace.inherited && i >= 0 ? { x: folderAt.x, y: lineY(folderAt, i) } : undefined}
            x={fileAt.x}
            y={lineY(fileAt, j)}
            w={w}
            h={row.h}
            size={row.size}
            label={aceText(ace)}
            tone={s.aside && ace.who === "Users" ? "done" : originOf(ace)}
            lift={fresh}
          />
        );
      })}
      {s.said ? (
        <Pill
          key={`said-${s.said}`}
          x={v.pick(fileAt.x, v.cx)}
          y={top + total - v.pick(18, 12)}
          size={v.pick(20, 13.5)}
          mono={false}
          text={s.said}
          tone="done"
        />
      ) : null}
    </>
  );
}

function treeOf(s: TreeState, v: StageView, say: Words) {
  const lines = reachDown(treeAce(s.marks));
  const row = v.pick({ h: 48, step: 60, size: 19 }, { h: 40, step: 50, size: 12.5 });
  const head = v.pick(26, 22);
  const total = v.pick(52, 38) + v.pick(20, 16) + head + 6 * row.step - (row.step - row.h);
  const top = v.cy - total / 2;
  const first = top + v.pick(52, 38) + v.pick(20, 16) + head + row.h / 2;
  const y = (i: number) => first + i * row.step;
  const name = v.pick({ left: 96, indent: 52, w: 172 }, { left: 14, indent: 20, w: 92 });
  const left = (depth: number) => name.left + depth * name.indent;
  const line = v.pick({ x: 576, w: 236 }, { x: 236, w: 128 });
  const word = v.pick(790, 350);
  const stem = v.pick(26, 10);
  return (
    <>
      {command(v, top + v.pick(26, 19), `icacls top /grant "Everyone:${s.marks}R"`)}
      <Say
        key="head-line"
        x={line.x}
        y={first - row.h / 2 - head / 2}
        text={say("Everyone 의 줄", "line for Everyone")}
        size={v.pick(17, 12)}
        dim
      />
      <Say
        key="head-word"
        x={word}
        y={first - row.h / 2 - head / 2}
        text={say("여기서는", "here")}
        size={v.pick(17, 12)}
        dim
      />
      {TREE.map(({ name: text, depth, parent }, i) =>
        parent === null ? null : (
          <Wire
            key={`branch-${text}`}
            from={{ x: left(TREE[parent].depth) + stem, y: y(parent) + row.h / 2 }}
            to={{ x: left(depth), y: y(i) }}
            bend={[{ x: left(TREE[parent].depth) + stem, y: y(i) }]}
            free
          />
        ),
      )}
      {TREE.map(({ name: text, kind, depth }, i) => {
        const ace = lines[i];
        const on = ace !== null && counts(ace);
        const tone: Tone = ace ? (on ? "done" : "violet") : "ghost";
        return [
          <Block
            key={`name-${text}`}
            x={left(depth) + name.w / 2}
            y={y(i)}
            w={name.w}
            h={row.h}
            size={row.size}
            label={text}
            tone={kind === "folder" ? "idle" : "dark"}
          />,
          <Block
            key={`line-${text}-${ace ? aceText(ace) : "none"}`}
            x={line.x}
            y={y(i)}
            w={line.w}
            h={row.h}
            size={row.size}
            label={ace ? aceText(ace).slice(ace.who.length + 1) : undefined}
            tone={tone}
          />,
          <Say
            key={`word-${text}-${tone}`}
            x={word}
            y={y(i)}
            text={
              ace
                ? on
                  ? say("읽을 수 있다", "can be read")
                  : say("건네기만", "passes on")
                : say("줄이 없다", "no line")
            }
            size={v.pick(18, 12)}
            tone={ace ? (on ? "done" : "violet") : undefined}
            dim={!ace}
          />,
        ];
      })}
    </>
  );
}

function doors(s: DoorState, v: StageView, say: Words) {
  const row = v.pick({ h: 52, step: 64, size: 20 }, { h: 36, step: 44, size: 13.5 });
  const label = v.pick(48, 34);
  const zoneH = label + 2 * row.step - (row.step - row.h) + v.pick(18, 10);
  const zoneW = v.pick(300, 262);
  const person = v.pick({ w: 110, h: 64 }, { w: 84, h: 38 });
  const total = v.pick(52 + 40 + zoneH + 66 + 40, 38 + 14 + 38 + 34 + zoneH * 2 + 26 + 14 + 24);
  const top = v.cy - total / 2;
  const boxAt = v.pick(
    { x: 390, top: top + 92 },
    { x: 12 + zoneW / 2, top: top + 38 + 14 + 38 + 34 },
  );
  const memoAt = v.pick(
    { x: 762, top: boxAt.top },
    { x: 12 + zoneW / 2, top: boxAt.top + zoneH + 26 },
  );
  const leeAt = v.pick(
    { x: 95, y: boxAt.top + zoneH / 2 },
    { x: 12 + zoneW / 2, y: top + 38 + 14 + 19 },
  );
  const lineY = (at: { top: number }, i: number) => at.top + label + row.h / 2 + i * row.step;
  const yes = has(s.ask === "list" ? s.folder : s.file, "lee");
  const passing = s.ask === "open";
  const lane = v.pick(boxAt.top + zoneH + 40, 366);
  const route = v.pick(
    {
      from: { x: leeAt.x, y: leeAt.y + person.h / 2 + 4 },
      bend: [
        { x: leeAt.x, y: lane },
        { x: memoAt.x, y: lane },
      ],
      to: { x: memoAt.x, y: memoAt.top + zoneH + 4 },
    },
    {
      from: { x: leeAt.x + person.w / 2 + 4, y: leeAt.y },
      bend: [
        { x: lane, y: leeAt.y },
        { x: lane, y: memoAt.top + zoneH / 2 },
      ],
      to: { x: memoAt.x + zoneW / 2 + 4, y: memoAt.top + zoneH / 2 },
    },
  );
  const refusedAt = v.pick(
    {
      from: { x: leeAt.x + person.w / 2 + 4, y: leeAt.y },
      to: { x: boxAt.x - zoneW / 2 - 4, y: leeAt.y },
    },
    { from: { x: leeAt.x, y: leeAt.y + person.h / 2 + 4 }, to: { x: leeAt.x, y: boxAt.top - 4 } },
  );
  const list = (
    key: string,
    at: { x: number; top: number },
    title: string,
    aces: readonly Ace[],
    seen: boolean,
  ) => (
    <>
      <Zone
        key={`zone-${key}`}
        x={at.x}
        y={at.top + zoneH / 2}
        w={v.pick(key === "memo" ? 316 : zoneW, zoneW)}
        h={zoneH}
        size={v.pick(18, 13)}
        label={title}
      />
      {aces.map((ace, i) => (
        <Block
          key={`${key}-${ace.who}`}
          x={at.x}
          y={lineY(at, i)}
          w={zoneW - v.pick(36, 24)}
          h={row.h}
          size={row.size}
          label={aceText(ace)}
          tone={seen && ace.who === "lee" ? "done" : "idle"}
          lift={seen && ace.who === "lee"}
        />
      ))}
    </>
  );
  return (
    <>
      {command(v, top + v.pick(26, 19), s.command)}
      {list("box", boxAt, say("폴더 box 의 명단", "list of the folder box"), s.folder, false)}
      {list(
        "memo",
        memoAt,
        say("파일 memo.txt 의 명단", "list of the file memo.txt"),
        s.file,
        passing && s.answered,
      )}
      {s.ask === "list" ? (
        <>
          <Wire key="ask-list" {...refusedAt} free active broken tone="danger" />
          <Cross
            key="stop"
            x={(refusedAt.from.x + refusedAt.to.x) / 2}
            y={(refusedAt.from.y + refusedAt.to.y) / 2}
            r={v.pick(11, 7)}
          />
        </>
      ) : null}
      {passing ? (
        <>
          <Wire
            key="ask-open"
            {...route}
            free
            arrow
            active
            tone={s.answered ? (yes ? "done" : "danger") : "focus"}
          />
          <Say
            key="passing"
            x={v.pick(boxAt.x, (12 + zoneW + lane) / 2)}
            y={v.pick(lane + 20, boxAt.top + zoneH / 2)}
            text={v.pick(
              say("폴더는 확인하지 않는다", "the folder is not checked"),
              say("확인 없이", "no check"),
            )}
            size={v.pick(17, 12)}
            tone="focus"
          />
        </>
      ) : null}
      <Block
        key="lee"
        x={leeAt.x}
        y={leeAt.y}
        {...person}
        size={v.pick(22, 14)}
        label="lee"
        tone="violet"
      />
      {s.answered ? (
        <Pill
          key={`answer-${s.ask}-${yes}`}
          x={passing ? memoAt.x : boxAt.x}
          y={top + total - v.pick(20, 12)}
          size={v.pick(20, 13.5)}
          mono={false}
          text={
            yes
              ? say("열린다", "opens")
              : passing
                ? say("거절", "refused")
                : say("폴더: 거절", "folder: refused")
          }
          tone={yes ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

export default scene(
  {
    ko: "폴더의 줄이 안에 든 것으로 내려가는 길",
    en: "How a folder's lines get down to what is inside",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "copy") return copying(s, v, say);
    return s.view === "tree" ? treeOf(s, v, say) : doors(s, v, say);
  },
);
