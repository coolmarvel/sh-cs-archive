// LRU: 최근 사용 기록과 스택 성질 (레슨 lru-and-locality).
// 시나리오 0: Belady 참조열 LRU 3칸에서 적중 시 마지막 사용 시각 갱신(부재 10, 4칸은 8).
// 시나리오 1: 스택 성질 C(3) subset C(4) 비교 (LRU 성립 대 FIFO 위반).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface LruState {
  mode: "lru-trace" | "stack-prop";
  refLabel: string;
  slots: { label: string; sub: string; tone: Tone; lift?: boolean }[];
  faults: number;
  hits: number;
  stage: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<LruState>[] {
  const ko = locale === "ko";

  const lruTrace: Frame<LruState>[] = [
    {
      state: {
        mode: "lru-trace",
        refLabel: ko ? "참조 1..3: 1, 2, 3" : "Refs 1..3: 1, 2, 3",
        slots: [
          { label: "F0: 1", sub: ko ? "사용 #1" : "used #1", tone: "active" },
          { label: "F1: 2", sub: ko ? "사용 #2" : "used #2", tone: "active" },
          { label: "F2: 3", sub: ko ? "사용 #3" : "used #3", tone: "active" },
        ],
        faults: 3,
        hits: 0,
        stage: 0,
        verdict: ko
          ? "LRU 는 페이지마다 마지막 사용 시각을 기록한다"
          : "LRU tracks the last-used timestamp for every frame",
        verdictTone: "idle",
      },
      caption: ko
        ? "가장 오래 쓰지 않은 페이지(가장 작은 사용 시각)를 내보낸다."
        : "LRU evicts the page with the oldest last-used timestamp.",
    },
    {
      state: {
        mode: "lru-trace",
        refLabel: ko ? "참조 4..7: 4, 1, 2, 5" : "Refs 4..7: 4, 1, 2, 5",
        slots: [
          { label: "F0: 5", sub: ko ? "사용 #7" : "used #7", tone: "focus" },
          { label: "F1: 1", sub: ko ? "사용 #5" : "used #5", tone: "active" },
          { label: "F2: 2", sub: ko ? "사용 #6" : "used #6", tone: "active" },
        ],
        faults: 7,
        hits: 0,
        stage: 1,
        verdict: ko
          ? "7번째 참조 5 까지 부재 7번 -> 이제 1 과 2 가 적중할 차례"
          : "7 faults through ref 7 -> pages 1 and 2 are about to hit",
        verdictTone: "focus",
      },
      caption: ko
        ? "7번째 참조 5 가 가장 오래된 4(#4)를 내보내 [5, 1, 2] 가 남는다."
        : "At ref 7, 5 replaces oldest 4 (#4), leaving [5, 1, 2].",
    },
    {
      state: {
        mode: "lru-trace",
        refLabel: ko ? "참조 8..9: 1, 2 (적중!)" : "Refs 8..9: 1, 2 (HIT!)",
        slots: [
          { label: "F0: 5", sub: ko ? "#7 오래됨" : "#7 oldest", tone: "focus" },
          { label: "F1: 1", sub: ko ? "사용 #8 갱신!" : "used #8!", tone: "done", lift: true },
          { label: "F2: 2", sub: ko ? "사용 #9 갱신!" : "used #9!", tone: "done", lift: true },
        ],
        faults: 7,
        hits: 2,
        stage: 2,
        verdict: ko
          ? "FIFO 와 다른 점: 적중하면 사용 시각이 #8, #9 로 갱신!"
          : "Unlike FIFO: hits refresh timestamps to #8 and #9!",
        verdictTone: "done",
      },
      caption: ko
        ? "적중할 때마다 사용 시각이 새로고침되어 5(#7)가 다음 교체 1순위다."
        : "Hits refresh 1 and 2 to #8 and #9, making 5 (#7) the oldest.",
    },
    {
      state: {
        mode: "lru-trace",
        refLabel: ko ? "참조 10..12: 3, 4, 5 끝" : "Refs 10..12: 3, 4, 5",
        slots: [
          { label: "F0: 3", sub: ko ? "사용 #10" : "used #10", tone: "active" },
          { label: "F1: 4", sub: ko ? "사용 #11" : "used #11", tone: "active" },
          { label: "F2: 5", sub: ko ? "사용 #12" : "used #12", tone: "active" },
        ],
        faults: 10,
        hits: 2,
        stage: 3,
        verdict: ko
          ? "3칸 10번 -> 4칸 8번 -> 5칸 5번 (늘리면 절대 안 나빠짐)"
          : "3f: 10 -> 4f: 8 -> 5f: 5 (more frames never hurt LRU)",
        verdictTone: "done",
      },
      caption: ko
        ? "3칸은 10번이지만 4칸은 8번, 5칸은 5번으로 늘릴수록 줄어든다."
        : "3 frames take 10 faults, 4 take 8, and 5 take 5: always monotonic.",
    },
  ];

  const stackProp: Frame<LruState>[] = [
    {
      state: {
        mode: "stack-prop",
        refLabel: "",
        slots: [],
        faults: 7,
        hits: 0,
        stage: 0,
        verdict: ko
          ? "LRU 참조 7: 3칸 {5, 1, 2} 은 4칸 {5, 1, 2, 4} 의 부분집합"
          : "LRU at ref 7: 3f {5, 1, 2} is a subset of 4f {5, 1, 2, 4}",
        verdictTone: "done",
      },
      caption: ko
        ? "LRU 에서는 3칸에 있는 페이지가 4칸에도 예외 없이 모두 들어 있다."
        : "Under LRU, every page in 3 frames is guaranteed to be in 4 frames.",
    },
    {
      state: {
        mode: "stack-prop",
        refLabel: "",
        slots: [],
        faults: 7,
        hits: 0,
        stage: 1,
        verdict: ko
          ? "스택 성질: C(N) 이 늘 C(N+1) 안에 들어 적중이 부재가 안 됨"
          : "Stack property: C(N) inside C(N+1) -> hits never become misses",
        verdictTone: "active",
      },
      caption: ko
        ? "3칸에서 적중이면 4칸에서도 반드시 적중이므로 이상 현상이 없다."
        : "Any hit in N frames is a hit in N+1 frames, blocking anomalies.",
    },
    {
      state: {
        mode: "stack-prop",
        refLabel: "",
        slots: [],
        faults: 5,
        hits: 2,
        stage: 2,
        verdict: ko
          ? "FIFO 참조 7: 3칸의 1 이 4칸 {5, 2, 3, 4} 에 없음 -> 깨짐!"
          : "FIFO at ref 7: page 1 is in 3f but missing from 4f!",
        verdictTone: "danger",
      },
      caption: ko
        ? "FIFO 는 4칸이 1 을 먼저 내보내 부분집합 성질이 깨지고 부재가 는다."
        : "FIFO evicts page 1 in 4 frames, breaking subset inclusion.",
    },
    {
      state: {
        mode: "stack-prop",
        refLabel: "",
        slots: [],
        faults: 8,
        hits: 4,
        stage: 3,
        verdict: ko
          ? "스택 성질: OPT, LRU 있음 | FIFO, Random 없음"
          : "Stack property: OPT & LRU yes | FIFO & Random no",
        verdictTone: "done",
      },
      caption: ko
        ? "OPT 와 LRU 는 스택 성질이 있지만 FIFO 와 Random 은 없다."
        : "OPT and LRU satisfy the stack property; FIFO and Random do not.",
    },
  ];

  return [
    { label: ko ? "LRU 3칸 추적" : "LRU 3f trace", frames: lruTrace },
    { label: ko ? "스택 성질 비교" : "Stack property", frames: stackProp },
  ];
}

export function describe(s: LruState): string {
  return `${s.mode} st=${s.stage} faults=${s.faults} hits=${s.hits}`;
}
