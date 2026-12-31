"use client";

// 쓰러진 서버를 알아채고 빼기 (NET-023): 보라는 살피는 말, 파랑은 답을 받은 손님과 받는 중인 파일, 빨강은 고장과 실패와 놓친 것, 주황은 비우는 서버, 초록은 다 된 것, 흐린 서버는 뺀 서버다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Pill,
  Say,
  Zone,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  FALL,
  RISE,
  SERVERS,
  describe,
  scenarios,
  stillOpen,
  type DrainState,
  type Health,
  type ServerId,
  type WatchState,
} from "./frames";
import { BalancerSign, Road, Store, Visitor, hallAt } from "./hall";

const placesOf = (v: StageView, shared: boolean) =>
  hallAt(v, {
    head: v.pick(48, 40),
    icon: v.pick(66, 42),
    fall: v.pick(74, 58),
    room: { w: v.pick(236, 116), h: v.pick(136, 140) },
    store: shared ? { wire: v.pick(34, 32), icon: v.pick(54, 38), name: v.pick(26, 20) } : null,
  });

const RESULT: Record<Health, { ko: string; en: string }> = {
  fine: { ko: "200", en: "200" },
  off: { ko: "실패", en: "failed" },
  broken: { ko: "500", en: "500" },
};

function Watching({ s, v, ko }: { s: WatchState; v: StageView; ko: boolean }) {
  const hall = placesOf(v, s.shared !== "none");
  const good: Tone = s.done ? "done" : "active";
  const slot = { w: v.pick(28, 25), h: v.pick(20, 16) };
  const inside = SERVERS.filter((id) => !s.servers[id].out);
  /** 마지막으로 살핀 결과 */
  const heard = (id: ServerId) => {
    const { missed, health } = s.servers[id];
    if (missed) return health === "off" ? (ko ? "대답 없음" : "no answer") : "500";
    if (s.probe === "ask") return "200";
    if (s.shared !== "none") return ko ? "연결됨" : "connects";
    if (s.done && id === "s2") return ko ? `대답 ${RISE}번` : `${RISE} answers`;
    return ko ? "대답함" : "answers";
  };
  const off = s.shared === "off";
  return (
    <>
      <Pill
        key="failed"
        x={v.cx}
        y={hall.top + v.pick(17, 13)}
        size={v.pick(17, 13)}
        text={ko ? `실패한 손님 ${s.failed}` : `failed customers: ${s.failed}`}
        tone={s.failed ? "danger" : "idle"}
      />
      {inside.map((id) => (
        <Road
          key={`road-${id}`}
          hall={hall}
          id={id}
          tone={s.asking ? "violet" : s.servers[id].health === "fine" ? good : "danger"}
          active={s.serving || s.asking}
        />
      ))}
      <Store
        hall={hall}
        v={v}
        label={ko ? "함께 쓰는 데이터베이스" : "shared database"}
        tones={off ? { s1: "danger", s2: "danger", s3: "danger" } : {}}
        off={off}
      />
      <BalancerSign hall={hall} v={v} ko={ko} />
      {SERVERS.map((id) => {
        const w = s.servers[id];
        const at = hall.at(id);
        const box = { x: at.x + v.pick(48, 0), y: at.y + v.pick(-2, 22) };
        const face = { x: at.x - v.pick(60, 0), y: at.y + v.pick(12, -18) };
        const size = v.pick(56, 36);
        const sick = w.health !== "fine";
        return [
          <Zone
            key={`room-${id}`}
            {...at}
            {...hall.room}
            label={w.out ? (ko ? `${id} (뺌)` : `${id} (out)`) : id}
            size={v.pick(17, 13)}
          />,
          <Device
            key={`server-${id}`}
            kind="server"
            {...face}
            size={size}
            tone={sick ? "danger" : s.serving ? good : "idle"}
            dim={w.out}
          />,
          w.health === "off" ? (
            <Cross
              key={`off-${id}`}
              x={face.x + size * 0.5}
              y={face.y - size * 0.4}
              r={v.pick(11, 8)}
            />
          ) : null,
          Array.from({ length: FALL }, (_, i) => (
            <Block
              key={`miss-${id}-${i}`}
              x={spread(box.x, FALL, slot.w + v.pick(6, 5), i)}
              y={box.y}
              {...slot}
              tone={i < w.missed ? "danger" : "ghost"}
              after={i < w.missed ? i * 0.3 : 0}
            />
          )),
          <Say
            key={`heard-${id}`}
            x={box.x}
            y={box.y + v.pick(32, 28)}
            size={v.pick(17, 13)}
            tone={w.missed ? "danger" : undefined}
            text={heard(id)}
          />,
        ];
      })}
      {inside.map((id) =>
        s.serving || s.asking ? (
          <Visitor
            key={s.asking ? `ask-${id}` : `customer-${id}-${s.servers[id].health}`}
            name={s.asking ? `ask-${id}` : `customer-${id}-${s.servers[id].health}`}
            hall={hall}
            v={v}
            id={id}
            text={
              s.asking ? (ko ? "살피기" : "check") : RESULT[s.servers[id].health][ko ? "ko" : "en"]
            }
            tone={s.asking ? "violet" : s.servers[id].health === "fine" ? good : "danger"}
          />
        ) : null,
      )}
      {inside.length ? null : (
        <Block
          key="nowhere"
          x={hall.lb.x}
          y={hall.lb.y + hall.icon / 2 + v.pick(34, 27)}
          w={v.pick(78, 50)}
          h={v.pick(32, 24)}
          size={v.pick(16, 12.5)}
          label="503"
          mono={false}
          tone="danger"
          from={hall.lb}
        />
      )}
    </>
  );
}

