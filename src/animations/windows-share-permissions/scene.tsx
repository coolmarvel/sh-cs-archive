"use client";

// 공유 폴더의 두 문 (OS-024). 왼쪽(좁은 화면에서는 위)부터 온 사람, 첫 문인 공유 권한, 둘째 문인 파일의 명단이다.
// 아래(좁은 화면에서는 오른쪽)로 돌아가는 선은 그 컴퓨터 앞에 앉은 사람의 길이라 첫 문을 지나지 않는다. 초록은 지나감, 빨강은 막힘.
import {
  Block,
  Board,
  Cross,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { aceText } from "../windows-acl/ace";
import {
  CASES,
  describe,
  listAllows,
  result,
  scenarios,
  shareAllows,
  type GateState,
  type ShareRight,
  type TableState,
  type Want,
} from "./frames";

type Words = (ko: string, en: string) => string;

const rightName = (right: ShareRight, say: Words) =>
  ({
    Read: say("읽기", "Read"),
    Change: say("변경", "Change"),
    Full: say("모든 권한", "Full Control"),
  })[right];

function gate(s: GateState, v: StageView, say: Words) {
  const row = v.pick({ h: 52, step: 64, size: 20 }, { h: 36, step: 44, size: 13.5 });
  const label = v.pick(48, 34);
  const zoneH = label + 2 * row.step - (row.step - row.h) + v.pick(18, 10);
  const zoneW = v.pick(300, 262);
  const person = v.pick({ w: 124, h: 72 }, { w: 120, h: 44 });
  const bar = v.pick(52, 38);
  const total = v.pick(
    bar + 40 + zoneH + 66 + 40,
    bar + 12 + person.h + 28 + zoneH * 2 + 28 + 14 + 24,
  );
  const top = v.cy - total / 2;
  const column = s.detour ? 12 + zoneW / 2 : v.cx;
  const first = v.pick(
    { x: 396, top: top + bar + 40 },
    { x: column, top: top + bar + 12 + person.h + 28 },
  );
  const second = v.pick({ x: 770, top: first.top }, { x: column, top: first.top + zoneH + 28 });
  const at = v.pick(
    { x: 102, y: first.top + zoneH / 2 },
    { x: column, y: top + bar + 12 + person.h / 2 },
  );
  const lineY = (door: { top: number }, i: number) => door.top + label + row.h / 2 + i * row.step;
  const want = s.want;
  const passed = {
    share: want !== null && shareAllows(s.share, want),
    list: want !== null && listAllows(s.list, want),
  };
  const net = want !== null && s.way !== "local";
  const local = want !== null && s.way !== "net";
  const half = zoneW / 2 + 4;
  const mid = first.top + zoneH / 2;
  /** 사람에서 첫 문, 첫 문에서 둘째 문 */
  const legs: readonly { from: Point; to: Point }[] = v.pick(
    [
      { from: { x: at.x + person.w / 2 + 4, y: mid }, to: { x: first.x - half, y: mid } },
      { from: { x: first.x + half, y: mid }, to: { x: second.x - half, y: mid } },
    ],
    [
      { from: { x: at.x, y: at.y + person.h / 2 + 3 }, to: { x: at.x, y: first.top - 3 } },
      { from: { x: at.x, y: first.top + zoneH + 3 }, to: { x: at.x, y: second.top - 3 } },
    ],
  );
  const lane = v.pick(first.top + zoneH + 40, 366);
  const round = v.pick(
    {
      from: { x: at.x, y: at.y + person.h / 2 + 4 },
      bend: [
        { x: at.x, y: lane },
        { x: second.x, y: lane },
      ],
      to: { x: second.x, y: second.top + zoneH + 4 },
    },
    {
      from: { x: at.x + person.w / 2 + 4, y: at.y },
      bend: [
        { x: lane, y: at.y },
        { x: lane, y: second.top + zoneH / 2 },
      ],
      to: { x: second.x + half, y: second.top + zoneH / 2 },
    },
  );
  const leg = (i: 0 | 1, ok: boolean) => {
    const { from, to } = legs[i];
    return [
      <Wire
        key={`leg-${i}-${ok}`}
        from={from}
        to={to}
        free
        active
        arrow={ok}
        broken={!ok}
        tone={ok ? "done" : "danger"}
      />,
      ok ? null : (
        <Cross
          key={`stop-${i}`}
          x={(from.x + to.x) / 2}
          y={(from.y + to.y) / 2}
          r={v.pick(11, 7)}
        />
      ),
    ];
  };
  const done = want !== null && (net ? !passed.share || s.at === 2 : s.at === 2);
  const opens = passed.list && (!net || passed.share);
  const answer: { text: string; tone: Tone } =
    s.way === "both"
      ? { text: say("어느 길로 와도 같은 답", "the same answer either way"), tone: "done" }
      : opens
        ? {
            text: want === "write" ? say("저장된다", "saved") : say("열린다", "opens"),
            tone: "done",
          }
        : { text: say("거절", "refused"), tone: "danger" };
  const stoppedAt = net && !passed.share ? first : second;
  const door = (
    key: "share" | "list",
    place: { x: number; top: number },
    title: string,
    lines: readonly { who: string; text: string; hit: boolean }[],
  ) => (
    <>
      <Zone
        key={`zone-${key}`}
        x={place.x}
        y={place.top + zoneH / 2}
        w={zoneW}
        h={zoneH}
        size={v.pick(18, 13)}
        label={title}
        tone={key === "share" && s.way === "local" ? "dark" : undefined}
      />
      {lines.map(({ who, text, hit }, i) => (
        <Block
          key={`${key}-${who}-${text}`}
          x={place.x}
          y={lineY(place, i)}
          w={zoneW - v.pick(36, 24)}
          h={row.h}
          size={row.size}
          mono={key === "list"}
          label={text}
          tone={hit ? "done" : "idle"}
          lift={hit || s.fresh === "all" || (s.fresh === key && i === 0)}
          dim={key === "share" && s.way === "local"}
        />
      ))}
    </>
  );
  const isLee = (who: string) => who !== "kim";
  return (
    <>
      <Block
        key="title"
        x={v.cx}
        y={top + bar / 2}
        w={v.pick(640, 372)}
        h={bar}
        size={v.pick(20, 13)}
        label={s.title}
        tone="dark"
      />
      {door(
        "share",
        first,
        say("첫 문: team 의 공유 권한", "door 1: the share team"),
        s.share.map(({ who, what }) => ({
          who,
          text: `${who}: ${rightName(what, say)}`,
          hit: net && s.at > 0 && passed.share && isLee(who),
        })),
      )}
      {door(
        "list",
        second,
        say("둘째 문: 파일의 명단", "door 2: the file's list"),
        s.list.map((ace) => ({
          who: ace.who,
          text: aceText(ace),
          hit: s.at === 2 && opens && isLee(ace.who),
        })),
      )}
      {net && s.at > 0 ? leg(0, passed.share) : null}
      {net && s.at === 2 && passed.share ? leg(1, passed.list) : null}
      {local ? (
        <>
          <Wire key="round" {...round} free arrow active tone={passed.list ? "done" : "danger"} />
          <Say
            key="skip"
            x={v.pick(first.x, (12 + zoneW + lane) / 2)}
            y={v.pick(lane + 20, first.top + zoneH / 2)}
            text={v.pick(
              say(
                "FILES 앞에 앉으면: 공유 권한은 보지 않는다",
                "at FILES itself: the share is not checked",
              ),
              say("앞에 앉으면", "at FILES"),
            )}
            size={v.pick(17, 12)}
            tone="focus"
          />
        </>
      ) : null}
      <Block
        key="lee"
        x={at.x}
        y={at.y}
        {...person}
        size={v.pick(22, 14)}
        label="lee"
        sub={
          s.way === "local"
            ? say("FILES 앞", "at FILES")
            : s.way === "net"
              ? say("다른 컴퓨터", "another PC")
              : undefined
        }
        tone="violet"
      />
      {done ? (
        <Pill
          key={`answer-${s.way}-${want}-${opens}`}
          x={s.way === "both" ? v.pick(second.x, v.cx) : stoppedAt.x}
          y={top + total - v.pick(20, 12)}
          size={v.pick(20, 13.5)}
          mono={false}
          text={answer.text}
          tone={answer.tone}
        />
      ) : null}
    </>
  );
}

function table(s: TableState, v: StageView, say: Words) {
  const what = (wants: readonly Want[]) =>
    wants.length === 2
      ? say("읽고 고치기", "read, change")
      : wants.length
        ? say("읽기만", "read only")
        : say("거절", "refused");
  const widths = v.pick([200, 190, 220, 220], [96, 60, 108, 108]);
  const names = v.pick(
    [
      say("공유 권한", "share"),
      say("파일의 명단", "file's list"),
      say("네트워크로 오면", "over the network"),
      say("앞에 앉으면", "at the computer"),
    ],
    [
      say("공유 권한", "share"),
      say("명단", "list"),
      say("네트워크로", "by network"),
      say("앞에 앉으면", "at the PC"),
    ],
  );
  return (
    <Board
      key="cases"
      x={v.cx}
      y={v.cy}
      title={say("lee 가 받은 권한과 되는 일", "What lee was given and can do")}
      cols={widths.map((w, i) => ({ label: names[i], w }))}
      slots={CASES.length}
      rows={CASES.slice(0, s.shown).map((c, i) => {
        const net = result(c, "net");
        return {
          key: `${c.share}-${c.list}`,
          cells: [
            rightName(c.share, say),
            c.list ?? say("없음", "none"),
            what(net),
            what(result(c, "local")),
          ],
          tone: net.length === 2 ? "done" : net.length ? "active" : "danger",
          lift: i === s.shown - 1,
        };
      })}
      size={v.pick(23, 13.5)}
      mono={false}
    />
  );
}

export default scene(
  { ko: "공유 폴더의 두 문", en: "The two doors of a shared folder" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "gate" ? gate(s, v, say) : table(s, v, say);
  },
);
