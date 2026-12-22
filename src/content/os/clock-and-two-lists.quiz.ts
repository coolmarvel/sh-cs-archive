// 시계 알고리즘과 리눅스 활성/비활성 목록 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const CLOCK_AND_TWO_LISTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "시계 알고리즘에서 바늘이 프레임 0 을 가리키고 프레임 0, 1, 2 의 페이지 P, Q, R 의 A 비트가 각각 1, 0, 1 이다. 부재가 나 하나를 내보낼 때 일어나는 일은?",
      en: "In the clock algorithm the hand points at frame 0, and pages P, Q, R in frames 0, 1, 2 have A bits 1, 0, 1. When a fault requires an eviction, what happens?",
    },
    choices: [
      {
        ko: "P 의 A 를 0 으로 지우고 넘어가 Q 를 내보낸다. R 의 A 는 1 그대로다",
        en: "P's A bit is cleared to 0, the hand advances, and Q is evicted; R's A bit stays 1",
      },
      { ko: "바늘이 가리킨 P 를 곧바로 내보낸다", en: "P under the hand is evicted immediately" },
      { ko: "A 가 1 인 R 을 내보낸다", en: "R with A=1 is evicted" },
      {
        ko: "P, Q, R 의 A 비트를 모두 지운 뒤 P 를 내보낸다",
        en: "All three A bits are cleared and then P is evicted",
      },
    ],
    answer: 0,
    explanation: {
      ko: "P 는 A=1 이라 두 번째 기회를 주고 A 를 0 으로 지운 뒤 다음 칸 Q 로 넘어간다. Q 는 A=0 이므로 즉시 내보내고, 바늘은 R 까지 가지 않아 R 의 A=1 은 유지된다.",
      en: "P has A=1 so it gets a second chance with A cleared to 0; the next slot Q has A=0 and is evicted immediately. The hand never touches R, so R keeps A=1.",
    },
  },
  {
    prompt: {
      ko: "시계 알고리즘이 FIFO 와 완전히 똑같이 동작하게 되는 상황은?",
      en: "Under what condition does the clock algorithm behave identically to FIFO?",
    },
    choices: [
      { ko: "프레임 수가 2칸 이하일 때만 그렇다", en: "Only when there are two or fewer frames" },
      {
        ko: "교체할 때마다 모든 프레임의 A 비트가 1 로 켜져 있어 바늘이 한 바퀴 돌고 처음 칸을 내보낼 때",
        en: "When every frame has A=1 at eviction time, so the hand sweeps a full lap and evicts the starting frame",
      },
      { ko: "모든 페이지가 읽기 전용일 때", en: "Whenever all pages are read-only" },
      { ko: "스왑 공간이 비활성화되었을 때", en: "Whenever swap space is disabled" },
    ],
    answer: 1,
    explanation: {
      ko: "교체 시점에 모든 프레임의 A 가 1 이면 바늘이 한 바퀴를 돌며 전부 0 으로 지운 뒤 시작했던 칸(가장 먼저 들어온 칸)을 내보내 FIFO 와 같아진다.",
      en: "If every slot has A=1 whenever eviction runs, the hand clears all of them in one lap and evicts the starting (oldest) slot, matching FIFO.",
    },
  },
  {
    prompt: {
      ko: "리눅스 커널이 새로 부재로 들어온 파일 페이지를 활성 목록이 아니라 비활성 목록 머리에 먼저 두는 주된 까닭은?",
      en: "Why does Linux place newly faulted file pages on the Inactive list head rather than directly on the Active list?",
    },
    choices: [
      {
        ko: "한 번만 훑고 지나가는 대용량 스캔이 자주 쓰는 활성 페이지를 밀어내지 못하게 막기 위해서다",
        en: "To keep one-time large file scans from evicting frequently used Active pages",
      },
      {
        ko: "활성 목록은 익명 페이지만 담을 수 있기 때문이다",
        en: "Because the Active list can only store anonymous pages",
      },
      {
        ko: "비활성 목록 페이지는 CPU 캐시에 올라가지 않기 때문이다",
        en: "Because Inactive pages bypass CPU caches",
      },
      {
        ko: "하드웨어 A 비트가 비활성 목록에서만 켜지기 때문이다",
        en: "Because the hardware A bit only activates on the Inactive list",
      },
    ],
    answer: 0,
    explanation: {
      ko: "비활성 목록에서 두 번째 접근이 일어난 페이지만 활성 목록으로 승격한다. 덕분에 딱 한 번 읽고 마는 순차 스캔 페이지는 비활성 꼬리에서 곧바로 회수된다.",
      en: "Only pages accessed a second time promote to Active, so single-pass scan pages flow out the Inactive tail without displacing hot pages.",
    },
  },
  {
    prompt: {
      ko: "시계 알고리즘에서 하드웨어와 운영체제가 A(Accessed) 비트를 다루는 역할 분담은?",
      en: "How do hardware and the OS divide responsibility for the A (Accessed) bit in the clock algorithm?",
    },
    choices: [
      {
        ko: "하드웨어가 켜고 하드웨어가 주기적으로 끈다",
        en: "Hardware sets it and hardware periodically clears it",
      },
      {
        ko: "운영체제가 접근마다 켜고 하드웨어가 교체 때 끈다",
        en: "The OS sets it on every access and hardware clears it on eviction",
      },
      {
        ko: "하드웨어가 페이지 접근 시 1 로 켜고, 운영체제가 시계 스캔 때 0 으로 끈다",
        en: "Hardware sets it to 1 on page access, and the OS clears it to 0 during clock sweeps",
      },
      {
        ko: "컴파일러가 정적으로 1 또는 0 을 결정한다",
        en: "The compiler statically decides 1 or 0 at build time",
      },
    ],
    answer: 2,
    explanation: {
      ko: "CPU 하드웨어는 페이지를 읽거나 쓸 때 표 칸의 A 비트를 1 로 켜기만 하고 끄지는 않는다. 비트를 0 으로 지우는 일은 운영체제 회수 루틴이 맡는다.",
      en: "CPU hardware sets the PTE's A bit to 1 on access and never clears it; clearing A back to 0 is the OS reclaimer's job.",
    },
  },
];
