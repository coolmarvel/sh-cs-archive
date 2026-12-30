"use client";

// 파일의 주인 (OS-024). 왼쪽이 하려는 사람, 오른쪽이 파일의 주인과 명단이고, 화살표가 닿은 곳이 답을 낸 곳이다. 초록은 되는 것, 빨강은 거절.
// 셋째 장면은 지우기의 표다: 폴더의 명단과 파일의 명단 가운데 하나만 허락하면 지워진다.
import {
  Block,
  Board,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { aceText } from "../windows-acl/ace";
import {
  CASES,
  decide,
  describe,
  doorsOf,
  scenarios,
  type Ask,
  type DeleteState,
  type GateState,
} from "./frames";

type Words = (ko: string, en: string) => string;

function gate(s: GateState, v: StageView, say: Words) {
  const answer = s.ask ? decide({ ...s, ask: s.ask }) : null;
  const tone: Tone = answer?.ok ? "done" : "danger";
  const row = v.pick({ h: 54, step: 66, size: 20 }, { h: 42, step: 52, size: 13.5 });
  const zone = v.pick({ x: 650, w: 500 }, { x: 263, w: 250 });
  const label = v.pick(50, 36);
  const under = v.pick(38, 30);
  const zoneH = label + row.h + under + 2 * row.step - (row.step - row.h) + v.pick(20, 12);
  const command = v.pick(52, 38);
  const foot = v.pick(40, 26);
  const total = command + v.pick(34, 22) + zoneH + v.pick(28, 20) + foot;
  const top = v.cy - total / 2;
  const zoneTop = top + command + v.pick(34, 22);
  const ownerY = zoneTop + label + row.h / 2;
  const lineY = (i: number) => zoneTop + label + row.h + under + row.h / 2 + i * row.step;
  const inner = zone.w - v.pick(44, 20);
  const left = zone.x - inner / 2 - 5;
  const person = v.pick({ x: 176, w: 224, h: 76 }, { x: 62, w: 100, h: 58 });
  const personY = s.admin ? zoneTop + zoneH * 0.3 : zoneTop + zoneH / 2;
  const chipY = zoneTop + zoneH * 0.72;
  const by = answer?.by;
  const hit = answer?.ok ? s.list.findIndex((ace) => ace.who === s.who) : -1;
  const target = by === "list" ? (hit < 0 ? (lineY(0) + lineY(1)) / 2 : lineY(hit)) : ownerY;
  const texts: Record<Ask, [string, string]> = {
    read: [say("읽힌다", "it can be read"), say("읽기: 거절", "reading: refused")],
    edit: [
      say("명단을 고쳤다", "the list is changed"),
      say("명단 고치기: 거절", "editing the list: refused"),
    ],
    take: [say("주인이 바뀌었다", "the owner has changed"), say("거절", "refused")],
  };
  return (
    <>
      <Block
        key="command"
        x={v.cx}
        y={top + command / 2}
        w={v.pick(640, 372)}
        h={command}
        size={v.pick(20, 13)}
        label={s.ask || !s.admin ? `> ${s.command}` : s.command}
        mono={Boolean(s.ask) || !s.admin}
        tone="dark"
      />
      <Zone
        key="file"
        x={zone.x}
        y={zoneTop + zoneH / 2}
        w={zone.w}
        h={zoneH}
        size={v.pick(18, 13)}
        label={s.file}
      />
      {answer ? (
        <Wire
          key={`ask-${s.who}-${by}-${answer.ok}`}
          from={{
            x: person.x + person.w / 2 + 5,
            y: by === "privilege" ? chipY : personY,
          }}
          to={{ x: left, y: target }}
          free
          arrow
          active
          tone={tone}
        />
      ) : null}
      <Block
        key={`person-${s.who}`}
        x={person.x}
        y={personY}
        w={person.w}
        h={person.h}
        size={v.pick(24, 16)}
        label={s.who}
        sub={s.admin ? say("관리자 창", "as admin") : undefined}
        tone="violet"
      />
      {s.admin ? (
        <Block
          key="privilege"
          x={person.x}
          y={chipY}
          w={person.w}
          h={person.h}
          size={v.pick(19, 12.5)}
          mono={false}
          label={say("소유권 가져오기", "take ownership")}
          sub={say("특권", "privilege")}
          tone={by === "privilege" ? "done" : "dark"}
          lift={by === "privilege"}
        />
      ) : null}
      <Block
        key={`owner-${s.owner}`}
        x={zone.x}
        y={ownerY}
        w={inner}
        h={row.h}
        size={row.size}
        mono={false}
        label={say(`주인: ${s.owner}`, `owner: ${s.owner}`)}
        tone={by === "owner" ? "done" : s.fresh === "owner" ? "done" : "focus"}
        lift={s.fresh === "owner" || by === "owner"}
      />
      <Say
        key="list-name"
        x={zone.x}
        y={zoneTop + label + row.h + under / 2}
        text={say("명단", "list")}
        size={v.pick(17, 12)}
        dim
      />
      {[0, 1].map((i) => {
        const ace = s.list[i];
        const mine = ace?.who === s.who;
        const added = s.fresh === "list" && i === 0;
        return ace ? (
          <Block
            key={`line-${ace.who}`}
            from={added ? { x: person.x, y: personY } : undefined}
            x={zone.x}
            y={lineY(i)}
            w={inner}
            h={row.h}
            size={row.size}
            label={aceText(ace)}
            tone={by === "list" && answer?.ok && mine ? "done" : "idle"}
            lift={added || (by === "list" && Boolean(answer?.ok) && mine)}
          />
        ) : (
          <Block key={`empty-${i}`} x={zone.x} y={lineY(i)} w={inner} h={row.h} tone="ghost" />
        );
      })}
      {answer && s.ask ? (
        <Pill
          key={`answer-${s.ask}-${answer.ok}`}
          x={v.cx}
          y={top + total - foot / 2}
          size={v.pick(20, 13.5)}
          mono={false}
          text={texts[s.ask][answer.ok ? 0 : 1]}
          tone={tone}
        />
      ) : null}
    </>
  );
}

function deleting(s: DeleteState, v: StageView, say: Words) {
  const mark = (on: boolean) => (on ? say("있음", "yes") : "-");
  const widths = v.pick([170, 170, 190, 170, 160], [44, 44, 120, 92, 74]);
  const names = v.pick(
    [
      say("폴더의 권한", "folder has"),
      say("파일의 권한", "file has"),
      say("안에 든 것 지우기", "delete inside"),
      say("이 파일 지우기", "delete this"),
      say("결과", "result"),
    ],
    [
      say("폴더", "folder"),
      say("파일", "file"),
      say("안에 든 것 지우기", "delete inside"),
      say("이 파일 지우기", "delete this"),
      say("결과", "result"),
    ],
  );
  return (
    <Board
      key="cases"
      x={v.cx}
      y={v.cy}
      title={say("lee 가 box\\a.txt 를 지울 때", "lee deletes box\\a.txt")}
      cols={widths.map((w, i) => ({ label: names[i], w }))}
      slots={CASES.length}
      rows={CASES.slice(0, s.shown).map((c, i) => {
        const door = doorsOf(c);
        const ok = door.folder || door.file;
        return {
          key: `${c.folder}-${c.file}`,
          cells: [
            c.folder,
            c.file,
            mark(door.folder),
            mark(door.file),
            ok ? say("지워진다", "deleted") : say("거절", "refused"),
          ],
          tone: ok ? "done" : "danger",
          lift: i === s.shown - 1,
        };
      })}
      size={v.pick(23, 13.5)}
      mono={false}
    />
  );
}

export default scene(
  { ko: "파일의 주인과 소유권 가져오기", en: "The owner of a file and taking ownership" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "gate" ? gate(s, v, say) : deleting(s, v, say);
  },
);
