"use client";

// 재분석 지점 (OS-025). 보라는 표시와 표시가 붙은 것, 파랑은 지금 가는 길, 초록은 열리거나 뜬 것, 빨강과 가위표는 실패다.
// 첫째 장면은 여는 물건, NTFS, 번호를 맡는 곳 차례다. 둘째는 여는 두 방법과 진짜 실행 파일, 셋째는 고리와 지나온 수다.
import {
  Block,
  Card,
  Cross,
  Gauge,
  Pill,
  Wire,
  Zone,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { cardHeight } from "@/components/stage/boards";
import {
  HANDLERS,
  LIMIT,
  describe,
  handlerOf,
  scenarios,
  type AliasState,
  type CountState,
  type OpenState,
  type ReparseState,
} from "./frames";

type Words = (ko: string, en: string) => string;

const bar = (s: ReparseState, v: StageView, y: number) => (
  <Block
    key="bar"
    x={v.cx}
    y={y}
    w={v.pick(640, 376)}
    h={v.pick(52, 38)}
    size={v.pick(20, 13.5)}
    mono={!s.plain}
    label={s.bar}
    tone="dark"
  />
);
const result = (s: ReparseState, v: StageView, y: number, bad: boolean) =>
  s.note ? (
    <Pill
      key={`${s.note}-${s.bar}`}
      x={v.cx}
      y={y}
      size={v.pick(19, 13.5)}
      mono={false}
      text={s.note}
      tone={bad ? "danger" : "done"}
    />
  ) : null;

function open(s: OpenState, v: StageView, say: Words) {
  const size = v.pick(18, 12.5);
  const card = {
    x: v.pick(208, 200),
    y: v.pick(272, 108),
    w: v.pick(336, 300),
    h: cardHeight(3, size, true),
  };
  const ntfs = v.pick({ x: 482, y: 272, w: 150, h: 88 }, { x: 200, y: 208, w: 180, h: 44 });
  const zone = v.pick({ x: 754, y: 272, w: 332, h: 272 }, { x: 200, y: 333, w: 376, h: 126 });
  const row = (i: number) => ({
    x: zone.x,
    y: spread(zone.y + v.pick(18, 11), 3, v.pick(72, 32), i),
    w: v.pick(296, 352),
    h: v.pick(58, 27),
  });
  const does = [
    say("정션: 경로를 바꾼다", "junction: rewrites the path"),
    say("심볼릭 링크: 경로를 바꾼다", "symbolic link: rewrites it"),
    say("클라우드 파일: 내려받는다", "cloud file: downloads it"),
  ];
  const air = 5;
  const known = handlerOf(s.item.tag);
  const unknown = s.phase === "unknown";
  const tone: Tone = s.phase === "stopped" ? "violet" : unknown ? "danger" : "done";
  const into = v.pick(
    {
      from: { x: card.x + card.w / 2 + air, y: 272 },
      to: { x: ntfs.x - ntfs.w / 2 - air, y: 272 },
    },
    {
      from: { x: 200, y: card.y + card.h / 2 + air },
      to: { x: 200, y: ntfs.y - ntfs.h / 2 - air },
    },
  );
  const seat = row(Math.max(known, 0));
  const out = v.pick(
    {
      from: { x: ntfs.x + ntfs.w / 2 + air, y: unknown ? 272 : seat.y + 14 },
      to: {
        x: (unknown ? zone.x - zone.w / 2 : seat.x - seat.w / 2) - air,
        y: unknown ? 272 : seat.y + 14,
      },
    },
    {
      from: { x: 200, y: ntfs.y + ntfs.h / 2 + air },
      to: { x: 200, y: zone.y - zone.h / 2 - air },
    },
  );
  return (
    <>
      {bar(s, v, v.pick(76, 34))}
      <Zone
        key="handlers"
        {...zone}
        size={v.pick(18, 12.5)}
        label={say("번호를 맡는 곳", "who takes which number")}
        labelAt={v.narrow ? "left" : "center"}
      />
      <Wire key="into" {...into} free arrow active />
      {s.phase === "handled" ? <Wire key="out" {...out} free arrow active tone="done" /> : null}
      {unknown ? <Wire key="lost" {...out} free broken active tone="danger" /> : null}
      <Card
        key={`item-${s.item.name}-${s.item.tag}`}
        x={card.x}
        y={card.y}
        w={card.w}
        size={size}
        title={s.item.name}
        rows={[
          { name: say("크기", "size"), value: s.item.size, mono: false },
          {
            name: say("표시", "mark"),
            value: s.item.tag ?? say("없다", "none"),
            mono: s.item.tag !== null,
            tone: s.item.tag ? "violet" : undefined,
          },
          {
            name: say("자료", "data"),
            value: s.item.data ?? "-",
            tone: s.item.data ? "violet" : undefined,
          },
        ]}
      />
      <Block
        key="ntfs"
        {...ntfs}
        size={v.pick(20, 13.5)}
        label="NTFS"
        sub={
          s.phase === "plain"
            ? say("그대로 연다", "just opens")
            : s.phase === "stopped"
              ? say("멈춘다", "stops")
              : unknown
                ? say("맡을 곳이 없다", "no taker")
                : say("넘긴다", "hands over")
        }
        tone={tone}
      />
      {HANDLERS.map((tag, i) =>
        v.narrow ? (
          <Block
            key={tag}
            {...row(i)}
            size={12.5}
            mono={false}
            label={`${tag}  ${does[i]}`}
            tone={s.phase === "handled" && i === known ? "done" : "idle"}
            dim={s.phase === "plain" || (s.phase === "handled" && i !== known)}
          />
        ) : (
          <Block
            key={tag}
            {...row(i)}
            size={18}
            label={tag}
            sub={does[i]}
            tone={s.phase === "handled" && i === known ? "done" : "idle"}
            dim={s.phase === "plain" || (s.phase === "handled" && i !== known)}
          />
        ),
      )}
      {unknown ? (
        <Cross
          key="stop"
          x={(out.from.x + out.to.x) / 2}
          y={(out.from.y + out.to.y) / 2}
          r={v.pick(12, 8)}
        />
      ) : null}
      {result(s, v, v.pick(464, 426), unknown)}
    </>
  );
}

function alias(s: AliasState, v: StageView, say: Words) {
  const size = v.pick(18, 12.5);
  const reading = s.phase === "read";
  const running = s.phase === "run" || s.phase === "found" || s.phase === "started";
  const reader = v.pick({ x: 148, y: 204, w: 216, h: 84 }, { x: 106, y: 106, w: 180, h: 52 });
  const starter = v.pick({ x: 148, y: 340, w: 216, h: 84 }, { x: 294, y: 106, w: 180, h: 52 });
  const card = {
    x: v.pick(494, 200),
    y: v.pick(272, 220),
    w: v.pick(340, 330),
    h: cardHeight(4, size, true),
  };
  const real = v.pick({ x: 812, y: 272, w: 216, h: 92 }, { x: 200, y: 336, w: 260, h: 52 });
  const air = 5;
  const enter = (at: { x: number; y: number; w: number; h: number }) =>
    v.pick(
      {
        from: { x: at.x + at.w / 2 + air, y: at.y },
        to: { x: card.x - card.w / 2 - air, y: at.y + (at.y < 272 ? 30 : -30) },
      },
      {
        from: { x: at.x, y: at.y + at.h / 2 + air },
        to: { x: at.x + (at.x < 200 ? 20 : -20), y: card.y - card.h / 2 - air },
      },
    );
  const onward = v.pick(
    {
      from: { x: card.x + card.w / 2 + air, y: 272 },
      to: { x: real.x - real.w / 2 - air, y: 272 },
    },
    {
      from: { x: 200, y: card.y + card.h / 2 + air },
      to: { x: 200, y: real.y - real.h / 2 - air },
    },
  );
  const found = s.phase === "found" || s.phase === "started";
  const mark = running ? ("active" as const) : ("violet" as const);
  const refused = enter(reader);
  return (
    <>
      {bar(s, v, v.pick(76, 40))}
      {reading ? <Wire key="read" {...refused} free broken active tone="danger" /> : null}
      {running ? <Wire key="run" {...enter(starter)} free arrow active /> : null}
      {found ? (
        <Wire
          key="found"
          {...onward}
          free
          arrow
          active
          tone={s.phase === "started" ? "done" : "active"}
        />
      ) : null}
      <Block
        key="reader"
        {...reader}
        size={v.pick(20, 13.5)}
        label="type"
        sub={say("내용을 읽는다", "reads the content")}
        tone={reading ? "danger" : "idle"}
        dim={running}
      />
      <Block
        key="starter"
        {...starter}
        size={v.pick(20, 13)}
        mono={false}
        label={say("프로그램 띄우기", "starting a program")}
        sub="CreateProcess"
        tone={running ? "active" : "idle"}
        dim={reading}
      />
      <Card
        key="alias"
        x={card.x}
        y={card.y}
        w={card.w}
        size={size}
        title="winget.exe"
        rows={[
          { name: say("크기", "size"), value: "0" },
          { name: say("표시", "mark"), value: "0x8000001B", tone: mark },
          {
            name: say("자료", "data"),
            value: say("앱의 이름", "name of the app"),
            mono: false,
            tone: found ? "active" : "violet",
          },
          {
            value: say("진짜 파일의 경로", "path of the real file"),
            mono: false,
            tone: found ? "active" : "violet",
          },
        ]}
        lift={s.phase === "listed"}
      />
      <Block
        key="real"
        {...real}
        size={v.pick(20, 13.5)}
        label="winget.exe"
        sub={say("진짜 파일, 21,816바이트", "real, 21,816 bytes")}
        tone={s.phase === "started" ? "done" : s.phase === "found" ? "active" : "idle"}
        lift={s.phase === "started"}
        dim={!found}
      />
      {reading ? (
        <Cross
          key="stop"
          x={(refused.from.x + refused.to.x) / 2}
          y={(refused.from.y + refused.to.y) / 2}
          r={v.pick(12, 8)}
        />
      ) : null}
      {result(s, v, v.pick(452, 400), reading)}
    </>
  );
}

function count(s: CountState, v: StageView, say: Words) {
  const gaveUp = s.opens === false;
  const tone: Tone = s.opens === null ? "active" : gaveUp ? "danger" : "done";
  const pair = s.kind === "pair";
  // 고리일 때는 오른쪽에 돌아오는 화살표의 자리를 남긴다. 구역과 화살표를 합친 폭이 아래 막대의 폭이다
  const span = v.pick({ x: 480, w: 622 }, { x: 200, w: 344 });
  const room = pair ? 0 : v.pick(62, 26);
  const zone = {
    x: span.x - room / 2,
    y: v.pick(226, 152),
    w: span.w - room,
    h: v.pick(196, 128),
  };
  const box = v.pick({ y: 244, w: 210, h: 72 }, { y: 164, w: 126, h: 56 });
  const left = { ...box, x: zone.x - v.pick(130, 82) };
  const right = { ...box, x: zone.x + v.pick(130, 82) };
  const size = v.pick(20, 13.5);
  const air = 5;
  const turn = {
    side: span.x + span.w / 2 - 2,
    edge: zone.x + zone.w / 2 + air,
    y: v.pick(170, 110),
  };
  return (
    <>
      {bar(s, v, v.pick(76, 50))}
      <Zone
        key="folder"
        {...zone}
        labelAt="left"
        size={v.pick(18, 12.5)}
        label={pair ? String.raw`C:\lab` : String.raw`C:\lab\loop`}
      />
      {pair ? (
        <>
          <Wire
            key="a-b"
            from={{ x: left.x + left.w / 2 + air, y: left.y - 16 }}
            to={{ x: right.x - right.w / 2 - air, y: right.y - 16 }}
            free
            arrow
            active
            tone={tone}
          />
          <Wire
            key="b-a"
            from={{ x: right.x - right.w / 2 - air, y: right.y + 16 }}
            to={{ x: left.x + left.w / 2 + air, y: left.y + 16 }}
            free
            arrow
            active
            tone={tone}
          />
        </>
      ) : (
        <Wire
          key="back"
          from={{ x: right.x + right.w / 2 + air, y: right.y }}
          bend={[
            { x: turn.side, y: right.y },
            { x: turn.side, y: turn.y },
          ]}
          to={{ x: turn.edge, y: turn.y }}
          free
          arrow
          active={s.opens !== null}
          tone={tone}
        />
      )}
      {pair ? (
        <Block key="a" {...left} size={size} label="a" sub={String.raw`C:\lab\b`} tone="violet" />
      ) : (
        <Block
          key="file"
          {...left}
          size={size}
          label="in.txt"
          tone={s.opens ? "done" : "idle"}
          lift={s.opens === true}
        />
      )}
      <Block
        key={pair ? "b" : "self"}
        {...right}
        size={size}
        label={pair ? "b" : "self"}
        sub={pair ? String.raw`C:\lab\a` : String.raw`C:\lab\loop`}
        tone="violet"
        lift={s.opens === null}
      />
      <Gauge
        key="hops"
        x={span.x}
        y={v.pick(388, 292)}
        w={span.w}
        h={v.pick(24, 18)}
        value={s.hops / LIMIT}
        tone={tone}
        size={v.pick(18, 12.5)}
        label={say(
          `지나온 정션 ${s.hops}개, 한도 ${LIMIT}개`,
          `junctions passed: ${s.hops}, limit: ${LIMIT}`,
        )}
      />
      {result(s, v, v.pick(452, 352), gaveUp)}
    </>
  );
}

export default scene(
  { ko: "열다가 멈추는 표시", en: "A mark that stops the opening" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "open") return open(s, v, say);
    if (s.view === "alias") return alias(s, v, say);
    return count(s, v, say);
  },
);
