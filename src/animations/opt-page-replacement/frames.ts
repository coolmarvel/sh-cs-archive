// OPT: 미래를 아는 최적의 잣대 (레슨 opt-page-replacement).
// 시나리오 0: Belady 참조열(1 2 3 4 1 2 5 1 2 3 4 5) 3칸에서 OPT 핵심 단계 추적(부재 7, 적중 5).
// 시나리오 1: OPT 를 잣대로 3칸과 4칸의 정책별 부재 비교.
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface OptState {
  mode: "opt3" | "yardstick";
  refLabel: string;
  slots: { label: string; sub: string; tone: Tone; lift?: boolean }[];
  faults: number;
  hits: number;
  stage: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<OptState>[] {
  const ko = locale === "ko";

  const opt3: Frame<OptState>[] = [
    {
      state: {
        mode: "opt3",
        refLabel: ko ? "참조 1..3: 1, 2, 3" : "Refs 1..3: 1, 2, 3",
        slots: [
          { label: "F0: 1", sub: ko ? "다음 5번째" : "next #5", tone: "active" },
          { label: "F1: 2", sub: ko ? "다음 6번째" : "next #6", tone: "active" },
          { label: "F2: 3", sub: ko ? "다음 10번째" : "next #10", tone: "active" },
        ],
        faults: 3,
        hits: 0,
        stage: 0,
        verdict: ko
          ? "처음 3칸 채움 -> 각 페이지의 다음 사용 시점을 본다"
          : "First 3 frames filled -> check next use of each page",
        verdictTone: "idle",
      },
      caption: ko
        ? "1, 2, 3 이 차례로 들어왔다. 다음 사용은 각각 5, 6, 10번째다."
        : "Pages 1, 2, 3 load first; their next uses are refs 5, 6, and 10.",
    },
    {
      state: {
        mode: "opt3",
        refLabel: ko ? "4번째 참조: 4 (부재)" : "Ref 4: page 4 (miss)",
        slots: [
          { label: "F0: 1", sub: ko ? "다음 5번째" : "next #5", tone: "dark" },
          { label: "F1: 2", sub: ko ? "다음 6번째" : "next #6", tone: "dark" },
          {
            label: "F2: 3 -> X",
            sub: ko ? "가장 늦음(#10)" : "furthest (#10)",
            tone: "danger",
            lift: true,
          },
        ],
        faults: 4,
        hits: 0,
        stage: 1,
        verdict: ko
          ? "10번째로 가장 늦게 쓰일 3 을 내보내고 4 를 올린다"
          : "Evict page 3 (used furthest at #10) to load 4",
        verdictTone: "danger",
      },
      caption: ko
        ? "4번째 참조 4 에서 가장 늦게 쓰일 3(10번째)을 피해자로 고른다."
        : "On ref 4, OPT evicts page 3 because ref 10 is furthest away.",
    },
    {
      state: {
        mode: "opt3",
        refLabel: ko ? "참조 5..6: 1, 2 (적중!)" : "Refs 5..6: 1, 2 (HIT!)",
        slots: [
          { label: "F0: 1", sub: ko ? "5번째 적중!" : "hit at #5!", tone: "done", lift: true },
          { label: "F1: 2", sub: ko ? "6번째 적중!" : "hit at #6!", tone: "done", lift: true },
          { label: "F2: 4", sub: ko ? "다음 11번째" : "next #11", tone: "active" },
        ],
        faults: 4,
        hits: 2,
        stage: 2,
        verdict: ko
          ? "1 과 2 를 남겨 둔 덕분에 5, 6번째 참조가 연속 적중"
          : "Keeping 1 and 2 gives two consecutive hits at #5 and #6",
        verdictTone: "done",
      },
      caption: ko
        ? "곧 쓰일 1 과 2 를 살려 두어 5, 6번째 참조가 모두 적중한다."
        : "Keeping 1 and 2 pays off immediately with hits on refs 5 and 6.",
    },
    {
      state: {
        mode: "opt3",
        refLabel: ko ? "참조 7..9: 5, 1, 2" : "Refs 7..9: 5, 1, 2",
        slots: [
          { label: "F0: 1", sub: ko ? "8번째 적중!" : "hit at #8!", tone: "done" },
          { label: "F1: 2", sub: ko ? "9번째 적중!" : "hit at #9!", tone: "done" },
          {
            label: "F2: 4 -> 5",
            sub: ko ? "4(#11) 교체" : "evict 4 (#11)",
            tone: "focus",
            lift: true,
          },
        ],
        faults: 5,
        hits: 4,
        stage: 3,
        verdict: ko
          ? "가장 늦은 4(#11)를 5 로 교체 -> 8, 9번째 1, 2 또 적중"
          : "Replace 4 (#11) with 5 -> refs 8 and 9 (1, 2) hit again",
        verdictTone: "focus",
      },
      caption: ko
        ? "참조 7 에서 가장 늦은 4 를 5 로 바꿔 8, 9번째도 적중한다."
        : "At ref 7, evicting 4 for 5 keeps 1 and 2 for two more hits.",
    },
    {
      state: {
        mode: "opt3",
        refLabel: ko ? "참조 10..12: 3, 4, 5 끝" : "Refs 10..12: 3, 4, 5",
        slots: [
          { label: "F0: 4", sub: ko ? "11번째 부재" : "miss at #11", tone: "done" },
          { label: "F1: 2", sub: ko ? "유지" : "kept", tone: "done" },
          { label: "F2: 5", sub: ko ? "12번째 적중!" : "hit at #12!", tone: "done", lift: true },
        ],
        faults: 7,
        hits: 5,
        stage: 4,
        verdict: ko
          ? "OPT 3칸 최종: 부재 7번, 적중 5번 (이론상 최소 부재)"
          : "OPT 3-frame total: 7 faults, 5 hits (theoretical minimum)",
        verdictTone: "done",
      },
      caption: ko
        ? "12번 참조를 마쳐 부재 7번, 적중 5번. 어떤 정책도 7 미만 불가."
        : "Final count: 7 faults, 5 hits. No policy can beat 7 on 3 frames.",
    },
  ];

  const yardstick: Frame<OptState>[] = [
    {
      state: {
        mode: "yardstick",
        refLabel: "",
        slots: [],
        faults: 7,
        hits: 5,
        stage: 0,
        verdict: ko
          ? "같은 Belady 참조열(12번)을 3칸과 4칸으로 견줘 보자"
          : "Compare OPT, FIFO, and LRU on the 12-ref Belady trace",
        verdictTone: "idle",
      },
      caption: ko
        ? "OPT 가 긋는 이론 최소선과 실제 정책의 부재 수를 나란히 비교한다."
        : "Compare OPT's theoretical floor against FIFO and LRU side by side.",
    },
    {
      state: {
        mode: "yardstick",
        refLabel: "",
        slots: [],
        faults: 7,
        hits: 5,
        stage: 1,
        verdict: ko
          ? "3칸 기준선: OPT 7번 대 FIFO 9번, LRU 10번"
          : "3-frame yardstick: OPT 7 vs FIFO 9 vs LRU 10",
        verdictTone: "active",
      },
      caption: ko
        ? "3칸에서 OPT 는 7번으로 기준선을 긋는다. FIFO 는 9, LRU 는 10."
        : "With 3 frames, OPT sets the 7-fault floor vs FIFO 9 and LRU 10.",
    },
    {
      state: {
        mode: "yardstick",
        refLabel: "",
        slots: [],
        faults: 6,
        hits: 6,
        stage: 2,
        verdict: ko
          ? "4칸 기준선: OPT 6번, LRU 8번, FIFO 는 오히려 10번"
          : "4-frame yardstick: OPT 6, LRU 8, while FIFO rises to 10",
        verdictTone: "focus",
      },
      caption: ko
        ? "4칸에서 OPT 는 6번, LRU 는 8번으로 줄지만 FIFO 는 10번이 된다."
        : "With 4 frames, OPT drops to 6 and LRU to 8, while FIFO hits 10.",
    },
    {
      state: {
        mode: "yardstick",
        refLabel: "",
        slots: [],
        faults: 5,
        hits: 7,
        stage: 3,
        verdict: ko
          ? "OPT 는 미래를 알아야 해 구현 불가 -> 새 정책의 평가 잣대"
          : "OPT needs future knowledge -> used as an evaluation yardstick",
        verdictTone: "done",
      },
      caption: ko
        ? "운영체제는 미래를 모르므로 OPT 는 오프라인 비교 잣대로 쓴다."
        : "OSes cannot know the future, so OPT serves as an offline benchmark.",
    },
  ];

  return [
    { label: ko ? "OPT 3칸 추적" : "OPT 3f trace", frames: opt3 },
    { label: ko ? "정책 비교 잣대" : "Policy yardstick", frames: yardstick },
  ];
}

export function describe(s: OptState): string {
  return `${s.mode} st=${s.stage} faults=${s.faults} hits=${s.hits}`;
}
