"use client";

// 늘어나는 배열 (DSA-010). 첫 시나리오는 위의 옛 배열에서 아래의 새 배열로 옮기는 일이고, 점선 칸은 빈 칸이다.
// 나머지 둘은 기둥 그래프다. 가로는 몇 번째 넣기, 기둥의 높이와 위의 수는 그때 옮긴 개수다.
import { Block, Card, Pill, Say, ScenePlayer, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  COLUMNS,
  FAR,
  averageText,
  copiesPerAdd,
  describe,
  scenarios,
  total,
  type CostState,
  type DynamicState,
  type GrowState,
} from "./frames";

function drawGrow(s: GrowState, v: StageView, ko: boolean) {
  const gap = v.pick(94, 45);
  const cell = { w: gap - 6, h: v.pick(80, 50) };
  const rows = { old: v.pick(170, 138), fresh: v.pick(376, 300) };
  const x = (i: number) => spread(v.cx, 8, gap, i);
  const nameX = v.pick(x(0) - cell.w / 2, x(0) - cell.w / 2);
  const array = (name: "old" | "fresh", cells: readonly (string | null)[]) => (
    <>
      <Say
        key={`name${name}`}
        x={nameX}
        y={rows[name] - cell.h / 2 - v.pick(34, 24)}
        anchor="start"
        size={v.pick(20, 14)}
        text={
          name === "old"
            ? ko
              ? "옛 배열, 4칸"
              : "old array, 4 cells"
            : ko
              ? "새 배열, 8칸"
              : "new array, 8 cells"
        }
      />
      {cells.map((_, i) => (
        <Block key={`${name}slot${i}`} x={x(i)} y={rows[name]} {...cell} depth={0} tone="ghost" />
      ))}
    </>
  );
  const items = s.fresh?.some(Boolean) ? s.fresh : null;
  return (
    <>
      {s.old ? array("old", s.old) : null}
      {s.fresh ? array("fresh", s.fresh) : null}
      {s.old?.map((c, i) => (
        <Block
          key={`old${c}`}
          x={x(i)}
          y={rows.old}
          {...cell}
          depth={v.pick(10, 6)}
          size={v.pick(28, 18)}
          label={c ?? ""}
          tone={s.full ? "danger" : "idle"}
          dim={s.copied > 0}
        />
      ))}
      {items?.map((c, i) =>
        c ? (
          <Block
            key={`new${c}`}
            x={x(i)}
            y={rows.fresh}
            {...cell}
            depth={v.pick(10, 6)}
            size={v.pick(28, 18)}
            label={c}
            from={s.old && i < 4 ? { x: x(i), y: rows.old } : { x: x(i), y: rows.fresh - 60 }}
            after={i * 0.2}
            tone={s.full ? "danger" : s.old ? "focus" : i === 4 ? "active" : "done"}
          />
        ) : null,
      )}
      {s.waiting ? (
        <Block
          key="waiting"
          x={x(6)}
          y={rows.old}
          {...cell}
          size={v.pick(28, 18)}
          label={s.waiting}
          tone="violet"
        />
      ) : null}
      <Pill
        key="copied"
        x={v.pick(x(6), x(6) - 12)}
        y={rows.fresh - cell.h / 2 - v.pick(38, 26)}
        text={ko ? `옮긴 것 ${s.copied}개` : `${s.copied} copied`}
        size={v.pick(20, 14)}
        tone={s.copied ? "focus" : "idle"}
      />
    </>
  );
}

function drawCost(s: CostState, v: StageView, ko: boolean) {
  const gap = v.pick(88, 41);
  const w = v.pick(62, 30);
  const floor = v.pick(436, 366);
  const unit = v.pick(29, 21);
  const x = (i: number) => spread(v.cx, COLUMNS, gap, i);
  const sum = total(s.costs);
  const newest = s.costs.length - 1;
  const far = (p: "double" | "one") => total(copiesPerAdd(FAR, p)).toLocaleString("en-US");
  return (
    <>
      {Array.from({ length: COLUMNS }, (_, i) => (
        <Say
          key={`no${i}`}
          x={x(i)}
          y={floor + v.pick(30, 22)}
          size={v.pick(18, 13)}
          mono
          text={String(i + 1)}
          dim={i !== newest}
        />
      ))}
      {s.costs.map((c, i) => {
        const h = Math.max(v.pick(8, 6), c * unit);
        return (
          <Block
            key={`bar${i}`}
            x={x(i)}
            y={floor - h / 2}
            w={w}
            h={h}
            depth={v.pick(10, 6)}
            tone={c === 0 ? "idle" : s.policy === "double" ? "active" : "danger"}
          />
        );
      })}
      {s.costs.map((c, i) => (
        <Say
          key={`copies${i}`}
          x={x(i)}
          y={floor - Math.max(v.pick(8, 6), c * unit) - v.pick(28, 20)}
          size={v.pick(20, 14)}
          mono
          text={String(c)}
          tone={c === 0 ? undefined : s.policy === "double" ? "active" : "danger"}
          dim={c === 0}
        />
      ))}
      {s.compare ? (
        <Card
          key="far"
          x={v.pick(290, 146)}
          y={v.pick(112, 82)}
          w={v.pick(400, 250)}
          size={v.pick(20, 14)}
          title={
            ko
              ? `${FAR.toLocaleString("en-US")}번 넣으며 옮긴 것`
              : `copied in ${FAR.toLocaleString("en-US")} rounds`
          }
          rows={[
            { name: ko ? "한 칸씩" : "one at a time", value: far("one"), tone: "danger" },
            { name: ko ? "두 배로" : "doubling", value: far("double"), tone: "active" },
          ]}
        />
      ) : (
        <Pill
          key="sum"
          x={v.pick(250, 120)}
          y={v.pick(92, 62)}
          text={
            s.average
              ? ko
                ? `${sum}개 / ${s.costs.length}번 = ${averageText(sum, s.costs.length)}`
                : `${sum} / ${s.costs.length} = ${averageText(sum, s.costs.length)}`
              : ko
                ? `옮긴 것 모두 ${sum}개`
                : `${sum} copied in all`
          }
          size={v.pick(24, 16)}
          tone={s.average ? "done" : "focus"}
        />
      )}
    </>
  );
}

const draw = (s: DynamicState, v: StageView, ko: boolean) =>
  s.kind === "grow" ? drawGrow(s, v, ko) : drawCost(s, v, ko);

export function DynamicArrayScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가득 차면 옮기는 배열" : "An array that moves when it is full"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
