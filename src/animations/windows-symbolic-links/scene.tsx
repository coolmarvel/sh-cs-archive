"use client";

// 윈도우의 심볼릭 링크 (OS-025). 보라는 링크와 거기에 적힌 것, 파랑은 짚은 칸과 묻는 길, 초록은 열리거나 만들어진 것이다. 빨강과 가위표는 실패, 점선은 없는 자리다.
// 첫째 장면은 위가 청한 경로, 가운데가 링크, 아래가 바꾼 경로다. 둘째는 두 폴더, 셋째는 링크를 만들 폴더와 창의 표다.
import {
  Block,
  Card,
  Cross,
  Pill,
  Wire,
  Zone,
  scene,
  spread,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { cardHeight } from "@/components/stage/boards";
import { bar, rewriting, type Words } from "../windows-junctions/rewrite";
import {
  ELEVATED,
  LAB,
  PRIVILEGE,
  STANDARD,
  WORK,
  describe,
  follow,
  homeOf,
  scenarios,
  type Name,
  type PairState,
  type RightState,
} from "./frames";

function pair(s: PairState, v: StageView, say: Words) {
  const places = v.pick(
    { old: { x: 250, y: 272 }, now: { x: 710, y: 272 } },
    { old: { x: 200, y: 162 }, now: { x: 200, y: 292 } },
  );
  const zone = { w: v.pick(400, 376), h: v.pick(270, 108), size: v.pick(18, 12.5) };
  /** 구역 안의 자리: 위(좁은 화면은 가운데)에 data, 양옆 아래에 두 링크 */
  const spot = v.pick(
    {
      data: { x: 0, y: -50, w: 200, h: 64 },
      j: { x: -92, y: 64, w: 172, h: 76 },
      s: { x: 92, y: 64, w: 172, h: 76 },
    },
    {
      data: { x: 24, y: 12, w: 84, h: 54 },
      j: { x: -112, y: 12, w: 136, h: 54 },
      s: { x: 134, y: 12, w: 84, h: 54 },
    },
  );
  type Place = keyof typeof places;
  const at = (place: Place, item: keyof typeof spot) => ({
    ...spot[item],
    x: places[place].x + spot[item].x,
    y: places[place].y + spot[item].y,
  });
  const other = Object.keys(s.tree).find(
    (path) => path === `${LAB}\\moved` || path === `${LAB}\\other`,
  );
  const placeOf = (path: string): Place => (path.startsWith(`${WORK}\\`) ? "old" : "now");
  const air = 5;
  const links = (["j", "s"] as const).map((name) => {
    const target = follow(s.tree, name);
    return {
      name,
      home: placeOf(`${homeOf(s.tree, name)}\\`),
      to: placeOf(target.path),
      ...target,
    };
  });
  const wire = ({ name, home, to }: { name: Name; home: Place; to: Place }) => {
    const a = at(home, name);
    const b = at(to, "data");
    const side = name === "j" ? -1 : 1;
    if (home === to)
      return v.pick(
        {
          from: { x: a.x, y: a.y - a.h / 2 - air },
          to: { x: b.x + side * 60, y: b.y + b.h / 2 + air },
        },
        {
          from: { x: a.x - side * (a.w / 2 + air - 1), y: a.y },
          to: { x: b.x + side * (b.w / 2 + air - 1), y: b.y },
        },
      );
    return v.pick(
      { from: { x: a.x - a.w / 2 - air, y: a.y }, to: { x: b.x + b.w / 2 + air, y: b.y } },
      {
        from: { x: a.x + 30, y: a.y - a.h / 2 - air },
        to: { x: b.x - 20, y: b.y + b.h / 2 + air },
      },
    );
  };
  const dataAt = (["old", "now"] as const).find((place) =>
    Object.keys(s.tree).some((path) => path.endsWith("\\data\\in.txt") && placeOf(path) === place),
  )!;
  const ghosts = links.filter(({ opens }) => !opens).map(({ to }) => to);
  return (
    <>
      {bar(s.bar, v, v.pick(76, 74), !s.plain)}
      <Zone
        key="old"
        {...places.old}
        {...zone}
        labelAt="left"
        label={s.tree[WORK] ? WORK : say(`${WORK}: 이제 없다`, `${WORK}: gone`)}
      />
      <Zone
        key="now"
        {...places.now}
        {...zone}
        labelAt="left"
        label={other ?? say(`${LAB}\\moved: 아직 없다`, `${LAB}\\moved: not there yet`)}
      />
      {links.map(({ name, home, to, opens }) => {
        const tone: Tone = s.tried !== name ? "active" : opens ? "done" : "danger";
        return (
          <Wire
            key={`leads-${name}-${home}-${to}`}
            {...wire({ name, home, to })}
            free
            arrow={opens}
            broken={!opens}
            active={s.tried === name}
            dim={s.tried !== null && s.tried !== name}
            tone={tone}
          />
        );
      })}
      {ghosts.map((place) => (
        <Block key={`nothing-${place}`} {...at(place, "data")} label="" tone="ghost" />
      ))}
      <Block
        key="data"
        {...at(dataAt, "data")}
        size={v.pick(20, 13.5)}
        label="data"
        sub="in.txt"
        tone={s.tried !== null && follow(s.tree, s.tried).opens ? "done" : "idle"}
      />
      {links.map(({ name, home }) => {
        const node = s.tree[`${homeOf(s.tree, name)}\\${name}`];
        return (
          <Block
            key={name}
            {...at(home, name)}
            size={v.pick(20, 13.5)}
            label={name}
            sub={node && "to" in node ? node.to : ""}
            tone="violet"
            lift={s.tried === name}
            dim={s.tried !== null && s.tried !== name}
          />
        );
      })}
      {links.map(({ name, home, to, opens }) => {
        if (opens || s.tried !== name) return null;
        const line = wire({ name, home, to });
        return (
          <Cross
            key={`stop-${name}`}
            x={(line.from.x + line.to.x) / 2}
            y={(line.from.y + line.to.y) / 2}
            r={v.pick(12, 8)}
          />
        );
      })}
      {s.note ? (
        <Pill
          key={`${s.note}-${s.tried}`}
          x={v.cx}
          y={v.pick(452, 384)}
          size={v.pick(19, 13.5)}
          mono={false}
          text={s.note}
          tone={s.tried !== null && follow(s.tree, s.tried).opens ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function right(s: RightState, v: StageView, say: Words) {
  const size = v.pick(16, 12);
  const rows = s.admin ? ELEVATED : STANDARD;
  const names = ["data", "j", "s", "t"] as const;
  const zone = v.pick({ x: 148, y: 276, w: 216, h: 286 }, { x: 200, y: 112, w: 376, h: 86 });
  const gate = v.pick({ x: 408, y: 276, w: 196, h: 92 }, { x: 200, y: 202, w: 236, h: 46 });
  const token = {
    x: v.pick(742, 200),
    w: v.pick(356, 300),
    h: cardHeight(rows.length, size, true),
  };
  const tokenY = v.pick(244, 312);
  const mode = {
    x: token.x,
    y: tokenY + token.h / 2 + v.pick(44, 24),
    w: token.w,
    h: v.pick(48, 28),
  };
  const slot = (name: string): Point & { w: number; h: number } => {
    const i = names.indexOf(name as (typeof names)[number]);
    return v.pick(
      { x: zone.x, y: spread(zone.y + 18, 4, 58, i), w: 168, h: 46 },
      { x: spread(200, 4, 90, i), y: 122, w: 80, h: 38 },
    );
  };
  const air = 5;
  const making = s.bar.startsWith("> mklink");
  const born =
    making && s.asks !== "asking" && s.asks !== "no" ? s.names[s.names.length - 1] : null;
  const target = born ?? s.wants ?? "s";
  const spotY = slot(target).y;
  const make = v.pick(
    {
      from: {
        x: gate.x - gate.w / 2 - air,
        y: Math.min(Math.max(spotY, gate.y - 30), gate.y + 30),
      },
      to: { x: slot(target).x + slot(target).w / 2 + air, y: spotY },
    },
    {
      from: { x: Math.min(Math.max(slot(target).x, 110), 290), y: gate.y - gate.h / 2 - air },
      to: { x: slot(target).x, y: spotY + slot(target).h / 2 + air },
    },
  );
  const ask = v.pick(
    {
      from: { x: gate.x + gate.w / 2 + air, y: gate.y },
      to: { x: token.x - token.w / 2 - air, y: gate.y },
    },
    {
      from: { x: 200, y: gate.y + gate.h / 2 + air },
      to: { x: 200, y: tokenY - token.h / 2 - air },
    },
  );
  const waive = v.pick(
    {
      from: { x: gate.x + gate.w / 2 + air, y: gate.y + 30 },
      to: { x: mode.x - mode.w / 2 - air, y: mode.y },
    },
    { from: { x: 200, y: 0 }, to: { x: 200, y: 0 } },
  );
  const asked = s.asks === "asking" || s.asks === "no" || s.asks === "yes" || s.asks === "waived";
  const question: Record<RightState["asks"], string> = {
    none: say("묻지 않는다", "asks nothing"),
    asking: say("만들 특권이 있나?", "has the privilege?"),
    no: say("없다", "no"),
    yes: say("있다", "yes"),
    waived: say("개발자 모드라 넘어간다", "not needed here"),
  };
  const gateTone: Tone = s.asks === "no" ? "danger" : s.asks === "asking" ? "active" : "done";
  return (
    <>
      {bar(s.bar, v, v.pick(76, 40))}
      <Zone key="folder" {...zone} labelAt="left" size={v.pick(18, 12.5)} label={LAB} />
      {s.asks !== "none" ? (
        <Wire
          key="ask"
          {...ask}
          free
          arrow={s.asks !== "no" && s.asks !== "waived"}
          active={s.asks !== "waived"}
          broken={s.asks === "no" || s.asks === "waived"}
          tone={s.asks === "no" ? "danger" : s.asks === "yes" ? "done" : "active"}
        />
      ) : null}
      {s.asks === "waived" && !v.narrow ? (
        <Wire key="waive" {...waive} free arrow active tone="done" />
      ) : null}
      {born ? <Wire key={`make-${born}`} {...make} free arrow active tone="done" /> : null}
      {names.map((name) => {
        if (name !== "data" && !s.names.includes(name)) {
          return s.wants === name && s.asks === "no" ? (
            <Block key={`none-${name}`} {...slot(name)} label="" tone="ghost" />
          ) : null;
        }
        return (
          <Block
            key={name}
            {...slot(name)}
            size={v.pick(20, 13.5)}
            label={name}
            tone={name === "data" ? (making ? "idle" : "done") : "violet"}
            lift={name === born || (!making && name === "s")}
          />
        );
      })}
      <Block
        key="gate"
        {...gate}
        size={v.pick(20, 13.5)}
        label="NTFS"
        sub={question[s.asks]}
        tone={gateTone}
      />
      <Card
        key={s.admin ? "admin" : "standard"}
        x={token.x}
        y={tokenY}
        w={token.w}
        size={size}
        title={
          s.admin
            ? say("관리자 창의 표", "the administrator window's token")
            : say("보통 창의 표", "the normal window's token")
        }
        rows={rows.map((name) => ({
          value: name,
          tone: name === PRIVILEGE ? ("violet" as const) : undefined,
        }))}
        lift={asked && s.asks !== "waived"}
      />
      <Block
        key="mode"
        {...mode}
        size={v.pick(17, 12.5)}
        mono={false}
        label={
          s.developer
            ? say("개발자 모드: 켜짐", "Developer Mode: on")
            : say("개발자 모드: 꺼짐", "Developer Mode: off")
        }
        tone={s.developer ? "done" : "idle"}
        lift={s.asks === "waived"}
        dim={!s.developer}
      />
      {s.asks === "no" ? (
        <Cross
          key="stop"
          x={(ask.from.x + ask.to.x) / 2}
          y={(ask.from.y + ask.to.y) / 2}
          r={v.pick(11, 8)}
        />
      ) : null}
      {s.note ? (
        <Pill
          key={`${s.note}-${s.bar}`}
          x={v.cx}
          y={v.pick(476, 436)}
          size={v.pick(19, 13)}
          mono={false}
          text={s.note}
          tone={s.asks === "no" ? "danger" : "done"}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "상대 경로도 적는 링크", en: "Links that can hold a relative path" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "pair") return pair(s, v, say);
    if (s.view === "right") return right(s, v, say);
    return (
      <>
        {bar(s.bar, v, v.pick(64, 60))}
        {rewriting(s, v, {
          place: say("링크가 놓인 자리", "where the link is"),
          asked: say("청한 경로", "the path asked for"),
          changed: say("바꾼 경로", "the rewritten path"),
          written: say("링크에 적힌 것", "written in the link"),
        })}
      </>
    );
  },
);
