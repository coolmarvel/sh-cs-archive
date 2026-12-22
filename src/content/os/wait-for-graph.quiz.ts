import type { QuizQuestion } from "@/lib/quiz";

export const WAIT_FOR_GRAPH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자원 할당 그래프에서 잠금 A 를 T1 이 쥐고 있고 T2 가 A 를 기다린다. 화살표 방향을 바르게 짝지은 것은?",
      en: "In a resource allocation graph, T1 holds lock A and T2 waits for A. Which arrow directions are correct?",
    },
    choices: [
      {
        ko: "T1 -> A (점유), A -> T2 (요청)",
        en: "T1 -> A (holds), A -> T2 (requests)",
      },
      {
        ko: "A -> T1 (점유), T2 -> A (요청)",
        en: "A -> T1 (holds), T2 -> A (requests)",
      },
      {
        ko: "A -> T1 (요청), T2 -> A (점유)",
        en: "A -> T1 (requests), T2 -> A (holds)",
      },
      {
        ko: "T1 -> T2 (점유), T2 -> T1 (요청)",
        en: "T1 -> T2 (holds), T2 -> T1 (requests)",
      },
    ],
    answer: 1,
    explanation: {
      ko: "자원 할당 그래프에서는 자원 -> 스레드가 점유(Holds), 스레드 -> 자원이 요청(Wants)이다. 따라서 A -> T1, T2 -> A 로 그리며, A 를 접어 줄이면 기다림 그래프의 T2 -> T1 이 된다.",
      en: "In a resource allocation graph, resource -> thread means holds and thread -> resource means requests. So A -> T1 and T2 -> A collapse to T2 -> T1 in the wait-for graph.",
    },
  },
  {
    prompt: {
      ko: "단일 인스턴스 뮤텍스만 쓰는 프로그램의 기다림 그래프가 T1 -> T2 -> T3 -> T4 모양이다. T4 는 실행 중이고 아무것도 기다리지 않는다. 지금 상태는?",
      en: "A program using only single-instance mutexes has a wait-for graph T1 -> T2 -> T3 -> T4, where T4 is running and waits for nothing. What is the state?",
    },
    choices: [
      {
        ko: "화살표가 셋이므로 4중 교착 상태다",
        en: "A four-way deadlock because there are three wait arrows",
      },
      {
        ko: "T1 은 T4 까지 세 단계를 기다리므로 교착 상태다",
        en: "Deadlocked because T1 waits three hops away from T4",
      },
      {
        ko: "고리가 없으므로 교착 상태가 아니다. T4 가 끝나면 차례로 풀린다",
        en: "Not deadlocked because there is no cycle; once T4 finishes, the chain drains",
      },
      {
        ko: "기다림 그래프로는 교착 여부를 알 수 없다",
        en: "A wait-for graph cannot determine deadlock for mutexes",
      },
    ],
    answer: 2,
    explanation: {
      ko: "화살표가 길게 이어져도 출발점으로 돌아오는 고리가 없으면 교착 상태가 아니다. 끝점 T4 가 잠금을 놓으면 T3, T2, T1 이 차례로 깨어난다.",
      en: "Even a long wait chain is not a deadlock unless it forms a cycle. When T4 finishes and releases its lock, T3, T2, and T1 unblock in sequence.",
    },
  },
  {
    prompt: {
      ko: "R1 이 같은 인스턴스 2개, R2 가 1개다. T1 은 R1 하나를 쥐고 R2 를 기다리고, T2 는 R2 를 쥐고 R1 을 기다린다. T3 는 R1 나머지 하나를 쥐고 실행 중이다. 옳은 설명은?",
      en: "R1 has 2 identical instances and R2 has 1. T1 holds one R1 and waits for R2; T2 holds R2 and waits for R1; T3 holds the second R1 and is running. Which statement is true?",
    },
    choices: [
      {
        ko: "자원 할당 그래프에 T1 -> R2 -> T2 -> R1 -> T1 고리가 있으므로 반드시 교착 상태다",
        en: "Definitely deadlocked because T1 -> R2 -> T2 -> R1 -> T1 is a cycle",
      },
      {
        ko: "고리는 있지만 T3 가 R1 을 놓으면 T2 와 T1 이 차례로 끝나므로 교착 상태가 아니다",
        en: "A cycle exists, yet it is not deadlocked because T3 releasing R1 lets T2 and T1 finish",
      },
      {
        ko: "R1 이 2개이므로 자원 할당 그래프에는 고리가 생기지 않는다",
        en: "No cycle exists in the resource allocation graph when R1 has 2 instances",
      },
      {
        ko: "T3 도 R2 를 기다려야만 프로그램이 끝난다",
        en: "The program finishes only if T3 also waits for R2",
      },
    ],
    answer: 1,
    explanation: {
      ko: "다중 인스턴스 자원에서는 고리가 필요조건일 뿐 충분조건이 아니다. 실험에서도 고리가 있는 상태에서 T3 가 40 ms 뒤 R1 을 놓자 세 스레드 모두 40.3 ~ 40.4 ms 만에 끝났다.",
      en: "For multi-instance resources, a cycle is necessary but not sufficient for deadlock. In the lab, even with that cycle present, T3 freed R1 after 40 ms and all three threads finished in 40.3 to 40.4 ms.",
    },
  },
  {
    prompt: {
      ko: "단일 인스턴스 자원(뮤텍스)에서 자원 할당 그래프를 기다림 그래프로 줄여도 교착 판정 결과가 바뀌지 않는 까닭은?",
      en: "For single-instance resources (mutexes), why does collapsing a resource allocation graph into a wait-for graph preserve deadlock detection?",
    },
    choices: [
      {
        ko: "각 자원의 주인이 최대 하나뿐이라 스레드 -> 자원 -> 스레드 경로가 정확히 하나의 주인 스레드와 대응하기 때문이다",
        en: "Each resource has at most one owner, so every thread -> resource -> thread path maps unambiguously to one owner thread",
      },
      {
        ko: "뮤텍스는 항상 순서를 지키므로 고리가 생길 수 없기 때문이다",
        en: "Mutexes always enforce an order so cycles cannot exist",
      },
      {
        ko: "기다림 그래프는 점유 화살표를 무시하기 때문이다",
        en: "Wait-for graphs ignore ownership edges",
      },
      {
        ko: "자원 할당 그래프에는 스레드 점이 없기 때문이다",
        en: "Resource allocation graphs contain no thread nodes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "단일 자원은 나가는 점유 화살표가 최대 하나뿐이므로 중간 자원 점을 접어 스레드끼리 직접 이어도 고리 존재 여부가 완전히 보존된다. 반면 다중 인스턴스 자원은 주인이 여럿이라 단순히 접을 수 없다.",
      en: "A single-instance resource has at most one outgoing holds arrow, so collapsing it preserves cycles exactly. Multi-instance resources have multiple owners and cannot be collapsed the same way.",
    },
  },
];
