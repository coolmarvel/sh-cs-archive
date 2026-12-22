// OPT: 미래를 아는 최적의 잣대 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const OPT_PAGE_REPLACEMENT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "3칸 프레임에 페이지 1, 2, 3 이 있고 다음 참조 4 에서 부재가 났다. 남은 참조열이 1 2 5 1 2 3 4 5 일 때 OPT 가 내보내는 페이지는?",
      en: "Three frames hold pages 1, 2, and 3, and the next reference (page 4) faults. With the remaining trace 1 2 5 1 2 3 4 5, which page does OPT evict?",
    },
    choices: [
      { ko: "페이지 1 (가장 먼저 들어왔다)", en: "Page 1 (loaded first)" },
      { ko: "페이지 2 (1 보다 늦게 쓰인다)", en: "Page 2 (used after page 1)" },
      { ko: "페이지 3 (앞으로 가장 늦게 쓰인다)", en: "Page 3 (used furthest in the future)" },
      { ko: "무엇을 내보내도 부재 수가 같다", en: "Any choice yields the same fault count" },
    ],
    answer: 2,
    explanation: {
      ko: "남은 참조열에서 1 은 바로 다음, 2 는 두 번째, 3 은 여섯 번째에야 쓰인다. OPT 는 앞으로 가장 늦게 쓰일 3 을 내보낸다.",
      en: "In the remaining trace, 1 appears next, 2 second, and 3 only sixth. OPT evicts page 3 because its next use is furthest away.",
    },
  },
  {
    prompt: {
      ko: "OPT(MIN) 정책을 실제 운영체제 커널의 교체 정책으로 쓸 수 없는 가장 직접적인 까닭은?",
      en: "What is the direct reason OPT (MIN) cannot be deployed as a live OS page replacement policy?",
    },
    choices: [
      {
        ko: "하드웨어 A 비트가 두 개 필요하기 때문이다",
        en: "It requires two hardware A bits per page",
      },
      {
        ko: "앞으로 프로그램이 어느 페이지를 언제 쓸지 미래를 알아야 하기 때문이다",
        en: "It requires knowing the exact future sequence of memory references",
      },
      { ko: "Belady 의 이상 현상을 일으키기 때문이다", en: "It suffers from Belady's anomaly" },
      { ko: "더티 페이지를 디스크에 쓸 수 없기 때문이다", en: "It cannot write back dirty pages" },
    ],
    answer: 1,
    explanation: {
      ko: "OPT 는 미래 참조 시점을 비교해 피해자를 고르므로 실시간으로 미래를 알 수 없는 일반 운영체제에서는 구현할 수 없다.",
      en: "OPT compares future reference distances, which a live kernel cannot know ahead of time.",
    },
  },
  {
    prompt: {
      ko: "구현할 수 없는 OPT 를 시스템 연구와 모의실험에서 계속 쓰는 주된 용도는?",
      en: "Why do systems researchers still simulate OPT despite its unrealizability?",
    },
    choices: [
      {
        ko: "실제 정책이 이론상 최선에 얼마나 가까운지 재는 비교 기준(잣대)으로 쓴다",
        en: "As a benchmark yardstick to measure how close practical policies come to optimal",
      },
      {
        ko: "부팅 직후 커널 페이지만 OPT 로 교체하기 위해서다",
        en: "To run OPT specifically for kernel pages right after boot",
      },
      {
        ko: "스왑 공간 크기를 자동으로 계산하기 위해서다",
        en: "To automatically compute the required swap partition size",
      },
      {
        ko: "필수 부재(compulsory miss)를 0 으로 없애기 위해서다",
        en: "To reduce compulsory misses down to zero",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기록해 둔 참조열을 오프라인으로 OPT 에 돌려 이론상 최고 적중률(최소 부재 수)을 구하면, 실제 정책의 개선 여지가 얼마나 남았는지 객관적으로 판단할 수 있다.",
      en: "Running recorded traces offline under OPT reveals the theoretical ceiling, showing whether a practical policy still has meaningful room for improvement.",
    },
  },
  {
    prompt: {
      ko: "남은 참조열에서 메모리에 있는 페이지 A 와 B 둘 다 다시는 쓰이지 않을 때, OPT 가 A 와 B 중 어느 쪽을 내보내면 최종 부재 수가 달라지는가?",
      en: "If neither resident page A nor resident page B will ever be referenced again in the remaining trace, how does evicting A vs B affect OPT's total fault count?",
    },
    choices: [
      {
        ko: "먼저 들어온 쪽을 내보내야 부재가 줄어든다",
        en: "Evicting the older page yields fewer faults",
      },
      {
        ko: "페이지 번호가 큰 쪽을 내보내야 부재가 줄어든다",
        en: "Evicting the higher page number yields fewer faults",
      },
      {
        ko: "어느 쪽을 내보내도 이후 부재 수는 같다",
        en: "Either choice gives the exact same future fault count",
      },
      {
        ko: "둘 다 남겨 두고 다른 페이지를 내보내야 한다",
        en: "Both must stay resident and another page must be evicted",
      },
    ],
    answer: 2,
    explanation: {
      ko: "둘 다 남은 참조열에 다시 나오지 않으므로 어느 쪽을 내보내도 그로 인한 미래 재부재가 생기지 않아 최종 부재 수는 같다.",
      en: "Because neither page will be touched again, evicting either creates zero future faults for that page, leaving the total count identical.",
    },
  },
];
