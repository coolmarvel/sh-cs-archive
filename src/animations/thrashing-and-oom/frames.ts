// 작업 집합, 스래싱, 그리고 OOM killer (레슨 thrashing-and-oom).
// 시나리오 0: 작업 집합(4페이지) > 메모리(3칸) 순차 반복문에서 LRU 적중률 0% 스래싱.
// 시나리오 1: cgroup v2 memory.high 압박 대 memory.max 도달과 OOM killer(SIGKILL, 종료 137).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface ThrashOomState {
  mode: "loop-thrash" | "cgroup-oom";
  stage: number;
  slots: { label: string; sub: string; tone: Tone; lift?: boolean }[];
  faults: number;
  hits: number;
  usageRatio: number; // 0..1 for cgroup gauge
  oomKills: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<ThrashOomState>[] {
  const ko = locale === "ko";

  const loopThrash: Frame<ThrashOomState>[] = [
    {
      state: {
        mode: "loop-thrash",
        stage: 0,
        slots: [
          { label: "F0: 1", sub: ko ? "사용 #1" : "used #1", tone: "active" },
          { label: "F1: 2", sub: ko ? "사용 #2" : "used #2", tone: "active" },
          { label: "F2: 3", sub: ko ? "사용 #3" : "used #3", tone: "active" },
        ],
        faults: 3,
        hits: 0,
        usageRatio: 0,
        oomKills: 0,
        verdict: ko
          ? "작업 집합 4페이지(1 2 3 4 반복) 대 메모리 3칸"
          : "Working set 4 pages (1 2 3 4 loop) in 3 frames",
        verdictTone: "idle",
      },
      caption: ko
        ? "4페이지를 차례로 되풀이해 읽는데 프레임은 3칸뿐이다."
        : "A loop cycles through 4 pages while only 3 frames exist.",
    },
    {
      state: {
        mode: "loop-thrash",
        stage: 1,
        slots: [
          { label: "F0: 4", sub: ko ? "1 내보냄!" : "evicted 1!", tone: "danger", lift: true },
          { label: "F1: 2", sub: ko ? "사용 #2" : "used #2", tone: "dark" },
          { label: "F2: 3", sub: ko ? "사용 #3" : "used #3", tone: "dark" },
        ],
        faults: 4,
        hits: 0,
        usageRatio: 0,
        oomKills: 0,
        verdict: ko
          ? "페이지 4 가 가장 오래된 1 을 내보냄 -> 바로 다음이 1!"
          : "Page 4 evicts oldest page 1 -> right before 1 is next!",
        verdictTone: "danger",
      },
      caption: ko
        ? "LRU 가 가장 오래된 1 을 내보내지만, 반복문은 바로 다음에 1 을 읽는다."
        : "LRU evicts oldest page 1, the exact page needed on the next step.",
    },
    {
      state: {
        mode: "loop-thrash",
        stage: 2,
        slots: [
          { label: "F0: 3", sub: ko ? "4 내보냄!" : "evicted 4!", tone: "danger" },
          { label: "F1: 1", sub: ko ? "2 내보냄!" : "evicted 2!", tone: "danger", lift: true },
          { label: "F2: 2", sub: ko ? "3 내보냄!" : "evicted 3!", tone: "danger" },
        ],
        faults: 7,
        hits: 0,
        usageRatio: 0,
        oomKills: 0,
        verdict: ko
          ? "1 이 2 를, 2 가 3 을, 3 이 4 를 끝없이 밀어냄 (적중 0)"
          : "1 evicts 2, 2 evicts 3, 3 evicts 4 endlessly (0 hits)",
        verdictTone: "danger",
      },
      caption: ko
        ? "매번 바로 다음에 쓸 페이지를 쫓아내 디스크 재부재만 끝없이 난다."
        : "Every access misses and evicts the page needed right after it.",
    },
    {
      state: {
        mode: "loop-thrash",
        stage: 3,
        slots: [
          {
            label: ko ? "적중률 0%" : "0% hits",
            sub: ko ? "50p/49칸 0%" : "50p/49f 0%",
            tone: "danger",
          },
          { label: ko ? "냉각 재부재" : "Cold refault", sub: "2.3 ~ 2.5 s", tone: "danger" },
          { label: ko ? "상주 적중" : "Warm RAM", sub: "0.4 ms", tone: "done" },
        ],
        faults: 8,
        hits: 0,
        usageRatio: 0,
        oomKills: 0,
        verdict: ko
          ? "작업 집합 > RAM 이면 정책으로 못 품 -> 스래싱 발생"
          : "Working set > RAM beats any LRU/FIFO -> thrashing",
        verdictTone: "danger",
      },
      caption: ko
        ? "작업 집합이 메모리보다 크면 교체 정책이 아니라 메모리 증설이나 작업 축소가 답이다."
        : "Once working set exceeds RAM, only more memory or fewer jobs fixes it.",
    },
  ];

  const cgroupOom: Frame<ThrashOomState>[] = [
    {
      state: {
        mode: "cgroup-oom",
        stage: 0,
        slots: [],
        faults: 0,
        hits: 0,
        usageRatio: 0.48,
        oomKills: 0,
        verdict: ko
          ? "사용량 < memory.high: 정상 실행, oom_kill = 0"
          : "Usage < memory.high: normal run, oom_kill = 0",
        verdictTone: "done",
      },
      caption: ko
        ? "cgroup 메모리 사용량이 한도 아래면 프로세스가 정상 동작한다."
        : "Below memory.high, the cgroup allocates and runs normally.",
    },
    {
      state: {
        mode: "cgroup-oom",
        stage: 1,
        slots: [],
        faults: 0,
        hits: 0,
        usageRatio: 0.84,
        oomKills: 0,
        verdict: ko
          ? "memory.high 초과: 강한 회수와 지연 -> 죽이지는 않음"
          : "Over memory.high: heavy reclaim & throttle -> still alive",
        verdictTone: "focus",
      },
      caption: ko
        ? "memory.high 를 넘으면 느려지며 회수할 뿐 OOM killer 는 부르지 않는다."
        : "Crossing memory.high throttles and reclaims without OOM killing.",
    },
    {
      state: {
        mode: "cgroup-oom",
        stage: 2,
        slots: [],
        faults: 0,
        hits: 0,
        usageRatio: 1.0,
        oomKills: 1,
        verdict: ko
          ? "memory.max 도달 + 회수 불가 -> 커널이 OOM killer 호출!"
          : "Hits memory.max + no reclaim left -> OOM killer invoked!",
        verdictTone: "danger",
      },
      caption: ko
        ? "memory.max 에 닿아 더 회수할 수 없으면 OOM killer 가 희생 프로세스를 고른다."
        : "At memory.max with nothing reclaimable, the OOM killer picks a victim.",
    },
    {
      state: {
        mode: "cgroup-oom",
        stage: 3,
        slots: [],
        faults: 0,
        hits: 0,
        usageRatio: 1.0,
        oomKills: 1,
        verdict: ko
          ? "SIGKILL(종료 137) 즉시 종료, memory.events oom_kill=1"
          : "SIGKILL (exit 137) instant death, oom_kill = 1",
        verdictTone: "danger",
      },
      caption: ko
        ? "ENOMEM 과 달리 SIGKILL(128+9=137)이라 정리나 로그 없이 즉시 끝난다."
        : "Unlike ENOMEM, SIGKILL (exit 137) kills instantly with no cleanup.",
    },
  ];

  return [
    { label: ko ? "반복문 스래싱" : "Loop thrashing", frames: loopThrash },
    { label: ko ? "cgroup 과 OOM" : "cgroup & OOM", frames: cgroupOom },
  ];
}

export function describe(s: ThrashOomState): string {
  return `${s.mode} st=${s.stage} faults=${s.faults} hits=${s.hits} oom=${s.oomKills}`;
}
