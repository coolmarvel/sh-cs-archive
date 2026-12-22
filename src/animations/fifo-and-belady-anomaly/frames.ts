// FIFO 와 Belady 의 이상 현상 (레슨 fifo-and-belady-anomaly).
// 시나리오 0: Belady 참조열 FIFO 3칸 -> 부재 9, 적중 3.
// 시나리오 1: Belady 참조열 FIFO 4칸 -> 7번째 참조 5 가 1 을 내보내며 연쇄 부재 -> 부재 10 (이상 현상).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface FifoState {
  mode: "fifo3" | "fifo4";
  refLabel: string;
  slots: { label: string; sub: string; tone: Tone; lift?: boolean }[];
  faults: number;
  hits: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<FifoState>[] {
  const ko = locale === "ko";

  const fifo3: Frame<FifoState>[] = [
    {
      state: {
        mode: "fifo3",
        refLabel: ko ? "참조 1..3: 1, 2, 3" : "Refs 1..3: 1, 2, 3",
        slots: [
          { label: "F0: 1", sub: ko ? "입장 #1" : "in #1", tone: "active" },
          { label: "F1: 2", sub: ko ? "입장 #2" : "in #2", tone: "active" },
          { label: "F2: 3", sub: ko ? "입장 #3" : "in #3", tone: "active" },
        ],
        faults: 3,
        hits: 0,
        verdict: ko
          ? "FIFO 3칸: 들어온 순서(#1, #2, #3)대로 줄을 선다"
          : "FIFO 3 frames: queued strictly by load order (#1, #2, #3)",
        verdictTone: "idle",
      },
      caption: ko
        ? "1, 2, 3 이 차례로 들어왔다. 가장 먼저 온 F0(1)이 교체 1순위다."
        : "Pages 1, 2, 3 fill the queue; oldest entry F0 (1) goes out first.",
    },
    {
      state: {
        mode: "fifo3",
        refLabel: ko ? "참조 4..6: 4, 1, 2" : "Refs 4..6: 4, 1, 2",
        slots: [
          { label: "F0: 4", sub: ko ? "입장 #4" : "in #4", tone: "focus" },
          { label: "F1: 1", sub: ko ? "입장 #5" : "in #5", tone: "focus" },
          { label: "F2: 2", sub: ko ? "입장 #6" : "in #6", tone: "focus" },
        ],
        faults: 6,
        hits: 0,
        verdict: ko
          ? "4, 1, 2 가 1, 2, 3 을 차례로 밀어내며 부재 6번"
          : "4, 1, 2 evict 1, 2, 3 in FIFO order (6 faults)",
        verdictTone: "focus",
      },
      caption: ko
        ? "4 가 1 을, 1 이 2 를, 2 가 3 을 차례로 밀어내 부재 6번이 된다."
        : "4 evicts 1, 1 evicts 2, and 2 evicts 3 in strict FIFO order.",
    },
    {
      state: {
        mode: "fifo3",
        refLabel: ko ? "참조 7..9: 5, 1, 2" : "Refs 7..9: 5, 1, 2",
        slots: [
          { label: "F0: 5", sub: ko ? "4 교체(#7)" : "replaced 4", tone: "active" },
          { label: "F1: 1", sub: ko ? "적중 (#5 유지)" : "hit (in #5)", tone: "done", lift: true },
          { label: "F2: 2", sub: ko ? "적중 (#6 유지)" : "hit (in #6)", tone: "done", lift: true },
        ],
        faults: 7,
        hits: 2,
        verdict: ko
          ? "5 가 4 를 밀고 1, 2 가 연속 적중 (입장 시각은 불변)"
          : "5 evicts 4; 1 and 2 hit (load times stay unchanged)",
        verdictTone: "done",
      },
      caption: ko
        ? "참조 7 에서 5 가 4 를 내보낸 뒤 1 과 2 가 연달아 적중한다."
        : "At ref 7, 5 replaces 4; then 1 and 2 hit without updating load time.",
    },
    {
      state: {
        mode: "fifo3",
        refLabel: ko ? "참조 10..12: 3, 4, 5 끝" : "Refs 10..12: 3, 4, 5",
        slots: [
          { label: "F0: 5", sub: ko ? "12번째 적중!" : "hit at #12!", tone: "done", lift: true },
          { label: "F1: 3", sub: ko ? "입장 #10" : "in #10", tone: "active" },
          { label: "F2: 4", sub: ko ? "입장 #11" : "in #11", tone: "active" },
        ],
        faults: 9,
        hits: 3,
        verdict: ko ? "FIFO 3칸 최종: 부재 9번, 적중 3번" : "FIFO 3-frame total: 9 faults, 3 hits",
        verdictTone: "done",
      },
      caption: ko
        ? "3 과 4 는 부재지만 마지막 5 가 적중해 3칸은 총 부재 9번이다."
        : "3 and 4 miss, but final ref 5 hits: 3 frames finish with 9 faults.",
    },
  ];

  const fifo4: Frame<FifoState>[] = [
    {
      state: {
        mode: "fifo4",
        refLabel: ko ? "참조 1..6 (1, 2 적중)" : "Refs 1..6 (1, 2 hit)",
        slots: [
          { label: "F0: 1", sub: ko ? "입장 #1" : "in #1", tone: "done" },
          { label: "F1: 2", sub: ko ? "입장 #2" : "in #2", tone: "done" },
          { label: "F2: 3", sub: ko ? "입장 #3" : "in #3", tone: "active" },
          { label: "F3: 4", sub: ko ? "입장 #4" : "in #4", tone: "active" },
        ],
        faults: 4,
        hits: 2,
        verdict: ko
          ? "4칸이라 1..4 가 다 들어가 5, 6번째(1, 2)가 적중!"
          : "4 frames hold 1..4, so refs 5 and 6 (1, 2) both hit!",
        verdictTone: "done",
      },
      caption: ko
        ? "프레임이 4칸이라 6번째 참조까지는 부재 4, 적중 2 로 순조롭다."
        : "With 4 frames, refs 1..6 look great: only 4 faults and 2 hits.",
    },
    {
      state: {
        mode: "fifo4",
        refLabel: ko ? "7번째 참조: 5 (부재!)" : "Ref 7: page 5 (miss!)",
        slots: [
          {
            label: "F0: 1 -> 5",
            sub: ko ? "가장 오래(#1) 교체" : "oldest #1 out!",
            tone: "danger",
            lift: true,
          },
          { label: "F1: 2", sub: ko ? "입장 #2" : "in #2", tone: "dark" },
          { label: "F2: 3", sub: ko ? "입장 #3" : "in #3", tone: "dark" },
          { label: "F3: 4", sub: ko ? "입장 #4" : "in #4", tone: "dark" },
        ],
        faults: 5,
        hits: 2,
        verdict: ko
          ? "함정: 바로 다음(8번째)에 쓸 페이지 1 을 지금 내보냄!"
          : "Trap: evicts page 1 right before ref 8 needs page 1!",
        verdictTone: "danger",
      },
      caption: ko
        ? "7번째 참조 5 가 가장 먼저 들어온 1 을 내보내는데 다음 참조가 1 이다."
        : "Ref 7 evicts oldest page 1 right before ref 8 asks for page 1.",
    },
    {
      state: {
        mode: "fifo4",
        refLabel: ko ? "참조 8..11 연쇄 부재" : "Refs 8..11 cascade",
        slots: [
          { label: "F0: 4", sub: ko ? "5 교체(#11)" : "out 5 (#11)", tone: "danger" },
          { label: "F1: 1", sub: ko ? "2 교체(#8)" : "out 2 (#8)", tone: "danger" },
          { label: "F2: 2", sub: ko ? "3 교체(#9)" : "out 3 (#9)", tone: "danger" },
          { label: "F3: 3", sub: ko ? "4 교체(#10)" : "out 4 (#10)", tone: "danger" },
        ],
        faults: 9,
        hits: 2,
        verdict: ko
          ? "1 이 2 를, 2 가 3 을, 3 이 4 를, 4 가 5 를 줄줄이 밀어냄"
          : "1 evicts 2, 2 evicts 3, 3 evicts 4, 4 evicts 5 in a chain",
        verdictTone: "danger",
      },
      caption: ko
        ? "매번 바로 다음에 쓸 페이지를 내보내는 최악의 연쇄가 이어진다."
        : "Every eviction throws out the exact page needed on the next step.",
    },
    {
      state: {
        mode: "fifo4",
        refLabel: ko ? "12번째 참조: 5 (부재!)" : "Ref 12: page 5 (miss!)",
        slots: [
          { label: "F0: 4", sub: ko ? "입장 #11" : "in #11", tone: "focus" },
          { label: "F1: 5", sub: ko ? "1 교체(#12)" : "out 1 (#12)", tone: "danger", lift: true },
          { label: "F2: 2", sub: ko ? "입장 #9" : "in #9", tone: "focus" },
          { label: "F3: 3", sub: ko ? "입장 #10" : "in #10", tone: "focus" },
        ],
        faults: 10,
        hits: 2,
        verdict: ko
          ? "Belady 의 이상 현상: 4칸(10번) > 3칸(9번) 부재 증가!"
          : "Belady's anomaly: 4 frames (10) > 3 frames (9) faults!",
        verdictTone: "danger",
      },
      caption: ko
        ? "마지막 5 까지 부재가 나 4칸이 10번으로 3칸(9번)보다 나빠진다."
        : "Even ref 5 misses, ending with 10 faults vs 9 on 3 frames.",
    },
  ];

  return [
    { label: ko ? "FIFO 3칸 (부재 9)" : "FIFO 3f (9)", frames: fifo3 },
    { label: ko ? "FIFO 4칸 (부재 10)" : "FIFO 4f (10!)", frames: fifo4 },
  ];
}

export function describe(s: FifoState): string {
  return `${s.mode} faults=${s.faults} hits=${s.hits} ${s.refLabel}`;
}
