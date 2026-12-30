// 이웃의 말만 듣고 배우는 길: 거리 벡터 (NET-020). 이웃이 알려 온 거리에 1 을 더해 적고, 적은 것을 다시 이웃에게 알린다.
// 고치는 규칙은 RFC 2453 3.9.2 (지금 쓰는 이웃의 말은 더 나빠져도 받아들인다), 시간은 3.8 (30초, 180초, 120초).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const LINE = ["A", "B", "C", "D"] as const;
export type Name = (typeof LINE)[number] | "E";

/** 갈 수 없다는 뜻의 거리 */
export const FAR = 16;
/** 알리는 사이, 못 들으면 버리기까지, 버린 뒤 지우기까지의 초 */
export const EVERY = 30;
export const TIMEOUT = 180;
export const GARBAGE = 120;

/** 표의 한 줄. via 가 null 이면 바로 붙어 있는 네트워크다 */
export interface Row {
  hops: number;
  via: Name | null;
}

/** 이웃의 말을 어떻게 했나: 처음 듣는 길, 쓰던 이웃의 말, 더 짧은 길, 짧지 않은 길 */
export type Verdict = "first" | "current" | "shorter" | "longer";

export function judge(row: Row | null, from: Name, told: number): Verdict {
  const mine = Math.min(told + 1, FAR);
  if (!row) return mine < FAR ? "first" : "longer";
  if (row.via === from) return "current";
  return mine < row.hops ? "shorter" : "longer";
}

/** 이웃 from 이 거리 told 라고 말했을 때 새로 적을 줄. 쓰던 이웃의 말은 나빠져도 받아들인다 */
export const hear = (row: Row | null, from: Name, told: number): Row | null =>
  judge(row, from, told) === "longer" ? row : { hops: Math.min(told + 1, FAR), via: from };

export interface SpreadState {
  view: "spread";
  rows: Readonly<Partial<Record<Name, Row>>>;
  /** 방금 오간 말 */
  told: { from: Name; to: Name; hops: number } | null;
  /** 눈여겨볼 라우터 */
  look: Name | null;
  packet: boolean;
}

export interface ChooseState {
  view: "choose";
  /** 두 이웃의 표에 적힌 거리 */
  said: Readonly<{ B: number; E: number }>;
  now: "B" | "E" | null;
  row: Row | null;
  /** 이번 말을 어떻게 했나 */
  verdict: Verdict | null;
}

export interface QuietState {
  view: "quiet";
  alive: boolean;
  /** B 의 말을 마지막으로 들은 뒤 지난 초 */
  quiet: number;
  row: Row | null;
  /** 이웃에게 16 이라고 알리는 중인가 */
  warn: boolean;
}

export type VectorState = SpreadState | ChooseState | QuietState;

const text = (row: Row | null | undefined) =>
  row ? `${row.hops} ${row.via ? `via ${row.via}` : "attached"}` : "unknown";

export function describe(s: VectorState): string {
  if (s.view === "spread")
    return [
      LINE.map((n) => `${n} ${text(s.rows[n])}`).join(", "),
      s.told && `${s.told.from} tells ${s.told.to} ${s.told.hops}`,
      s.look && `look at ${s.look}`,
      s.packet && "packet A to D",
    ]
      .filter(Boolean)
      .join(" | ");
  if (s.view === "choose")
    return `B ${s.said.B}, E ${s.said.E} | A ${text(s.row)}${s.now ? ` | ${s.now} speaks: ${s.verdict}` : ""}`;
  return `B ${s.alive ? "on" : "off"} | quiet ${s.quiet}s | A ${text(s.row)}${s.warn ? " | telling neighbors 16" : ""}`;
}

