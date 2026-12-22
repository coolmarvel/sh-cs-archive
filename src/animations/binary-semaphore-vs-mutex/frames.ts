// 이진 세마포어와 뮤텍스의 차이 (레슨 binary-semaphore-vs-mutex). 두 시나리오:
//   sem    초깃값 1 인 이진 세마포어는 주인이 없다. T1 이 안에 있는 동안 T2 가 실수로 sem_post(s) 를 부르면
//          막히지 않고 통과해 T3 도 함께 방에 들어가고, 끝에는 s 가 2 로 불어난다.
//   mutex  오류 검사 뮤텍스는 주인(T1)을 기록한다. T2 의 unlock(m) 은 EPERM 으로 거절되고 T3 은 줄에서 기다린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type TName = "T1" | "T2" | "T3";
export const TNAMES: readonly TName[] = ["T1", "T2", "T3"];
export type Place = "out" | "wait" | "room";

export interface BinSemState {
  mode: "sem" | "mutex";
  place: Record<TName, Place>;
  done: Record<TName, boolean>;
  /** 세마포어 값 (mutex 시나리오에서는 null) */
  sem: number | null;
  /** 기록된 주인 (세마포어 시나리오에서는 늘 null) */
  owner: TName | null;
  waiting: TName[];
  active: readonly TName[];
  /** T2 가 실수로 풀기를 부른 단계의 결과 */
  t2Result: "ok" | "eperm" | null;
  summary: boolean;
}

const clone = (s: BinSemState): BinSemState => structuredClone(s);

function init(mode: BinSemState["mode"]): BinSemState {
  return {
    mode,
    place: { T1: "out", T2: "out", T3: "out" },
    done: { T1: false, T2: false, T3: false },
    sem: mode === "sem" ? 1 : null,
    owner: null,
    waiting: [],
    active: [],
    t2Result: null,
    summary: false,
  };
}

export const insideThreads = (s: BinSemState): TName[] =>
  TNAMES.filter((t) => s.place[t] === "room");

export function runSemBug(): BinSemState[] {
  const out: BinSemState[] = [init("sem")];
  const step = (fn: (s: BinSemState) => void) => {
    const next = clone(out[out.length - 1]);
    fn(next);
    out.push(next);
  };

  // 1: T1 sem_wait(s) -> s: 1->0, T1 입장 (주인 기록 없음)
  step((s) => {
    s.sem = 0;
    s.place.T1 = "room";
    s.active = ["T1"];
  });
  // 2: T2 가 실수로 sem_post(s) -> 주인 검사 없이 성공, s: 0->1
  step((s) => {
    s.sem = 1;
    s.active = ["T2"];
    s.t2Result = "ok";
  });
  // 3: T3 가 sem_wait(s) -> s 가 1 이므로 통과! T1 과 T3 둘 다 방 안
  step((s) => {
    s.sem = 0;
    s.place.T3 = "room";
    s.active = ["T3"];
    s.t2Result = null;
  });
  // 4: T1 이 끝나며 sem_post(s) -> s: 0->1, T1 퇴장
  step((s) => {
    s.sem = 1;
    s.place.T1 = "out";
    s.done.T1 = true;
    s.active = ["T1"];
  });
  // 5: T3 도 끝나며 sem_post(s) -> s: 1->2 (초깃값 1 초과)
  step((s) => {
    s.sem = 2;
    s.place.T3 = "out";
    s.done.T3 = true;
    s.active = ["T3"];
  });
  // 6: 정리
  step((s) => {
    s.active = [];
    s.summary = true;
  });
  return out;
}

export function runMutexCheck(): BinSemState[] {
  const out: BinSemState[] = [init("mutex")];
  const step = (fn: (s: BinSemState) => void) => {
    const next = clone(out[out.length - 1]);
    fn(next);
    out.push(next);
  };

  // 1: T1 lock(m) -> owner = T1, T1 입장
  step((s) => {
    s.owner = "T1";
    s.place.T1 = "room";
    s.active = ["T1"];
  });
  // 2: T2 가 실수로 unlock(m) -> owner 가 T1 이므로 EPERM 거절!
  step((s) => {
    s.active = ["T2"];
    s.t2Result = "eperm";
  });
  // 3: T3 가 lock(m) -> T1 이 쥐고 있어 줄에서 잠듦
  step((s) => {
    s.place.T3 = "wait";
    s.waiting = ["T3"];
    s.active = ["T3"];
    s.t2Result = null;
  });
  // 4: T1 이 unlock(m) -> T1 나가고 T3 깨어나 owner = T3
  step((s) => {
    s.place.T1 = "out";
    s.done.T1 = true;
    s.waiting = [];
    s.owner = "T3";
    s.place.T3 = "room";
    s.active = ["T1", "T3"];
  });
  // 5: T3 가 unlock(m) -> m 비어 있음
  step((s) => {
    s.place.T3 = "out";
    s.done.T3 = true;
    s.owner = null;
    s.active = ["T3"];
  });
  // 6: 정리
  step((s) => {
    s.active = [];
    s.summary = true;
  });
  return out;
}

