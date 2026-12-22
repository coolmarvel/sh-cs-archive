// 세마포어: 정수와 두 동작 (레슨 semaphore-basics). 두 시나리오:
//   throttle  초깃값 3 인 세는 세마포어로 스레드 5개의 동시 입장을 최대 3개로 제한한다.
//             s 가 0 이면 sem_wait 에서 잠들고, sem_post 가 하나를 깨워 바로 넘긴다.
//   order     초깃값 0 인 세마포어로 부모(P)가 자식(C)의 작업 완료를 기다려 순서를 맞춘다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ThreadId = "T1" | "T2" | "T3" | "T4" | "T5" | "P" | "C";
export type Place = "out" | "wait" | "in";

export interface SemBasicsState {
  mode: "throttle" | "order";
  threads: readonly ThreadId[];
  place: Record<string, Place>;
  done: Record<string, boolean>;
  /** 세마포어 정수 값 (POSIX 기준: 잠든 스레드가 있어도 0 아래로 내려가지 않는다) */
  sem: number;
  limit: number;
  waiting: ThreadId[];
  /** 이번 단계에 움직인 스레드 */
  active: readonly ThreadId[];
  /** order 시나리오의 공유 데이터 값 */
  data: number | null;
  dataTouched: "write" | "read" | null;
  summary: boolean;
}

const clone = (s: SemBasicsState): SemBasicsState => structuredClone(s);

function base(mode: SemBasicsState["mode"]): SemBasicsState {
  const threads: readonly ThreadId[] =
    mode === "throttle" ? ["T1", "T2", "T3", "T4", "T5"] : ["P", "C"];
  const place: Record<string, Place> = {};
  const done: Record<string, boolean> = {};
  for (const t of threads) {
    place[t] = "out";
    done[t] = false;
  }
  return {
    mode,
    threads,
    place,
    done,
    sem: mode === "throttle" ? 3 : 0,
    limit: mode === "throttle" ? 3 : 1,
    waiting: [],
    active: [],
    data: null,
    dataTouched: null,
    summary: false,
  };
}

/** sem_wait 모형: 값이 0 보다 크면 1 줄이고 입장, 0 이면 기다림 줄에서 잠든다 */
function semWait(prev: SemBasicsState, who: ThreadId): SemBasicsState {
  const s = clone(prev);
  s.dataTouched = null;
  s.active = [who];
  if (s.sem > 0) {
    s.sem -= 1;
    s.place[who] = "in";
  } else {
    s.place[who] = "wait";
    s.waiting.push(who);
  }
  return s;
}

/** sem_post 모형: 잠든 스레드가 있으면 하나를 깨워 들여보내고(값은 0 유지), 없으면 값을 1 올린다 */
function semPost(prev: SemBasicsState, who: ThreadId): SemBasicsState {
  const s = clone(prev);
  s.dataTouched = null;
  s.place[who] = "out";
  s.done[who] = true;
  const woken = s.waiting.shift();
  if (woken) {
    s.place[woken] = "in";
    s.active = [who, woken];
  } else {
    s.sem += 1;
    s.active = [who];
  }
  return s;
}

export function insideCount(s: SemBasicsState): number {
  return s.threads.filter((t) => s.place[t] === "in").length;
}

export function runThrottle(): SemBasicsState[] {
  const out: SemBasicsState[] = [base("throttle")];
  const push = (next: SemBasicsState) => out.push(next);
  const last = () => out[out.length - 1];

  push(semWait(last(), "T1"));
  push(semWait(last(), "T2"));
  push(semWait(last(), "T3"));
  push(semWait(last(), "T4"));
  push(semWait(last(), "T5"));
  push(semPost(last(), "T1"));
  push(semPost(last(), "T2"));
  push(semPost(last(), "T3"));

  // T4 와 T5 가 함께 마치고 값을 돌려줌
  const endAll = clone(last());
  endAll.place.T4 = "out";
  endAll.place.T5 = "out";
  endAll.done.T4 = true;
  endAll.done.T5 = true;
  endAll.sem += 2;
  endAll.active = ["T4", "T5"];
  push(endAll);

  const sum = clone(last());
  sum.active = [];
  sum.summary = true;
  push(sum);
  return out;
}

export function runOrder(): SemBasicsState[] {
  const out: SemBasicsState[] = [base("order")];
  const push = (next: SemBasicsState) => out.push(next);
  const last = () => out[out.length - 1];

  // 1: P 가 sem_wait(s) -> s 가 0 이라 잠듦
  push(semWait(last(), "P"));

  // 2: C 가 안으로 들어가 data = 42 를 씀
  const work = clone(last());
  work.place.C = "in";
  work.data = 42;
  work.dataTouched = "write";
  work.active = ["C"];
  push(work);

  // 3: C 가 sem_post(s) 를 부르고 끝남 -> P 가 깨어나 입장
  push(semPost(last(), "C"));

  // 4: P 가 data = 42 를 읽음
  const read = clone(last());
  read.dataTouched = "read";
  read.active = ["P"];
  push(read);

  // 5: P 가 끝남
  const fin = clone(last());
  fin.place.P = "out";
  fin.done.P = true;
  fin.dataTouched = null;
  fin.active = ["P"];
  push(fin);

  // 6: 정리
  const sum = clone(last());
  sum.active = [];
  sum.summary = true;
  push(sum);
  return out;
}

