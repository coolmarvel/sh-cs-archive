"use client";

// 대표 게이트웨이가 모르는 것 (NET-021): 초록 라우터가 대표다. 주황은 PC 의 패킷, 보라는 라우터끼리의 알림, 빨강은 끊긴 선과 버려지는 것이다.
import { Board, scene, type StageView } from "@/components/stage";
import { PRIORITY } from "../shared-gateway-address/frames";
import { Lan } from "../shared-gateway-address/lan";
import { describe, priority, scenarios, type BlindState, type Router } from "./frames";

const NET = "10.1.0.0/24";

function draw(s: BlindState, v: StageView, ko: boolean) {
  const note = (r: Router) => {
    const role = s.active.includes(r) ? (ko ? "대표" : "active") : ko ? "예비" : "backup";
    return `${role} ${priority(s, r)}`;
  };
  const size = v.pick(17, 12.5);
  const routers: readonly Router[] = ["R1", "R2"];
  return (
    <>
      <Lan
        key="lan"
        v={v}
        ko={ko}
        notes={{ R1: note("R1"), R2: note("R2") }}
        active={s.active}
        cut={s.cut}
        split={s.split}
        packet={s.packet}
        reply={s.reply ? { by: s.reply } : null}
        word={
          s.word
            ? {
                from: s.word.from,
                text: `${ko ? "알림" : "alive"} ${priority(s, s.word.from)}`,
                tone: s.word.blocked ? "danger" : "violet",
                blocked: s.word.blocked,
              }
            : null
        }
        wait={
          s.wait
            ? {
                who: "R2",
                text: ko ? `R2 가 기다린 시간 ${s.wait.gone}초` : `R2 has waited ${s.wait.gone} s`,
                value: s.wait.gone / s.wait.limit,
              }
            : null
        }
      />
      {s.split ? (
        <Board
          key="outside"
          x={v.cx}
          y={v.pick(452, 344)}
          size={size}
          title={ko ? "바깥의 라우터가 아는 길" : "What the outside router knows"}
          cols={[
            { label: ko ? "목적지" : "destination", w: v.pick(200, 140) },
            { label: ko ? "가는 길" : "path", w: v.pick(160, 120) },
          ]}
          rows={[
            {
              key: NET,
              cells: [NET, ko ? "R1 쪽" : "through R1"],
              tone: s.reply ? "danger" : "idle",
              lift: Boolean(s.reply),
            },
          ]}
        />
      ) : (
        <Board
          key="priority"
          x={v.cx}
          y={v.pick(450, 344)}
          size={size}
          cols={[
            { label: ko ? "라우터" : "router", w: v.pick(120, 72) },
            { label: ko ? "처음 우선값" : "starts at", w: v.pick(150, 92) },
            { label: ko ? "끊기면 깎는 값" : "drop if cut", w: v.pick(170, 104) },
            { label: ko ? "지금 우선값" : "now", w: v.pick(150, 92) },
          ]}
          rows={routers.map((r) => ({
            key: r,
            cells: [
              r,
              String(PRIORITY[r]),
              r === "R1" && s.cost ? String(s.cost) : ko ? "없음" : "none",
              String(priority(s, r)),
            ],
            tone: s.active.includes(r) ? ("done" as const) : ("idle" as const),
            lift: r === "R1" && s.cut === "uplink" && s.cost > 0,
          }))}
        />
      )}
    </>
  );
}

export default scene(
  { ko: "대표 게이트웨이가 모르는 것", en: "What the active gateway cannot see" },
  { scenarios, describe },
  draw,
);
