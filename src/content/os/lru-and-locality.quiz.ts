// LRU: 최근을 보고 미래를 짐작하기 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const LRU_AND_LOCALITY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "LRU 정책이 Belady 의 이상 현상을 절대 겪지 않는 수학적 근거는 무엇인가?",
      en: "What mathematical property guarantees that LRU never suffers from Belady's anomaly?",
    },
    choices: [
      {
        ko: "스택 성질: 매 시점 N칸 집합이 N+1칸 집합의 부분집합이다",
        en: "Stack property: the N-frame resident set is always a subset of the (N+1)-frame set",
      },
      {
        ko: "미래 참조열을 미리 읽어 두기 때문이다",
        en: "It reads future references ahead of time",
      },
      {
        ko: "적중이 일어나도 사용 시각을 바꾸지 않기 때문이다",
        en: "Hits never update the last-used timestamp",
      },
      {
        ko: "더티 페이지는 절대 내보내지 않기 때문이다",
        en: "It never evicts dirty pages",
      },
    ],
    answer: 0,
    explanation: {
      ko: "LRU 와 OPT 는 N칸에 든 페이지가 N+1칸에도 반드시 들어 있는 스택 성질을 만족한다. 따라서 프레임을 늘렸을 때 적중이 부재로 바뀔 수 없다.",
      en: "LRU and OPT satisfy the stack property: every page resident in N frames is also resident in N+1 frames, so adding frames can never turn a hit into a fault.",
    },
  },
  {
    prompt: {
      ko: "스택 성질을 만족하는 정책만 올바르게 짝지은 것은?",
      en: "Which pair contains only policies that satisfy the stack property?",
    },
    choices: [
      { ko: "FIFO 와 Random", en: "FIFO and Random" },
      { ko: "OPT 와 LRU", en: "OPT and LRU" },
      { ko: "FIFO 와 LRU", en: "FIFO and LRU" },
      { ko: "OPT 와 FIFO", en: "OPT and FIFO" },
    ],
    answer: 1,
    explanation: {
      ko: "OPT 와 LRU 는 스택 성질이 있어 칸을 늘려도 부재가 늘지 않는다. FIFO 와 Random 은 스택 성질이 없어 Belady 의 이상 현상이 일어날 수 있다.",
      en: "OPT and LRU obey the stack property, so more frames never increase faults. FIFO and Random lack it and can exhibit Belady's anomaly.",
    },
  },
  {
    prompt: {
      ko: "응용 소프트웨어 캐시에서는 쉽게 만드는 정확한 LRU 를 운영체제 페이지 교체에 그대로 쓰기 어려운 가장 큰 까닭은?",
      en: "Why is exact LRU easy in software caches yet impractical for OS page replacement?",
    },
    choices: [
      {
        ko: "LRU 는 시간 지역성이 있는 작업에서 FIFO 보다 늘 나쁘기 때문이다",
        en: "LRU always performs worse than FIFO on workloads with temporal locality",
      },
      {
        ko: "페이지 번호를 해시 함수로 계산할 수 없기 때문이다",
        en: "Page numbers cannot be hashed",
      },
      {
        ko: "모든 메모리 접근마다 자료 구조를 갱신하거나 수백만 페이지의 시각을 훑는 비용이 너무 크기 때문이다",
        en: "Updating a list on every memory access or scanning millions of page timestamps is prohibitively expensive",
      },
      {
        ko: "x86-64 페이지 표에는 프레임 번호를 저장할 칸이 없기 때문이다",
        en: "x86-64 page tables lack space for frame numbers",
      },
    ],
    answer: 2,
    explanation: {
      ko: "명령 가져오기와 읽기, 쓰기마다 연결 리스트를 고치면 모든 메모리 접근이 크게 느려지고, 4 GiB 메모리의 100만 개 넘는 페이지 시각을 매 교체마다 훑는 일도 감당하기 어렵다.",
      en: "Mutating a list on every instruction fetch or load/store slows down every memory access, and scanning over a million timestamps in 4 GiB RAM per eviction is far too slow.",
    },
  },
  {
    prompt: {
      ko: "반복문 안에서 같은 변수를 수만 번 다시 읽는 패턴은 어느 지역성에 해당하는가?",
      en: "Reading the same variable tens of thousands of times inside a loop is an example of which locality?",
    },
    choices: [
      { ko: "공간 지역성", en: "Spatial locality" },
      { ko: "시간 지역성", en: "Temporal locality" },
      { ko: "Belady 의 이상 현상", en: "Belady's anomaly" },
      { ko: "스택 성질", en: "The stack property" },
    ],
    answer: 1,
    explanation: {
      ko: "최근에 접근한 주소를 가까운 미래에 반복해서 다시 접근하는 성질이 시간 지역성이다. 인접한 주소를 잇달아 접근하는 성질은 공간 지역성이다.",
      en: "Reusing the same address again soon is temporal locality; accessing neighboring addresses sequentially is spatial locality.",
    },
  },
];
