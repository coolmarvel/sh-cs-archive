// 시계 알고리즘과 리눅스 활성/비활성 목록 (레슨 clock-and-two-lists).
// 시나리오 0: 참조열 2 1 2 3w 1w 4 1 2 1 5 에서 시계 바늘이 A 비트를 지우며 도는 동작(부재 6, 적중 4).
// 시나리오 1: 리눅스 활성(Active)과 비활성(Inactive) 두 목록의 승격과 1회 스캔 방어.
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface ClockListState {
  mode: "clock-hand" | "linux-lists";
  handIdx: number; // 0..2
  slots: { label: string; sub: string; tone: Tone; lift?: boolean }[];
  activeList: { label: string; sub: string; tone: Tone }[];
  inactiveList: { label: string; sub: string; tone: Tone }[];
  refLabel: string;
  faults: number;
  hits: number;
  stage: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<ClockListState>[] {
  const ko = locale === "ko";

  const clockHand: Frame<ClockListState>[] = [
    {
      state: {
        mode: "clock-hand",
        handIdx: 0,
        slots: [
          { label: "F0: 2", sub: "A=1 D=0", tone: "active" },
          { label: "F1: 1", sub: "A=1 D=1", tone: "active" },
          { label: "F2: 3", sub: "A=1 D=1", tone: "active" },
        ],
        activeList: [],
        inactiveList: [],
        refLabel: ko ? "참조 1..5 완료" : "After refs 1..5",
        faults: 3,
        hits: 2,
        stage: 0,
        verdict: ko
          ? "참조 2 1 2 3w 1w 뒤: 세 칸 모두 A=1, 바늘은 F0"
          : "After 2 1 2 3w 1w: all A=1, clock hand at F0",
        verdictTone: "idle",
      },
      caption: ko
        ? "읽거나 쓴 페이지는 하드웨어가 A 비트를 1 로 켠다."
        : "Hardware sets the A (accessed) bit to 1 on every read or write.",
    },
    {
      state: {
        mode: "clock-hand",
        handIdx: 2,
        slots: [
          { label: "F0: 2", sub: "A: 1 -> 0", tone: "focus" },
          { label: "F1: 1", sub: "A: 1 -> 0", tone: "focus" },
          { label: "F2: 3", sub: "A: 1 -> 0", tone: "focus", lift: true },
        ],
        activeList: [],
        inactiveList: [],
        refLabel: ko ? "6번째 참조: 4 (부재)" : "Ref 6: page 4 (miss)",
        faults: 4,
        hits: 2,
        stage: 1,
        verdict: ko
          ? "바늘이 F0 -> F1 -> F2 돌며 A=1 을 0 으로 지움(두 번째 기회)"
          : "Hand sweeps F0 -> F1 -> F2 clearing A=1 (second chance)",
        verdictTone: "focus",
      },
      caption: ko
        ? "바늘이 A=1 을 만나면 0 으로 지우고 다음 칸으로 넘어간다."
        : "Whenever the hand sees A=1, it clears A to 0 and moves on.",
    },
    {
      state: {
        mode: "clock-hand",
        handIdx: 1,
        slots: [
          { label: "F0: 4", sub: ko ? "A=1 (2 교체)" : "A=1 (out 2)", tone: "danger", lift: true },
          { label: "F1: 1", sub: "A=0 D=1", tone: "dark" },
          { label: "F2: 3", sub: "A=0 D=1", tone: "dark" },
        ],
        activeList: [],
        inactiveList: [],
        refLabel: ko ? "6번째 참조: 4 올림" : "Ref 6: load page 4",
        faults: 4,
        hits: 2,
        stage: 2,
        verdict: ko
          ? "한 바퀴 돌아 A=0 인 F0(페이지 2)를 내보내고 4 올림"
          : "Back at F0 (A=0): evict page 2, load 4, hand -> F1",
        verdictTone: "danger",
      },
      caption: ko
        ? "한 바퀴 돌아 다시 만난 F0 는 A=0 이라 페이지 2 를 내보낸다."
        : "Returning to F0 (now A=0), clock evicts page 2 and loads 4.",
    },
    {
      state: {
        mode: "clock-hand",
        handIdx: 1,
        slots: [
          { label: "F0: 4", sub: "A=1 D=0", tone: "active" },
          { label: "F1: 1", sub: ko ? "A=1 적중!" : "A=1 HIT!", tone: "done", lift: true },
          { label: "F2: 3", sub: "A=0 D=1", tone: "dark" },
        ],
        activeList: [],
        inactiveList: [],
        refLabel: ko ? "7번째 참조: 1 (적중!)" : "Ref 7: page 1 (HIT!)",
        faults: 4,
        hits: 3,
        stage: 3,
        verdict: ko
          ? "자주 쓰는 페이지 1 이 다시 쓰여 A=1 로 살아남는다"
          : "Hot page 1 hits and sets A=1 again -> protected!",
        verdictTone: "done",
      },
      caption: ko
        ? "자주 쓰이는 페이지 1 이 곧 적중해 A 비트가 다시 1 이 된다."
        : "Hot page 1 hits before eviction, setting its A bit back to 1.",
    },
    {
      state: {
        mode: "clock-hand",
        handIdx: 1,
        slots: [
          { label: "F0: 5", sub: ko ? "끝: 부재 6" : "end: 6 flt", tone: "done" },
          { label: "F1: 1", sub: ko ? "끝까지 생존!" : "survived!", tone: "done", lift: true },
          { label: "F2: 2", sub: ko ? "3(A=0) 교체" : "replaced 3", tone: "active" },
        ],
        activeList: [],
        inactiveList: [],
        refLabel: ko ? "참조 8..10 완료" : "After refs 8..10",
        faults: 6,
        hits: 4,
        stage: 4,
        verdict: ko
          ? "시계 최종: 부재 6, 적중 4 (FIFO 7보다 적고 페이지 1 유지)"
          : "Clock total: 6 faults, 4 hits (beats FIFO 7, keeps page 1)",
        verdictTone: "done",
      },
      caption: ko
        ? "8번째에 F1 을 건너뛰고 F2(3)를 내보내 끝까지 페이지 1 이 남는다."
        : "At ref 8, clock skips F1 (A=1) and evicts F2 (3), keeping page 1.",
    },
  ];

  const linuxLists: Frame<ClockListState>[] = [
    {
      state: {
        mode: "linux-lists",
        handIdx: 0,
        slots: [],
        activeList: [
          { label: "H1", sub: ko ? "자주 씀" : "hot", tone: "done" },
          { label: "H2", sub: ko ? "자주 씀" : "hot", tone: "done" },
        ],
        inactiveList: [
          { label: "P", sub: ko ? "첫 진입(머리)" : "1st touch", tone: "active" },
          { label: "Old", sub: ko ? "꼬리(후보)" : "tail", tone: "dark" },
        ],
        refLabel: "",
        faults: 0,
        hits: 0,
        stage: 0,
        verdict: ko
          ? "새 페이지는 활성 목록이 아니라 비활성 목록 머리에서 시작"
          : "New pages enter the Inactive list head, never Active",
        verdictTone: "active",
      },
      caption: ko
        ? "리눅스 커널은 새로 부재 난 페이지를 비활성 목록 머리에 둔다."
        : "Linux places newly faulted pages at the Inactive list head.",
    },
    {
      state: {
        mode: "linux-lists",
        handIdx: 0,
        slots: [],
        activeList: [
          { label: "H1", sub: ko ? "자주 씀" : "hot", tone: "done" },
          { label: "P", sub: ko ? "2회 접근 승격!" : "promoted!", tone: "done" },
        ],
        inactiveList: [
          { label: "H2", sub: ko ? "균형 강등" : "demoted", tone: "focus" },
          { label: "Old", sub: ko ? "꼬리(후보)" : "tail", tone: "dark" },
        ],
        refLabel: "",
        faults: 0,
        hits: 1,
        stage: 1,
        verdict: ko
          ? "비활성에서 두 번째로 쓰이면 활성 목록으로 승격(보호)"
          : "A second access promotes P from Inactive into Active",
        verdictTone: "done",
      },
      caption: ko
        ? "비활성 목록에 있을 때 다시 쓰인 페이지만 활성 목록으로 올라간다."
        : "Only pages accessed a second time promote into the Active list.",
    },
    {
      state: {
        mode: "linux-lists",
        handIdx: 0,
        slots: [],
        activeList: [
          { label: "H1", sub: ko ? "보호됨" : "protected", tone: "done" },
          { label: "P", sub: ko ? "보호됨" : "protected", tone: "done" },
        ],
        inactiveList: [
          { label: "Scan", sub: ko ? "1회 순차 읽기" : "1x scan", tone: "focus" },
          { label: "H2", sub: ko ? "꼬리" : "tail", tone: "dark" },
        ],
        refLabel: "",
        faults: 1,
        hits: 1,
        stage: 2,
        verdict: ko
          ? "한 번만 훑는 큰 파일 스캔은 비활성 목록에만 머문다"
          : "One-time file scans stay inside the Inactive list only",
        verdictTone: "focus",
      },
      caption: ko
        ? "한 번 읽고 마는 대용량 스캔은 활성 목록의 자주 쓰는 페이지를 못 건드린다."
        : "Sequential one-off scans never enter Active or push out hot pages.",
    },
    {
      state: {
        mode: "linux-lists",
        handIdx: 0,
        slots: [],
        activeList: [
          { label: "H1", sub: ko ? "유지!" : "safe!", tone: "done" },
          { label: "P", sub: ko ? "유지!" : "safe!", tone: "done" },
        ],
        inactiveList: [
          { label: "New", sub: ko ? "머리 진입" : "head", tone: "active" },
          { label: "Scan -> X", sub: ko ? "꼬리 회수!" : "evicted!", tone: "danger" },
        ],
        refLabel: "",
        faults: 2,
        hits: 1,
        stage: 3,
        verdict: ko
          ? "회수는 비활성 꼬리부터 -> 1회 스캔만 나가고 활성 페이지 보존"
          : "Reclaim sweeps Inactive tail -> scan evicted, Active intact",
        verdictTone: "done",
      },
      caption: ko
        ? "비활성 꼬리부터 회수해 스캔 페이지만 내보내고 자주 쓰는 페이지를 지킨다."
        : "Reclaiming from Inactive tail evicts scan pages while saving hot data.",
    },
  ];

  return [
    { label: ko ? "시계 바늘과 A 비트" : "Clock & A bit", frames: clockHand },
    { label: ko ? "리눅스 활성/비활성" : "Linux 2 lists", frames: linuxLists },
  ];
}

export function describe(s: ClockListState): string {
  return `${s.mode} st=${s.stage} hand=${s.handIdx} faults=${s.faults} hits=${s.hits}`;
}
