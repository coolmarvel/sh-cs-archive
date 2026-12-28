"use client";

// 견주는 정렬의 아래 한계 (DSA-005). 파랑이 물음, 초록이 답, 회색이 남은 차례다. 왼쪽이 예, 오른쪽이 아니오다.
import {
  Block,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LEAVES,
  SPOTS,
  VALUES,
  describe,
  ordersOf,
  questionsFor,
  scenarios,
  type BoundState,
  type Spot,
} from "./frames";

type TreeState = Extract<BoundState, { view: "tree" }>;
type TableState = Extract<BoundState, { view: "table" }>;

function drawTree(s: TreeState, v: StageView, ko: boolean) {
  const step = v.pick(142, 63);
  const rowStep = v.pick(112, 92);
  const top = v.cy - rowStep * 1.5 + v.pick(14, 10);
  const leafX = (leaf: string) => v.cx + (LEAVES.indexOf(leaf) - 2.5) * step;
  /** 마디의 자리: 아래 잎들의 가운데 */
  const at = (spot: Spot) => ({
    x: (leafX(spot.leaves[0]) + leafX(spot.leaves[spot.leaves.length - 1])) / 2,
    // 물음으로 다 갈리기 전의 차례들은 맨 아래에 한 줄로 있다
    y: top + (spot.leaf && spot.depth > s.asked ? 3 : spot.depth) * rowStep,
  });
  const w = v.pick(116, 57);
  const h = v.pick(52, 38);
  const seen = (spot: Spot) => spot.leaf || spot.depth < s.asked;
  const on = (spot: Spot) => s.path === null || s.path.startsWith(spot.path);
  const tone = (spot: Spot): Tone => {
    if (!spot.leaf) return s.path === spot.path ? "focus" : "active";
    return s.leaves.includes(spot.text) && (s.path === null ? s.asked > 0 : s.path === spot.path)
      ? "done"
      : "idle";
  };
  const values = (["A", "B", "C"] as const).map((n) => `${n} = ${VALUES[n]}`).join(", ");
  return (
    <>
      {SPOTS.filter((spot) => spot.path && spot.depth <= s.asked).map((spot) => {
        const parent = at(SPOTS.find((p) => p.path === spot.path.slice(0, -1))!);
        const here = at(spot);
        const yes = spot.path.endsWith("Y");
        const from = { x: parent.x + (yes ? -1 : 1) * w * 0.3, y: parent.y + h / 2 + 3 };
        const to = { x: here.x, y: here.y - h / 2 - v.pick(12, 9) };
        return (
          <Wire
            key={`w${spot.path}`}
            from={from}
            bend={[
              { x: from.x, y: (from.y + to.y) / 2 },
              { x: to.x, y: (from.y + to.y) / 2 },
            ]}
            to={to}
            tone={s.path !== null && on(spot) ? "focus" : "idle"}
            active={s.path !== null && on(spot)}
            dim={!on(spot)}
          />
        );
      })}
      {SPOTS.filter((spot) => !spot.leaf && spot.depth === s.asked && s.asked > 0).map((spot) => (
        <Block
          key={`left${spot.path}`}
          x={at(spot).x}
          y={at(spot).y}
          w={w}
          h={h}
          depth={0}
          size={v.pick(19, 13)}
          label={ko ? `${spot.leaves.length}가지` : `${spot.leaves.length} left`}
          tone="ghost"
        />
      ))}
      {SPOTS.filter(seen).map((spot) => {
        const p = at(spot);
        const near = spot.leaf
          ? s.path === null || spot.path.startsWith(s.path)
          : on(spot) || spot.path.startsWith(s.path ?? "");
        return (
          <Block
            key={spot.path || "root"}
            x={p.x}
            y={p.y}
            w={spot.leaf ? v.pick(104, 54) : w}
            h={h}
            depth={v.pick(7, 4)}
            size={v.pick(21, spot.leaf ? 15 : 14)}
            label={spot.leaf ? spot.text.split("").join(" ") : spot.text}
            tone={tone(spot)}
            dim={!near}
          />
        );
      })}
      {s.asked > 0 ? (
        <Say
          key="yes"
          x={at(SPOTS[0]).x - v.pick(150, 72)}
          y={top + v.pick(2, 4)}
          size={v.pick(20, 13)}
          text={ko ? "예는 왼쪽" : "yes: left"}
          dim
        />
      ) : null}
      {s.asked > 0 ? (
        <Say
          key="no"
          x={at(SPOTS[0]).x + v.pick(166, 80)}
          y={top + v.pick(2, 4)}
          size={v.pick(20, 13)}
          text={ko ? "아니오는 오른쪽" : "no: right"}
          dim
        />
      ) : null}
      {s.path !== null ? (
        <Say
          key="values"
          x={v.cx}
          y={top - h / 2 - v.pick(34, 32)}
          size={v.pick(22, 15)}
          text={values}
          mono
          tone="focus"
        />
      ) : null}
    </>
  );
}

function drawTable(s: TableState, v: StageView, ko: boolean) {
  const all = [2, 3, 4, 8];
  const cols = [v.cx - v.pick(250, 128), v.cx, v.cx + v.pick(250, 128)];
  const w = v.pick(210, 112);
  const h = v.pick(60, 48);
  const rowStep = v.pick(92, 78);
  const top = v.cy - rowStep * 1.5 + v.pick(28, 22);
  const heads = ko ? ["카드", "가능한 차례", "물음 적어도"] : ["cards", "orders", "questions"];
  return (
    <>
      {heads.map((text, i) => (
        <Say
          key={`head${i}`}
          x={cols[i]}
          y={top - h / 2 - v.pick(36, 30)}
          size={v.pick(21, 14)}
          text={text}
          dim
        />
      ))}
      {all.map((_, k) => (
        <Shelf
          key={`shelf${k}`}
          x={v.cx}
          y={top + k * rowStep + h / 2 + 8}
          w={cols[2] - cols[0] + w + v.pick(24, 8)}
        />
      ))}
      {s.rows.flatMap((n, k) => {
        const y = top + k * rowStep;
        const fresh = k === s.rows.length - 1;
        const cells = [String(n), ordersOf(n).toLocaleString("en-US"), String(questionsFor(n))];
        const tones: Tone[] = ["idle", fresh ? "focus" : "idle", fresh ? "active" : "idle"];
        return cells.map((label, i) => (
          <Block
            key={`${n}-${i}`}
            x={cols[i]}
            y={y}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(25, 17)}
            mono
            label={label}
            tone={tones[i]}
          />
        ));
      })}
    </>
  );
}

export function SortingLowerBoundScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "몇 번을 물어야 차례를 알 수 있나" : "How many questions reveal the order"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "tree" ? drawTree(s, v, ko) : drawTable(s, v, ko))}
    </ScenePlayer>
  );
}
