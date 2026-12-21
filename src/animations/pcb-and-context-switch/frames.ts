// PCB 와 문맥 교환 프레임 (OS-001).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type PcbSwitchState =
  | { mode: "switch"; step: "p1-run" | "trap" | "save" | "load" | "p2-run" }
  | { mode: "cost"; step: "direct" | "cache" | "tlb" | "summary" };

export function describe(s: PcbSwitchState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<PcbSwitchState>[] {
  const ko = locale === "ko";

  const sw: readonly Frame<PcbSwitchState>[] = [
    {
      state: { mode: "switch", step: "p1-run" },
      caption: ko
        ? "P1 이 사용자 모드에서 PC=0x1040 을 실행 중이다."
        : "P1 runs in user mode with program counter PC=0x1040.",
    },
    {
      state: { mode: "switch", step: "trap" },
      caption: ko
        ? "타이머 인터럽트가 걸려 커널 모드로 진입하고 사용자 레지스터를 커널 스택에 저장한다."
        : "A timer interrupt traps to kernel mode, saving user registers on P1's kernel stack.",
    },
    {
      state: { mode: "switch", step: "save" },
      caption: ko
        ? "커널 switch 루틴이 P1 의 커널 레지스터와 상태(Ready)를 PCB1 에 적는다."
        : "The OS switch routine saves P1's kernel registers and Ready state into PCB1.",
    },
    {
      state: { mode: "switch", step: "load" },
      caption: ko
        ? "PCB2 에서 P2 의 레지스터를 꺼내고 스택 포인터를 P2 커널 스택으로 바꾼다."
        : "It restores P2's registers from PCB2 and switches to P2's kernel stack.",
    },
    {
      state: { mode: "switch", step: "p2-run" },
      caption: ko
        ? "return-from-trap 으로 P2 사용자 레지스터를 복원해 PC=0x4080 부터 이어 간다."
        : "return-from-trap restores P2's user state and resumes at PC=0x4080.",
    },
  ];

  const cost: readonly Frame<PcbSwitchState>[] = [
    {
      state: { mode: "cost", step: "direct" },
      caption: ko
        ? "직접 비용은 모드 전환과 레지스터 저장, 복원에 드는 CPU 사이클이다."
        : "Direct cost is the CPU cycles spent trapping and saving/loading registers.",
    },
    {
      state: { mode: "cost", step: "cache" },
      caption: ko
        ? "P2 가 돌기 시작하면 L1, L2 캐시에는 P1 데이터가 남아 있어 캐시 미스가 난다."
        : "P2 starts with P1's data still in L1/L2 caches, causing cold cache misses.",
    },
    {
      state: { mode: "cost", step: "tlb" },
      caption: ko
        ? "다른 주소 공간으로 바뀌면 TLB 주소 변환 항목도 다시 채워야 한다."
        : "Switching address spaces also forces TLB address translations to refill.",
    },
    {
      state: { mode: "cost", step: "summary" },
      caption: ko
        ? "그래서 너무 잦은 문맥 교환은 실제 작업 대신 전환 비용만 키운다."
        : "Too many context switches waste time on overhead instead of real work.",
    },
  ];

  return [
    {
      label: ko ? "문맥 교환 절차" : "Context switch",
      frames: sw,
    },
    {
      label: ko ? "직접과 간접 비용" : "Switch overhead",
      frames: cost,
    },
  ];
}
