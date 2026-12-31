// 어림이 처음 틀린 곳 찾기 (DB-011): 마디마다 어림과 실제를 견주어 가장 아래에서 어긋난 곳을 찾고, 통계를 더해 계획이 바뀌는 것과 마디의 시간을 읽는 법을 본다.
// 곱한 어림과 마디의 제 몫은 여기서 셈하고, 나머지 수는 PostgreSQL 19.0 의 계획과 잰 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ROWS = 1_000_000;
export const REAL = 300_538;
/** 셈한 값의 통계가 없을 때 '같다' 는 조건 하나를 이만큼으로 본다 */
export const UNKNOWN = 0.005;
export const WRONG = Math.round(UNKNOWN * UNKNOWN * ROWS);
export const FIXED = 296_333;

/** 계획의 마디. 위에서부터 적고, 어림과 실제는 한 번 돌 때의 줄 수다 */
export const NODES = [
  { id: "total", text: "Aggregate", guess: 1, real: 1, loops: 1 },
  { id: "join", to: "total", text: "Nested Loop", guess: WRONG, real: REAL, loops: 1 },
  { id: "buys", to: "join", text: "Seq Scan on buys", guess: WRONG, real: REAL, loops: 1 },
  { id: "items", to: "join", text: "Index Scan on items", guess: 1, real: 1, loops: REAL },
] as const;
export type NodeId = (typeof NODES)[number]["id"];
/** 어긋난 마디 가운데 아래에 어긋난 마디가 없는 것 */
export const firstWrong = NODES.filter((n) => n.guess !== n.real).find(
  (n) => !NODES.some((m) => "to" in m && m.to === n.id && m.guess !== m.real),
)!.id;

/** 고친 계획의 마디와 거기 적힌 시간(ms) */
export const TIMES = [
  { id: "total", depth: 0, text: "Aggregate", ms: 531.7 },
  { id: "join", depth: 1, text: "Hash Join", ms: 518.5 },
  { id: "buys", depth: 2, text: "Seq Scan on buys", ms: 260.4 },
  { id: "hash", depth: 2, text: "Hash", ms: 61.5 },
  { id: "items", depth: 3, text: "Seq Scan on items", ms: 18.9 },
] as const;
/** 바로 아래 마디들의 시간을 뺀 제 몫 */
export function own(i: number): number {
  let below = 0;
  for (let k = i + 1; k < TIMES.length && TIMES[k].depth > TIMES[i].depth; k++)
    if (TIMES[k].depth === TIMES[i].depth + 1) below += TIMES[k].ms;
  return Math.round((TIMES[i].ms - below) * 10) / 10;
}
export const SPEED = { wrong: 1_202, fixed: 445 } as const;

export interface LookState {
  kind: "look";
  /** 실제 줄 수를 보였나, 견주어 본 마디 */
  ran: boolean;
  seen: NodeId[];
}
export interface FixState {
  kind: "fix";
  at: "asked" | "guess" | "stats" | "plan";
}
export interface TimeState {
  kind: "time";
  /** 제 몫을 가른 마디 */
  split: number[];
}
export type WrongState = LookState | FixState | TimeState;

export function describe(s: WrongState): string {
  if (s.kind === "look")
    return s.ran
      ? NODES.filter((n) => s.seen.includes(n.id))
          .map((n) => `${n.id} ${n.guess} / ${n.real} x ${n.loops}`)
          .join(", ")
      : `guesses ${NODES.map((n) => n.guess).join(" ")}`;
  if (s.kind === "fix")
    return {
      asked: "two computed conditions",
      guess: `${UNKNOWN} x ${UNKNOWN} x ${ROWS} = ${WRONG}`,
      stats: `statistics give ${FIXED}`,
      plan: `hash join, ${SPEED.wrong} to ${SPEED.fixed} ms`,
    }[s.at];
  return (
    s.split.map((i) => `${TIMES[i].id} itself ${own(i)}`).join(", ") ||
    TIMES.map((t) => `${t.id} ${t.ms}`).join(", ")
  );
}

