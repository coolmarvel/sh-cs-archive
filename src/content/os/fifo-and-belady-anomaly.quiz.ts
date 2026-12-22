// FIFO 와 Belady 의 이상 현상 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const FIFO_AND_BELADY_ANOMALY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "참조열 1 2 3 4 1 2 5 1 2 3 4 5 를 FIFO 로 처리할 때 3칸과 4칸의 부재 수는 각각 얼마인가?",
      en: "When running the trace 1 2 3 4 1 2 5 1 2 3 4 5 under FIFO, how many faults occur with 3 frames and with 4 frames?",
    },
    choices: [
      { ko: "3칸 10번, 4칸 8번", en: "10 with 3 frames, 8 with 4 frames" },
      { ko: "3칸 9번, 4칸 10번", en: "9 with 3 frames, 10 with 4 frames" },
      { ko: "3칸 9번, 4칸 9번", en: "9 with 3 frames, 9 with 4 frames" },
      { ko: "3칸 7번, 4칸 6번", en: "7 with 3 frames, 6 with 4 frames" },
    ],
    answer: 1,
    explanation: {
      ko: "FIFO 는 3칸에서 9번, 4칸에서 10번 부재를 낸다. 칸을 늘렸는데 부재가 늘어나는 현상이 Belady 의 이상 현상이다. 10과 8은 LRU, 7과 6은 OPT 의 결과다.",
      en: "FIFO produces 9 faults on 3 frames and 10 on 4 frames, known as Belady's anomaly. 10 and 8 belong to LRU, and 7 and 6 belong to OPT.",
    },
  },
  {
    prompt: {
      ko: "FIFO 정책에서 이미 메모리에 있는 페이지에 적중(hit)했을 때 줄(큐)의 순서는 어떻게 되는가?",
      en: "In FIFO replacement, what happens to the queue order when a memory reference hits a resident page?",
    },
    choices: [
      {
        ko: "적중한 페이지가 줄의 맨 뒤로 이동한다",
        en: "The hit page moves to the back of the queue",
      },
      {
        ko: "적중한 페이지가 줄의 맨 앞으로 이동한다",
        en: "The hit page moves to the front of the queue",
      },
      { ko: "순서가 전혀 바뀌지 않는다", en: "The queue order does not change at all" },
      {
        ko: "적중한 페이지의 A 비트가 0 으로 지워진다",
        en: "The hit page's A bit is cleared to 0",
      },
    ],
    answer: 2,
    explanation: {
      ko: "FIFO 는 오직 메모리에 처음 들어온 순서만 본다. 아무리 자주 적중해도 일찍 들어온 페이지는 여전히 교체 1순위로 남는다.",
      en: "FIFO tracks only initial load order. No matter how often a page hits, an early arrival stays first in line for eviction.",
    },
  },
  {
    prompt: {
      ko: "4칸 FIFO 가 Belady 참조열에서 3칸보다 나빠지기 시작하는 결정적 순간은 언제인가?",
      en: "At which exact moment does 4-frame FIFO start falling behind 3-frame FIFO on Belady's trace?",
    },
    choices: [
      {
        ko: "1번째 참조 1 에서 빈 프레임이 부족할 때",
        en: "At ref 1 when no free frames exist",
      },
      {
        ko: "5번째 참조 1 에서 부재가 날 때",
        en: "At ref 5 when page 1 misses",
      },
      {
        ko: "7번째 참조 5 가 바로 다음에 쓰일 페이지 1 을 내보낼 때",
        en: "At ref 7 when page 5 evicts page 1 right before ref 8 needs it",
      },
      {
        ko: "12번째 참조 5 가 적중할 때",
        en: "At ref 12 when page 5 hits",
      },
    ],
    answer: 2,
    explanation: {
      ko: "6번째 참조까지는 4칸이 1 과 2 를 적중시켜 유리했다. 그러나 7번째 참조 5 가 가장 먼저 들어온 1 을 내보내면서 8번째부터 12번째까지 매번 다음 페이지를 밀어내는 연쇄 부재에 빠진다.",
      en: "Through ref 6, 4 frames had an advantage with hits on 1 and 2. Evicting oldest page 1 on ref 7 triggers a cascade of misses from ref 8 through ref 12.",
    },
  },
  {
    prompt: {
      ko: "Belady 의 이상 현상에 대한 올바른 설명은?",
      en: "Which statement accurately describes Belady's anomaly?",
    },
    choices: [
      {
        ko: "모든 페이지 교체 정책에서 프레임이 늘면 반드시 나타난다",
        en: "It occurs under every replacement policy whenever frames increase",
      },
      {
        ko: "무작위 참조열에서는 드물지만, FIFO 에서는 프레임 증설이 부재 감소를 보장하지 못함을 보여 준다",
        en: "Although rare on random traces, it proves FIFO cannot guarantee fewer faults when frames increase",
      },
      {
        ko: "스왑 공간이 부족할 때만 일어나는 커널 오류다",
        en: "It is a kernel bug that only occurs when swap space is full",
      },
      {
        ko: "LRU 에서는 나타나지만 FIFO 에서는 나타나지 않는다",
        en: "It happens in LRU but never in FIFO",
      },
    ],
    answer: 1,
    explanation: {
      ko: "무작위 시뮬레이션에서는 약 0.1% 수준으로 드물지만, FIFO 와 Random 에는 스택 성질이 없어 메모리를 늘려도 나빠지지 않는다는 보장이 없다. 반대로 LRU 와 OPT 는 스택 성질이 있어 이상 현상이 없다.",
      en: "Although uncommon (~0.1% in random simulations), FIFO and Random lack the stack property, so more RAM is not guaranteed to reduce faults. LRU and OPT satisfy the stack property and never exhibit the anomaly.",
    },
  },
];
