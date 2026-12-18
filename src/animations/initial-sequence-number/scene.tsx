"use client";

// 시작 번호 ISN (NET-001): 긴 번호 줄 하나. 새 연결이 받는 범위가 줄 위에 창처럼 서고, 위에서 조각이 떨어진다.
import { Block, Cross, Device, Pill, Pointer, ScenePlayer, Shelf, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function InitialSequenceNumberScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const comma = (n: number) => n.toLocaleString("en-US");
  return (
    <ScenePlayer
      title={ko ? "시작 번호가 어디냐에 달렸다" : "It depends on where the numbers start"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        // 줄의 왼쪽 끝이 0, 오른쪽 끝이 2천만쯤이다. 받는 범위는 실제보다 크게 그린다
        const at = (seq: number) => v.pick(128, 42) + (seq / 1_000_000) * v.pick(36, 13.6);
        const shelf = v.pick(394, 324);
        const zone = v.pick({ w: 236, h: 150 }, { w: 132, h: 98 });
        const box = v.pick({ w: 148, h: 70 }, { w: 92, h: 46 });
        const inner = v.pick(106, 56);
        const p = s.piece;
        const attacker = s.attack;
        const source = { x: v.cx - (s.clock ? v.pick(0, 56) : 0), y: v.pick(120, 70) };
        const ground = shelf - 5 - box.h / 2;
        const hover = { x: source.x + (attacker ? v.pick(54, 34) : 0), y: v.pick(124, 76) };
        const spot = p ? { x: at(p.seq) + inner, y: ground } : hover;
        const bad = p?.landed && p.accepted;
        return (
          <>
            {attacker ? (
              <Device
                key="attacker"
                kind="person"
                x={source.x - v.pick(86, 54)}
                y={source.y}
                size={v.pick(92, 58)}
                tone="danger"
                label={ko ? "공격자" : "Attacker"}
                labelSize={v.pick(18, 13)}
              />
            ) : (
              <Device
                key="network"
                kind="cloud"
                x={source.x}
                y={source.y}
                size={v.pick(220, 136)}
                tone="idle"
              />
            )}
            {s.clock ? (
              <Block
                key="clock"
                x={v.pick(756, 322)}
                y={source.y + v.pick(4, 6)}
                w={v.pick(196, 118)}
                h={v.pick(78, 48)}
                depth={v.pick(13, 8)}
                tone="active"
                label={comma(s.clock.number)}
                sub={
                  s.clock.seconds
                    ? ko
                      ? `번호 시계, ${s.clock.seconds}초 뒤`
                      : `after ${s.clock.seconds} s`
                    : ko
                      ? "번호 시계"
                      : "number clock"
                }
                size={v.pick(25, 15)}
              />
            ) : null}
            <Shelf key="line" x={v.cx} y={shelf} w={v.pick(840, 368)} />
            {s.isn === null ? null : (
              <Zone
                key="window"
                x={at(s.isn) + inner}
                y={shelf - 5 - zone.h / 2}
                w={zone.w}
                h={zone.h}
                on
                tone={s.kind === "old" ? "idle" : "active"}
                label={
                  s.kind === "old"
                    ? ko
                      ? "첫 연결이 받는 범위"
                      : "the first one accepts"
                    : ko
                      ? "새 연결이 받는 범위"
                      : "the new one accepts"
                }
                size={v.pick(17, 12)}
              />
            )}
            {s.isn === null ? null : (
              <Pointer
                key="isn"
                x={at(s.isn)}
                y={shelf + 12}
                label={comma(s.isn)}
                tone={s.kind === "old" ? "idle" : "active"}
                size={v.pick(20, 13.5)}
              />
            )}
            {s.seen === null ? null : (
              <Pointer
                key="seen"
                x={at(s.seen)}
                y={shelf + 12}
                label={comma(s.seen)}
                tone="danger"
                size={v.pick(20, 13.5)}
              />
            )}
            {p ? (
              <Block
                key="piece"
                x={p.landed ? spot.x : hover.x}
                y={p.landed ? spot.y : hover.y}
                w={box.w}
                h={box.h}
                depth={v.pick(13, 8)}
                tone={p.landed ? (p.accepted ? "danger" : "idle") : attacker ? "danger" : "violet"}
                label={comma(p.seq)}
                sub={attacker ? (ko ? "꾸민 조각" : "forged") : ko ? "늦은 조각" : "late piece"}
                size={v.pick(24, 15)}
                lift={!p.landed}
                via={p.landed ? [hover, { x: spot.x, y: hover.y }, spot] : undefined}
              />
            ) : null}
            {p?.landed ? (
              <Pill
                key="verdict"
                x={spot.x}
                y={shelf - 5 - zone.h - v.pick(30, 20)}
                text={
                  bad ? (ko ? "받아들임" : "accepted") : ko ? "범위 밖, 버림" : "outside, dropped"
                }
                tone={bad ? "danger" : "done"}
                size={v.pick(19, 13)}
                after={2}
              />
            ) : null}
            {p?.landed && !p.accepted ? (
              <Cross
                key="dropped"
                x={spot.x + box.w / 2}
                y={ground - box.h / 2}
                r={v.pick(17, 12)}
                after={2}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