export function scenarios(locale: Locale): Scenario<WrongState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const look = (seen: NodeId[], caption: string, ran = true): Frame<WrongState> => ({
    state: { kind: "look", ran, seen },
    caption,
  });
  const looks = [
    look(
      [],
      say(
        "구매에서 25줄이 나올 것으로 어림해, 한 줄마다 상품을 찾는 계획을 골랐습니다.",
        "The guess was 25 rows from buys, so the plan looks up the item for each row in turn.",
      ),
      false,
    ),
    look(
      ["total"],
      say(
        "EXPLAIN ANALYZE 는 실제 줄 수도 보여 줍니다. 맨 위의 마디는 1줄로 맞습니다.",
        "EXPLAIN ANALYZE shows the real row counts too. The node at the top is right: 1 row.",
      ),
    ),
    look(
      ["total", "join"],
      say(
        "그 아래 조인은 25줄이 아니라 300,538줄입니다. 까닭은 더 아래에 있을 수 있습니다.",
        "The join below it has 300,538 rows, not 25. The cause may lie further down.",
      ),
    ),
    look(
      ["total", "join", "buys"],
      say(
        "맨 아래의 스캔도 25 대 300,538 입니다. 아래에 아무것도 없으니 여기서 처음 틀렸습니다.",
        "The scan at the bottom is also 25 against 300,538. Nothing is below it, so it starts here.",
      ),
    ),
    look(
      ["total", "join", "buys", "items"],
      say(
        "상품 찾기는 한 번에 1줄로 맞지만, 25번이 아니라 300,538번 되풀이했습니다.",
        "Looking up an item is right at 1 row a time, but it ran 300,538 times instead of 25.",
      ),
    ),
  ];

  const fix = (at: FixState["at"], caption: string): Frame<WrongState> => ({
    state: { kind: "fix", at },
    caption,
  });
  const fixes = [
    fix(
      "asked",
      say(
        "스캔의 조건 둘은 소문자로 바꾼 값을 견줍니다. 열의 통계에는 바꾼 값이 없습니다.",
        "The scan's two conditions compare lowercased values. Column statistics don't have those.",
      ),
    ),
    fix(
      "guess",
      say(
        "모르는 셈은 하나에 0.5% 로 봅니다. 둘을 곱하니 100만 줄에서 25줄입니다.",
        "An unknown calculation counts as 0.5%. Two of them multiplied leave 25 of 1,000,000 rows.",
      ),
    ),
    fix(
      "stats",
      say(
        "두 셈의 통계를 만들고 ANALYZE 를 하니 296,333줄로 어림합니다.",
        "Create statistics on both calculations, run ANALYZE, and the guess becomes 296,333.",
      ),
    ),
    fix(
      "plan",
      say(
        "줄이 많은 것을 알게 되어 해시 조인을 고릅니다. 1,202ms 가 445ms 로 줄었습니다.",
        "Now it knows there are many rows and picks a hash join. 1,202 ms drops to 445 ms.",
      ),
    ),
  ];

  const time = (split: number[], caption: string): Frame<WrongState> => ({
    state: { kind: "time", split },
    caption,
  });
  const times = [
    time(
      [],
      say(
        "고친 계획의 마디마다 적힌 시간입니다. 그 아래 마디가 쓴 시간까지 들어 있습니다.",
        "These are the times written on the new plan. Each includes the time of the nodes below it.",
      ),
    ),
    time(
      [0],
      say(
        "맨 위의 531.7 에서 바로 아래의 518.5 를 뺍니다. 모으는 일은 13.2ms 입니다.",
        "Take the 518.5 right below from the 531.7 at the top. Adding up took 13.2 ms.",
      ),
    ),
    time(
      [0, 1],
      say(
        "해시 조인은 바로 아래가 둘입니다. 260.4 와 61.5 를 빼면 196.6ms 입니다.",
        "The hash join has two nodes right below. Without 260.4 and 61.5, it took 196.6 ms itself.",
      ),
    ),
    time(
      [0, 1, 2, 3, 4],
      say(
        "모두 가르고 보면 가장 오래 걸린 일은 구매를 훑는 260.4ms 입니다.",
        "With all of them split, the longest job is scanning buys, at 260.4 ms.",
      ),
    ),
  ];

  return [
    { label: say("아래까지 견주기", "Compare down to the bottom"), frames: looks },
    { label: say("통계를 더하면", "Adding statistics"), frames: fixes },
    { label: say("시간 읽기", "Reading the times"), frames: times },
  ];
}
