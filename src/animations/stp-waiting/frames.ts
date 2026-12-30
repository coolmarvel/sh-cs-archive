// 30초와 50초 (NET-017, CASE-713): 막아 둔 포트가 열릴 때까지. 시각과 상태는 timer.ts 가, 말이 지나는 길은 ring.ts 가 셈한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Note } from "../root-bridge/claim";
import {
  LINKS,
  endsOf,
  newNet,
  portOf,
  wayBetween,
  type HostId,
  type Link,
  type Port,
  type SwitchId,
} from "../switch-loop/ring";
import { FORWARD_DELAY, MAX_AGE, phaseAt, rowAt, type Phase } from "./timer";

/** 실험에서 잰 값(초): 켠 뒤 첫 답까지, 제 선이 끊겼을 때, 먼 선이 끊겼을 때 (리눅스 브리지 셋, 2026-12-30) */
export const MEASURED = { boot: 31.6, near: 31.0, far: 50.9 } as const;

export interface WaitState {
  links: readonly Link[];
  /** 끊긴 선 */
  cut: Link | null;
  /** 지난 시간(초). 아직 아무 일도 없으면 null */
  clock: number | null;
  /** 이름표를 붙인 포트의 상태 */
  ports: Partial<Record<Port, Phase>>;
  /** 포트를 열기 시작하는 시각. 표의 줄을 여기서 셈한다 */
  start: number;
  /** 표에서 보는 줄 */
  rows: readonly number[];
  /** 스위치에 꽂혀 있지만 A 에게 닿지 못하는 PC */
  alone: readonly HostId[];
  /** A 에게 가는 길 */
  way: readonly (SwitchId | HostId)[];
  notes: readonly Note[];
  /** S3 이 믿지 않은 알림 */
  ignored: Note | null;
}

export function describe(s: WaitState): string {
  return [
    s.clock === null ? "before" : `${s.clock} s`,
    `links ${s.links.join(" ")}`,
    ...(s.cut ? [`cut ${s.cut}`] : []),
    Object.entries(s.ports)
      .map(([port, phase]) => `${port}=${phase}`)
      .join(" "),
    ...(s.rows.length ? [`rows ${s.rows.join(" ")}`] : []),
    ...(s.alone.length ? [`cut off ${s.alone.join(" ")}`] : []),
    ...(s.way.length ? [`way ${s.way.join("-")}`] : []),
    ...(s.notes.length
      ? [`notes ${s.notes.map((n) => `${n.from}-${n.to} says ${n.root}`).join(", ")}`]
      : []),
    ...(s.ignored ? [`ignored: ${s.ignored.from} says ${s.ignored.root}`] : []),
  ].join(" | ");
}

const SPARE: Port = "32";
const EVERY = LINKS.flatMap((l) => {
  const [a, b] = endsOf(l);
  return [portOf(a, b), portOf(b, a)];
});