export const describe = (s: BinSemState): string => {
  const head = s.mode === "sem" ? `sem ${s.sem} | owner none` : `mutex owner ${s.owner ?? "-"}`;
  const who = TNAMES.map((t) => `${t}:${s.place[t]}${s.done[t] ? "(done)" : ""}`).join(" ");
  const err = s.t2Result ? ` | T2:${s.t2Result}` : "";
  return `${head} | inside ${insideThreads(s).join(",") || "-"}${err} | ${who}${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<BinSemState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const semStates = runSemBug();
  const semCaptions = [
    say(
      "초깃값 1 인 이진 세마포어 s 입니다. 누가 얻었는지 주인은 적지 않습니다.",
      "Binary semaphore s starts at 1. It does not record any owner.",
    ),
    say(
      "T1 이 sem_wait(s) 로 s 를 0 으로 줄이고 방에 듭니다. 주인은 여전히 기록되지 않습니다.",
      "T1 calls sem_wait(s), lowering s to 0, and enters. No owner is recorded.",
    ),
    say(
      "실수로 T2 가 sem_post(s) 를 부릅니다. 주인 검사가 없어 성공하고 s 가 1 이 됩니다.",
      "T2 calls sem_post(s) by mistake. With no owner check it succeeds, raising s to 1.",
    ),
    say(
      "T3 가 sem_wait(s) 로 들어옵니다. T1 과 T3 둘 다 방 안에 있습니다.",
      "T3 calls sem_wait(s) and enters while T1 is still inside. Mutual exclusion is broken.",
    ),
    say(
      "T1 이 일을 마치고 sem_post(s) 를 불러 s 가 1 이 됩니다.",
      "T1 finishes and calls sem_post(s), raising s to 1.",
    ),
    say(
      "T3 도 sem_post(s) 를 부르자 s 가 2 로 불어납니다. 이제 둘이 늘 함께 들어올 수 있습니다.",
      "T3 also calls sem_post(s), leaving s at 2. Now two threads can enter at any time.",
    ),
    say(
      "주인이 없는 세마포어는 엉뚱한 post 를 막지 못해 상호 배제가 깨지고 값도 불어납니다.",
      "With no owner, an extra post breaks mutual exclusion and inflates the count past 1.",
    ),
  ];

  const mtxStates = runMutexCheck();
  const mtxCaptions = [
    say(
      "오류 검사 뮤텍스 m 입니다. 잠그면 주인 스레드를 기록합니다.",
      "This is an error-checking mutex m. Locking records the owner thread.",
    ),
    say(
      "T1 이 lock(m) 을 부릅니다. m 의 주인이 T1 으로 적히고 T1 이 방에 듭니다.",
      "T1 calls lock(m). m records T1 as its owner and T1 enters the room.",
    ),
    say(
      "T2 가 실수로 unlock(m) 을 부릅니다. 주인이 T1 이라 EPERM 으로 거절됩니다.",
      "T2 calls unlock(m) by mistake. Because T1 owns m, unlock fails with EPERM.",
    ),
    say(
      "T3 가 lock(m) 을 부르지만 T1 이 여전히 주인이므로 줄에서 잠듭니다.",
      "T3 calls lock(m), sees m is still owned by T1, and sleeps in line.",
    ),
    say(
      "T1 이 unlock(m) 으로 풀고 나가자 T3 가 깨어나 새 주인이 됩니다.",
      "T1 unlocks m and leaves. T3 wakes up and becomes the new owner.",
    ),
    say(
      "T3 도 마치고 unlock(m) 으로 풉니다. 방에는 끝내 한 번에 하나만 들어갔습니다.",
      "T3 finishes and unlocks m. Only one thread was ever inside at a time.",
    ),
    say(
      "주인이 있는 뮤텍스는 남의 풀기를 막아 상호 배제를 지킵니다.",
      "Ownership lets a mutex reject unlocks from non-owners and keep mutual exclusion safe.",
    ),
  ];

  const toFrames = (states: BinSemState[], captions: string[]): Frame<BinSemState>[] =>
    states.map((state, i) => ({ state, caption: captions[i] }));

  return [
    { label: say("이진 세마포어", "Binary semaphore"), frames: toFrames(semStates, semCaptions) },
    {
      label: say("오류 검사 뮤텍스", "Error-check mutex"),
      frames: toFrames(mtxStates, mtxCaptions),
    },
  ];
}
