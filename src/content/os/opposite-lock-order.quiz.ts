import type { QuizQuestion } from "@/lib/quiz";

export const OPPOSITE_LOCK_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T1 은 A 다음 B 를, T2 는 B 다음 A 를 잠그고 각 함수 끝에 unlock 을 빠짐없이 적어 두었다. 그런데도 교착 상태가 풀리지 않는 까닭은?",
      en: "T1 locks A then B, T2 locks B then A, and both have matching unlock calls at the end of the function. Why does the deadlock still never resolve?",
    },
    choices: [
      {
        ko: "둘 다 둘째 lock 호출에서 잠들어 자기 unlock 줄에 영원히 도달하지 못하기 때문이다",
        en: "Both sleep inside their second lock call and never reach their unlock lines",
      },
      {
        ko: "커널이 반대 순서 unlock 호출을 오류로 거부하기 때문이다",
        en: "The kernel rejects unlock calls made in opposite order",
      },
      {
        ko: "뮤텍스는 한 스레드가 두 개 이상 동시에 쥘 수 없기 때문이다",
        en: "A single thread cannot hold more than one mutex at a time",
      },
      {
        ko: "unlock 이 대기 중인 다른 스레드를 깨우지 못하기 때문이다",
        en: "unlock never wakes up another waiting thread",
      },
    ],
    answer: 0,
    explanation: {
      ko: "한 스레드가 두 뮤텍스를 쥐는 것 자체는 정상이다. 문제는 T1 이 B 를 기다리며 잠들고 T2 가 A 를 기다리며 잠들어, 두 스레드 모두 unlock 문장에 영원히 닿지 못한다는 점이다.",
      en: "A thread can legally hold multiple mutexes. The deadlock happens because T1 sleeps on B and T2 sleeps on A, so neither thread ever reaches its unlock statements.",
    },
  },
  {
    prompt: {
      ko: "반대 순서 이체 함수를 시험 환경에서 100번 돌렸더니 한 번도 멈추지 않았다. 이 결과를 어떻게 해석해야 하나?",
      en: "You run an opposite-order transfer function 100 times in tests and it never hangs. How should you interpret that result?",
    },
    choices: [
      {
        ko: "100번 통과했으므로 이 코드는 교착 상태가 없는 안전한 코드다",
        en: "Passing 100 runs proves the code is deadlock-free",
      },
      {
        ko: "컴파일러가 잠금 순서를 자동으로 정렬해 준 것이다",
        en: "The compiler automatically sorted the lock order",
      },
      {
        ko: "두 스레드가 첫 잠금을 동시에 잡는 틈이 우연히 안 겹쳤을 뿐, 교착 위험은 그대로다",
        en: "The two threads simply happened not to overlap between their two locks; the deadlock bug remains",
      },
      {
        ko: "CPU 코어가 2개 이상이면 반대 순서 교착은 생기지 않는다",
        en: "Opposite-order deadlocks cannot occur on multi-core CPUs",
      },
    ],
    answer: 2,
    explanation: {
      ko: "T1 이 A 와 B 를 모두 얻어 놓은 뒤에 T2 가 시작하면 한 판은 오류 없이 끝난다. 실험에서도 스레드별 완료 횟수가 0번에서 1,477번까지 매번 달라졌듯, 교착 여부는 실행 결과가 아니라 순서 규칙으로 검증해야 한다.",
      en: "Whenever T1 acquires and releases both locks before T2 starts, the run finishes cleanly. Just as per-thread counts in the lab ranged from 0 to 1,477 transfers, safety must be verified by an ordering rule rather than clean test runs.",
    },
  },
  {
    prompt: {
      ko: "두 스레드가 반대 순서 잠금으로 교착 상태에 빠졌을 때 리눅스 시스템에서 흔히 관찰되는 모습은?",
      en: "When two threads deadlock on opposite-order mutexes on Linux, what is typically observed?",
    },
    choices: [
      {
        ko: "두 스레드가 CPU 를 100% 쓰며 계속 재시도한다",
        en: "Both threads burn 100% CPU retrying",
      },
      {
        ko: "커널이 즉시 교착 예외를 던져 프로세스를 종료한다",
        en: "The kernel immediately terminates the process with a deadlock error",
      },
      {
        ko: "두 스레드가 잠든 상태(S, futex 대기)로 멈춰 CPU 를 쓰지 않고 응답도 없다",
        en: "Both threads stay sleeping (state S, waiting on futex) with near-zero CPU and no response",
      },
      {
        ko: "1초가 지나면 커널이 한쪽 뮤텍스를 강제로 해제한다",
        en: "After one second the kernel forcibly unlocks one mutex",
      },
    ],
    answer: 2,
    explanation: {
      ko: "실험에서 멈춘 스레드들의 /proc/<pid>/task/<tid>/stat 와 wchan 은 모두 state=S, wchan=futex_do_wait 였다. CPU 는 놀고 오류 로그도 없이 영원히 멈춰 있는 것이 전형적인 뮤텍스 교착의 모습이다.",
      en: "In the lab, inspecting /proc/<pid>/task/<tid>/stat and wchan for the stuck threads showed state=S and wchan=futex_do_wait. Near-zero CPU and silent hanging are the hallmarks of mutex deadlock.",
    },
  },
  {
    prompt: {
      ko: "함수 merge(dst, src) 가 dst 의 잠금을 잡은 뒤 src 의 잠금을 잡는다. 이 설계가 교착 위험을 숨기는 까닭은?",
      en: "A function merge(dst, src) locks dst and then locks src. Why does this design hide a deadlock risk?",
    },
    choices: [
      {
        ko: "호출자 둘이 merge(x, y) 와 merge(y, x) 를 동시에 부르면 안쪽에서 잠금 순서가 반대가 되기 때문이다",
        en: "Two callers invoking merge(x, y) and merge(y, x) concurrently lock x and y in opposite order inside the function",
      },
      {
        ko: "함수 인자 두 개를 동시에 참조하면 캐시 일관성이 깨지기 때문이다",
        en: "Referencing two arguments in one function breaks cache coherence",
      },
      {
        ko: "dst 와 src 의 메모리 크기가 다르면 잠금이 실패하기 때문이다",
        en: "Locking fails if dst and src have different sizes",
      },
      {
        ko: "잠금 안에서 원소를 복사하는 것은 POSIX 가 금지하기 때문이다",
        en: "POSIX forbids copying elements while holding a mutex",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 32장이 지적하듯, 함수가 잠금 세부 사항을 감추고 인자 순서대로 두 잠금을 잡으면 호출자가 인자 순서만 바꿔 동시에 불러도 반대 순서 교착이 생긴다. 잠금 안 외부 호출도 같은 위험을 만든다.",
      en: "As OSTEP chapter 32 notes, when an encapsulated function locks arguments in parameter order, two concurrent calls with swapped arguments create an opposite-order deadlock. Calling foreign callbacks under a lock causes the same hidden inversion.",
    },
  },
];
