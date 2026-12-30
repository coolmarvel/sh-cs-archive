"use client";

// 엣지 포트와 BPDU 가드 (NET-017): 가운데가 스위치 S3, 한쪽이 꽂은 것, 다른 쪽이 S3 너머다. 넓은 화면은 가로로, 좁은 화면은 세로로 선다.
// S3 에 붙은 칸이 포트의 상태, 선 위의 상자가 말, 아래 카드가 지금까지의 결과다.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Say,
  Wire,
  pillSize,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { roleWidth, type PortTag } from "../blocked-port/roles";
import { ADDRESS, MEASURED, describe, scenarios, type EdgeState } from "./frames";

export default scene(
  { ko: "엣지 포트와 BPDU 가드", en: "Edge ports and BPDU guard" },
  { scenarios, describe },
  (s, v, ko) => {
    // 시계가 없는 장면은 넓은 화면에서 조금 올려 가운데를 맞춘다
    const row = s.beyond === "dhcp" ? 236 : 196;
    const near: Point = v.pick({ x: 104, y: row }, { x: 200, y: 56 });
    const sw: Point = v.pick({ x: 480, y: row }, { x: 200, y: 194 });
    const far: Point = v.pick({ x: 856, y: row }, { x: 200, y: 322 });
    const tags: Record<EdgeState["port"], PortTag> = {
      blocked: { label: ko ? "막힘" : "blocked", tone: "danger" },
      listening: { label: ko ? "듣기" : "listening", tone: "focus" },
      learning: { label: ko ? "배우기" : "learning", tone: "active" },
      forwarding: { label: ko ? "전달" : "forwarding", tone: "done" },
      edge: { label: ko ? "엣지" : "edge", tone: "done" },
      off: { label: ko ? "꺼짐" : "off", tone: "danger" },
    };
    const tag = tags[s.port];
    const w = roleWidth(v, tag.label);
    // 꽂은 것과 포트 칸 사이, S3 와 너머 사이의 가운데
    const onNear: Point = v.pick(
      { x: (near.x + 46 + sw.x - 61 - w) / 2, y: near.y },
      { x: 200, y: 116 },
    );
    const onFar: Point = v.pick({ x: (sw.x + far.x) / 2 + 6, y: sw.y }, { x: 200, y: 257 });
    const text = {
      ask: ko ? "주소 주세요" : "address?",
      address: ADDRESS,
      bpdu: ko ? "루트 S9" : "Root S9",
    };
    const tone: Record<keyof typeof text, Tone> = { ask: "violet", address: "done", bpdu: "teal" };
    const { word } = s;
    const box = {
      w: word
        ? pillSize(text[word.what], v.pick(18, 12), word.what === "address").w + v.pick(4, 6)
        : 0,
      h: v.pick(42, 26),
    };
    const here = word && (word.at === "near" ? onNear : onFar);
    const name = v.pick(20, 14);
    const seconds = (n: number) => (ko ? `${n}초` : `${n} s`);
    const label = (key: string, at: Point, words: string) =>
      v.pick(
        <Say key={key} x={at.x} y={at.y + 62} text={words} size={name} />,
        <Say key={key} x={at.x + 36} y={at.y} text={words} size={name} anchor="start" />,
      );
    return (
      <>
        {s.plugged ? (
          <Wire
            key="near"
            from={near}
            to={sw}
            tone={s.port === "off" ? "danger" : "idle"}
            broken={s.port === "off"}
          />
        ) : null}
        <Wire key="far" from={sw} to={far} />
        {word && !word.lost ? (
          <Wire
            key={`lit-${word.what}-${word.at}`}
            from={
              word.what === "address"
                ? word.at === "far"
                  ? far
                  : sw
                : word.at === "near"
                  ? near
                  : sw
            }
            to={
              word.what === "address"
                ? word.at === "far"
                  ? sw
                  : near
                : word.at === "near"
                  ? sw
                  : far
            }
            tone={tone[word.what]}
            active
          />
        ) : null}
        {s.plugged ? (
          <Device
            key={`near-${s.plugged}`}
            kind={s.plugged === "pc" ? "pc" : "switch"}
            {...near}
            size={s.plugged === "pc" ? v.pick(92, 50) : v.pick(104, 62)}
            tone={
              s.address
                ? "done"
                : word?.lost
                  ? "danger"
                  : s.plugged === "switch" && s.root === 9
                    ? "active"
                    : "idle"
            }
          />
        ) : null}
        {s.plugged ? label(`name-${s.plugged}`, near, s.plugged === "pc" ? "PC" : "S9") : null}
        <Device key="sw" kind="switch" {...sw} size={v.pick(104, 62)} tone="idle" />
        {label("name-sw", sw, "S3")}
        <Device
          key={`far-${s.beyond}`}
          kind={s.beyond === "dhcp" ? "server" : "switch"}
          {...far}
          size={s.beyond === "dhcp" ? v.pick(84, 50) : v.pick(104, 62)}
          tone={s.beyond === "root" && s.root === 1 ? "active" : "idle"}
        />
        {label("name-far", far, s.beyond === "dhcp" ? (ko ? "DHCP 서버" : "DHCP server") : "S1")}
        <Block
          key="port"
          {...v.pick({ x: sw.x - 61 - w / 2, y: sw.y }, { x: sw.x, y: sw.y - 40 })}
          w={w}
          h={v.pick(36, 24)}
          size={v.pick(17, 12)}
          label={tag.label}
          mono={false}
          tone={tag.tone}
          lift={s.port === "off"}
        />
        {s.clock === null ? null : (
          <Device
            key="clock"
            kind="clock"
            {...v.pick({ x: 480, y: 92 }, { x: 84, y: 56 })}
            size={v.pick(66, 42)}
            minutes={s.clock}
            label={seconds(s.clock)}
            labelSize={name}
            tone="violet"
          />
        )}
        {word && here ? (
          <Block
            key={`word-${word.what}-${word.what === "ask" ? s.asked : word.lost ? "lost" : ""}`}
            {...here}
            {...box}
            label={text[word.what]}
            mono={word.what === "address"}
            size={v.pick(18, 12)}
            tone={word.lost ? "danger" : tone[word.what]}
            via={
              word.what === "address"
                ? [far, sw, here]
                : word.at === "near"
                  ? [near, here]
                  : // BPDU 는 앞 단계에 포트 앞까지 와 있었다
                    [word.what === "bpdu" ? onNear : near, sw, here]
            }
          />
        ) : null}
        {word?.lost && here ? (
          <Cross
            key="lost"
            x={here.x - box.w / 2}
            y={here.y - box.h / 2 - v.pick(2, 3)}
            r={v.pick(15, 10)}
          />
        ) : null}
        {s.table ? (
          <Board
            key="table"
            {...v.pick({ x: 480, y: 414 }, { x: 200, y: 404 })}
            size={v.pick(18, 12)}
            mono={false}
            cols={[
              { label: ko ? "포트" : "Port", w: v.pick(140, 74) },
              { label: ko ? "주소까지" : "Address after", w: v.pick(150, 88) },
              { label: ko ? "물은 횟수" : "Asked", w: v.pick(130, 70) },
            ]}
            rows={(["plain", "edge"] as const).map((kind) => ({
              key: kind,
              cells: [
                kind === "edge" ? (ko ? "엣지 포트" : "edge") : ko ? "그냥 둔 포트" : "left as is",
                seconds(MEASURED[kind].seconds),
                ko ? `${MEASURED[kind].asked}번` : `${MEASURED[kind].asked}`,
              ],
              tone: kind === "edge" ? "done" : "dark",
              lift: kind === "edge",
            }))}
          />
        ) : (
          <Card
            key="card"
            {...v.pick({ x: 480, y: row + 184 }, { x: 200, y: 410 })}
            w={v.pick(330, 196)}
            size={v.pick(20, 13)}
            rows={
              s.beyond === "dhcp"
                ? [
                    { name: ko ? "물은 횟수" : "Times asked", value: String(s.asked) },
                    {
                      name: ko ? "받은 주소" : "Address",
                      value: s.address ? ADDRESS : ko ? "없음" : "none",
                      tone: s.address ? "done" : undefined,
                      mono: s.address,
                    },
                  ]
                : [
                    {
                      name: ko ? "망의 루트" : "Root",
                      value: `S${s.root}`,
                      tone: s.root === 9 ? "danger" : undefined,
                    },
                    {
                      name: ko ? "S3 의 포트" : "S3's port",
                      value: s.port === "off" ? (ko ? "꺼짐" : "off") : ko ? "전달" : "forwarding",
                      tone: s.port === "off" ? "danger" : undefined,
                      mono: false,
                    },
                  ]
            }
          />
        )}
      </>
    );
  },
);
