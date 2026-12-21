// 운영체제 > 프로세스 > 프로세스 상태 전이. 레슨 하나(process-states)를 나눈 묶음 (ADR-0016).
import { group, lesson } from "../catalog-model";

export const PROCESS_STATES_GROUP = group(
  "states",
  { ko: "프로세스 상태 전이", en: "Process state transitions" },
  {
    ko: "다섯 상태와 여섯 전이, 입출력 완료 뒤 Ready 를 거치는 까닭, PCB 와 2단계 문맥 교환",
    en: "Five process states and six transitions, why I/O wakes into Ready, and PCB and two-part context switches",
  },
  [
    lesson({
      slug: "five-process-states",
      title: {
        ko: "다섯 상태와 여섯 전이",
        en: "Five states and six transitions",
      },
      summary: {
        ko: "New, Ready, Running, Waiting, Terminated 다섯 상태와 여섯 전이, Ready 와 Waiting 의 차이, 시간 할당 만료(선점)와 금지 전이",
        en: "New, Ready, Running, Waiting and Terminated, the six transitions, Ready vs Waiting, timer preemption, and impossible arrows",
      },
      keywords: {
        ko: [
          "프로세스",
          "프로세스 상태",
          "상태 전이",
          "New",
          "Ready",
          "Running",
          "Waiting",
          "Blocked",
          "Terminated",
          "디스패치",
          "선점",
          "타이머 인터럽트",
          "라운드 로빈",
        ],
        en: [
          "process",
          "process state",
          "state transition",
          "New",
          "Ready",
          "Running",
          "Waiting",
          "Blocked",
          "Terminated",
          "dispatch",
          "preemption",
          "timer interrupt",
          "round robin",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "waiting-to-ready",
      title: {
        ko: "입출력 완료 뒤 왜 Ready 인가",
        en: "Why I/O wakes into Ready",
      },
      summary: {
        ko: "Waiting 에서 Running 으로 직행하지 않는 까닭, 실행 가능과 CPU 점유의 분리, CPU 가 비어 있을 때의 Ready 경유와 동시 사건 순서",
        en: "Why Waiting never jumps straight to Running, separating runnability from CPU ownership, waking on an idle CPU, and event ordering",
      },
      keywords: {
        ko: [
          "입출력 대기",
          "입출력 완료",
          "Waiting",
          "Ready",
          "준비 큐",
          "스케줄러",
          "디스패치",
          "유휴 CPU",
        ],
        en: [
          "I/O wait",
          "I/O completion",
          "Waiting",
          "Ready",
          "ready queue",
          "scheduler",
          "dispatch",
          "idle CPU",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "pcb-and-context-switch",
      title: {
        ko: "PCB 와 문맥 교환",
        en: "PCB and context switches",
      },
      summary: {
        ko: "프로세스 상태를 기록하는 PCB(struct proc), 타이머 인터럽트와 커널 스택, OS switch() 의 2단계 문맥 교환, 직접 비용과 캐시 및 TLB 간접 비용",
        en: "The PCB (struct proc) holding process state, two-part context switches across kernel stack and switch(), and direct vs cache/TLB costs",
      },
      keywords: {
        ko: [
          "PCB",
          "Process Control Block",
          "struct proc",
          "문맥 교환",
          "context switch",
          "프로그램 카운터",
          "레지스터",
          "커널 스택",
          "캐시 미스",
          "TLB",
        ],
        en: [
          "PCB",
          "Process Control Block",
          "struct proc",
          "context switch",
          "program counter",
          "registers",
          "kernel stack",
          "cache miss",
          "TLB",
        ],
      },
      status: "published",
    }),
  ],
  ["process-states", "java-thread-states"],
);