export const describe = (s: SemBasicsState): string => {
  const who = s.threads.map((t) => `${t}:${s.place[t]}${s.done[t] ? "(done)" : ""}`).join(" ");
  const extra = s.mode === "order" ? ` | data ${s.data ?? "-"}` : ` | inside ${insideCount(s)}/3`;
  return `sem ${s.sem}${extra} | waiting ${s.waiting.join(",") || "-"} | ${who}${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<SemBasicsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const tStates = runThrottle();
  const tCaptions = [
    say(
      "세마포어 s 의 초깃값은 3 입니다. 스레드 다섯이 최대 세 칸짜리 방에 들려 합니다.",
      "Semaphore s starts at 3. Five threads want to enter a room that holds at most three.",
    ),
    say(
      "T1 이 sem_wait(s) 를 부릅니다. s 가 3 에서 2 로 줄고 T1 이 들어갑니다.",
      "T1 calls sem_wait(s). s drops from 3 to 2 and T1 enters.",
    ),
    say(
      "T2 가 sem_wait(s) 로 s 를 1 로 줄이고 들어갑니다.",
      "T2 calls sem_wait(s), lowering s to 1, and enters.",
    ),
    say(
      "T3 가 마지막 자리를 가져가 s 가 0 이 됩니다. 이제 방에 셋이 꽉 찼습니다.",
      "T3 takes the last slot, bringing s to 0. Three threads are now inside.",
    ),
    say(
      "T4 가 sem_wait(s) 를 부르지만 s 가 0 입니다. CPU 를 놓고 줄에서 잠듭니다.",
      "T4 calls sem_wait(s), but s is 0. It gives up the CPU and sleeps in line.",
    ),
    say(
      "T5 도 s 가 0 이라 줄에 섭니다. POSIX 기준 s 는 0 으로 남고 둘이 기다립니다.",
      "T5 also sees 0 and sleeps in line. In POSIX, s stays 0 while two wait.",
    ),
    say(
      "T1 이 끝내고 sem_post(s) 를 부릅니다. 줄 앞의 T4 가 깨어나 자리를 이어받습니다.",
      "T1 finishes and calls sem_post(s). T4 wakes from the line and takes the slot.",
    ),
    say(
      "T2 가 sem_post(s) 로 나가자 T5 가 깨어나 들어갑니다. 방은 여전히 셋입니다.",
      "T2 calls sem_post(s) and leaves, waking T5. Still only three are inside.",
    ),
    say(
      "T3 가 sem_post(s) 로 나갑니다. 기다리는 스레드가 없어 s 가 0 에서 1 이 됩니다.",
      "T3 calls sem_post(s) and leaves. With no waiters, s rises from 0 to 1.",
    ),
    say(
      "T4 와 T5 도 일을 마치고 sem_post(s) 를 부릅니다. s 는 원래 값 3 으로 돌아옵니다.",
      "T4 and T5 finish and call sem_post(s). s returns to its initial value of 3.",
    ),
    say(
      "다섯 스레드가 모두 끝났지만 방 안은 한 번도 3 을 넘지 않았습니다.",
      "All five threads finished, and at most three were inside at any time.",
    ),
  ];

  const oStates = runOrder();
  const oCaptions = [
    say(
      "s 의 초깃값은 0 입니다. 부모 P 는 자식 C 가 data 를 쓴 뒤에 읽어야 합니다.",
      "s starts at 0. Parent P must read data only after child C has written it.",
    ),
    say(
      "P 가 먼저 도착해 sem_wait(s) 를 부릅니다. s 가 0 이므로 P 는 줄에서 잠듭니다.",
      "P arrives first and calls sem_wait(s). Because s is 0, P sleeps in line.",
    ),
    say(
      "자식 C 가 일을 끝내고 공유 변수 data 에 42 를 씁니다.",
      "Child C finishes its work and writes 42 into the shared data.",
    ),
    say(
      "C 가 sem_post(s) 를 부르고 끝납니다. 잠들어 있던 P 가 깨어납니다.",
      "C calls sem_post(s) and finishes. The sleeping P wakes up.",
    ),
    say(
      "sem_wait(s) 에서 돌아온 P 가 C 가 쓴 data = 42 를 안전하게 읽습니다.",
      "P returns from sem_wait(s) and safely reads the 42 that C wrote.",
    ),
    say(
      "P 도 일을 마칩니다. C 가 먼저 post 했더라도 s 가 1 로 남아 P 는 바로 통과합니다.",
      "P finishes too. Even if C had posted first, s would be 1 so P would pass at once.",
    ),
    say(
      "초깃값 0 세마포어는 어느 쪽이 먼저 도착하든 C 다음 P 차례를 지킵니다.",
      "A semaphore starting at 0 enforces C before P regardless of arrival order.",
    ),
  ];

  const toFrames = (states: SemBasicsState[], captions: string[]): Frame<SemBasicsState>[] =>
    states.map((state, i) => ({ state, caption: captions[i] }));

  return [
    { label: say("동시 3개 제한", "Limit 3 at once"), frames: toFrames(tStates, tCaptions) },
    { label: say("0 으로 순서", "Order with 0"), frames: toFrames(oStates, oCaptions) },
  ];
}
