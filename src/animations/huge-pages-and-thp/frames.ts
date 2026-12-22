// 큰 페이지(2 MiB, 1 GiB)와 THP (레슨 huge-pages-and-thp).
// 시나리오 0: 4 KiB 4단계 걷기(PGD->PUD->PMD->PTE) 대 2 MiB 큰 페이지(PMD PS=1, PTE 생략 3단계).
// 시나리오 1: 512 MiB 무작위 접근 시 4 KiB(131,072페이지, TLB 초과) 대 2 MiB THP(256페이지, TLB 적중).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface HugePageState {
  mode: "walk-cmp" | "tlb-reach";
  step4k: number; // 0..4
  step2m: number; // 0..3
  reachStage: number; // 0..3
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<HugePageState>[] {
  const ko = locale === "ko";

  const walkCmp: Frame<HugePageState>[] = [
    {
      state: {
        mode: "walk-cmp",
        step4k: 0,
        step2m: 0,
        reachStage: 0,
        verdict: ko
          ? "4 KiB 는 4단계(12비트 위치), 2 MiB 는 3단계(21비트 위치)"
          : "4 KiB walks 4 levels (12b off); 2 MiB stops at 3 (21b off)",
        verdictTone: "idle",
      },
      caption: ko
        ? "위 줄은 4 KiB 기본 페이지, 아래 줄은 2 MiB 큰 페이지의 걷기다."
        : "Top row walks a 4 KiB page; bottom row walks a 2 MiB huge page.",
    },
    {
      state: {
        mode: "walk-cmp",
        step4k: 2,
        step2m: 2,
        reachStage: 0,
        verdict: ko
          ? "PGD -> PUD -> PMD 까지는 두 방식이 같다"
          : "PGD -> PUD -> PMD are identical for both",
        verdictTone: "active",
      },
      caption: ko
        ? "두 방식 모두 CR3 에서 PGD, PUD 를 거쳐 PMD 칸까지 내려온다."
        : "Both walks descend from CR3 through PGD and PUD to the PMD.",
    },
    {
      state: {
        mode: "walk-cmp",
        step4k: 2,
        step2m: 3,
        reachStage: 0,
        verdict: ko
          ? "2 MiB 는 PMD 의 PS=1 로 바로 프레임! (PTE 생략)"
          : "2 MiB sets PS=1 at PMD -> direct frame (no PTE)",
        verdictTone: "done",
      },
      caption: ko
        ? "2 MiB 칸은 PS(비트 7)=1 이라 PTE 없이 바로 2 MiB 프레임을 가리킨다."
        : "With PS (bit 7)=1, the PMD points straight at a 2 MiB frame.",
    },
    {
      state: {
        mode: "walk-cmp",
        step4k: 4,
        step2m: 3,
        reachStage: 0,
        verdict: ko
          ? "4 KiB 는 PTE 를 한 번 더 읽고, 1 GiB 는 PUD 에서 끝"
          : "4 KiB needs PTE (4 reads); 1 GiB ends at PUD (2 reads)",
        verdictTone: "done",
      },
      caption: ko
        ? "4 KiB 는 4번, 2 MiB 는 3번, 1 GiB 는 PUD(PS=1)에서 2번 만에 끝난다."
        : "4 KiB takes 4 reads, 2 MiB takes 3, and 1 GiB ends at PUD in 2.",
    },
  ];

  const tlbReach: Frame<HugePageState>[] = [
    {
      state: {
        mode: "tlb-reach",
        step4k: 0,
        step2m: 0,
        reachStage: 0,
        verdict: ko
          ? "같은 512 MiB 버퍼를 무작위로 읽는 실험"
          : "Randomly scanning the exact same 512 MiB buffer",
        verdictTone: "idle",
      },
      caption: ko
        ? "같은 512 MiB 메모리를 4 KiB 와 2 MiB 큰 페이지로 나눠 비교해 보자."
        : "Compare the same 512 MiB buffer mapped with 4 KiB vs 2 MiB pages.",
    },
    {
      state: {
        mode: "tlb-reach",
        step4k: 0,
        step2m: 0,
        reachStage: 1,
        verdict: ko
          ? "4 KiB: 131,072페이지 -> TLB 초과, 매번 표 걷기"
          : "4 KiB: 131,072 pages -> blows past TLB, walks RAM",
        verdictTone: "danger",
      },
      caption: ko
        ? "4 KiB 는 131,072개 페이지라 TLB 를 훨씬 넘겨 196 ns/hop 걸린다."
        : "With 131,072 4 KiB pages, TLB misses dominate (196 ns/hop).",
    },
    {
      state: {
        mode: "tlb-reach",
        step4k: 0,
        step2m: 0,
        reachStage: 2,
        verdict: ko
          ? "2 MiB THP: 256개뿐 -> L2 TLB 수용 (512배 넓음)"
          : "2 MiB THP: 256 entries -> fits L2 TLB (512x)",
        verdictTone: "done",
      },
      caption: ko
        ? "2 MiB 는 256칸뿐이라 L2 TLB 안에 들어가며 137 ns/hop 로 30% 빨라졌다."
        : "Only 256 2 MiB entries fit in the L2 TLB, cutting latency 30% (137 ns/hop).",
    },
    {
      state: {
        mode: "tlb-reach",
        step4k: 0,
        step2m: 0,
        reachStage: 3,
        verdict: ko
          ? "대가: 작은 영역 낭비, 압축 지연, 2 MiB COW 부담"
          : "Price: internal waste, compaction stalls, 2M COW",
        verdictTone: "focus",
      },
      caption: ko
        ? "단, 듬성듬성 쓰면 2 MiB 통째로 잡혀 낭비와 압축 지연이 생길 수 있다."
        : "Trade-off: sparse use wastes RAM and compaction can cause latency spikes.",
    },
  ];

  return [
    { label: ko ? "4 KiB 대 2 MiB 걷기" : "4K vs 2M walk", frames: walkCmp },
    { label: ko ? "TLB 범위와 대가" : "TLB reach & cost", frames: tlbReach },
  ];
}

export function describe(s: HugePageState): string {
  return `${s.mode} s4k=${s.step4k} s2m=${s.step2m} r=${s.reachStage} ${s.verdict}`;
}
