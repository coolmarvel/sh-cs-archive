// trylock 물러서기와 라이브락 (레슨 trylock-and-livelock).
// trylock 물러서기, 고정 대기(라이브락), 무작위 백오프 세 시나리오.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface TrylockState {
  timeMs: number;
  retries: number;
  t1Step: string;
  t1State: string;
  t1Tone: "idle" | "active" | "focus" | "danger" | "done";
  t2Step: string;
  t2State: string;
  t2Tone: "idle" | "active" | "focus" | "danger" | "done";
  ownerA: string | null;
  ownerB: string | null;
  liftedLock: "A" | "B" | null;
  ebusyOn: "T1" | "T2" | "both" | null;
  verdict: string;
  verdictTone: "idle" | "focus" | "danger" | "done";
}

export function scenarios(locale: Locale): Scenario<TrylockState>[] {
  const ko = locale === "ko";

  const backoff: Frame<TrylockState>[] = [
    {
      state: {
        timeMs: 0,
        retries: 0,
        t1Step: "lock A -> B",
        t1State: ko ? "준비" : "ready",
        t1Tone: "idle",
        t2Step: "B -> try(A)",
        t2State: ko ? "준비" : "ready",
        t2Tone: "idle",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "T2 는 둘째 잠금을 trylock 으로 시도한다"
          : "T2 attempts the second lock with trylock",
        verdictTone: "idle",
      },
      caption: ko
        ? "T2 는 A 를 끝없이 기다리지 않고 trylock 으로 시도한다."
        : "T2 uses trylock on A instead of blocking forever.",
    },
    {
      state: {
        timeMs: 2,
        retries: 0,
        t1Step: "lock(A) ok",
        t1State: ko ? "A 점유" : "owns A",
        t1Tone: "active",
        t2Step: "lock(B) ok",
        t2State: ko ? "B 점유" : "owns B",
        t2Tone: "active",
        ownerA: "T1",
        ownerB: "T2",
        liftedLock: "B",
        ebusyOn: null,
        verdict: ko ? "T1 은 A, T2 는 B 를 쥐었다" : "T1 holds A; T2 holds B",
        verdictTone: "idle",
      },
      caption: ko ? "T1 이 A 를, T2 가 B 를 각각 쥔다." : "T1 acquires A and T2 acquires B.",
    },
    {
      state: {
        timeMs: 4,
        retries: 1,
        t1Step: "lock(B) ...",
        t1State: ko ? "B 대기" : "waits B",
        t1Tone: "focus",
        t2Step: "try(A) EBUSY",
        t2State: ko ? "즉시 실패" : "EBUSY!",
        t2Tone: "danger",
        ownerA: "T1",
        ownerB: "T2",
        liftedLock: "A",
        ebusyOn: "T2",
        verdict: ko
          ? "trylock(A) 가 잠들지 않고 즉시 EBUSY 반환"
          : "trylock(A) returns EBUSY without blocking",
        verdictTone: "focus",
      },
      caption: ko
        ? "T2 의 trylock(A) 는 잠들지 않고 곧바로 EBUSY 를 돌려준다."
        : "trylock(A) fails immediately with EBUSY instead of sleeping.",
    },
    {
      state: {
        timeMs: 5,
        retries: 1,
        t1Step: "lock(B) ok!",
        t1State: ko ? "A, B 점유" : "owns A, B",
        t1Tone: "active",
        t2Step: "unlock(B)+wait",
        t2State: ko ? "물러섬" : "backs off",
        t2Tone: "focus",
        ownerA: "T1",
        ownerB: "T1",
        liftedLock: "B",
        ebusyOn: null,
        verdict: ko
          ? "T2 가 B 를 스스로 놓아 비선점을 깨고 고리 해소"
          : "T2 drops B voluntarily -> breaks no-preemption",
        verdictTone: "done",
      },
      caption: ko
        ? "T2 가 쥔 B 를 스스로 내려놓아 T1 이 B 를 받아 진행한다."
        : "T2 voluntarily releases B, breaking no-preemption so T1 runs.",
    },
    {
      state: {
        timeMs: 12,
        retries: 1,
        t1Step: "unlock(B, A)",
        t1State: ko ? "완료" : "done",
        t1Tone: "done",
        t2Step: "sleep ...",
        t2State: ko ? "잠시 쉼" : "sleeping",
        t2Tone: "focus",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "T1 이 작업을 마치고 A 와 B 를 모두 놓는다"
          : "T1 finishes and releases both A and B",
        verdictTone: "done",
      },
      caption: ko
        ? "T2 가 쉬는 사이 T1 이 작업을 마치고 A, B 를 모두 놓는다."
        : "While T2 backs off, T1 finishes and unlocks both A and B.",
    },
    {
      state: {
        timeMs: 35,
        retries: 1,
        t1Step: "done",
        t1State: ko ? "완료" : "done",
        t1Tone: "done",
        t2Step: "B + try(A) ok",
        t2State: ko ? "완료" : "done",
        t2Tone: "done",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "T2 도 재시도에 성공해 둘 다 교착 없이 끝남"
          : "T2 succeeds on retry; both finish cleanly",
        verdictTone: "done",
      },
      caption: ko
        ? "깨어난 T2 가 B 와 A 를 얻어 마친다. 교착 없이 둘 다 끝났다."
        : "T2 wakes, takes B and A, and finishes with zero deadlock.",
    },
  ];

  const livelock: Frame<TrylockState>[] = [
    {
      state: {
        timeMs: 0,
        retries: 0,
        t1Step: "A -> try(B)",
        t1State: ko ? "고정 10ms" : "fixed 10ms",
        t1Tone: "active",
        t2Step: "B -> try(A)",
        t2State: ko ? "고정 10ms" : "fixed 10ms",
        t2Tone: "active",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "둘 다 실패 시 똑같이 10 ms 쉬고 재시도한다"
          : "Both sleep the exact same 10 ms on failure",
        verdictTone: "idle",
      },
      caption: ko
        ? "두 스레드 모두 실패하면 똑같이 10 ms 쉬고 다시 시도한다."
        : "Both threads back off for the exact same 10 ms after EBUSY.",
    },
    {
      state: {
        timeMs: 2,
        retries: 2,
        t1Step: "try(B) EBUSY",
        t1State: ko ? "1회 충돌" : "collide #1",
        t1Tone: "danger",
        t2Step: "try(A) EBUSY",
        t2State: ko ? "1회 충돌" : "collide #1",
        t2Tone: "danger",
        ownerA: "T1",
        ownerB: "T2",
        liftedLock: null,
        ebusyOn: "both",
        verdict: ko
          ? "1차 충돌: 둘 다 EBUSY -> A, B 놓고 10 ms 쉼"
          : "Round 1: both hit EBUSY, drop, sleep 10 ms",
        verdictTone: "danger",
      },
      caption: ko
        ? "둘 다 첫 잠금을 쥐고 둘째에서 동시에 EBUSY 를 만난다."
        : "Both take one lock and hit EBUSY at the exact same instant.",
    },
    {
      state: {
        timeMs: 12,
        retries: 4,
        t1Step: "try(B) EBUSY",
        t1State: ko ? "2회 충돌" : "collide #2",
        t1Tone: "danger",
        t2Step: "try(A) EBUSY",
        t2State: ko ? "2회 충돌" : "collide #2",
        t2Tone: "danger",
        ownerA: "T1",
        ownerB: "T2",
        liftedLock: null,
        ebusyOn: "both",
        verdict: ko
          ? "12 ms: 같은 박자로 깨어나 또 충돌! (재시도 4)"
          : "12 ms: wake in lockstep, collide again! (4)",
        verdictTone: "danger",
      },
      caption: ko
        ? "10 ms 뒤 같은 시각에 깨어나 다시 부딪치고 물러선다."
        : "10 ms later they wake together and collide all over again.",
    },
    {
      state: {
        timeMs: 22,
        retries: 6,
        t1Step: "try(B) EBUSY",
        t1State: ko ? "3회 충돌" : "collide #3",
        t1Tone: "danger",
        t2Step: "try(A) EBUSY",
        t2State: ko ? "3회 충돌" : "collide #3",
        t2Tone: "danger",
        ownerA: "T1",
        ownerB: "T2",
        liftedLock: null,
        ebusyOn: "both",
        verdict: ko
          ? "라이브락: 계속 움직이는데도 진전이 없다"
          : "Livelock: both active, zero progress",
        verdictTone: "danger",
      },
      caption: ko
        ? "멈춰 있지는 않지만 같은 박자로 비켜서며 일이 나아가지 못한다."
        : "Neither is blocked, yet neither makes progress: livelock.",
    },
    {
      state: {
        timeMs: 32,
        retries: 8,
        t1Step: "retrying ...",
        t1State: ko ? "CPU 낭비" : "spinning",
        t1Tone: "danger",
        t2Step: "retrying ...",
        t2State: ko ? "CPU 낭비" : "spinning",
        t2Tone: "danger",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "고정 대기는 충돌이 잦아 무작위 지연이 필요하다"
          : "Fixed back-off repeats collisions -> randomize",
        verdictTone: "danger",
      },
      caption: ko
        ? "대칭 박자를 깨지 못하면 시간 초과와 재시도가 크게 늘어난다."
        : "Symmetric back-off multiplies timeouts; randomness breaks it.",
    },
  ];

  const randomBackoff: Frame<TrylockState>[] = [
    {
      state: {
        timeMs: 2,
        retries: 2,
        t1Step: "try(B) EBUSY",
        t1State: ko ? "충돌 -> 해제" : "EBUSY -> drop",
        t1Tone: "focus",
        t2Step: "try(A) EBUSY",
        t2State: ko ? "충돌 -> 해제" : "EBUSY -> drop",
        t2Tone: "focus",
        ownerA: "T1",
        ownerB: "T2",
        liftedLock: null,
        ebusyOn: "both",
        verdict: ko
          ? "1차 충돌 뒤 1 ~ 49 ms 무작위로 쉬기"
          : "After collision, sleep random 1..49 ms",
        verdictTone: "focus",
      },
      caption: ko
        ? "처음 한 번 부딪친 뒤 각자 무작위 시간만큼 쉬기로 한다."
        : "After one collision, each thread picks a random back-off.",
    },
    {
      state: {
        timeMs: 3,
        retries: 2,
        t1Step: "sleep(7 ms)",
        t1State: ko ? "짧게 쉼" : "7 ms delay",
        t1Tone: "active",
        t2Step: "sleep(34 ms)",
        t2State: ko ? "길게 쉼" : "34 ms delay",
        t2Tone: "idle",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "T1 은 7 ms, T2 는 34 ms -> 박자가 어긋남!"
          : "T1 picks 7 ms, T2 picks 34 ms -> staggered!",
        verdictTone: "done",
      },
      caption: ko
        ? "T1 은 7 ms, T2 는 34 ms 를 뽑아 깨어나는 시각이 갈린다."
        : "T1 picks 7 ms and T2 picks 34 ms, breaking the symmetry.",
    },
    {
      state: {
        timeMs: 10,
        retries: 2,
        t1Step: "A + try(B) ok",
        t1State: ko ? "완료!" : "done!",
        t1Tone: "done",
        t2Step: "sleeping ...",
        t2State: ko ? "남은 27 ms" : "27 ms left",
        t2Tone: "idle",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "10 ms: T1 이 혼자 A, B 를 얻고 끝낸 뒤 놓음"
          : "10 ms: T1 finishes A & B and unlocks",
        verdictTone: "done",
      },
      caption: ko
        ? "먼저 깨어난 T1 이 방해 없이 A 와 B 를 얻어 끝내고 놓는다."
        : "T1 wakes alone, gets A and B uncontested, and releases both.",
    },
    {
      state: {
        timeMs: 37,
        retries: 2,
        t1Step: "done",
        t1State: ko ? "완료" : "done",
        t1Tone: "done",
        t2Step: "B + try(A) ok",
        t2State: ko ? "완료!" : "done!",
        t2Tone: "done",
        ownerA: null,
        ownerB: null,
        liftedLock: null,
        ebusyOn: null,
        verdict: ko
          ? "37 ms: T2 도 빈 잠금을 얻어 재시도 2회로 끝남"
          : "37 ms: T2 finishes cleanly (only 2 retries)",
        verdictTone: "done",
      },
      caption: ko
        ? "37 ms 에 깨어난 T2 도 바로 끝난다. 무작위 지연이 라이브락을 푼다."
        : "At 37 ms T2 gets free locks and finishes. Randomness beats livelock.",
    },
  ];

  return [
    { label: ko ? "trylock 물러서기" : "trylock back-off", frames: backoff },
    { label: ko ? "고정 대기: 라이브락" : "Fixed: livelock", frames: livelock },
    { label: ko ? "무작위 백오프" : "Random back-off", frames: randomBackoff },
  ];
}

export function describe(s: TrylockState): string {
  return `t=${s.timeMs}ms retries=${s.retries} ${s.verdict}`;
}