export function scenarios(locale: Locale): Scenario<WaitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(cut: Link | null, start: number) {
    const frames: Frame<WaitState>[] = [];
    const links = LINKS.filter((l) => l !== cut);
    return {
      frames,
      /** clock 초의 모습. who 는 A 에게 말을 거는 PC, ports 는 이름표를 붙일 포트다 */
      show: (
        clock: number | null,
        who: HostId,
        ports: readonly Port[],
        ko: string,
        en: string,
        next: Partial<WaitState> = {},
      ) => {
        const before = clock === null;
        const phase = before ? "blocked" : phaseAt(start, clock);
        const tags: Partial<Record<Port, Phase>> = {
          ...Object.fromEntries(ports.map((p) => [p, phase])),
          ...next.ports,
        };
        const net = newNet(
          before ? LINKS : links,
          (Object.keys(tags) as Port[]).filter((p) => tags[p] !== "forwarding"),
        );
        const way = wayBetween(net, who, "a");
        const alone = (["b", "c"] as const).filter((h) => !wayBetween(net, h, "a"));
        frames.push({
          state: {
            links: net.links,
            cut: before ? null : cut,
            clock,
            start,
            rows: before ? [] : [rowAt(start, clock)],
            alone,
            way: way ?? [],
            notes: [],
            ignored: null,
            ...next,
            ports: tags,
          },
          caption: say(ko, en),
        });
      },
    };
  }

  const boot = story(null, 0);
  boot.show(
    0,
    "c",
    EVERY,
    "셋을 함께 켰습니다. 모든 포트가 듣기부터 시작합니다. 알림만 듣고 데이터는 버립니다.",
    "All three were just switched on. Every port starts by listening: BPDUs only, no data.",
  );
  const settled = { [SPARE]: "blocked" } as const;
  boot.show(
    3,
    "c",
    EVERY,
    "그사이 S1 이 루트가 되고 S3 의 S2 쪽 포트가 막힙니다. 여기까지는 몇 초면 됩니다.",
    "Meanwhile S1 becomes the root and S3's port towards S2 is blocked. That takes seconds.",
    { ports: settled },
  );
  boot.show(
    FORWARD_DELAY,
    "c",
    EVERY,
    "15초에 배우기로 넘어갑니다. 들리는 말로 MAC 표를 채우지만 아직 나르지 않습니다.",
    "At 15 seconds they move to learning: filling the MAC table, still carrying nothing.",
    { ports: settled },
  );
  boot.show(
    2 * FORWARD_DELAY,
    "c",
    EVERY,
    "30초에 전달이 됩니다. 이제야 C 의 말이 A 에게 닿습니다. 실험에서는 31.6초였습니다.",
    "At 30 seconds they forward. Only now does C reach A. It took 31.6 seconds when we tried.",
    { ports: settled },
  );
  boot.show(
    2 * FORWARD_DELAY,
    "c",
    EVERY,
    "듣기는 소식이 퍼질 시간, 배우기는 표를 채울 시간입니다. 서둘러 열면 고리가 생길 수 있습니다.",
    "Listening lets the news spread, learning fills the table. Open too soon and a ring may form.",
    { ports: settled, rows: [0, 1] },
  );

  const near = story("13", 0);
  near.show(
    null,
    "c",
    [SPARE],
    "평소 모습입니다. C 의 말은 S1 로 곧장 가고, S3 의 S2 쪽 포트는 막혀 있습니다.",
    "A normal day. C's words go straight to S1, and S3's port towards S2 stays blocked.",
  );
  near.show(
    0,
    "c",
    [SPARE],
    "S1 과 S3 사이가 끊깁니다. 제 선이라 S3 은 바로 압니다. 막힌 포트를 듣기로 바꿉니다.",
    "The S1-S3 cable breaks. It is S3's own, so S3 knows at once and starts listening.",
  );
  near.show(
    FORWARD_DELAY,
    "c",
    [SPARE],
    "15초, 배우기입니다. 예비 선이 멀쩡히 꽂혀 있는데도 C 는 아직 혼자입니다.",
    "15 seconds: learning. The spare cable is fine and plugged in, yet C is still cut off.",
  );
  near.show(
    2 * FORWARD_DELAY,
    "c",
    [SPARE],
    "30초, 전달입니다. C 의 말이 S2 를 거쳐 갑니다. 실험에서는 31.0초 동안 끊겼습니다.",
    "30 seconds: forwarding. C's words go through S2. We measured a gap of 31.0 seconds.",
  );

  const far = story("12", MAX_AGE);
  const worse: Note = { from: 2, to: 3, root: 2 };
  far.show(
    0,
    "b",
    [SPARE],
    "이번에는 S1 과 S2 사이가 끊깁니다. 루트를 잃은 S2 는 제가 루트라고 알립니다.",
    "Now the S1-S2 cable breaks. S2 has lost the root and announces itself as the root.",
    { notes: [worse] },
  );
  far.show(
    2,
    "b",
    [SPARE],
    "S3 은 무시합니다. 방금까지 S2 가 준 더 나은 알림을 20초 동안 믿기로 되어 있습니다.",
    "S3 ignores it. It must trust the better news S2 gave before, for up to 20 seconds.",
    { ignored: worse },
  );
  far.show(
    MAX_AGE,
    "b",
    [SPARE],
    "20초, 옛 알림을 버립니다. S3 은 루트가 S1 이라고 알려 주고 포트를 듣기로 바꿉니다.",
    "20 seconds: the old news expires. S3 tells S2 the root is S1, and starts listening.",
    { notes: [{ from: 3, to: 2, root: 1 }] },
  );
  far.show(
    MAX_AGE + FORWARD_DELAY,
    "b",
    [SPARE],
    "35초, 배우기입니다. 여기서부터는 앞의 경우와 같습니다. B 는 여전히 혼자입니다.",
    "35 seconds: learning. From here it is the same as before. B is still cut off.",
  );
  far.show(
    MAX_AGE + 2 * FORWARD_DELAY,
    "b",
    [SPARE],
    "50초, 전달입니다. B 의 말이 S3 을 거쳐 갑니다. 실험에서는 50.9초 동안 끊겼습니다.",
    "50 seconds: forwarding. B's words go through S3. We measured a gap of 50.9 seconds.",
  );
  far.show(
    MAX_AGE + 2 * FORWARD_DELAY,
    "b",
    [SPARE],
    "20 더하기 15 더하기 15 입니다. 이웃에게 묻지 않고 시간으로만 안전을 확인한 값입니다.",
    "That is 20 + 15 + 15: the price of using only time, and never asking the neighbour.",
    { rows: [0, 1, 2] },
  );

  return [
    { label: say("켰을 때", "Power on"), frames: boot.frames },
    { label: say("제 선이 끊기면", "Its own cable"), frames: near.frames },
    { label: say("먼 선이 끊기면", "A far cable"), frames: far.frames },
  ];
}
