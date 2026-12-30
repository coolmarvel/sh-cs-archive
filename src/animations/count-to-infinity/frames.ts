// 무한까지 세기 (NET-020, RFC 2453 3.4.2 ~ 3.4.4): 끊긴 길이 이웃의 소문으로 되살아나 거리가 16 까지 1씩 는다.
// 고치는 규칙은 거리 벡터 장면의 것을 그대로 쓴다. 나뉜 지평선은 두 대의 속임을 막지만 셋이 도는 고리는 막지 못한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FAR, hear, type Row } from "../distance-vector/frames";

export type Name = "A" | "B" | "C";
export type Rows = Readonly<Partial<Record<Name, Row>>>;

export interface Word {
  from: Name;
  to: Name;
  /** 말한 거리. 그 네트워크를 빼고 말했으면 null */
  hops: number | null;
  /** 가는 길에 사라졌나 */
  lost?: boolean;
}

/** 누가 얼마라고 적었나 */
export interface Entry {
  by: Name;
  hops: number;
}

export interface RumorState {
  shape: "pair" | "split" | "ring";
  rows: Rows;
  /** B 와 네트워크 사이가 끊겼나 */
  cut: boolean;
  words: readonly Word[];
  /** 끊긴 뒤로 적은 거리의 차례 */
  log: readonly Entry[];
  /** 패킷이 라우터 사이를 맴도나 */
  loop: boolean;
}

/** 거리를 다 세면 늘어놓을 칸의 수 */
export const CELLS = FAR - 2;

const LINKS: Record<RumorState["shape"], readonly Name[]> = {
  pair: ["A", "B"],
  split: ["A", "B"],
  ring: ["A", "B", "C"],
};
export const namesOf = (shape: RumorState["shape"]) => LINKS[shape];

/** 패킷이 다음 홉을 따라가다 이미 지난 라우터로 돌아오나 */
export function circles(rows: Rows, start: Name): boolean {
  const seen = new Set<Name>();
  for (let at: Name | null = start; at;) {
    if (seen.has(at)) return true;
    seen.add(at);
    const row: Row | undefined = rows[at];
    at = row && row.hops < FAR ? (row.via as Name | null) : null;
  }
  return false;
}

