"use client";

// 봉투만 볼까, 편지까지 읽을까 (NET-022): 파랑은 손님의 연결, 보라는 장비가 서버와 따로 연 연결, 주황은 장비가 읽은 요청과 지금 넘기는 것, 초록은 고르게 나뉜 것, 빨강은 한 서버에 몰린 것이다.
import { Block, Board, Card, Device, Pill, scene, type Tone } from "@/components/stage";
import { SERVERS } from "../one-address-many-servers/frames";
import { FarmDevices, FarmWires, farmAt } from "../one-address-many-servers/farm";
import { FROM, TO, describe, scenarios, total } from "./frames";

export default scene(
  { ko: "봉투만 볼까, 편지까지 읽을까", en: "The envelope or the letter" },
  { scenarios, describe },
  (s, v, ko) => {
    const at = farmAt(v);
    const m = s.moving;
    const inner: Tone = s.reads ? "violet" : "active";
    // 긴 글자가 든 조각은 그만큼 서버에서 물러선다
    const w = m && m.text.length > 5 ? v.pick(118, 82) : v.pick(80, 50);
    const goal = m
      ? m.to === "lb"
        ? { x: (at.client.x + at.lb.x) / 2, y: at.lb.y }
        : { x: at[m.to].x - v.pick(46, 27) - w / 2, y: at[m.to].y }
      : null;
    const most = Math.max(...SERVERS.map((id) => s.got[id]));
    const lone = total(s) > 3 && most === total(s);
    const side = v.pick(778, v.cx);
    const chip: Tone = m?.text === "SYN" ? "active" : lone ? "danger" : "focus";
    return (
      <>
        <FarmWires
          at={at}
          first={s.conns ? "active" : undefined}
          to={Object.fromEntries(s.open.map((id) => [id, inner]))}
        />
        <FarmDevices
          at={at}
          v={v}
          ko={ko}
          lift={s.request || s.unlock ? "lb" : undefined}
          tones={{
            ...(s.request ? { lb: "focus" as const } : s.unlock ? { lb: "focus" as const } : {}),
            ...(m && m.to !== "lb" ? { [m.to]: chip } : {}),
            ...(s.done && !s.unlock
              ? { s1: "done" as const, s2: "done" as const, s3: "done" as const }
              : {}),
          }}
        />
        {s.conns ? (
          <Pill
            key="conns"
            x={(at.client.x + at.lb.x) / 2}
            y={at.lb.y + v.pick(108, 66)}
            size={v.pick(16, 12)}
            text={ko ? `연결 ${s.conns}개` : `${s.conns} connection${s.conns > 1 ? "s" : ""}`}
            tone="active"
          />
        ) : null}
        {s.unlock ? (
          <Device
            key="lock"
            kind="lock"
            x={at.lb.x}
            y={at.lb.y - v.pick(92, 58)}
            size={v.pick(56, 34)}
            tone="focus"
          />
        ) : null}
        {m && goal ? (
          <Block
            key={`move-${m.text}`}
            {...goal}
            w={w}
            h={v.pick(38, 25)}
            size={v.pick(16, 12)}
            mono={/^[\x20-\x7e]*$/.test(m.text) && !m.text.includes(" ")}
            label={m.text}
            tone={chip}
            from={at.client}
            via={m.to === "lb" ? [goal] : [at.lb, goal]}
          />
        ) : null}
        <Card
          key="sees"
          x={side}
          y={v.pick(164, 288)}
          w={v.pick(280, 262)}
          size={v.pick(17, 13)}
          title={ko ? "장비가 보는 것" : "What it sees"}
          tone="idle"
          rows={[
            {
              name: ko ? "보낸 쪽" : "from",
              value:
                s.conns > 1 ? (ko ? `포트 ${s.conns}가지` : `${s.conns} different ports`) : FROM,
              mono: s.conns <= 1,
            },
            { name: ko ? "받는 쪽" : "to", value: TO },
            {
              name: ko ? "요청" : "request",
              value: s.reads ? (s.request ?? "") : ko ? "읽지 않는다" : "not read",
              mono: s.reads,
              tone: s.request ? "focus" : undefined,
            },
          ]}
        />
        <Board
          key="got"
          x={side}
          y={v.pick(370, 398)}
          size={v.pick(17, 13)}
          slots={1}
          title={ko ? "서버가 받은 요청" : "Requests each server got"}
          cols={SERVERS.map((id) => ({
            label: id === s.images ? (ko ? `${id} (그림)` : `${id} (images)`) : id,
            w: v.pick(90, 84),
          }))}
          rows={[
            {
              key: "got",
              cells: SERVERS.map((id) => String(s.got[id])),
              tone: lone ? "danger" : s.done && !s.unlock ? "done" : "idle",
              lift: total(s) > 0 && (lone || (s.done && !s.unlock)),
            },
          ]}
        />
      </>
    );
  },
);
