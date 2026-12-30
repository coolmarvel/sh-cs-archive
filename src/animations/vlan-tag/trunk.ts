// 스위치 둘과 그 사이의 선 하나 (NET-016). "태그와 트렁크" 와 "네이티브 VLAN" 이 함께 쓴다.
// 태그를 붙이고 떼는 규칙은 onTrunk, offTrunk 둘이다.
import type { Frame } from "@/lib/player/player";

export type PcId = "a" | "b" | "c" | "d";
export const PCS: readonly PcId[] = ["a", "b", "c", "d"];
/** 급여는 10, 손님은 20. A 와 B 는 S1 에, C 와 D 는 S2 에 꽂혀 있다 */
export const VLAN: Readonly<Record<PcId, number>> = { a: 10, b: 20, c: 10, d: 20 };
export const SIDE: Readonly<Record<PcId, 1 | 2>> = { a: 1, b: 1, c: 2, d: 2 };
const other = (side: 1 | 2) => (side === 1 ? 2 : 1);

/** 트렁크의 한쪽 끝: 지나갈 수 있는 VLAN 들과, 태그 없이 다루는 VLAN */
export interface End {
  allowed: readonly number[];
  native: number | null;
}
export type Ends = Readonly<Record<1 | 2, End>>;

/** 보내는 스위치가 트렁크로 내보낼 때: 태그 번호, 태그 없음(0), 내보내지 않음(null) */
export const onTrunk = (vlan: number, end: End): number | null =>
  vlan === end.native ? 0 : end.allowed.includes(vlan) ? vlan : null;

/** 받는 스위치가 읽은 VLAN. 받을 수 없는 번호면 null */
export const offTrunk = (tag: number, end: End): number | null =>
  tag === 0 ? end.native : end.allowed.includes(tag) ? tag : null;

export interface TrunkState {
  kind: "trunk";
  ends: Ends;
  /** 같은 말은 같은 번호 */
  no: number;
  frame: { src: PcId; wants: PcId } | null;
  /** 보낸 쪽 스위치, 선 위, 받는 쪽 스위치, 받는 쪽 PC 들 */
  at: "near" | "trunk" | "far" | "out";
  /** 선 위의 태그 번호. 0 이면 태그가 없다 */
  tag: number | null;
  /** 받는 스위치가 읽은 VLAN */
  read: number | null;
  /** 말을 들은 PC 들 */
  heard: readonly PcId[];
  /** 제자리에서 버려졌다 */
  dropped: boolean;
  /** 답을 받지 못한 PC */
  failed: PcId | null;
  /** 마지막에 보이는 이어진 모습: 번호가 같은 둘씩(groups), 막혀야 할 A 와 D 가 통함(leak) */
  linked: "groups" | "leak" | null;
  /** 결론 한 줄 */
  note: { text: string; tone: "done" | "danger" | "focus" } | null;
}

const RESTING = {
  kind: "trunk",
  frame: null,
  at: "near",
  tag: null,
  read: null,
  heard: [],
  dropped: false,
  failed: null,
  linked: null,
  note: null,
} as const;

export function describeTrunk(s: TrunkState): string {
  const end = (n: 1 | 2) =>
    `S${n} allows ${s.ends[n].allowed.join(" ")}${s.ends[n].native ? ` native ${s.ends[n].native}` : ""}`;
  return [
    end(1),
    end(2),
    s.frame ? `${s.frame.src} asks for ${s.frame.wants}` : "quiet",
    ...(s.frame ? [s.dropped ? `dropped at ${s.at}` : `at ${s.at}`] : []),
    ...(s.tag === null ? [] : [s.tag ? `tag ${s.tag}` : "no tag"]),
    ...(s.read === null ? [] : [`read as VLAN ${s.read}`]),
    ...(s.heard.length ? [`heard by ${s.heard.join(" ")}`] : []),
    ...(s.failed ? [`${s.failed} gives up`] : []),
    ...(s.linked ? [s.linked === "leak" ? "a and d connected" : "both groups connected"] : []),
  ].join(" | ");
}

/** 단계를 차례로 적는 도구. 태그와 듣는 PC 는 규칙이 정한다 */
export function trunkStory(ends: Ends, say: (ko: string, en: string) => string) {
  const frames: Frame<TrunkState>[] = [];
  let s: TrunkState = { ends, no: 0, ...RESTING };
  const show = (next: Partial<TrunkState>, ko: string, en: string) => {
    s = { ...s, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  return {
    frames,
    show,
    set: (next: Ends, ko: string, en: string) => show({ ...RESTING, ends: next }, ko, en),
    /** PC 가 모두에게 묻는 말이 제 스위치에 왔다 */
    ask: (src: PcId, wants: PcId, ko: string, en: string) =>
      show({ ...RESTING, no: s.no + 1, frame: { src, wants } }, ko, en),
    /** 트렁크로 내보낸다. 나갈 수 없으면 그 자리에서 버린다 */
    cross: (ko: string, en: string) => {
      const tag = onTrunk(VLAN[s.frame!.src], s.ends[SIDE[s.frame!.src]]);
      show(tag === null ? { dropped: true } : { at: "trunk", tag }, ko, en);
    },
    /** 건너편 스위치가 번호를 읽는다 */
    read: (ko: string, en: string) =>
      show({ at: "far", read: offTrunk(s.tag!, s.ends[other(SIDE[s.frame!.src])]) }, ko, en),
    /** 그 번호가 적힌 포트로 태그를 떼고 내보낸다 */
    deliver: (ko: string, en: string) => {
      const far = other(SIDE[s.frame!.src]);
      const heard = PCS.filter((pc) => SIDE[pc] === far && VLAN[pc] === s.read);
      show({ at: "out", tag: null, heard }, ko, en);
    },
    rest: (next: Partial<TrunkState>, ko: string, en: string) =>
      show({ ...RESTING, ...next }, ko, en),
  };
}
