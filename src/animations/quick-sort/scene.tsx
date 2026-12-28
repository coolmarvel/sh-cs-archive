"use client";

// 퀵 정렬 (DSA-005). 주황이 기준, 초록이 제자리에 앉은 카드, 청록과 보라가 방금 갈린 두 무리, 회색이 아직 차례가 오지 않은 카드다.
import { Pill, ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, type RowLook } from "../insertion-sort/card-actors";
import { GROUP_TONE, groupNames } from "../quick-partition/group-actors";
import { describe, scenarios, type QuickState } from "./frames";
import { layerActors } from "./layer-actors";

function draw(s: QuickState, v: StageView, ko: boolean) {
  if (s.view === "layers") return <>{layerActors(v, ko, s.rows, s.total, s.sum)}</>;
  const n = s.line.length;
  const look: RowLook = {
    x: v.cx,
    y: v.cy + v.pick(4, 4),
    step: v.pick(n > 3 ? 118 : 150, n > 3 ? 61 : 96),
    w: v.pick(n > 3 ? 102 : 126, n > 3 ? 53 : 82),
    h: v.pick(92, 66),
  };
  return (
    <>
      {s.count === null ? null : (
        <Pill
          key="count"
          x={v.cx}
          y={look.y - look.h / 2 - v.pick(74, 60)}
          size={v.pick(20, 15)}
          text={ko ? `견줌 ${s.count}` : `compared ${s.count}`}
          tone={s.count ? "focus" : "idle"}
        />
      )}
      {rowActors(v, "row", s.line, look, {
        tone: (c, i) => (s.turned.includes(c.id) ? "danger" : GROUP_TONE[s.groups[i]]),
        lift: (c) => s.sat === c.id,
      })}
      {groupNames(v, ko, s.groups, look, look.y + look.h / 2 + v.pick(54, 44))}
    </>
  );
}

export function QuickSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "기준이 한 장씩 제자리에 앉기" : "Pivots taking their seats, one by one"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
