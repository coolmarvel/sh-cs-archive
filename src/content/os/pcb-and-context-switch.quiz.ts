// PCB 와 문맥 교환 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const PCB_AND_CONTEXT_SWITCH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "운영체제가 프로세스마다 두는 PCB(Process Control Block)에 담기는 정보로 가장 알맞은 묶음은?",
      en: "Which group of items belongs inside a process's PCB (Process Control Block)?",
    },
    choices: [
      {
        ko: "PID, 현재 상태, 프로그램 카운터와 레지스터 문맥, 메모리 매핑 정보, 열린 파일 목록",
        en: "PID, current state, program counter and register context, memory mapping info, and open files",
      },
      {
        ko: "디스크에 저장된 실행 파일 원본 바이트 전체",
        en: "The entire raw executable binary copied from disk",
      },
      {
        ko: "이더넷 스위치의 MAC 주소 학습 표와 라우팅 표",
        en: "The Ethernet switch MAC table and IP routing table",
      },
      {
        ko: "CPU L1 캐시 라인 원본 데이터 전체",
        en: "A full dump of every CPU L1 cache line",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 4장의 struct proc 처럼 PCB 는 PID, 프로세스 상태, 중단된 지점을 되살릴 레지스터 문맥(PC, SP 등), 주소 공간 정보, 열린 파일 서술자 등을 기록해 둔다.",
      en: "As illustrated by xv6's struct proc in OSTEP chapter 4, the PCB tracks PID, state, saved register context, memory/address space info and open file descriptors.",
    },
  },
  {
    prompt: {
      ko: "OSTEP 6장 기준으로 타이머 인터럽트가 걸려 P1 에서 P2 로 문맥 교환할 때 레지스터가 저장되는 두 곳은?",
      en: "In OSTEP chapter 6, when a timer interrupt triggers a context switch from P1 to P2, where are the two sets of registers saved?",
    },
    choices: [
      {
        ko: "하드웨어가 P1 사용자 레지스터를 P1 커널 스택에 저장하고, OS switch 루틴이 P1 커널 레지스터를 P1 의 PCB 에 저장한 뒤 P2 커널 스택으로 전환한다",
        en: "Hardware saves P1's user registers on P1's kernel stack, and the OS switch routine saves P1's kernel registers into P1's PCB before switching to P2's kernel stack",
      },
      {
        ko: "모든 레지스터를 디스크 스왑 파일에 먼저 쓴 뒤 CPU 전원을 껐다 켠다",
        en: "All registers are written to a disk swap file before power-cycling the core",
      },
      {
        ko: "사용자 프로그램이 스스로 main() 끝에서 레지스터를 JSON 파일로 저장한다",
        en: "User code saves its own registers into a JSON file at the end of main()",
      },
      {
        ko: "레지스터는 저장하지 않고 P2 가 끝나면 P1 을 처음 명령부터 다시 실행한다",
        en: "Registers are not saved; P1 restarts from its very first instruction later",
      },
    ],
    answer: 0,
    explanation: {
      ko: "트랩이 걸릴 때 하드웨어가 사용자 레지스터를 해당 프로세스의 커널 스택에 암묵적으로 밀어 넣고, OS 의 저수준 switch 루틴이 커널 레지스터를 PCB 에 저장하고 다음 프로세스의 커널 스택으로 스택 포인터를 바꾼다.",
      en: "Hardware implicitly saves user registers onto the process's kernel stack on trap, while the OS switch routine explicitly saves kernel registers into the PCB and switches stack pointers to the next process's kernel stack.",
    },
  },
  {
    prompt: {
      ko: "문맥 교환이 너무 자주 일어날 때 레지스터 복사 자체보다 성능을 더 크게 깎아먹는 대표적인 간접 비용은?",
      en: "When context switches happen too frequently, which indirect cost often outweighs raw register save/restore overhead?",
    },
    choices: [
      {
        ko: "새 프로세스가 실행되면서 식은 CPU L1/L2 캐시와 주소 공간 전환에 따른 TLB 항목을 다시 채우는 캐시 미스 비용",
        en: "Cold CPU L1/L2 cache misses and TLB refills caused by switching to another process's working set and address space",
      },
      {
        ko: "하드디스크 회전 속도가 느려지는 비용",
        en: "Slowing down the rotational speed of the hard drive",
      },
      {
        ko: "네트워크 카드 MAC 주소가 매번 바뀌는 비용",
        en: "Changing the network card's MAC address on every switch",
      },
      {
        ko: "실행 파일의 컴파일을 매번 다시 하는 비용",
        en: "Recompiling the executable binary from source on each switch",
      },
    ],
    answer: 0,
    explanation: {
      ko: "레지스터 저장과 복원 자체는 수백~수천 사이클이지만, 다른 프로세스로 바뀌면 기존에 쌓아 둔 CPU 캐시와 TLB 항목이 무효화되거나 밀려나 초기 메모리 접근마다 미스가 발생한다.",
      en: "While register save/restore is fast, switching working sets and address spaces leaves CPU caches and TLB cold, inflicting repeated misses until the new process warms them up.",
    },
  },
];
