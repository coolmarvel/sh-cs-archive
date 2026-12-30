// "루트는 누구다" 라는 알림(BPDU)의 그림. "루트 뽑기", "30초와 50초", "RSTP" 가 함께 쓴다.
import type { Tone } from "@/components/stage";
import type { SwitchId } from "../switch-loop/ring";
import type { Word } from "../switch-loop/ring-art";

/** 색은 누구를 루트라고 하는지다 */
export const ROOT_TONE: Record<SwitchId, Tone> = { 1: "violet", 2: "teal", 3: "focus" };

/** 선을 건너는 알림 하나 */
export interface Note {
  from: SwitchId;
  to: SwitchId;
  root: SwitchId;
}

export const claim = ({ from, to, root }: Note, ko: boolean): Word => ({
  id: `note-${from}-${to}-${root}`,
  from,
  to,
  text: ko ? `루트 S${root}` : `Root S${root}`,
  tone: ROOT_TONE[root],
});
