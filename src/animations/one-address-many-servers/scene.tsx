"use client";

// 주소 하나 뒤에 서버 여럿 (NET-022): 주황은 기다리는 손님과 새로 고른 것, 파랑은 맡긴 손님과 지나가는 조각, 초록은 표대로 간 것, 빨강은 거절이다.
import {
  Block,
  Board,
  Cross,
  Device,
  Pill,
  Wire,
  Zone,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  INNER,
  SEATS,
  SERVERS,
  VIP,
  describe,
  scenarios,
  waiting,
  type CrowdState,
  type ServerId,
  type TableState,
} from "./frames";
import { FarmDevices, FarmWires, doorOf, farmAt } from "./farm";

function Crowd({ s, v, ko }: { s: CrowdState; v: StageView; ko: boolean }) {
  const chip = { w: v.pick(56, 32), h: v.pick(44, 28), size: v.pick(20, 13) };
  const step = { x: v.pick(66, 38), y: v.pick(60, 42) };
  const mid = v.pick(250, 218);
  const gap = v.pick(146, 136);
  const at: Record<ServerId | "lb" | "queue", Point> = {
    queue: { x: v.pick(146, 50), y: mid },
    lb: { x: v.pick(382, 158), y: mid },
    s1: { x: v.pick(640, 270), y: mid - gap },
    s2: { x: v.pick(640, 270), y: mid },
    s3: { x: v.pick(640, 270), y: mid + gap },
  };
  const seat = (id: ServerId, i: number): Point => ({
    x: at[id].x + v.pick(98, 50) + i * step.x,
    y: at[id].y,
  });
  const queue = (i: number): Point => ({
    x: at.queue.x + ((i % 2) - 0.5) * step.x,
    y: at.queue.y + (Math.floor(i / 2) - 1) * step.y,
  });
  // 손님마다 놓일 자리: 맡은 서버의 몇 번째 자리인가, 아니면 기다리는 줄
  const seen: Partial<Record<ServerId, number>> = {};
  const spots = s.at.map((id, i) => {
    if (id === null) return queue(i);
    const n = seen[id] ?? 0;
    seen[id] = n + 1;
    return seat(id, n);
  });
  // 줄을 서는 자리. 선은 이 구역의 오른쪽 테에서 떠난다
  const yard = { w: step.x + chip.w + v.pick(32, 14), h: step.y * 2 + chip.h + v.pick(76, 50) };
  const edge = { x: at.queue.x + yard.w / 2, y: mid };
  const text = v.pick(18, 14.3);
  const left = waiting(s);
  const door = s.balancer ? at.lb : at.s1;
  return (
    <>
      <Zone
        key="yard"
        x={at.queue.x}
        y={mid - v.pick(14, 9)}
        {...yard}
        label={ko ? "손님" : "customers"}
        size={v.pick(17, 13)}
      />
      <Wire
        key={s.balancer ? "to-lb" : "to-s1"}
        from={edge}
        to={door}
        tone="active"
        active
        arrow={!s.balancer}
      />
      {s.balancer
        ? SERVERS.map((id) => (
            <Wire
              key={`lb-${id}`}
              from={at.lb}
              bend={
                v.narrow && id !== "s2"
                  ? [
                      { x: 216, y: at.lb.y },
                      { x: 216, y: at[id].y },
                    ]
                  : undefined
              }
              to={at[id]}
              tone="active"
              active={s.at.includes(id)}
            />
          ))
        : null}
      {s.balancer ? (
        <Device
          key="lb"
          kind="balancer"
          {...at.lb}
          size={v.pick(92, 46)}
          label={ko ? "분산 장비" : "balancer"}
          sub={VIP}
          labelSize={text}
          tone={s.done ? "done" : "active"}
          lift={!s.done && left > 0}
        />
      ) : null}
      {SERVERS.filter((id) => s.servers.includes(id)).map((id) => (
        <Device
          key={id}
          kind="server"
          {...at[id]}
          size={v.pick(76, 40)}
          label={id}
          sub={s.balancer ? INNER[id] : id === "s1" ? VIP : undefined}
          labelSize={text}
          tone={s.at.includes(id) ? (s.done ? "done" : "active") : "idle"}
        />
      ))}
      {SERVERS.filter((id) => s.servers.includes(id)).flatMap((id) =>
        Array.from({ length: SEATS }, (_, i) => (
          <Block key={`seat-${id}-${i}`} {...seat(id, i)} {...chip} tone="ghost" />
        )),
      )}
      {spots.map((p, i) => (
        <Block
          key={`customer-${i}`}
          {...p}
          {...chip}
          label={String(i + 1)}
          tone={s.at[i] === null ? "focus" : s.done ? "done" : "active"}
        />
      ))}
      <Pill
        key="waiting"
        x={at.queue.x}
        y={mid + step.y + v.pick(70, 44)}
        size={v.pick(16, 12)}
        text={ko ? `기다림 ${left}` : `waiting ${left}`}
        tone={left ? "focus" : "done"}
      />
    </>
  );
}

