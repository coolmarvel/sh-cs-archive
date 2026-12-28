"use client";

// 여러 곳에서 한꺼번에 (DSA-001). 파랑이 약국, 주황이 방금 번졌거나 작아진 칸, 초록이 거리를 적은 칸이다. 구역을 볼 때는 약국마다 색이 다르다.
import { Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import type { Cell } from "../bfs-on-a-grid/grid";
import { gridActors } from "../bfs-on-a-grid/grid-actors";
import { ALL, SHOPS, TIED, TOWN, best, describe, scenarios, type TownState } from "./frames";

const ZONE_TONE: readonly Tone[] = ["teal", "violet", "focus"];

function draw(s: TownState, v: StageView, ko: boolean) {
  const dy = v.pick(56, 50);
  const y = v.cy - v.pick(26, 22);
  const shop = (x: Cell) => SHOPS.indexOf(x);
  const known = (x: Cell) => (s.view === "each" ? s.rounds > 0 : ALL.dist.get(x)! <= s.reach);
  const steps = (x: Cell) => (s.view === "each" ? best(s.rounds, x) : ALL.dist.get(x)!);
  const fresh = (x: Cell) =>
    s.view === "each"
      ? s.rounds === 1 || best(s.rounds, x) < best(s.rounds - 1, x)
      : ALL.dist.get(x) === s.reach;
  const tone = (x: Cell): Tone => {
    if (s.view === "zones") return known(x) ? ZONE_TONE[SHOPS.indexOf(ALL.owner.get(x)!)] : "idle";
    if (shop(x) >= 0) return "active";
    if (!known(x)) return "idle";
    return fresh(x) ? "focus" : "done";
  };
  return (
    <>
      {gridActors(v, TOWN, {
        x: v.cx,
        y,
        dx: v.pick(78, 34),
        dy,
        w: v.pick(69, 30),
        h: v.pick(48, 44),
        size: v.pick(22, 15),
        tone,
        label: (x) => (known(x) ? String(steps(x)) : undefined),
        lift: (x) => (s.ties ? TIED.includes(x) : shop(x) >= 0),
      })}
      <Pill
        key="looked"
        x={v.cx}
        y={y + (TOWN.rows * dy) / 2 + v.pick(38, 30)}
        size={v.pick(20, 14)}
        text={ko ? `들른 칸 ${s.looked}` : `cells visited: ${s.looked}`}
        tone={s.view === "each" ? (s.rounds > 1 ? "danger" : "idle") : "done"}
      />
    </>
  );
}

export function BfsManyStartsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가장 가까운 약국까지 몇 걸음" : "Steps to the nearest pharmacy"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