function Draining({ s, v, ko }: { s: DrainState; v: StageView; ko: boolean }) {
  const hall = placesOf(v, false);
  const cut = s.downloads.filter(({ end }) => end === "cut").length;
  const good: Tone = s.done ? "done" : "active";
  const state = {
    ready: ko ? "일하는 중" : "in service",
    drain: ko ? "비우는 중" : "draining",
    off: ko ? "꺼짐" : "off",
  }[s.mode];
  const own: Tone = cut ? "danger" : s.mode === "drain" ? "focus" : s.done ? "idle" : "active";
  const size = v.pick(56, 36);
  const s2 = hall.at("s2");
  const face = { x: s2.x - v.pick(74, 0), y: s2.y + v.pick(12, -26) };
  const files = { x: s2.x + v.pick(38, 0), y: s2.y + v.pick(-12, 9) };
  const bar = { w: v.pick(82, 60), h: v.pick(20, 15), next: v.pick(30, 23) };
  return (
    <>
      <Pill
        key="cut"
        x={v.cx}
        y={hall.top + v.pick(17, 13)}
        size={v.pick(17, 13)}
        text={ko ? `받다가 끊긴 손님 ${cut}` : `cut off halfway: ${cut}`}
        tone={cut ? "danger" : s.done ? "done" : "idle"}
      />
      {SERVERS.filter((id) => id !== "s2" || s.mode !== "off").map((id) => (
        <Road
          key={`road-${id}`}
          hall={hall}
          id={id}
          tone={id === "s2" ? "active" : good}
          active={id === "s2" ? stillOpen(s) > 0 : s.fresh.includes(id)}
        />
      ))}
      <BalancerSign hall={hall} v={v} ko={ko} />
      {SERVERS.map((id) => (
        <Zone key={`room-${id}`} {...hall.at(id)} {...hall.room} label={id} size={v.pick(17, 13)} />
      ))}
      {SERVERS.map((id) => {
        const at = hall.at(id);
        return (
          <Device
            key={`server-${id}`}
            kind="server"
            {...(id === "s2" ? face : { x: at.x, y: at.y + v.pick(12, 8) })}
            size={size}
            tone={id === "s2" ? own : s.fresh.includes(id) ? good : "idle"}
            dim={id === "s2" && s.mode === "off"}
          />
        );
      })}
      {s.fresh.map((id) => (
        <Visitor
          key={`fresh-${id}`}
          name={`fresh-${id}`}
          hall={hall}
          v={v}
          id={id}
          text={ko ? "새 손님" : "new"}
          tone={good}
        />
      ))}
      {s.downloads.map(({ got, end }, i) => (
        <Gauge
          key={`file-${i}`}
          x={files.x - v.pick(22, 17)}
          y={files.y + i * bar.next}
          w={bar.w}
          h={bar.h}
          value={got / 100}
          tone={end === "cut" ? "danger" : end === "whole" ? "done" : "active"}
        />
      ))}
      {s.downloads.map(({ got }, i) => (
        <Say
          key={`got-${i}`}
          x={files.x + v.pick(28, 18)}
          y={files.y + i * bar.next}
          anchor="start"
          size={v.pick(16, 12.5)}
          text={`${got}%`}
        />
      ))}
      <Say
        key="state"
        x={files.x}
        y={files.y + bar.next + v.pick(31, 24)}
        size={v.pick(17, 13)}
        tone={s.mode === "drain" ? "focus" : undefined}
        text={state}
      />
      {cut ? (
        <Cross key="off" x={face.x + size * 0.5} y={face.y - size * 0.4} r={v.pick(11, 8)} />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "쓰러진 서버를 알아채고 빼기", en: "Noticing a broken server and taking it out" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "watch" ? <Watching s={s} v={v} ko={ko} /> : <Draining s={s} v={v} ko={ko} />,
);
