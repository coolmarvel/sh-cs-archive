// 퀵 정렬 장면들이 함께 쓰는 색과 무리 이름 (DSA-005). 주황이 기준, 청록이 작은 무리, 보라가 큰 무리, 초록이 제자리다.
import { Say, type StageView, type Tone } from "@/components/stage";
import { slotX, type RowLook } from "../insertion-sort/card-actors";
import type { Group } from "./frames";

export const GROUP_TONE: Record<Group, Tone> = {
  pivot: "focus",
  small: "teal",
  large: "violet",
  notless: "violet",
  same: "active",
  home: "done",
  rest: "idle",
};

const NAMES: Partial<Record<Group, { ko: string; en: string }>> = {
  pivot: { ko: "기준", en: "pivot" },
  small: { ko: "작은 무리", en: "smaller" },
  large: { ko: "큰 무리", en: "larger" },
  notless: { ko: "작지 않음", en: "not smaller" },
  same: { ko: "같은 무리", en: "equal" },
  home: { ko: "제자리", en: "in place" },
};

/** 이어진 같은 무리마다 가운데에 이름을 적는다 */
export function groupNames(
  v: StageView,
  ko: boolean,
  groups: readonly Group[],
  look: RowLook,
  y: number,
) {
  const runs: { group: Group; from: number; to: number }[] = [];
  groups.forEach((group, i) => {
    const last = runs[runs.length - 1];
    if (last && last.group === group) last.to = i;
    else runs.push({ group, from: i, to: i });
  });
  return runs.flatMap(({ group, from, to }, i) => {
    const name = NAMES[group];
    // 같은 무리가 두 토막일 수 있다(퀵 정렬의 "제자리"). 몇 번째 토막인지까지 key 에 넣는다
    const nth = runs.slice(0, i).filter((r) => r.group === group).length;
    return name
      ? [
          <Say
            key={`name-${group}-${nth}`}
            x={(slotX(look, groups.length, from) + slotX(look, groups.length, to)) / 2}
            y={y}
            size={v.pick(19, look.step < 50 ? 12 : 13)}
            text={ko ? name.ko : name.en}
            tone={GROUP_TONE[group] as Exclude<Tone, "ghost" | "dark">}
          />,
        ]
      : [];
  });
}