export function scenarios(locale: Locale): Scenario<VectorState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const spread: Frame<VectorState>[] = [];
  let rows: Partial<Record<Name, Row>> = { D: { hops: 1, via: null } };
  const show = (state: Partial<SpreadState>, ko: string, en: string) =>
    spread.push({
      state: { view: "spread", rows, told: null, look: null, packet: false, ...state },
      caption: say(ko, en),
    });
  const tell = (from: Name, to: Name, ko: string, en: string) => {
    const hops = rows[from]?.hops ?? FAR;
    const next = hear(rows[to] ?? null, from, hops);
    if (next) rows = { ...rows, [to]: next };
    show({ told: { from, to, hops } }, ko, en);
  };
  show(
    { look: "D" },
    "10.4.0.0/24 는 D 에 붙어 있습니다. 지금 이 네트워크를 아는 라우터는 D 뿐입니다.",
    "10.4.0.0/24 is attached to D. Right now, D is the only router that knows this network.",
  );
  tell(
    "D",
    "C",
    "D 가 이웃 C 에게 거리 1 이라고 알립니다. C 는 1을 더해 2 라고 적습니다.",
    "D tells its neighbor C that the distance is 1. C adds 1 and writes down 2.",
  );
  tell(
    "C",
    "B",
    "C 도 적은 것을 알립니다. B 는 3 이라고 적습니다. 다음 홉은 말해 준 C 입니다.",
    "C passes on what it wrote. B writes 3, with C, who told it, as the next hop.",
  );
  tell(
    "B",
    "A",
    "소식은 이렇게 한 홉씩 퍼집니다. A 는 거리 4, 다음 홉 B 라고 적습니다.",
    "This is how news spreads, one hop at a time. A writes distance 4, next hop B.",
  );
  show(
    { look: "A" },
    "A 가 아는 것은 거리와 이웃뿐입니다. B 너머에 C 와 D 가 있는 줄은 모릅니다.",
    "All A knows is a distance and a neighbor. That C and D come after B, it does not know.",
  );
  show(
    { packet: true },
    "그래도 패킷은 갑니다. 라우터마다 제 표의 다음 홉으로 넘기면 D 까지 이어집니다.",
    "Packets get there all the same. Each router hands them to its own next hop, up to D.",
  );

  const choose: Frame<VectorState>[] = [];
  let c: ChooseState = {
    view: "choose",
    said: { B: 3, E: 1 },
    now: null,
    row: null,
    verdict: null,
  };
  const speak = (now: "B" | "E" | null, told: number, ko: string, en: string) => {
    if (now)
      c = {
        ...c,
        said: { ...c.said, [now]: told },
        now,
        row: hear(c.row, now, told),
        verdict: judge(c.row, now, told),
      };
    choose.push({ state: c, caption: say(ko, en) });
  };
  speak(
    null,
    0,
    "이번에는 A 의 이웃이 둘입니다. A 의 표에는 아직 10.4.0.0/24 가 없습니다.",
    "This time A has two neighbors. Its table has nothing on 10.4.0.0/24 yet.",
  );
  speak(
    "B",
    3,
    "B 가 거리 3 이라고 합니다. 아는 길이 없으니 1을 더해 4, 다음 홉 B 로 적습니다.",
    "B says the distance is 3. Knowing no other way, A adds 1 and writes 4, next hop B.",
  );
  speak(
    "E",
    1,
    "E 는 거리 1 이라고 합니다. 더하면 2 라서 더 짧습니다. 다음 홉을 E 로 바꿉니다.",
    "E says 1. Plus 1 makes 2, which is shorter, so the next hop becomes E.",
  );
  speak(
    "B",
    3,
    "B 가 또 3 이라고 합니다. 더하면 4 라서 지금보다 멉니다. 줄을 그대로 둡니다.",
    "B says 3 again. Plus 1 makes 4, farther than now, so the row stays as it is.",
  );
  speak(
    "E",
    5,
    "E 가 이제 5 라고 합니다. 지금 쓰는 이웃의 말이라, 나빠져도 받아들여 6 으로 고칩니다.",
    "Now E says 5. It is the neighbor in use, so A accepts even bad news and writes 6.",
  );
  speak(
    "B",
    3,
    "다음에 B 가 3 이라고 하면 4 가 더 짧습니다. 다음 홉이 B 로 돌아갑니다.",
    "The next time B says 3, its 4 is shorter. The next hop goes back to B.",
  );

  const quiet: Frame<VectorState>[] = [];
  const kept: Row = { hops: 4, via: "B" };
  const wait = (state: Omit<QuietState, "view">, ko: string, en: string) =>
    quiet.push({ state: { view: "quiet", ...state }, caption: say(ko, en) });
  wait(
    { alive: true, quiet: 0, row: kept, warn: false },
    `B 는 ${EVERY}초마다 표를 통째로 보냅니다. 들을 때마다 A 의 시계는 0 으로 돌아갑니다.`,
    `B sends its whole table every ${EVERY} seconds. Each time A hears it, A's clock goes back to 0.`,
  );
  wait(
    { alive: false, quiet: 90, row: kept, warn: false },
    "B 가 꺼졌습니다. 90초 동안 말이 없지만, A 는 줄을 그대로 두고 패킷을 B 에게 보냅니다.",
    "B is off. After 90 seconds of silence A still keeps the row and sends packets to B.",
  );
  wait(
    { alive: false, quiet: TIMEOUT, row: { hops: FAR, via: "B" }, warn: false },
    `${TIMEOUT}초가 되면 거리를 ${FAR} 으로 고칩니다. ${FAR} 은 갈 수 없다는 뜻입니다.`,
    `At ${TIMEOUT} seconds the distance is set to ${FAR}, which means it cannot be reached.`,
  );
  wait(
    { alive: false, quiet: 240, row: { hops: FAR, via: "B" }, warn: true },
    `바로 지우지 않고 ${GARBAGE}초 동안 ${FAR} 이라고 이웃에게 알립니다. 이웃도 버려야 합니다.`,
    `It is not deleted yet. For ${GARBAGE} seconds A tells its neighbors ${FAR}, so that they drop it too.`,
  );
  wait(
    { alive: false, quiet: TIMEOUT + GARBAGE, row: null, warn: false },
    `${TIMEOUT + GARBAGE}초에 줄을 지웁니다. 꺼진 것을 알기까지 ${TIMEOUT}초가 걸린 셈입니다.`,
    `At ${TIMEOUT + GARBAGE} seconds the row is deleted. It took ${TIMEOUT} seconds to notice that B was off.`,
  );

  return [
    { label: say("한 홉씩 퍼진다", "One hop at a time"), frames: spread },
    { label: say("둘이 알려 주면", "Two neighbors speak"), frames: choose },
    { label: say("말이 끊기면", "When it goes quiet"), frames: quiet },
  ];
}
