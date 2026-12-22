// 더티 페이지, 워터마크, 회수와 swappiness (레슨 dirty-pages-and-reclaim).
// 시나리오 0: 깨끗한 페이지 즉시 버림 대 더티(D=1) 페이지 되쓰기 비용(시계 1회 대 FIFO 2회).
// 시나리오 1: 리눅스 빈 메모리 게이지와 high / low(kswapd) / min(direct reclaim) 워터마크.
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface DirtyReclaimState {
  mode: "dirty-evict" | "watermarks";
  stage: number;
  freeRatio: number; // 0..1 for Gauge
  writeBacks: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<DirtyReclaimState>[] {
  const ko = locale === "ko";

  const dirtyEvict: Frame<DirtyReclaimState>[] = [
    {
      state: {
        mode: "dirty-evict",
        stage: 0,
        freeRatio: 1,
        writeBacks: 0,
        verdict: ko
          ? "깨끗한 페이지(D=0): 디스크 쓰기 없이 즉시 버림 (0 I/O)"
          : "Clean page (D=0): drop immediately with zero disk I/O",
        verdictTone: "done",
      },
      caption: ko
        ? "D=0 인 깨끗한 페이지는 디스크 쓰기 없이 바로 프레임을 비운다."
        : "Clean pages (D=0) are free to evict: no disk writeback needed.",
    },
    {
      state: {
        mode: "dirty-evict",
        stage: 1,
        freeRatio: 1,
        writeBacks: 0,
        verdict: ko
          ? "시계 8번째 참조: 피해자 페이지 3 이 D=1(더티) -> 덮어쓰기 불가!"
          : "Clock ref 8: victim page 3 has D=1 (dirty) -> cannot overwrite!",
        verdictTone: "danger",
      },
      caption: ko
        ? "내보낼 페이지 3 은 쓰기가 일어나 D=1 이라 바로 지울 수 없다."
        : "Victim page 3 was modified (D=1), so dropping it would lose data.",
    },
    {
      state: {
        mode: "dirty-evict",
        stage: 2,
        freeRatio: 1,
        writeBacks: 1,
        verdict: ko
          ? "먼저 디스크에 되쓴 뒤(되쓰기 +1) 새 페이지 2 를 올린다"
          : "Flush page 3 to storage first (writeback +1), then load 2",
        verdictTone: "focus",
      },
      caption: ko
        ? "저장 장치에 먼저 되쓴 뒤에야 프레임을 비우고 새 페이지를 올린다."
        : "The kernel writes dirty page 3 back first, then reuses the frame.",
    },
    {
      state: {
        mode: "dirty-evict",
        stage: 3,
        freeRatio: 1,
        writeBacks: 1,
        verdict: ko
          ? "시계는 자주 쓰는 더티 1 을 지켜 되쓰기 1회 (FIFO 는 2회)"
          : "Clock keeps hot dirty page 1: 1 writeback vs FIFO's 2",
        verdictTone: "done",
      },
      caption: ko
        ? "자주 쓰는 더티 페이지를 남기면 부재뿐 아니라 디스크 쓰기도 준다."
        : "Keeping hot dirty pages cuts both faults and disk writebacks.",
    },
  ];

  const watermarks: Frame<DirtyReclaimState>[] = [
    {
      state: {
        mode: "watermarks",
        stage: 0,
        freeRatio: 0.82,
        writeBacks: 0,
        verdict: ko
          ? "빈 메모리 > high 워터마크: 할당 즉시 완료 (회수 대기)"
          : "Free RAM > high watermark: allocations succeed instantly",
        verdictTone: "done",
      },
      caption: ko
        ? "빈 페이지가 넉넉하면 커널이 회수 없이 바로 프레임을 내준다."
        : "Above the high watermark, allocations proceed with zero reclaim.",
    },
    {
      state: {
        mode: "watermarks",
        stage: 1,
        freeRatio: 0.44,
        writeBacks: 0,
        verdict: ko
          ? "low 워터마크 도달 -> kswapd 깨어나 뒤에서 비동기 회수"
          : "Hits low watermark -> kswapd wakes for background reclaim",
        verdictTone: "focus",
      },
      caption: ko
        ? "low 워터마크에 닿으면 kswapd 데몬이 뒤에서 조용히 페이지를 비운다."
        : "At low watermark, kswapd wakes to reclaim pages asynchronously.",
    },
    {
      state: {
        mode: "watermarks",
        stage: 2,
        freeRatio: 0.14,
        writeBacks: 0,
        verdict: ko
          ? "min 워터마크 도달 -> 직접 회수(direct reclaim)로 스레드 멈춤!"
          : "Hits min watermark -> direct reclaim stalls allocator!",
        verdictTone: "danger",
      },
      caption: ko
        ? "min 까지 떨어지면 할당하던 스레드가 직접 회수하며 멈춘다(allocstall)."
        : "At min watermark, the allocating thread stalls in direct reclaim.",
    },
    {
      state: {
        mode: "watermarks",
        stage: 3,
        freeRatio: 0.56,
        writeBacks: 0,
        verdict: ko
          ? "swappiness(0..200, 기본 60): 파일 캐시 대 스왑 회수 비중 조절"
          : "swappiness (0..200, default 60) balances file cache vs swap",
        verdictTone: "active",
      },
      caption: ko
        ? "swappiness=0 은 스왑 끄기가 아니라 시작을 high 아래로 미루는 뜻이다."
        : "swappiness=0 delays swapping; it does not disable swap completely.",
    },
  ];

  return [
    { label: ko ? "더티 페이지와 되쓰기" : "Dirty writeback", frames: dirtyEvict },
    { label: ko ? "워터마크와 kswapd" : "Watermarks", frames: watermarks },
  ];
}

export function describe(s: DirtyReclaimState): string {
  return `${s.mode} st=${s.stage} free=${Math.round(s.freeRatio * 100)}% wb=${s.writeBacks}`;
}
