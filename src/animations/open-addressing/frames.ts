// 열린 주소법 (DSA-006). 사슬을 만들지 않고, 차 있으면 바로 다음 칸을 본다. 붙은 칸이 길어지면 더 잘 길어진다는 것도 센다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { entryOf, sumOf } from "../hash-table-slots/hash";
import { add, flatOf, look, type Flat } from "./flat";

export const SLOTS = 8;
export const START = ["pear", "kiwi", "fig"] as const;

export interface OpenState {
  kind: "walk" | "run";
  flat: Flat;
  key: string | null;
  /** 들여다본 칸. 차례대로 */
  path: readonly number[];
  result: "put" | "found" | "none" | null;
  /** 모두 2번 칸으로 밀려나는 칸들 */
  reach: readonly number[];
}

export function scenarios(locale: Locale): Scenario<OpenState>[] {
  const ko = locale === "ko";
  const f = (flat: Flat, s: Partial<OpenState>, caption: string): Frame<OpenState> => ({
    state: { kind: "walk", flat, key: null, path: [], result: null, reach: [], ...s },
    caption,
  });
  const start = flatOf(START, SLOTS);
  const plum = look(start, "plum");
  const withPlum = add(start, entryOf("plum"));
  const lime = look(withPlum, "lime");
  const full = add(withPlum, entryOf("lime"));
  const again = look(full, "lime");
  const grape = look(full, "grape");
  const run = [6, 7, 0, 1] as const;
  return [
    {
      label: ko ? "넣기" : "Putting in",
      frames: [
        f(
          start,
          { key: "plum", path: plum.path.slice(0, 1) },
          ko
            ? "plum 의 해시는 62, 제 칸은 6번입니다. 그런데 fig 가 먼저 와 있습니다."
            : "The hash of plum is 62, so its own cell is number 6. But fig is there already.",
        ),
        f(
          withPlum,
          { key: "plum", path: plum.path, result: "put" },
          ko
            ? "사슬을 만들지 않고 바로 다음 칸을 봅니다. 7번이 비어 있어 거기에 넣습니다."
            : "Instead of making a chain, we look at the next cell. Number 7 is free, so plum goes there.",
        ),
        f(
          withPlum,
          { key: "lime", path: lime.path.slice(0, 2) },
          ko
            ? "lime 의 제 칸은 7번인데 plum 이 있습니다. 끝 다음은 0번이고, 거기에는 pear 가 있습니다."
            : "The own cell of lime is 7, but plum is there. After the end comes cell 0, which holds pear.",
        ),
        f(
          full,
          { key: "lime", path: lime.path, result: "put" },
          ko
            ? "1번이 비었습니다. 세 칸을 보고서야 자리를 찾았습니다."
            : "Cell 1 is free. It took three looks to find a place.",
        ),
      ],
    },
    {
      label: ko ? "찾기" : "Finding",
      frames: [
        f(
          full,
          { key: "lime", path: again.path.slice(0, 1) },
          ko
            ? "lime 을 찾습니다. 넣을 때와 같은 길을 갑니다. 7번에는 plum 이 있습니다."
            : "We look for lime, taking the same path as when putting it in. Cell 7 holds plum.",
        ),
        f(
          full,
          { key: "lime", path: again.path, result: "found" },
          ko
            ? "0번의 pear 를 지나 1번에서 찾았습니다. 세 칸을 보았습니다."
            : "We pass pear in cell 0 and find it in cell 1. That took three looks.",
        ),
        f(
          full,
          { key: "grape", path: grape.path.slice(0, 3) },
          ko
            ? "이번에는 없는 grape 입니다. 제 칸은 7번이고, 7번, 0번, 1번이 모두 다른 키입니다."
            : "Now grape, which is not there. Its own cell is 7, and cells 7, 0 and 1 hold other keys.",
        ),
        f(
          full,
          { key: "grape", path: grape.path, result: "none" },
          ko
            ? "2번이 비어 있습니다. 넣었다면 여기까지 와서 들어갔을 테니 없는 키입니다."
            : "Cell 2 is empty. Had grape been put in, it would have landed here. So it is not in the table.",
        ),
      ],
    },
    {
      label: ko ? "뭉치기" : "Clusters",
      frames: [
        f(
          full,
          { kind: "run" },
          ko
            ? "6번, 7번, 0번, 1번이 붙어서 찼습니다. 넷이 한 뭉치입니다."
            : "Cells 6, 7, 0 and 1 are filled side by side. They form one cluster of four.",
        ),
        f(
          full,
          { kind: "run", reach: run },
          ko
            ? "다음 키의 제 칸이 이 넷 가운데 어디든, 결국 2번 칸으로 밀려납니다."
            : "If the next key belongs to any of these four, it ends up in cell 2.",
        ),
        f(
          full,
          { kind: "run", reach: [...run, 2] },
          ko
            ? "제 칸이 2번인 키도 있으니, 여덟 가운데 다섯이 2번으로 갑니다."
            : "Keys that belong to cell 2 go there as well. That makes five cells out of eight.",
        ),
        f(
          add(full, entryOf("mango")),
          { kind: "run", key: "mango", result: "put" },
          ko
            ? "2번이 차면 뭉치는 다섯이 됩니다. 긴 뭉치일수록 더 잘 길어집니다."
            : "Once cell 2 is filled, the cluster is five long. The longer it is, the faster it grows.",
        ),
      ],
    },
  ];
}

export function describe(s: OpenState): string {
  const cells = s.flat
    .map((c, i) => (c && c !== "gone" ? `${i} ${c.key}` : null))
    .filter(Boolean)
    .join(", ");
  const key = s.key ? `, ${s.key} belongs to ${sumOf(s.key) % s.flat.length}` : "";
  const reach = s.reach.length ? `, ${s.reach.join(" ")} lead to cell 2` : "";
  return `${cells}${key}${s.path.length ? `, looked at ${s.path.join(" ")}` : ""}${reach}${s.result ? `, ${s.result}` : ""}`;
}
