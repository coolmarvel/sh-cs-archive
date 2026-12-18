"use client";

// 순서 번호와 확인 응답 (NET-003): 번호 붙은 자리 여섯이 주인공이다. 바이트는 위 길로 와서 제자리에 내려앉고,
// ACK 는 빈자리에서 나와 보낸 쪽으로 돌아간다. 화살표가 다음에 기다리는 번호다.
import {
  Block,
  Device,
  Pointer,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  spread,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { WORD, describe, scenarios } from "./frames";

export function SequenceAndAckScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "빈자리가 있으면 ACK 는 멈춘다" : "A gap holds the ACK back"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const pitch = v.pick(124, 62);
        const cell = v.pick({ w: 100, h: 96 }, { w: 50, h: 60 });
        const row = v.pick(268, 202);
        const lane = v.pick(98, 62);
        const pc = { x: v.pick(112, 50), y: lane };
        const slot = (seq: number): Point => ({ x: spread(v.cx, 6, pitch, seq - 1), y: row });
        const gate = { x: pc.x + v.pick(66, 36), y: lane };
        const ackAt = { x: pc.x + v.pick(150, 92), y: lane };
        const over = (p: Point) => ({ x: p.x, y: lane });
        const stuck = s.held.length > 0;
        const here = [...WORD].map((_, i) => i + 1).filter((n) => n < s.next || s.held.includes(n));
        return (
          <>
            <Wire
              key="lane"
              from={gate}
              to={{ x: slot(6).x + v.pick(20, 14), y: lane }}
              active={s.arrived !== null}
            />
            <Device
              key="pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={v.pick(104, 62)}
              label={ko ? "보낸 쪽" : "Sender"}
              labelSize={v.pick(18, 14)}
              tone="active"
            />
            <Shelf key="shelf" x={v.cx} y={row + cell.h / 2 + 7} w={pitch * 6 - v.pick(10, 4)} />
            {[1, 2, 3, 4, 5, 6].map((n) =>
              here.includes(n) ? null : (
                <Block
                  key={`slot-${n}`}
                  x={slot(n).x}
                  y={slot(n).y}
                  w={cell.w}
                  h={cell.h - 4}
                  tone="ghost"
                  label={String(n)}
                  size={v.pick(28, 20)}
                  lift={s.spare && n === 6}
                />
              ),
            )}
            {here.map((n) => {
              const at = slot(n);
              const held = s.held.includes(n);
              return (
                <Block
                  key={`byte-${n}`}
                  x={at.x}
                  y={at.y}
                  w={cell.w}
                  h={cell.h}
                  depth={v.pick(13, 8)}
                  tone={held ? "violet" : "done"}
                  label={WORD[n - 1]}
                  sub={ko ? `${n}번` : `no. ${n}`}
                  size={v.pick(38, 24)}
                  lift={s.arrived === n}
                  from={gate}
                  via={s.arrived === n ? [gate, over(at), at] : undefined}
                />
              );
            })}
            <Pointer
              key="next"
              x={slot(s.next).x}
              y={row + cell.h / 2 + v.pick(22, 20)}
              label={ko ? "다음" : "next"}
              mono={false}
              tone={stuck ? "danger" : "focus"}
              size={v.pick(20, 14)}
              after={s.arrived ? 1 : 0}
            />
            {s.ack ? (
              <Block
                key={`ack-${s.ack.n}`}
                x={ackAt.x}
                y={ackAt.y}
                w={v.pick(124, 74)}
                h={v.pick(54, 36)}
                tone={s.ack.again ? "danger" : "focus"}
                label={`ACK ${s.ack.value}`}
                size={v.pick(24, 16)}
                lift
                from={over(slot(s.next))}
                after={1.6}
              />
            ) : null}
            <Say
              key="app-name"
              x={v.pick(v.cx - 150, 24)}
              y={v.pick(452, 376)}
              text={ko ? "앱이 읽은 글자" : "The app has read"}
              size={v.pick(20, 15)}
              anchor={v.pick("end", "start")}
            />
            <Block
              key="app"
              x={v.pick(v.cx + 46, 262)}
              y={v.pick(452, 376)}
              w={v.pick(340, 200)}
              h={v.pick(72, 50)}
              tone={s.app === WORD ? "done" : "dark"}
              label={s.app || undefined}
              size={v.pick(40, 28)}
              lift={s.app === WORD}
              after={s.arrived === 3 ? 1.6 : 1}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
