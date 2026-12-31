"use client";

// 장비가 쓰러지면 (NET-022): 파랑은 지나가는 조각, 초록은 표나 셈이 맞아 이어진 연결, 보라는 베낀 줄, 빨강은 쓰러진 장비와 거절, 주황은 아직 베끼지 못한 줄이다.
import {
  Block,
  Board,
  Cross,
  Device,
  Wire,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { SERVERS, VIP, type ServerId } from "../one-address-many-servers/frames";
import { BOXES, describe, scenarios, type BoxId } from "./frames";

export default scene(
  { ko: "분산 장비가 쓰러지면", en: "When the balancer goes down" },
  { scenarios, describe },
  (s, v, ko) => {
    const top = v.pick(148, 52);
    const low = v.pick(376, 186);
    const mid = (top + low) / 2;
    const boxX = v.pick(300, 152);
    const farX = v.pick(610, 358);
    const at: Record<"r" | BoxId | ServerId, Point> = {
      r: { x: v.pick(88, 36), y: mid },
      lb1: { x: boxX, y: top },
      lb2: { x: boxX, y: low },
      s1: { x: farX, y: v.pick(114, 40) },
      s2: { x: farX, y: mid },
      s3: { x: farX, y: v.pick(410, 198) },
    };
    const size = v.pick(80, 42);
    const text = v.pick(18, 14.4);
    /** 지금 주소를 갖고 일하는 장비. 쉬는 예비와 쓰러진 장비는 서버로 가는 선이 없다 */
    const works = (id: BoxId) => (id === "lb1" ? !s.down : s.both || s.down);
    const toneOf = (to: ServerId | null): Tone =>
      to === null ? "danger" : s.down ? "done" : "active";
    const boxTone = (id: BoxId): Tone => {
      const mine = s.moving.filter((m) => m.box === id);
      if (!mine.length) return "idle";
      return toneOf(mine.find((m) => m.to !== null)?.to ?? null);
    };
    const lost = s.moving.filter((m) => m.to === null).length;
    const half = { x: (at.r.x + at.lb2.x) / 2, y: (at.r.y + at.lb2.y) / 2 };
    const chip = { h: v.pick(34, 24), size: v.pick(16, 12) };
    /** 서버로 가는 선은 장비의 옆에서 떠난다 */
    const door = (id: BoxId): Point => ({ x: boxX + size * 0.5, y: at[id].y });
    return (
      <>
        {BOXES.map((id) => (
          <Wire
            key={`r-${id}`}
            from={at.r}
            to={at[id]}
            tone={boxTone(id)}
            active={s.moving.some((m) => m.box === id)}
            broken={s.down && id === "lb1"}
          />
        ))}
        {BOXES.filter(works).flatMap((id) =>
          SERVERS.map((to) => (
            <Wire
              key={`${id}-${to}`}
              from={door(id)}
              to={at[to]}
              tone={toneOf(to)}
              active={s.moving.some((m) => m.box === id && m.to === to)}
            />
          )),
        )}
        {s.copies ? (
          <Wire
            key="copy"
            from={{ x: boxX, y: top + v.pick(106, 62) }}
            to={{ x: boxX, y: low - v.pick(50, 28) }}
            tone="violet"
            active
            arrow
          />
        ) : null}
        <Device
          key="r"
          kind="router"
          {...at.r}
          size={size}
          label={ko ? "라우터" : "router"}
          labelSize={text}
          tone="idle"
        />
        {BOXES.map((id) => (
          <Device
            key={id}
            kind="balancer"
            {...at[id]}
            size={size}
            label={works(id) || s.down ? id : ko ? `${id} (예비)` : `${id} (spare)`}
            labelSize={text}
            sub={works(id) ? VIP : undefined}
            tone={s.down && id === "lb1" ? "danger" : boxTone(id)}
            dim={s.down && id === "lb1"}
          />
        ))}
        {SERVERS.map((id) => (
          <Device
            key={id}
            kind="server"
            {...at[id]}
            size={v.pick(66, 38)}
            label={id}
            labelSize={text}
            tone={s.moving.some((m) => m.to === id) ? toneOf(id) : "idle"}
          />
        ))}
        {s.down ? (
          <Cross key="down" x={boxX + size * 0.5} y={top - size * 0.42} r={v.pick(15, 10)} />
        ) : null}
        {s.moving
          .filter((m) => m.to !== null)
          .map((m) => {
            const goal = { x: farX - v.pick(84, 50), y: at[m.to!].y };
            return (
              <Block
                key={`go-${m.port}-${m.box}`}
                {...goal}
                {...chip}
                w={v.pick(76, 48)}
                label={String(m.port)}
                tone={toneOf(m.to)}
                from={at.r}
                via={[at[m.box], goal]}
              />
            );
          })}
        {lost ? (
          <Block
            key="refused"
            {...half}
            {...chip}
            w={v.pick(88, 58)}
            label={ko ? `RST ${lost}개` : `RST x${lost}`}
            mono={false}
            tone="danger"
            from={at.lb2}
          />
        ) : null}
        {BOXES.map((id) => (
          <Board
            key={`table-${id}`}
            x={v.pick(810, id === "lb1" ? 104 : 296)}
            y={v.pick(id === "lb1" ? 150 : 390, 354)}
            size={v.pick(16, 12.5)}
            slots={4}
            title={
              s.sums ? (ko ? `${id} 의 셈` : `${id}'s sums`) : ko ? `${id} 의 표` : `${id}'s table`
            }
            cols={[
              { label: ko ? "보낸 포트" : "from port", w: v.pick(108, 96) },
              { label: ko ? "서버" : "server", w: v.pick(84, 72) },
            ]}
            rows={s.tables[id].map((r) => {
              const m = s.moving.find((x) => x.port === r.port && x.box === id);
              const copied = s.copies && id === "lb2";
              return {
                key: String(r.port),
                cells: [String(r.port), r.server],
                tone:
                  s.fresh === r.port && !s.down
                    ? "focus"
                    : m
                      ? toneOf(m.to)
                      : copied
                        ? "violet"
                        : "idle",
                lift: m !== undefined,
                dim: s.down && id === "lb1",
              };
            })}
          />
        ))}
      </>
    );
  },
);