function Table({ s, v, ko }: { s: TableState; v: StageView; ko: boolean }) {
  const at = farmAt(v);
  const seg = s.segment;
  const refused = seg !== null && (seg.to === null || s.noTable);
  const fresh = seg?.kind === "syn";
  const tone: Tone = refused ? "danger" : fresh ? "focus" : "active";
  const word = { syn: "SYN", more: ko ? "다음 조각" : "next", fin: "FIN" };
  const chip = { w: v.pick(92, 58), h: v.pick(38, 25), size: v.pick(16, 12) };
  const goal = seg ? (seg.to ? doorOf(at, seg.to, v) : null) : null;
  const text = v.pick(17, 13);
  const reply = { x: (at.client.x + at.lb.x) / 2, y: at.lb.y };
  return (
    <>
      <FarmWires
        at={at}
        first={seg ? tone : undefined}
        to={seg?.to ? { [seg.to]: tone } : undefined}
      />
      <FarmDevices
        at={at}
        v={v}
        ko={ko}
        lift={seg ? "lb" : undefined}
        tones={
          seg
            ? { lb: tone, ...(seg.to ? { [seg.to]: s.noTable ? "danger" : tone } : {}) }
            : s.done
              ? { lb: "done", s1: "done", s2: "done" }
              : {}
        }
      />
      {seg ? (
        <Pill
          key={`port-${seg.port}`}
          x={at.client.x}
          y={at.lb.y + v.pick(108, 66)}
          size={v.pick(16, 12)}
          text={ko ? `포트 ${seg.port}` : `port ${seg.port}`}
          tone={tone}
        />
      ) : null}
      {s.clock ? null : (
        <Pill
          key="turn"
          x={at.lb.x}
          y={at.lb.y + v.pick(108, 66)}
          size={v.pick(16, 12)}
          text={ko ? `다음 차례 ${s.turn}` : `next: ${s.turn}`}
          tone={fresh ? "focus" : "idle"}
        />
      )}
      {s.passed ? (
        <Pill
          key="passed"
          x={at.lb.x}
          y={at.lb.y + v.pick(108, 66)}
          size={v.pick(16, 12)}
          text={ko ? `${s.passed}초 지남` : `${s.passed} s later`}
          tone="violet"
        />
      ) : null}
      {seg && goal ? (
        <Block
          key={`seg-${seg.port}-${seg.kind}-${s.noTable}`}
          {...goal}
          {...chip}
          mono={false}
          label={word[seg.kind]}
          tone={tone}
          from={at.client}
          via={[at.lb, goal]}
        />
      ) : null}
      {seg && seg.to === null ? (
        <Block key="rst" {...reply} {...chip} label="RST" tone="danger" from={at.lb} />
      ) : null}
      {seg?.to && s.noTable ? (
        <Cross
          key="no"
          x={at[seg.to].x + v.pick(34, 19)}
          y={at[seg.to].y - v.pick(22, 12)}
          r={v.pick(14, 9)}
        />
      ) : null}
      <Board
        key="table"
        x={v.pick(790, v.cx)}
        y={v.pick(at.lb.y, 352)}
        size={text}
        slots={3}
        title={ko ? "장비의 표" : "The balancer's table"}
        cols={[
          { label: ko ? "보낸 포트" : "from port", w: v.pick(s.clock ? 92 : 110, 100) },
          { label: ko ? "서버" : "server", w: v.pick(s.clock ? 68 : 90, 84) },
          ...(s.clock ? [{ label: ko ? "남은 시간" : "time left", w: v.pick(92, 100) }] : []),
        ]}
        rows={s.rows.map((r) => {
          const hit = seg?.port === r.port && !s.noTable;
          return {
            key: String(r.port),
            cells: [
              String(r.port),
              r.server,
              ...(s.clock ? [ko ? `${r.left}초` : `${r.left} s`] : []),
            ],
            tone: hit ? (fresh ? "focus" : "done") : r.closing ? "violet" : "idle",
            lift: hit,
            dim: s.noTable,
          };
        })}
      />
    </>
  );
}

export default scene(
  { ko: "주소 하나 뒤에 서버 여럿", en: "Many servers behind one address" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "crowd" ? <Crowd s={s} v={v} ko={ko} /> : <Table s={s} v={v} ko={ko} />,
);
