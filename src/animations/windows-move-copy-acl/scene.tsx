"use client";

// 옮기기와 복사 (OS-024). 구역 하나가 폴더이고, 위의 회색 줄이 폴더의 명단, 카드가 파일과 그 명단이다.
// 파랑은 지금 있는 폴더에서 물려받은 줄, 빨강은 옛 폴더에서 따라온 줄, 주황은 파일에 직접 준 줄이다.
import {
  Block,
  Card,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { cardHeight } from "@/components/stage/boards";
import { aceText, sameAce, type Ace } from "../windows-acl/ace";
import { rewrite } from "../windows-acl-inheritance/frames";
import {
  COLUMNS,
  METHODS,
  describe,
  leeReads,
  outcome,
  placeOf,
  scenarios,
  type Folder,
  type Method,
  type PairState,
  type Paper,
  type TableState,
} from "./frames";

type Words = (ko: string, en: string) => string;

/** 줄이 어디서 왔나: 직접 준 줄, 지금 폴더의 줄, 옛 폴더의 줄 */
function originOf(ace: Ace, folder: readonly Ace[]): "focus" | "active" | "danger" {
  if (!ace.inherited) return "focus";
  return rewrite([], folder).some((line) => sameAce(line, ace)) ? "active" : "danger";
}

function pair(s: PairState, v: StageView, say: Words) {
  const zoneW = v.pick(424, 376);
  const size = { line: v.pick(15, 12), card: v.pick(17, 12.5) };
  const label = v.pick(48, 32);
  const lineH = v.pick(38, 28);
  const gap = v.pick(18, 10);
  const cardH = cardHeight(2, size.card, true);
  const zoneH = label + lineH + gap + cardH + v.pick(20, 10);
  const command = v.pick(52, 38);
  const foot = v.pick(40, 26);
  const total = v.pick(command + 30 + zoneH + 26 + foot, command + 12 + zoneH * 2 + 30 + 10 + foot);
  const top = v.cy - total / 2;
  const first = top + command + v.pick(30, 12);
  const at = {
    from: v.pick({ x: v.cx - 236, top: first }, { x: v.cx, top: first }),
    to: v.pick({ x: v.cx + 236, top: first }, { x: v.cx, top: first + zoneH + 30 }),
  };
  const inner = zoneW - 20;
  const slotW = (inner - 10) / 2;
  const slot = (x: number, i: number) => lay(x, [slotW, slotW], 10)[i].x;
  const cardTop = (place: { top: number }) => place.top + label + lineH + gap;
  const middle = (place: { top: number }) => cardTop(place) + cardH / 2;
  /** 카드는 줄 수가 달라도 위를 맞춘다 */
  const cardY = (place: { top: number }, { list }: Paper) =>
    cardTop(place) + cardHeight(list.length, size.card, true) / 2;
  /** 파일마다 제 칸이 있다: a, c 는 첫 칸, b, d 는 둘째 칸 */
  const seat = ({ name }: Paper) => ("ac".includes(name[0]) ? 0 : 1);
  const live = s.fresh !== null;
  const folderOf = (key: "from" | "to", folder: Folder) => [
    <Zone
      key={`zone-${key}`}
      x={at[key].x}
      y={at[key].top + zoneH / 2}
      w={zoneW}
      h={zoneH}
      size={v.pick(18, 13)}
      label={say(`폴더 ${folder.name}`, `folder ${folder.name}`)}
    />,
    ...folder.lines.map((ace, i) => (
      <Block
        key={`line-${key}-${ace.who}`}
        x={slot(at[key].x, i)}
        y={at[key].top + label + lineH / 2}
        w={slotW}
        h={lineH}
        size={size.line}
        label={aceText(ace)}
        tone="idle"
      />
    )),
  ];
  const card = (key: "from" | "to", folder: Folder, paper: Paper) => {
    const other = key === "to" ? at.from : at.to;
    const fresh = key === "to" && s.fresh === paper.name;
    const gone = key === "to" && !s.from.files.some(({ name }) => name === paper.name);
    const read = key === "to" && s.asked;
    return (
      <Card
        key={
          gone || (key === "from" && !s.to.files.some(({ name }) => name === paper.name))
            ? `file-${paper.name}`
            : `file-${key}-${paper.name}`
        }
        from={fresh ? { x: slot(other.x, seat(paper)), y: cardY(other, paper) } : undefined}
        x={slot(at[key].x, seat(paper))}
        y={cardY(at[key], paper)}
        w={slotW}
        size={size.card}
        title={
          paper.text
            ? `${paper.name} ${paper.text === "new" ? say("새 내용", "new text") : say("옛 내용", "old text")}`
            : paper.name
        }
        rows={paper.list.map((ace) => ({ value: aceText(ace), tone: originOf(ace, folder.lines) }))}
        tone="idle"
        lift={fresh || (read && leeReads(paper))}
      />
    );
  };
  return (
    <>
      <Block
        key="command"
        x={v.cx}
        y={top + command / 2}
        w={v.pick(640, 372)}
        h={command}
        size={v.pick(20, 12.5)}
        label={s.command.startsWith("lee") ? s.command : `> ${s.command}`}
        tone="dark"
      />
      {folderOf("from", s.from)}
      {folderOf("to", s.to)}
      {live && s.command.match(/^(copy|move)/) ? (
        <Wire
          key="way"
          from={v.pick(
            { x: at.from.x + zoneW / 2 + 5, y: middle(at.from) },
            { x: v.cx, y: at.from.top + zoneH + 4 },
          )}
          to={v.pick(
            { x: at.to.x - zoneW / 2 - 5, y: middle(at.to) },
            { x: v.cx, y: at.to.top - 4 },
          )}
          free
          arrow
          active
          tone="active"
        />
      ) : null}
      {s.from.files.map((paper) => card("from", s.from, paper))}
      {s.to.files.map((paper) => card("to", s.to, paper))}
      {s.asked
        ? s.to.files.map((paper) => (
            <Pill
              key={`read-${paper.name}-${leeReads(paper)}`}
              x={slot(at.to.x, seat(paper))}
              y={top + total - foot / 2}
              size={v.pick(18, 12.5)}
              mono={false}
              text={
                leeReads(paper)
                  ? say("lee 가 읽는다", "lee reads it")
                  : say("lee 는 거절", "lee: refused")
              }
              tone={leeReads(paper) ? "danger" : "done"}
            />
          ))
        : null}
      {s.summed
        ? s.to.files.map((paper) => (
            <Pill
              key={`sum-${paper.name}`}
              x={slot(at.to.x, seat(paper))}
              y={top + total - foot / 2}
              size={v.pick(16, 12)}
              mono={false}
              text={
                paper.text
                  ? say("있던 파일: 있던 줄", "existing file: its own")
                  : say("새 파일: 폴더의 줄", "new file: the folder's")
              }
              tone="done"
            />
          ))
        : null}
    </>
  );
}

function table(s: TableState, v: StageView, say: Words) {
  const names: Record<Method, string> = {
    home: say("open 에 있을 때", "in open"),
    move: say("move 명령", v.pick("move command", "move")),
    shell: say("탐색기로 옮김", "File Explorer"),
    copy: say("복사", "copy"),
  };
  const cols = lay(v.cx, v.pick([190, 200, 200, 200], [92, 88, 88, 88]), v.pick(18, 6));
  const row = v.pick({ h: 62, step: 78 }, { h: 52, step: 64 });
  const head = v.pick(66, 48);
  const total = head + v.pick(22, 16) + METHODS.length * row.step - (row.step - row.h);
  const top = v.cy - total / 2;
  const y = (i: number) => top + head + v.pick(22, 16) + row.h / 2 + i * row.step;
  return (
    <>
      {COLUMNS.map((ace, c) => (
        <Block
          key={`head-${ace.who}`}
          x={cols[c + 1].x}
          y={top + head / 2}
          w={cols[c + 1].w}
          h={head}
          size={v.pick(20, 13)}
          label={ace.who}
          sub={aceText(ace).slice(ace.who.length + 1)}
          tone="dark"
        />
      ))}
      {METHODS.flatMap((method, i) => {
        const on = i < s.shown;
        const list = outcome(method);
        return [
          <Block
            key={`method-${method}`}
            x={cols[0].x}
            y={y(i)}
            w={cols[0].w}
            h={row.h}
            size={v.pick(19, 12.5)}
            mono={false}
            label={names[method]}
            tone={on ? "idle" : "dark"}
            lift={i === s.shown - 1}
            dim={!on}
          />,
          ...(on ? COLUMNS : []).map((ace, c) => {
            const there = list.some((line) => sameAce(line, ace));
            const anew = there && ace.inherited && (method === "shell" || method === "copy");
            const tone: Tone = there ? originOf(ace, placeOf(method)) : "ghost";
            const text =
              method === "home"
                ? ace.inherited
                  ? say("물려받음", "inherited")
                  : say("직접 줌", "direct")
                : anew
                  ? say("secret 의 것", "from secret")
                  : say("따라옴", "comes along");
            return (
              <Block
                key={`cell-${method}-${ace.who}-${tone}`}
                x={cols[c + 1].x}
                y={y(i)}
                w={cols[c + 1].w}
                h={row.h}
                size={v.pick(18, 12)}
                mono={false}
                label={there ? text : undefined}
                tone={tone}
              />
            );
          }),
        ];
      })}
      <Say
        key="blank"
        x={cols[0].x}
        y={top + head / 2}
        text={say("pay.txt 의 줄", "lines of pay.txt")}
        size={v.pick(17, 12)}
        dim
      />
    </>
  );
}

export default scene(
  {
    ko: "옮긴 파일과 복사한 파일의 명단",
    en: "The lists of a moved file and a copied file",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "pair" ? pair(s, v, say) : table(s, v, say);
  },
);
