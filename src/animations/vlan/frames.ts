// VLAN: 스위치 하나를 여러 대처럼 (NET-016, CASE-706). 규칙은 onFrame 하나다. 들어온 포트에 적힌 번호를 보고,
// 출발지를 그 번호의 표에 적고, 같은 번호가 적힌 포트 안에서만 보낼 곳을 고른다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type PcId = "a" | "b" | "c" | "d";
export const PCS: readonly PcId[] = ["a", "b", "c", "d"];
export const PORT: Record<PcId, number> = { a: 1, b: 2, c: 3, d: 4 };
/** MAC 끝 두 글자. 앞은 모두 02:00:00:00:00 으로 같다 */
export const MAC: Record<PcId, string> = { a: "0a", b: "0b", c: "0c", d: "0d" };

/** 포트마다 적힌 VLAN 번호 */
export type Numbers = Readonly<Record<PcId, number>>;
/** 아무것도 적지 않으면 모든 포트가 VLAN 1 이다 */
export const ONE: Numbers = { a: 1, b: 1, c: 1, d: 1 };
export const SPLIT: Numbers = { a: 10, b: 20, c: 10, d: 20 };

export interface Row {
  vlan: number;
  mac: string;
  port: number;
}

/** 프레임 하나를 받은 스위치가 내보낼 곳들. 표에 출발지를 적는다 */
export function onFrame(table: Row[], numbers: Numbers, src: PcId, dst: PcId | "all"): PcId[] {
  const vlan = numbers[src];
  const known = (pc: PcId) => table.find((r) => r.vlan === vlan && r.mac === MAC[pc]);
  if (!known(src)) table.push({ vlan, mac: MAC[src], port: PORT[src] });
  const same = PCS.filter((pc) => pc !== src && numbers[pc] === vlan);
  const at = dst === "all" ? undefined : known(dst);
  return at ? same.filter((pc) => PORT[pc] === at.port) : same;
}

export interface VlanState {
  numbers: Numbers;
  /** 같은 프레임은 같은 번호 */
  no: number;
  /** 지금 오가는 말. wants 는 찾는 상대이고 답이면 null */
  frame: { src: PcId; dst: PcId | "all"; wants: PcId | null } | null;
  /** 스위치 앞에 있거나, 이 PC 들에게 가고 있다 */
  at: "switch" | readonly PcId[];
  table: readonly Row[];
  /** 방금 적은 줄의 MAC */
  row: string | null;
  /** 스위치가 번호를 읽는 포트 */
  reading: PcId | null;
  /** 저를 찾지 않는데 들은 PC */
  bothered: readonly PcId[];
  /** 말을 받아들인 PC */
  taken: PcId | null;
  /** 답을 받지 못한 PC */
  failed: PcId | null;
  /** 번호가 같은 둘씩 이어진 모습을 함께 보인다 */
  pairs: boolean;
}

