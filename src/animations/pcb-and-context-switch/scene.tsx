"use client";

// PCB 와 문맥 교환 장면 (OS-001).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type PcbSwitchState } from "./frames";

export default scene(
  { ko: "PCB 저장과 2단계 문맥 교환", en: "PCB storage and two-part context switch" },
  { scenarios, describe },
  (s: PcbSwitchState, v, ko) => {
    if (s.mode === "switch") {
      const isP1 = s.step === "p1-run";
      const isTrap = s.step === "trap";
      const isSave = s.step === "save";
      const isLoad = s.step === "load";
      const isP2 = s.step === "p2-run";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "실행 모드" : "CPU mode",
          value:
            isP1 || isP2
              ? ko
                ? `사용자 모드 (${isP1 ? "P1" : "P2"})`
                : `User mode (${isP1 ? "P1" : "P2"})`
              : ko
                ? "커널 모드 (OS 스케줄러)"
                : "Kernel mode (OS scheduler)",
          tone: isTrap || isSave || isLoad ? "focus" : "teal",
          mono: false,
        },
        {
          name: "PCB1 (P1)",
          value:
            isP1 || isTrap
              ? "Running | PC=0x1040 (on CPU)"
              : v.narrow
                ? "Ready | saved PC=0x1040"
                : "Ready | kernel regs + kstack saved (PC=0x1040)",
          tone: isSave ? "active" : undefined,
        },
        {
          name: "PCB2 (P2)",
          value: isP2
            ? "Running | PC=0x4080 (resumed)"
            : isLoad
              ? v.narrow
                ? "Loading regs + kstack2"
                : "Loading P2 kernel regs & switching to kstack2"
              : "Ready | saved PC=0x4080",
          tone: isLoad ? "teal" : isP2 ? "done" : undefined,
        },
        {
          name: ko ? "핵심 동작" : "Mechanism",
          value: isP1
            ? ko
              ? "사용자 명령 실행 중"
              : "Executing user instructions"
            : isTrap
              ? ko
                ? v.narrow
                  ? "하드웨어: 사용자 레지스터 -> 커널 스택"
                  : "하드웨어: P1 사용자 레지스터를 P1 커널 스택에 저장"
                : v.narrow
                  ? "HW: user regs -> P1 kstack"
                  : "Hardware saves P1 user regs onto P1's kernel stack"
              : isSave
                ? ko
                  ? v.narrow
                    ? "OS switch: 커널 레지스터 -> PCB1"
                    : "OS switch: P1 커널 레지스터를 PCB1 에 저장"
                  : v.narrow
                    ? "OS switch: kernel regs -> PCB1"
                    : "OS switch() saves P1 kernel regs into PCB1"
                : isLoad
                  ? ko
                    ? v.narrow
                      ? "PCB2 복원 + 스택 포인터 -> kstack2"
                      : "PCB2 복원 + 스택 포인터를 P2 커널 스택으로 전환"
                    : v.narrow
                      ? "Load PCB2 + switch to kstack2"
                      : "Restore PCB2 regs & switch SP to P2 kernel stack"
                  : ko
                    ? "return-from-trap -> P2 사용자 모드 복귀"
                    : "return-from-trap pops P2 user regs & resumes",
          tone: isP2 ? "done" : undefined,
          mono: false,
        },
      ];

      return (
        <Lineup
          items={[
            {
              id: "pcb1",
              label: "PCB 1",
              sub: isP1 || isTrap ? "Running" : "Ready",
              tone: isSave ? "active" : isP1 ? "teal" : "idle",
              lift: isSave,
            },
            {
              id: "cpu",
              label: "CPU",
              sub: isP1 ? "P1 0x1040" : isP2 ? "P2 0x4080" : ko ? "커널 전환" : "OS kernel",
              tone: isTrap || isSave || isLoad ? "focus" : isP2 ? "done" : "teal",
              lift: true,
              mono: isP1 || isP2,
            },
            {
              id: "pcb2",
              label: "PCB 2",
              sub: isP2 ? "Running" : "Ready",
              tone: isLoad ? "teal" : isP2 ? "done" : "idle",
              lift: isLoad || isP2,
            },
          ]}
          roads={[
            {
              ...(isSave ? { from: "cpu", to: "pcb1" } : { from: "pcb1", to: "cpu" }),
              tone: isSave ? "active" : isTrap ? "focus" : "idle",
              active: isSave || isTrap,
              arrow: isSave,
            },
            {
              ...(isLoad ? { from: "pcb2", to: "cpu" } : { from: "cpu", to: "pcb2" }),
              tone: isLoad ? "teal" : isP2 ? "done" : "idle",
              active: isLoad || isP2,
              arrow: isLoad,
            },
          ]}
          cards={[
            {
              id: "pcb",
              title: ko ? "문맥 교환 단계 (OSTEP 6장)" : "Context switch steps (OSTEP ch 6)",
              rows,
            },
          ]}
          verdict={
            ko
              ? v.narrow
                ? "사용자 레지스터(스택) + 커널 레지스터(PCB)"
                : "하드웨어(커널 스택)와 OS switch(PCB + 스택 전환) 두 겹으로 문맥 교환"
              : v.narrow
                ? "User regs (kstack) + kernel regs (PCB)"
                : "Two-part save: HW uses kernel stack, OS switch() uses PCB"
          }
          tone={isP2 ? "done" : "focus"}
        />
      );
    }

    const isDir = s.step === "direct";
    const isCache = s.step === "cache";
    const isTlb = s.step === "tlb";
    const isSum = s.step === "summary";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "직접 비용" : "Direct cost",
        value: ko
          ? v.narrow
            ? "트랩, 레지스터 저장/복원, 스택 전환"
            : "커널 모드 진입, 레지스터 저장/복원, 커널 스택 전환"
          : v.narrow
            ? "Trap, reg save/load, stack swap"
            : "Kernel trap, register save/restore, stack switch",
        tone: isDir ? "active" : undefined,
        mono: false,
      },
      {
        name: ko ? "L1/L2 캐시" : "CPU caches",
        value: ko
          ? v.narrow
            ? "P1 캐시 식음 -> P2 초기 캐시 미스"
            : "P1 데이터가 채운 L1/L2 캐시 -> P2 실행 초기에 미스 급증"
          : v.narrow
            ? "Cold L1/L2 cache -> misses for P2"
            : "L1/L2 hold P1 lines -> P2 hits cold cache misses",
        tone: isCache ? "danger" : undefined,
        mono: false,
      },
      {
        name: "TLB",
        value: ko
          ? v.narrow
            ? "페이지 표 바뀜 -> TLB 다시 채움"
            : "주소 공간(CR3) 전환 -> TLB 주소 번역 항목 다시 채움"
          : v.narrow
            ? "New address space -> TLB refill"
            : "Address space switch -> TLB entries must refill",
        tone: isTlb ? "focus" : undefined,
        mono: false,
      },
      {
        name: ko ? "설계 균형" : "Trade-off",
        value: ko
          ? v.narrow
            ? "할당 짧으면 전환 낭비, 길면 응답 저하"
            : "시간 할당이 너무 짧으면 전환 비용이 실제 작업을 압도"
          : v.narrow
            ? "Too short = waste / too long = lag"
            : "Slices too short waste CPU on switches; too long hurts latency",
        tone: isSum ? "done" : undefined,
        mono: false,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "c-reg",
            label: ko ? "레지스터" : "Registers",
            sub: ko ? "직접 비용" : "Direct",
            tone: isDir ? "active" : "idle",
            lift: isDir,
          },
          {
            id: "c-cache",
            label: "L1 / L2",
            sub: ko ? "캐시 미스" : "Cold miss",
            tone: isCache ? "danger" : "idle",
            lift: isCache,
            mono: !ko,
          },
          {
            id: "c-tlb",
            label: "TLB",
            sub: ko ? "번역 캐시" : "Addr cache",
            tone: isTlb ? "focus" : isSum ? "done" : "idle",
            lift: isTlb || isSum,
          },
        ]}
        cards={[
          {
            id: "cost",
            title: ko ? "문맥 교환의 직접 비용과 간접 비용" : "Direct vs indirect switch overhead",
            rows,
          },
        ]}
        verdict={
          ko
            ? v.narrow
              ? "간접 비용(캐시, TLB)이 레지스터보다 크다"
              : "실제 병목은 레지스터 복사보다 식은 캐시와 TLB 를 다시 채우는 비용"
            : v.narrow
              ? "Cache & TLB refill beats reg copy"
              : "Refilling cold caches and TLB often dominates raw register copy"
        }
        tone={isCache ? "danger" : "focus"}
      />
    );
  },
);