export function describe(s: RumorState): string {
  return [
    namesOf(s.shape)
      .map((n) => `${n} ${s.rows[n]?.hops}${s.rows[n]?.via ? ` via ${s.rows[n]?.via}` : ""}`)
      .join(", "),
    s.cut ? "cut" : "whole",
    s.words
      .map((w) => `${w.from} to ${w.to}: ${w.hops ?? "nothing"}${w.lost ? " (lost)" : ""}`)
      .join(", "),
    s.log.length ? `log ${s.log.map((e) => `${e.by}${e.hops}`).join(" ")}` : "",
    s.loop ? "loop" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<RumorState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  /** 한 시나리오의 라우터들. 말을 전하면 규칙대로 고치고 적은 값을 남긴다 */
  function group(shape: RumorState["shape"], start: Rows) {
    const frames: Frame<RumorState>[] = [];
    let rows = start;
    let cut = false;
    let log: readonly Entry[] = [];
    let words: Word[] = [];
    const tell = (from: Name, to: Name, count = true) => {
      const hops = rows[from]?.hops ?? FAR;
      const next = hear(rows[to] ?? null, from, hops);
      words.push({ from, to, hops });
      if (!next) return;
      rows = { ...rows, [to]: next };
      if (count) log = [...log, { by: to, hops: next.hops }];
    };
    return {
      tell,
      /** 말했지만 닿지 않았거나, 그 네트워크를 빼고 말했다 */
      note: (word: Word) => words.push(word),
      snap: () => {
        cut = true;
        rows = { ...rows, B: { hops: FAR, via: null } };
      },
      hops: (n: Name) => rows[n]?.hops ?? FAR,
      show: (ko: string, en: string, loop = false, said = true) => {
        frames.push({
          state: { shape, rows, cut, words: said ? words : [], log, loop },
          caption: say(ko, en),
        });
        words = [];
      },
      frames,
    };
  }

  const two: Rows = { A: { hops: 2, via: "B" }, B: { hops: 1, via: null } };

  const pair = group("pair", two);
  pair.show(
    "10.9.0.0/24 는 B 에 붙어 있습니다. A 는 B 에게서 배워 거리 2 라고 적었습니다.",
    "10.9.0.0/24 is attached to B. A learned of it from B and wrote distance 2.",
  );
  pair.snap();
  pair.show(
    `B 의 선이 끊겼습니다. B 는 거리를 ${FAR}, 곧 갈 수 없음으로 고칩니다.`,
    `B's cable is cut. B sets the distance to ${FAR}, which means it cannot be reached.`,
  );
  pair.tell("A", "B");
  pair.show(
    "B 가 알리기도 전에 A 의 정기 알림이 옵니다. B 는 1을 더해 3, 다음 홉 A 로 적습니다.",
    "Before B tells anyone, A's regular update arrives. B adds 1 and writes 3, next hop A.",
  );
  pair.show(
    "A 가 말한 길은 B 를 지나는 길입니다. 패킷은 둘 사이를 오가다 TTL 이 다해 버려집니다.",
    "The way A spoke of runs through B itself. Packets bounce between them until the TTL runs out.",
    true,
  );
  pair.tell("B", "A");
  pair.show(
    "B 가 3 이라고 알립니다. A 는 쓰던 이웃의 말이라 받아들여 4 로 고칩니다.",
    "B tells A 3. It comes from the neighbor in use, so A accepts it and writes 4.",
  );
  pair.tell("A", "B");
  pair.show(
    "A 가 4 라고 알리면 B 는 5 로 고칩니다. 서로의 소문에 1씩 얹고 있습니다.",
    "A tells B 4, so B writes 5. Each keeps adding 1 to the other's rumor.",
  );
  while (pair.hops("B") < FAR - 1) {
    pair.tell("B", "A");
    pair.tell("A", "B");
  }
  pair.show(
    "말이 오갈 때마다 1씩 늘어 B 가 15 까지 적었습니다. 그동안 패킷은 계속 맴돕니다.",
    "It grew by 1 with every update, and B is at 15 now. All that time packets have been circling.",
    true,
    false,
  );
  pair.tell("B", "A");
  pair.tell("A", "B", false);
  pair.show(
    `다음은 ${FAR}, 갈 수 없다는 뜻입니다. 끝을 ${FAR} 으로 정해 두었기에 여기서 멈춥니다.`,
    `Next comes ${FAR}, which means unreachable. It stops here because ${FAR} was chosen as the end.`,
    false,
    false,
  );

  const split = group("split", two);
  split.show(
    "같은 두 대에 규칙을 하나 더합니다. 배운 길을 가르쳐 준 이웃에게는 말하지 않습니다.",
    "The same two, with one more rule: do not tell a neighbor about a way learned from it.",
  );
  split.snap();
  split.show(
    `선이 끊기고 B 는 ${FAR} 으로 고칩니다. 여기까지는 앞과 같습니다.`,
    `The cable is cut and B writes ${FAR}. Up to here it is the same as before.`,
  );
  split.note({ from: "A", to: "B", hops: null });
  split.show(
    "A 의 정기 알림이 오지만 그 네트워크는 빠져 있습니다. B 가 속을 말이 없습니다.",
    "A's regular update arrives, but that network is left out. There is nothing to fool B.",
  );
  split.note({ from: "A", to: "B", hops: FAR });
  split.show(
    `빼는 대신 ${FAR} 이라고 되돌려 말하기도 합니다. 나를 지나서는 못 간다고 못 박는 것입니다.`,
    `Some say ${FAR} back instead of leaving it out. It spells out: you cannot get there through me.`,
  );
  split.tell("B", "A", false);
  split.show(
    `이제 B 가 ${FAR} 이라고 알리고 A 도 ${FAR} 으로 고칩니다. 말 한 번으로 끝났습니다.`,
    `Now B tells A ${FAR}, and A writes ${FAR} too. One message, and it is over.`,
  );

  const ring = group("ring", { ...two, C: { hops: 2, via: "B" } });
  ring.show(
    "이번에는 셋이 서로 이어져 있습니다. A 와 C 는 저마다 B 에게서 배워 거리 2 입니다.",
    "Now three routers, each linked to the other two. A and C both learned it from B: distance 2.",
  );
  ring.snap();
  ring.tell("B", "C", false);
  ring.note({ from: "B", to: "A", hops: FAR, lost: true });
  ring.show(
    `B 의 선이 끊겨 ${FAR} 이라고 알립니다. C 는 들었는데 A 에게 가던 것은 사라졌습니다.`,
    `B's cable is cut and B tells them ${FAR}. C hears it, but the copy for A gets lost.`,
  );
  ring.tell("A", "C");
  ring.show(
    "A 가 C 에게 2 라고 알립니다. B 에게서 배운 길이니 C 에게는 말해도 됩니다.",
    "A tells C 2. A learned this way from B, so telling C does not break the rule.",
  );
  ring.tell("C", "B");
  ring.show(
    "C 는 A 에게서 배운 3 을 B 에게 알립니다. B 는 4, 다음 홉 C 로 적습니다.",
    "C passes the 3 it learned from A on to B. B writes 4, next hop C.",
  );
  ring.tell("B", "A");
  ring.show(
    "B 가 A 에게 4 라고 알리고 A 는 5 로 고칩니다. 소문이 한 바퀴 돌아왔습니다.",
    "B tells A 4, and A writes 5. The rumor has come full circle.",
  );
  ring.show(
    "패킷도 A, B, C 를 맴돕니다. 그런데 규칙을 어긴 라우터는 없습니다.",
    "Packets circle through A, B and C as well. Yet no router broke the rule.",
    true,
  );
  while (ring.hops("B") < FAR) {
    ring.tell("A", "C");
    ring.tell("C", "B");
    ring.tell("B", "A", ring.hops("B") < FAR);
  }
  ring.tell("A", "C", false);
  ring.show(
    `한 바퀴에 3씩 늘어 ${FAR} 까지 갑니다. 셋이 도는 소문은 ${FAR} 에서야 멈춥니다.`,
    `Each round adds 3, up to ${FAR}. A rumor going around three routers stops only at ${FAR}.`,
    false,
    false,
  );

  return [
    { label: say("둘이 속으면", "Two fool each other"), frames: pair.frames },
    { label: say("되돌리지 않기", "Do not tell it back"), frames: split.frames },
    { label: say("셋이 돌면", "A ring of three"), frames: ring.frames },
  ];
}