export function describe(s: VlanState): string {
  const { frame } = s;
  return [
    `ports ${PCS.map((pc) => `${PORT[pc]}=${s.numbers[pc]}`).join(" ")}`,
    `table ${s.table.map((r) => `${r.vlan}/${r.mac}=${r.port}`).join(" ") || "empty"}`,
    frame
      ? `${frame.wants ? `${frame.src} asks for ${frame.wants}` : `${frame.src} answers ${frame.dst}`} ${
          s.at === "switch" ? "at the switch" : `out to ${s.at.join(" ")}`
        }`
      : "quiet",
    ...(s.bothered.length ? [`also heard by ${s.bothered.join(" ")}`] : []),
    ...(s.taken ? [`taken by ${s.taken}`] : []),
    ...(s.failed ? [`${s.failed} gives up`] : []),
    ...(s.pairs ? ["two groups at once"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<VlanState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(numbers: Numbers) {
    const frames: Frame<VlanState>[] = [];
    const table: Row[] = [];
    let s: VlanState = {
      numbers,
      no: 0,
      frame: null,
      at: "switch",
      table: [],
      row: null,
      reading: null,
      bothered: [],
      taken: null,
      failed: null,
      pairs: false,
    };
    let out: PcId[] = [];
    const show = (next: Partial<VlanState>, ko: string, en: string) => {
      s = {
        ...s,
        row: null,
        reading: null,
        bothered: [],
        taken: null,
        ...next,
        table: [...table],
      };
      frames.push({ state: s, caption: say(ko, en) });
    };
    const arrive = (src: PcId, dst: PcId | "all", wants: PcId | null, ko: string, en: string) => {
      out = onFrame(table, numbers, src, dst);
      show(
        {
          no: s.no + 1,
          frame: { src, dst, wants },
          at: "switch",
          row: MAC[src],
          reading: src,
        },
        ko,
        en,
      );
    };
    return {
      frames,
      show,
      ask: (src: PcId, wants: PcId, ko: string, en: string) => arrive(src, "all", wants, ko, en),
      answer: (src: PcId, dst: PcId, ko: string, en: string) => arrive(src, dst, null, ko, en),
      send: (next: Partial<VlanState>, ko: string, en: string) =>
        show({ at: out, ...next }, ko, en),
      stop: (next: Partial<VlanState>, ko: string, en: string) =>
        show({ frame: null, at: "switch", ...next }, ko, en),
    };
  }

  const flat = story(ONE);
  flat.show(
    {},
    "스위치 하나에 PC 넷을 꽂았습니다. 포트에 적힌 VLAN 번호는 모두 1 입니다.",
    "Four PCs are plugged into one switch. Every port carries VLAN number 1.",
  );
  flat.ask(
    "a",
    "c",
    "급여 A 가 급여 C 를 찾습니다. C 의 MAC 을 몰라 모두에게 묻습니다.",
    "Payroll A looks for payroll C. It does not know C's MAC, so it asks everyone.",
  );
  flat.send(
    {},
    "스위치는 들어온 1번 포트만 빼고 모두 내보냅니다.",
    "The switch sends the question out of every port except port 1, where it came in.",
  );
  flat.send(
    { bothered: ["b", "d"], taken: "c" },
    "C 만 들으면 되는 말을 손님 B 와 D 도 들었습니다.",
    "Only C needed to hear it, but guests B and D heard it too.",
  );
  flat.answer("c", "a", "C 가 A 에게 답합니다.", "C answers A.");
  flat.send(
    { taken: "a" },
    "답은 A 에게만 갑니다. 하지만 질문은 이미 모두가 들었습니다.",
    "The answer goes to A only. The question, though, has already been heard by all.",
  );
  flat.stop(
    { bothered: ["b", "d"] },
    "한 망이면 모두에게 하는 말은 모두에게 갑니다. PC 가 늘수록 더합니다.",
    "On one network, words for everyone reach everyone. More PCs only make it worse.",
  );

  const split = story(SPLIT);
  split.show(
    {},
    "포트의 번호를 바꿔 적습니다. A 와 C 의 포트는 10, B 와 D 의 포트는 20 입니다.",
    "Now the ports get new numbers: 10 for A and C, 20 for B and D.",
  );
  split.ask(
    "a",
    "c",
    "A 가 다시 묻습니다. 10 이 적힌 포트로 들어왔으니 VLAN 10 의 말입니다.",
    "A asks again. The question came in on a port marked 10, so it belongs to VLAN 10.",
  );
  split.send(
    { taken: "c" },
    "스위치는 10 이 적힌 포트로만 내보냅니다. B 와 D 는 조용합니다.",
    "The switch sends it out only of ports marked 10. B and D hear nothing.",
  );
  split.answer(
    "c",
    "a",
    "C 의 답도 VLAN 10 의 말입니다. MAC 표에도 번호와 함께 적습니다.",
    "C's answer belongs to VLAN 10 too. The MAC table notes the number along with it.",
  );
  split.send({ taken: "a" }, "답은 1번 포트의 A 에게 갑니다.", "The answer goes to A on port 1.");
  split.ask(
    "b",
    "d",
    "이번에는 손님 B 가 D 를 찾습니다. 20 이 적힌 포트로 들어왔습니다.",
    "Now guest B looks for D. This one came in on a port marked 20.",
  );
  split.send(
    { taken: "d" },
    "20 이 적힌 포트로만 나갑니다. 급여 쪽 A 와 C 는 듣지 못합니다.",
    "It leaves only by ports marked 20. Payroll's A and C never hear it.",
  );
  split.stop(
    { pairs: true },
    "상자는 하나인데, 10 을 잇는 스위치와 20 을 잇는 스위치가 따로 있는 셈입니다.",
    "It is one box, yet it works like two: one switch joining the 10s, another joining the 20s.",
  );

  const apart = story(SPLIT);
  apart.show(
    {},
    "번호는 그대로 둡니다. 이번에는 A 가 번호가 다른 B 를 찾습니다.",
    "The numbers stay as they are. This time A looks for B, whose number is different.",
  );
  apart.ask(
    "a",
    "b",
    "A 가 B 의 MAC 을 묻습니다. 이 말도 VLAN 10 의 말입니다.",
    "A asks for B's MAC. This question belongs to VLAN 10 as well.",
  );
  apart.send(
    { bothered: ["c"] },
    "10 이 적힌 C 에게만 갑니다. C 는 저를 찾는 말이 아니라 버립니다.",
    "It goes only to C, whose port is marked 10. C drops it: the question is not about C.",
  );
  apart.stop(
    { failed: "a" },
    "B 는 묻는 말을 듣지 못해 답도 없습니다. A 는 몇 번 더 묻다가 포기합니다.",
    "B never heard the question, so there is no answer. A asks a few more times and gives up.",
  );
  apart.stop(
    { failed: "a", pairs: true },
    "같은 스위치에 꽂혀 있어도 번호가 다르면 남의 망입니다. 건너가려면 라우터가 있어야 합니다.",
    "Same switch, different number, different network. Crossing over takes a router.",
  );

  return [
    { label: say("번호가 모두 1", "All marked 1"), frames: flat.frames },
    { label: say("10 과 20 으로", "Split 10 and 20"), frames: split.frames },
    { label: say("다른 번호를 찾으면", "Ask another VLAN"), frames: apart.frames },
  ];
}
