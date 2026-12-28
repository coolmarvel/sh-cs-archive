// 돌아갈 곳은 쌓인 부름이 기억한다 (DSA-002). 부르면 위에 쌓이고, 끝나면 맨 위가 빠지며 그 아래 부름이 멈춘 자리에서 이어 간다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { MAP, neighbors, type Id } from "../graph-dots-and-lines/graph";
import { STEPS, at } from "../dfs-one-way-down/frames";

/** 직접 잰 값: 부름 하나가 스택에서 쓰는 바이트 */
export const BYTES = 112;
/** 직접 잰 값: 넘치지 않는 가장 긴 줄 (1MB, 8MB) */
export const LIMITS = { 1024: 9082, 8192: 74600 } as const;
export const usedKb = (calls: number) => Math.round((calls * BYTES) / 1024);

export interface CallState {
  view: "calls" | "note" | "deep";
  /** 쌓인 부름. 뒤가 맨 위다 */
  stack: readonly Id[];
  left: readonly Id[];
  /** B 의 부름이 이웃을 몇째까지 봤나 (note) */
  seen: number;
  /** 한 줄로 이어진 곳의 수와 쓸 수 있는 자리 (deep) */
  calls: number;
  capKb: number;
}

export const NOTE = neighbors(MAP, "B");

export function scenarios(locale: Locale): Scenario<CallState>[] {
  const ko = locale === "ko";
  const f = (s: Partial<CallState>, caption: string): Frame<CallState> => ({
    state: { view: "calls", stack: [], left: [], seen: 0, calls: 0, capKb: 1024, ...s },
    caption,
  });
  const call = (who: Id, kind: "in" | "out", caption: string) => {
    const s = STEPS[at(STEPS, who, kind)];
    return f({ stack: s.path, left: s.left }, caption);
  };
  const note = (stack: string, seen: number, caption: string) =>
    f({ view: "note", stack: [...stack], seen }, caption);
  const deep = (calls: number, capKb: number, caption: string) =>
    f({ view: "deep", calls, capKb }, caption);
  return [
    {
      label: ko ? "부르면 쌓인다" : "Calls pile up",
      frames: [
        call(
          "A",
          "in",
          ko
            ? "'A 를 돌아라' 하고 부릅니다. 하는 일은 하나, 처음 보는 이웃마다 또 부르기입니다."
            : "We call: go around A. It has one job, to make the same call for every new neighbor.",
        ),
        call(
          "B",
          "in",
          ko
            ? "B 를 부릅니다. A 의 부름은 끝나지 않은 채 아래에 남아 기다립니다."
            : "It calls B. The call for A is not finished. It stays below and waits.",
        ),
        call(
          "D",
          "in",
          ko ? "B 가 D 를 부릅니다. 이제 셋이 쌓였습니다." : "B calls D. Now there are three.",
        ),
        call(
          "D",
          "out",
          ko
            ? "D 는 부를 이웃이 없어 끝납니다. 맨 위가 빠지니 저절로 B 로 돌아왔습니다."
            : "D has nobody to call and ends. The top one goes away, and that alone brings us back to B.",
        ),
        call("E", "in", ko ? "B 가 이어서 E 를 부릅니다." : "B carries on and calls E."),
        call(
          "G",
          "in",
          ko
            ? "C, F, G 까지 불렀습니다. 여섯이 쌓였고, 아래부터 읽으면 A 에서 온 길입니다."
            : "After C, F and G there are six. Read from the bottom, they are the way from A.",
        ),
        call(
          "C",
          "out",
          ko
            ? "G, F, C 가 차례로 끝납니다. 나중에 부른 것이 먼저 끝납니다."
            : "G, F and C end one after the other. The last one called is the first to end.",
        ),
        call(
          "A",
          "out",
          ko
            ? "A 의 부름까지 끝나면 아무것도 남지 않습니다. 모두 돌았습니다."
            : "When the call for A ends too, nothing is left. We have been everywhere.",
        ),
      ],
    },
    {
      label: ko ? "적어 둔 자리" : "Its own note",
      frames: [
        note(
          "AB",
          0,
          ko
            ? "맨 위에 있는 B 의 부름입니다. 이웃 A, D, E 를 차례로 볼 참입니다."
            : "The call for B is on top. It is about to look at its neighbors A, D and E in turn.",
        ),
        note(
          "AB",
          1,
          ko
            ? "A 는 이미 표시가 있어 지나칩니다. 다음은 D 입니다."
            : "A already carries a mark, so it is skipped. D is next.",
        ),
        note(
          "ABD",
          2,
          ko
            ? "D 를 부릅니다. B 의 부름은 다음 차례가 E 라는 것을 적어 둔 채 멈춥니다."
            : "It calls D. The call for B pauses, with a note saying that E is next.",
        ),
        note(
          "AB",
          2,
          ko
            ? "D 가 끝나 빠지면 B 가 적어 둔 자리에서 이어 갑니다. 처음부터 다시 보지 않습니다."
            : "D ends and goes away. B carries on from its note. It does not start over.",
        ),
        note(
          "ABE",
          3,
          ko
            ? "E 를 부릅니다. 이웃을 다 봤으니, E 가 끝나면 B 도 끝납니다."
            : "It calls E. That was the last neighbor, so B will end as soon as E does.",
        ),
      ],
    },
    {
      label: ko ? "깊으면 넘친다" : "Too deep",
      frames: [
        deep(
          1000,
          1024,
          ko
            ? "한 줄로 이어진 천 곳입니다. 천 번 쌓이면 109KB 를 씁니다. 자리는 1MB 입니다."
            : "A thousand places in one line. A thousand calls use 109 KB. There is room for 1 MB.",
        ),
        deep(
          9000,
          1024,
          ko
            ? "9천 곳이면 984KB 입니다. 거의 다 찼습니다."
            : "With nine thousand places it is 984 KB. That is almost full.",
        ),
        deep(
          10000,
          1024,
          ko
            ? "만 곳이면 자리가 모자랍니다. 스택 넘침이라 하고, 보통 프로그램이 그 자리에서 멈춥니다."
            : "Ten thousand do not fit. This is a stack overflow, and the program usually crashes there.",
        ),
        deep(
          74000,
          8192,
          ko
            ? "자리를 8MB 로 늘리면 7만 4천 곳까지 됩니다. 늘려도 끝은 있습니다."
            : "With 8 MB, seventy-four thousand places fit. More room only moves the limit.",
        ),
      ],
    },
  ];
}

export function describe(s: CallState): string {
  if (s.view === "deep")
    return `deep: ${s.calls} calls use ${usedKb(s.calls)} of ${s.capKb} KB${
      usedKb(s.calls) > s.capKb ? ", overflow" : ""
    }`;
  const note = s.view === "note" ? `, B has looked at ${s.seen} of ${NOTE.length}` : "";
  return `${s.view}: stack ${s.stack.join(" ") || "empty"}${note}, done ${s.left.join(" ") || "none"}`;
}
