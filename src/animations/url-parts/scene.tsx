"use client";

// URL 의 조각 (NET-018): 위에 조각으로 자른 URL, 아래에 브라우저와 DNS 와 웹 서버. 선 위의 상자가 지금 쓰는 조각이다.
import { Block, Board, Device, Say, Wire, scene, type Point, type Tone } from "@/components/stage";
import { textUnits } from "@/components/stage/view";
import { CHANGED, describe, scenarios } from "./frames";
import { PARTS, complete, cut, workBetween, type Work } from "./parts";
import { PART_TONE, UrlRow, partName, urlPlaces } from "./url-row";

export default scene(
  { ko: "URL 의 여섯 조각", en: "The six pieces of a URL" },
  { scenarios, describe },
  (s, v, ko) => {
    if (s.typed) {
      // 친 글자가 그대로 호스트 조각이 되고, 나머지 자리는 브라우저가 채운다
      const line = { v, ko, room: complete(s.pieces), top: v.pick(320, 252), large: true };
      const row = urlPlaces(line);
      const box = { x: row.at.host.x, y: v.pick(192, 138), h: v.pick(64, 40) };
      return (
        <>
          <Wire key="fill" from={box} to={row.at.host} arrow straight />
          <Say
            key="typed-name"
            x={box.x}
            y={box.y - v.pick(54, 34)}
            text={ko ? "주소창에 친 글자" : "What you type"}
            size={v.pick(19, 13)}
          />
          <Block key="typed" {...box} w={row.at.host.w} size={row.size} label={s.typed} />
          <UrlRow {...line} pieces={s.pieces} told={s.told} lit={s.lit} under />
        </>
      );
    }

    // 바꿔 보는 장면은 긴 호스트의 폭으로 잡아, 이름이 바뀌어도 다른 조각이 밀리지 않는다
    const room = s.swap ? { ...s.pieces, host: cut(CHANGED.host).host } : s.pieces;
    const line = { v, ko, room, top: v.pick(98, 48) };
    const row = urlPlaces(line);
    const me: Point = v.pick({ x: 150, y: 330 }, { x: 58, y: 318 });
    const dns: Point = v.pick({ x: 836, y: 240 }, { x: 350, y: 236 });
    const web: Point = v.pick({ x: 836, y: 420 }, { x: 350, y: 392 });
    const fork = v.pick(276, 112);
    const to = { dns, web };
    const bend = (on: "dns" | "web") => [
      { x: fork, y: me.y },
      { x: fork, y: to[on].y },
    ];
    const { talk } = s;
    const size = v.pick(17, 12);
    const spot = talk && {
      x: (fork + to[talk.on].x - v.pick(44, 24)) / 2 + v.pick(6, 0),
      y: to[talk.on].y,
    };
    const tone = talk ? (talk.part === "page" ? "done" : PART_TONE[talk.part]) : "idle";
    const device = v.pick(84, 46);
    const name = v.pick(18, 13);
    // 끝 단계는 조각마다, 그것 하나를 바꿨을 때 다시 할 일로 색을 정한다
    const price = ({ connect, request }: Work): Tone =>
      connect ? "danger" : request ? "focus" : "done";
    const costs = Object.fromEntries(
      PARTS.map((part) => [part, price(workBetween(s.pieces, { ...s.pieces, [part]: "x" }))]),
    );

    return (
      <>
        <UrlRow
          {...line}
          pieces={s.pieces}
          told={s.told}
          lit={s.lit}
          tones={s.table ? costs : {}}
        />
        {s.table ? (
          <Board
            key="table"
            x={v.cx}
            y={v.pick(340, 306)}
            size={v.pick(18, 12.5)}
            mono={false}
            cols={[
              { label: ko ? "바꾼 조각" : "Changed", w: v.pick(170, 82) },
              { label: ko ? "이름 묻기" : "Ask DNS", w: v.pick(150, 78) },
              { label: ko ? "연결" : "Connect", w: v.pick(150, 78) },
              { label: ko ? "요청" : "Request", w: v.pick(150, 78) },
            ]}
            rows={s.table.map(({ part, work }) => {
              const mark = (on: boolean) => (on ? (ko ? "다시" : "again") : "-");
              return {
                key: part,
                cells: [
                  partName(ko)[part],
                  mark(work.lookup),
                  mark(work.connect),
                  mark(work.request),
                ],
                tone: price(work),
              };
            })}
          />
        ) : (
          <>
            {(["dns", "web"] as const).map((on) => (
              <Wire
                key={`way-${on}`}
                from={me}
                to={to[on]}
                bend={bend(on)}
                tone={on === "web" && s.open ? "done" : "idle"}
                active={on === "web" && s.open && !(talk && talk.on === "web")}
              />
            ))}
            {talk ? (
              <Wire
                key={`lit-${talk.on}-${talk.text}`}
                from={talk.back ? to[talk.on] : me}
                to={talk.back ? me : to[talk.on]}
                bend={talk.back ? bend(talk.on).reverse() : bend(talk.on)}
                tone={tone}
                active
              />
            ) : null}
            <Device
              key="me"
              kind="pc"
              {...me}
              size={device}
              label={ko ? "브라우저" : "browser"}
              labelSize={name}
              tone={talk && !talk.back ? "active" : "idle"}
            />
            <Device
              key="dns"
              kind="server"
              {...dns}
              size={v.pick(72, 40)}
              label="DNS"
              labelSize={name}
              tone={talk?.on === "dns" ? "active" : "idle"}
            />
            <Device
              key="web"
              kind="server"
              {...web}
              size={v.pick(72, 40)}
              label={ko ? "웹 서버" : "web server"}
              labelSize={name}
              tone={talk?.on === "web" ? "active" : "idle"}
            />
            {talk && spot ? (
              <Block
                key={`talk-${talk.on}-${talk.text}`}
                {...spot}
                w={textUnits(talk.text, talk.part !== "page") * size + v.pick(28, 14)}
                h={v.pick(42, 26)}
                size={size}
                label={talk.text}
                mono={talk.part !== "page"}
                tone={tone}
                via={
                  talk.back
                    ? [to[talk.on], spot]
                    : talk.part === "page"
                      ? undefined
                      : [row.at[talk.part], me, ...bend(talk.on), spot]
                }
              />
            ) : null}
          </>
        )}
      </>
    );
  },
);
