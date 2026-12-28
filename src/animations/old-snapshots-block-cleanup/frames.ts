// 오래 열어 둔 트랜잭션과 청소 (DB-005): 읽고 열어 두면, 문장마다 새로 찍으면, 쓰고 열어 두면.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Timeline, wanted, type Span } from "./horizon";

/** T3 이 하고 있는 일 */
export type Reader = "holding" | "reading" | "resting" | "wrote" | "finished";

export interface HorizonState {
  spans: readonly Span[];
  next: number;
  /** T3 이 받고 아직 확정하지 않은 번호 */
  running: number | null;
  reader: Reader;
  /** 청소의 기준. 이 번호 바로 앞에 선이 선다 */
  edge: number;
  /** 이번 단계에 청소가 치운 버전의 수. 청소하지 않았으면 null */
  swept: number | null;
  /** 이번 단계에 새로 쓴 값 */
  fresh: readonly number[];
  /** 누군가 볼 수 있는 값. 지금의 값과 T3 이 쥔 스냅숏으로 보이는 값이다 */
  wanted: readonly number[];
}

export function scenarios(locale: Locale): Scenario<HorizonState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: HorizonState[],
    captions: string[],
  ): Scenario<HorizonState> => ({
    label,
    frames: captions.map((caption, i): Frame<HorizonState> => ({ state: states[i], caption })),
  });
  const shot = (
    t: Timeline,
    reader: Reader,
    more: { swept?: number; fresh?: number[] } = {},
  ): HorizonState => ({
    spans: t.all(),
    next: t.next,
    running: t.running,
    reader,
    edge: t.edge(),
    swept: more.swept ?? null,
    fresh: more.fresh ?? [],
    wanted: t
      .all()
      .filter((s) => !s.cleared && wanted(s, t.snapshot))
      .map((s) => s.value),
  });

  const a = new Timeline();
  a.read();
  const open = [shot(a, "holding")];
  a.update(80);
  open.push(shot(a, "holding", { fresh: [80] }));
  a.update(60);
  a.update(50);
  open.push(shot(a, "holding", { fresh: [60, 50] }));
  open.push(shot(a, "holding", { swept: a.vacuum() }));
  a.finish();
  open.push(shot(a, "finished"));
  open.push(shot(a, "finished", { swept: a.vacuum() }));

  const b = new Timeline();
  b.read();
  const each = [shot(b, "reading")];
  b.letGo();
  each.push(shot(b, "resting"));
  for (const value of [80, 60, 50]) b.update(value);
  each.push(shot(b, "resting", { fresh: [80, 60, 50] }));
  each.push(shot(b, "resting", { swept: b.vacuum() }));
  b.read();
  each.push(shot(b, "reading"));

  const c = new Timeline();
  c.write();
  const wrote = [shot(c, "wrote")];
  c.update(80);
  c.update(60);
  wrote.push(shot(c, "wrote", { fresh: [80, 60] }));
  wrote.push(shot(c, "wrote", { swept: c.vacuum() }));
  c.finish();
  wrote.push(shot(c, "finished"));
  wrote.push(shot(c, "finished", { swept: c.vacuum() }));

  return [
    make(ko ? "읽고 열어 두면" : "Reading, then staying open", open, [
      ko
        ? "A 의 값은 11번이 쓴 100 입니다. T3 이 스냅숏을 찍어 읽고, 끝내지 않은 채 쉽니다."
        : "The value of A is 100, written by 11. T3 takes a snapshot, reads, and rests without finishing.",
      ko
        ? "12번이 A 를 80 으로 고치고 확정합니다. T3 에게는 여전히 100 이 보입니다."
        : "12 changes A to 80 and commits. T3 still sees 100.",
      ko
        ? "13번과 14번도 고칩니다. 80 과 60 은 이제 아무에게도 보이지 않습니다."
        : "13 and 14 change it as well. Now nobody can see 80 or 60 any more.",
      ko
        ? "청소는 선보다 왼쪽에서 끝난 막대만 치웁니다. T3 의 선 때문에 하나도 없습니다."
        : "Cleaning clears only bars that end to the left of the line. With T3's line there, that is none.",
      ko
        ? "T3 이 끝냅니다. 막는 쪽이 없으니 선이 다음 번호인 15번 앞까지 갑니다."
        : "T3 finishes. With nobody in the way, the line moves up to 15, the next number.",
      ko
        ? "다시 청소합니다. 이제 셋 다 선보다 왼쪽에서 끝난 막대라 모두 치워집니다."
        : "Another cleaning. All three bars now end to the left of the line, and all of them are cleared.",
    ]),
    make(ko ? "문장마다 새로 찍으면" : "A new snapshot each time", each, [
      ko
        ? "이번에는 T3 이 기본 수준입니다. 문장이 도는 동안에만 스냅숏을 쥡니다."
        : "This time T3 uses the default level. It holds a snapshot only while a statement runs.",
      ko
        ? "읽기가 끝나 스냅숏을 놓았습니다. 트랜잭션은 아직 열려 있습니다."
        : "The read is over and the snapshot is gone. The transaction is still open.",
      ko
        ? "12번, 13번, 14번이 차례로 고칩니다. 옛 버전 셋은 아무에게도 보이지 않습니다."
        : "12, 13 and 14 change A one after another. Nobody can see the three old versions.",
      ko
        ? "청소가 셋을 모두 치웁니다. 열려만 있는 T3 은 막지 않습니다."
        : "Cleaning clears all three. T3 is open, but it does not stand in the way.",
      ko
        ? "T3 이 다시 읽습니다. 스냅숏을 새로 찍으니 지금의 값 50 이 보입니다."
        : "T3 reads again. It takes a new snapshot, so it sees the current value, 50.",
    ]),
    make(ko ? "쓰고 열어 두면" : "Writing, then staying open", wrote, [
      ko
        ? "기본 수준의 T3 이 다른 줄을 고쳐 12번을 받았습니다. 확정하지 않고 쉽니다."
        : "T3, at the default level, changes some other row and gets number 12. It rests without committing.",
      ko
        ? "13번과 14번이 A 를 고칩니다. 100 과 80 은 아무에게도 보이지 않습니다."
        : "13 and 14 change A. Nobody can see 100 or 80 any more.",
      ko
        ? "하는 중인 번호도 선을 붙듭니다. 막대가 모두 12번보다 뒤에서 끝나 치우지 못합니다."
        : "A running number holds the line, too. Both bars end after 12, so neither can be cleared.",
      ko
        ? "T3 이 확정합니다. 하는 중인 번호가 없으니 선이 15번 앞으로 옮겨 갑니다."
        : "T3 commits. No number is running now, so the line moves up to 15.",
      ko
        ? "다시 청소하니 둘 다 치워집니다. 막던 것은 T3 하나였습니다."
        : "Another cleaning clears both. T3 was the only thing in the way.",
    ]),
  ];
}

export function describe(s: HorizonState): string {
  const reader = {
    holding: "T3 은 스냅숏을 쥔 채 쉼",
    reading: "T3 은 읽는 중",
    resting: "T3 은 스냅숏 없이 쉼",
    wrote: `T3 은 ${s.running}번으로 쓰고 쉼`,
    finished: "T3 은 끝남",
  }[s.reader];
  const spans = s.spans.map(
    (x) =>
      `${x.value}(${x.from}번부터 ${x.to === null ? "지금까지" : `${x.to}번까지`}${x.cleared ? ", 치움" : s.wanted.includes(x.value) ? "" : ", 아무도 못 봄"})`,
  );
  const swept = s.swept === null ? "" : `, 청소가 ${s.swept}개 치움`;
  return `${reader}. 버전: ${spans.join(", ")}. 기준 ${s.edge}번${swept}`;
}
