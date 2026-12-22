// 운영체제 "교착 상태" 묶음 (plans/0005, plans/0006).
// 옛 레슨 deadlock-lock-order 를 언어 없이 6편의 작은 레슨과 새 장면으로 나눈다.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const DEADLOCK_GROUP: GroupEntry = group(
  "deadlock",
  { ko: "교착 상태", en: "Deadlock" },
  {
    ko: "반대 순서 잠금이 왜 영원히 멈추는지, 네 가지 조건, 자원 할당 그래프와 기다림 그래프, 커널 EDEADLK 와 lockdep 탐지, 잠금 순서 규칙, trylock 물러서기와 라이브락",
    en: "Why opposite lock orders hang forever, the four conditions, resource allocation and wait-for graphs, kernel EDEADLK and lockdep detection, lock ordering, and trylock back-off with livelock",
  },
  [
    lesson({
      slug: "opposite-lock-order",
      title: {
        ko: "반대 순서로 잠그면 왜 영원히 멈추나",
        en: "Why opposite lock orders hang forever",
      },
      summary: {
        ko: "두 스레드가 A 와 B 를 반대 순서로 잠글 때 서로의 unlock 에 닿지 못해 futex 에서 영원히 잠드는 구조, 운에 따라 달라지는 재현, 잠금 안 외부 호출 함정",
        en: "How two threads locking A and B in opposite order never reach unlock and sleep forever on futex, non-deterministic timing, and calling foreign code under a lock",
      },
      keywords: {
        ko: ["교착 상태", "데드락", "반대 순서", "잠금 순서", "futex", "wchan", "비결정적", "콜백"],
        en: [
          "deadlock",
          "opposite order",
          "lock order",
          "futex",
          "wchan",
          "non-deterministic",
          "callback",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "four-deadlock-conditions",
      title: {
        ko: "교착 상태의 네 조건",
        en: "The four conditions for deadlock",
      },
      summary: {
        ko: "Coffman 의 네 조건(상호 배제, 점유와 대기, 비선점, 순환 대기)이 모두 맞아야 교착이 생기는 까닭, 하나만 깨는 전략, 굵은 잠금 하나의 동시성 대가와 CAS 의 한계",
        en: "Why all four Coffman conditions (mutual exclusion, hold and wait, no preemption, circular wait) are required, breaking one condition, coarse-lock serialization cost, and CAS limits",
      },
      keywords: {
        ko: [
          "교착 조건",
          "상호 배제",
          "점유와 대기",
          "비선점",
          "순환 대기",
          "Coffman",
          "굵은 잠금",
          "CAS",
        ],
        en: [
          "Coffman conditions",
          "mutual exclusion",
          "hold and wait",
          "no preemption",
          "circular wait",
          "coarse lock",
          "CAS",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "wait-for-graph",
      title: {
        ko: "자원 할당 그래프와 기다림 그래프",
        en: "Resource allocation and wait-for graphs",
      },
      summary: {
        ko: "스레드와 자원을 점으로 두는 자원 할당 그래프(점유와 요청 화살표), 단일 자원 축약 기다림 그래프, 고리 없는 대기 사슬, 다중 인스턴스 자원에서 고리가 교착이 아닌 경계",
        en: "Resource allocation graphs with holds and request arrows, collapsing single-instance locks into a wait-for graph, cycle-free wait chains, and why a multi-instance cycle need not deadlock",
      },
      keywords: {
        ko: ["자원 할당 그래프", "기다림 그래프", "고리", "사이클", "단일 자원", "다중 인스턴스"],
        en: [
          "resource allocation graph",
          "wait-for graph",
          "cycle",
          "single instance",
          "multi-instance",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "deadlock-detection-and-recovery",
      title: {
        ko: "기다림 그래프로 찾기: 탐지, lockdep, 복구",
        en: "Finding deadlocks: detection, lockdep, and recovery",
      },
      summary: {
        ko: "기다림 그래프 DFS 고리 탐색, DB 피해자 중단(40P01)과 OS 스레드 복구의 차이, fcntl(F_SETLKW) 와 ERRORCHECK 의 EDEADLK, 리눅스 lockdep 의 잠재적 역순 경고, 두 세계에 걸친 고리",
        en: "Wait-for graph DFS cycle search, DB victim abort (40P01) vs OS thread limits, EDEADLK in fcntl(F_SETLKW) and ERRORCHECK mutexes, Linux lockdep order tracking, and cross-system blind spots",
      },
      keywords: {
        ko: [
          "교착 탐지",
          "DFS",
          "복구",
          "피해자",
          "EDEADLK",
          "fcntl",
          "F_SETLKW",
          "lockdep",
          "시그널",
        ],
        en: [
          "deadlock detection",
          "DFS",
          "recovery",
          "victim",
          "EDEADLK",
          "fcntl",
          "F_SETLKW",
          "lockdep",
          "signal",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "lock-ordering",
      title: {
        ko: "잠금 순서로 순환 대기 깨기",
        en: "Breaking circular wait with lock ordering",
      },
      summary: {
        ko: "모든 스레드가 같은 순서로 잠가 순환 대기를 원천 차단하는 방법, 계좌 ID 와 메모리 주소 비교, 리눅스 커널 mm/rmap.c 부분 순서 주석, 한 곳의 위반으로 깨지는 관례의 한계",
        en: "Preventing circular wait by locking in a shared order, sorting by account ID or lock address, Linux mm/rmap.c partial ordering, and why one violating callback breaks the convention",
      },
      keywords: {
        ko: ["잠금 순서", "전체 순서", "부분 순서", "순환 대기", "주소 비교", "rmap", "mm/rmap.c"],
        en: [
          "lock ordering",
          "total order",
          "partial order",
          "circular wait",
          "address order",
          "rmap",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "trylock-and-livelock",
      title: {
        ko: "trylock 물러서기와 라이브락",
        en: "trylock back-off and livelock",
      },
      summary: {
        ko: "pthread_mutex_trylock(EBUSY) 과 시간 제한 잠금으로 쥔 잠금을 내려놓아 비선점을 깨는 법, 고정 대기가 만드는 라이브락, 무작위 백오프의 실측 효과와 재시도 가능성 제약",
        en: "Breaking no-preemption with pthread_mutex_trylock (EBUSY) and timed locks by releasing held locks, livelock from fixed delays, measured benefit of random back-off, and retry safety",
      },
      keywords: {
        ko: [
          "trylock",
          "EBUSY",
          "clocklock",
          "물러서기",
          "백오프",
          "라이브락",
          "무작위 지연",
          "비선점",
        ],
        en: [
          "trylock",
          "EBUSY",
          "clocklock",
          "back-off",
          "livelock",
          "random delay",
          "no preemption",
        ],
      },
      status: "published",
    }),
  ],
  "deadlock-lock-order",
);
