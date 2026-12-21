// 윈도우 스레드 우선순위와 부스트 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_THREAD_PRIORITY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HIGH_PRIORITY_CLASS 프로세스의 스레드를 THREAD_PRIORITY_HIGHEST 로 두었습니다. 이 스레드의 기본 우선순위는?",
      en: "A thread of a HIGH_PRIORITY_CLASS process is set to THREAD_PRIORITY_HIGHEST. What is its base priority?",
    },
    choices: [
      { ko: "13", en: "13" },
      { ko: "15", en: "15" },
      { ko: "26", en: "26" },
      { ko: "31", en: "31" },
    ],
    answer: 1,
    explanation: {
      ko: "HIGH 클래스의 NORMAL 수준이 13 이고 HIGHEST 는 그보다 2 높아 15 다. 13 은 HIGH 의 NORMAL, 26 은 REALTIME 의 HIGHEST, 31 은 REALTIME 의 TIME_CRITICAL 이다. 0 ~ 15 라서 이 스레드는 부스트도 받을 수 있다.",
      en: "The NORMAL level of the HIGH class is 13, and HIGHEST is 2 above it, so 15. 13 is HIGH's NORMAL, 26 is REALTIME's HIGHEST and 31 is REALTIME's TIME_CRITICAL. Being within 0 to 15, this thread can also be boosted.",
    },
  },
  {
    prompt: {
      ko: "기본 우선순위 8 인 스레드가 기다림이 풀려 10 으로 부스트되었고, 그 뒤 쉬지 않고 계산만 합니다. 동적 우선순위는 어떻게 되나?",
      en: "A thread with base priority 8 is boosted to 10 when its wait ends, and then just computes without pausing. What happens to its dynamic priority?",
    },
    choices: [
      { ko: "다시 기다릴 때까지 10 에 머문다", en: "It stays at 10 until it waits again" },
      {
        ko: "퀀텀마다 1 씩 계속 내려가 0 까지 간다",
        en: "It keeps dropping by 1 per quantum, down to 0",
      },
      {
        ko: "퀀텀을 하나 마칠 때마다 한 단계씩 내려와 9, 8 이 되고 8 에서 멈춘다",
        en: "It drops one level each time it completes a quantum, to 9 and then 8, and stops at 8",
      },
      {
        ko: "퀀텀마다 1 씩 더 올라가 15 에서 멈춘다",
        en: "It rises by 1 more per quantum and stops at 15",
      },
    ],
    answer: 2,
    explanation: {
      ko: "Priority Boosts 문서대로 부스트된 우선순위는 퀀텀을 하나 마칠 때마다 한 단계씩 내려와 기본 우선순위로 돌아가고, 기본보다 낮아지지 않는다. 장면의 둘째 시나리오에서 U 가 10, 9, 8 로 내려왔다. 올리는 크기 +2 는 장면의 예다.",
      en: "As the Priority Boosts page says, a boosted priority drops one level each time the thread completes a quantum until it is back at the base, and never goes below the base. In the second scenario U went 10, 9, 8. The boost size of +2 is the scene's example.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 부스트를 받지 못하는 스레드는?",
      en: "Which of these threads does not get a boost?",
    },
    choices: [
      {
        ko: "REALTIME 클래스에서 기본 24 로 도는 스레드가 기다리던 입출력을 끝냈다",
        en: "A thread at base 24 in the REALTIME class finishes the I/O it waited for",
      },
      {
        ko: "기본 8 인 창 스레드가 키보드 입력을 받았다",
        en: "A window thread at base 8 receives keyboard input",
      },
      {
        ko: "기본 4 인 스레드가 기다리던 디스크 읽기가 끝났다",
        en: "A thread at base 4 has the disk read it waited for complete",
      },
      {
        ko: "기본 13 인 HIGH 클래스 스레드가 기다리던 이벤트를 받았다",
        en: "A HIGH-class thread at base 13 gets the event it waited for",
      },
    ],
    answer: 0,
    explanation: {
      ko: "부스트는 기본 우선순위가 0 ~ 15 인 스레드만 받는다. 기본이 16 ~ 31 인 실시간 클래스 스레드는 처음부터 높은 자리라 시스템이 올리지 않는다. 나머지 셋은 모두 0 ~ 15 이고, 입력을 받거나 기다림이 풀린 경우다.",
      en: "Only threads with a base priority of 0 to 15 receive boosts. Real-time class threads at 16 to 31 already sit high, and the system does not raise them. The other three are all within 0 to 15 and either got input or had a wait satisfied.",
    },
  },
  {
    prompt: {
      ko: "T1(4) 이 잠금을 쥐고 있고, T2(8) 가 준비되어 있으며, T3(12) 이 그 잠금을 기다리며 막혀 있습니다. AutoBoost 는 무엇을 하나?",
      en: "T1 (4) holds a lock, T2 (8) is ready, and T3 (12) is blocked waiting for that lock. What does AutoBoost do?",
    },
    choices: [
      {
        ko: "T3 을 31 로 올려 잠금을 빼앗게 한다",
        en: "It raises T3 to 31 so that it takes the lock",
      },
      { ko: "T2 를 4 로 내린다", en: "It lowers T2 to 4" },
      {
        ko: "T1 을 8 로 올려 T2 와 번갈아 돌게 한다",
        en: "It raises T1 to 8 so it takes turns with T2",
      },
      {
        ko: "잠금을 놓을 때까지 T1 을 12 로 올려, T1 이 T2 보다 먼저 돌아 잠금을 놓게 한다",
        en: "It raises T1 to 12 until it releases the lock, so T1 runs before T2 and lets go of the lock",
      },
    ],
    answer: 3,
    explanation: {
      ko: "AutoBoost 는 자원을 쥔 스레드에 우선순위 바닥을 깔아, 주인을 기다리는 쪽 가운데 가장 높은 우선순위까지 올린다. T1 이 12 가 되어 T2 보다 먼저 돌고, 잠금을 놓으면 4 로 돌아간다. 이것이 없으면 T2 가 계속 돌아 T3 이 중간의 T2 에 막힌다.",
      en: "AutoBoost gives the holder of a resource a priority floor, raising it to the highest priority among those waiting for it. T1 becomes 12, runs before T2, and drops back to 4 once it releases the lock. Without it T2 keeps running and T3 is held up by T2 in the middle.",
    },
  },
];
