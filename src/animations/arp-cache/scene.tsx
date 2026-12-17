"use client";

// ARP 캐시 한 줄의 삶 (NET-005): 네 칸을 시계 방향으로 도는 말판. 말이 캐시의 한 줄이고 가운데 시계가 흐른 시간이다.
import {
  Block,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { NEIGHBOR, describe, scenarios, type NudEvent, type NudState } from "./frames";

type Corner = "fresh" | "stale" | "delay" | "probe";
const CORNERS: readonly Corner[] = ["fresh", "stale", "delay", "probe"];
/** 상태마다 서는 칸. 아직 답이 없는 줄과 쓸 수 있는 줄이 첫 칸을, 묻는 중과 실패가 마지막 칸을 함께 쓴다 */
const HOME: Record<NudState, Corner> = {
  INCOMPLETE: "fresh",
  REACHABLE: "fresh",
  STALE: "stale",
  DELAY: "delay",
  PROBE: "probe",
  FAILED: "probe",
};
const TONE: Record<NudState, Tone> = {
  INCOMPLETE: "idle",
  REACHABLE: "done",
  STALE: "focus",
  DELAY: "violet",
  PROBE: "active",
  FAILED: "danger",
};

export function ArpCacheScene() {
  const ko = useLocale() === "ko";
  const why: Record<NudEvent, string> = ko
    ? {
        answer: "답이 옴",
        progress: "TCP ACK",
        timeout: "시간이 끝남",
        send: "보낼 것이 생김",
        "no news": "5초 동안 조용함",
        "unicast lost": "세 번 답 없음",
        "broadcast lost": "세 번 답 없음",
      }
    : {
        answer: "answer",
        progress: "TCP ACK",
        timeout: "time is up",
        send: "data to send",
        "no news": "5 s of silence",
        "unicast lost": "3 x no answer",
        "broadcast lost": "3 x no answer",
      };
  return (
    <ScenePlayer
      title={ko ? "ARP 캐시 한 줄의 상태" : "The states of one ARP cache line"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const at: Record<Corner, Point> = {
          fresh: v.pick({ x: 208, y: 136 }, { x: 94, y: 92 }),
          stale: v.pick({ x: 752, y: 136 }, { x: 306, y: 92 }),
          delay: v.pick({ x: 752, y: 408 }, { x: 306, y: 368 }),
          probe: v.pick({ x: 208, y: 408 }, { x: 94, y: 368 }),
        };
        const w = v.pick(292, 160);
        const h = v.pick(160, 124);
        const here = HOME[s.nud];
        const name: Record<Corner, NudState> = {
          fresh: s.nud === "INCOMPLETE" ? "INCOMPLETE" : "REACHABLE",
          stale: "STALE",
          delay: "DELAY",
          probe: s.nud === "FAILED" ? "FAILED" : "PROBE",
        };
        const tone = TONE[s.nud];
        // 방금 지나온 길: 앞 칸에서 지금 칸으로
        const arrows: { to: Corner; from: Point; end: Point }[] = [
          {
            to: "stale",
            from: { x: at.fresh.x + w / 2, y: at.fresh.y },
            end: { x: at.stale.x - w / 2 - 3, y: at.stale.y },
          },
          {
            to: "delay",
            from: { x: at.stale.x, y: at.stale.y + h / 2 },
            end: { x: at.delay.x, y: at.delay.y - h / 2 - 3 },
          },
          {
            to: "probe",
            from: { x: at.delay.x - w / 2, y: at.delay.y },
            end: { x: at.probe.x + w / 2 + 3, y: at.probe.y },
          },
          {
            to: "fresh",
            from: { x: at.probe.x, y: at.probe.y - h / 2 },
            end: { x: at.fresh.x, y: at.fresh.y + h / 2 + 3 },
          },
        ];
        const walked = (to: Corner) =>
          to === here &&
          (s.event === "timeout" ||
            s.event === "send" ||
            s.event === "no news" ||
            (s.event === "answer" && s.seconds > 1));
        return (
          <>
            {arrows.map((a) => (
              <Wire
                key={`to-${a.to}`}
                from={a.from}
                to={a.end}
                arrow
                tone={tone}
                active={walked(a.to)}
              />
            ))}
            {CORNERS.map((c) => (
              <Zone
                key={c}
                x={at[c].x}
                y={at[c].y}
                w={w}
                h={h}
                label={name[c]}
                size={v.pick(22, 15)}
                tone={TONE[name[c]]}
                on={c === here}
              />
            ))}
            <Device
              key="clock"
              kind="clock"
              minutes={s.seconds}
              x={v.cx}
              y={v.pick(218, 204)}
              size={v.pick(124, 66)}
              tone="active"
              label={ko ? `${s.seconds}초` : `${s.seconds} s`}
              labelSize={v.pick(24, 15)}
            />
            {s.event ? (
              <Pill
                key="why"
                x={v.cx}
                y={v.pick(344, 276)}
                text={why[s.event]}
                tone={tone}
                size={v.pick(19, 13)}
              />
            ) : null}
            <Block
              key="line"
              x={at[here].x}
              y={at[here].y + v.pick(24, 14)}
              w={v.pick(222, 138)}
              h={v.pick(78, 58)}
              depth={v.pick(14, 8)}
              tone={tone}
              label={NEIGHBOR.ip}
              sub={s.mac ?? "?"}
              size={v.pick(27, 18)}
              lift
              dim={s.nud === "FAILED"}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
