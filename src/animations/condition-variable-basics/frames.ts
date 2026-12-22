// 조건 변수: 잠금을 놓고 잠들기 (레슨 condition-variable-basics). 두 시나리오:
//   with-lock    C 가 잠금 m 안에서 조건을 확인하고 wait(cv, m) 으로 m 을 원자적으로 놓으며 cv 에서 잠든다.
//                P 가 m 을 얻어 item = A 를 쓰고 signal(cv) 를 부른다. C 는 P 가 m 을 놓은 뒤 m 을 다시 얻어 돌아온다.
//   lost-signal  잠금 없이 item 을 보고 wait 로 가려는 사이 P 가 item = A 를 쓰고 signal(cv) 를 부른다.
//                기다리는 스레드가 없어 신호가 사라지고, 뒤늦게 wait 에 들어간 C 는 영원히 잠든다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "P" | "C";
export const WHOS: readonly Who[] = ["P", "C"];
/** out: 밖/준비, lockWait: 잠금 m 다시 얻기 대기, room: 잠금 m 보유, cv: 조건 대기열 cv 에서 잠듦 */
export type Spot = "out" | "lockWait" | "room" | "cv";

export interface CvBasicsState {
  mode: "with-lock" | "lost-signal";
  spot: Record<Who, Spot>;
  done: Record<Who, boolean>;
  owner: Who | null;
  item: string | null;
  itemTouch: "write" | "read" | null;
  active: readonly Who[];
  /** signal 이 빈 대기열에 떨어져 사라짐 */
  signalLost: boolean;
  /** C 가 잠금 없이 빈 상태를 먼저 읽고 잠들러 가는 중 */
  cSawEmpty: boolean;
  stuck: boolean;
  summary: boolean;
}

const clone = (s: CvBasicsState): CvBasicsState => structuredClone(s);

function init(mode: CvBasicsState["mode"]): CvBasicsState {
  return {
    mode,
    spot: { P: "out", C: "out" },
    done: { P: false, C: false },
    owner: null,
    item: null,
    itemTouch: null,
    active: [],
    signalLost: false,
    cSawEmpty: false,
    stuck: false,
    summary: false,
  };
}

export function runWithLock(): CvBasicsState[] {
  const out: CvBasicsState[] = [init("with-lock")];
  const step = (fn: (s: CvBasicsState) => void) => {
    const next = clone(out[out.length - 1]);
    next.itemTouch = null;
    fn(next);
    out.push(next);
  };

  // 1: C 가 lock(m) 후 item 확인 -> 비어 있음
  step((s) => {
    s.owner = "C";
    s.spot.C = "room";
    s.itemTouch = "read";
    s.active = ["C"];
  });
  // 2: C 가 wait(cv, m) -> m 을 원자적으로 놓고 cv 대기열에서 잠듦
  step((s) => {
    s.owner = null;
    s.spot.C = "cv";
    s.active = ["C"];
  });
  // 3: P 가 lock(m) 을 얻어 item = A 를 씀
  step((s) => {
    s.owner = "P";
    s.spot.P = "room";
    s.item = "A";
    s.itemTouch = "write";
    s.active = ["P"];
  });
  // 4: P 가 signal(cv) -> C 가 cv 에서 깨어나지만 P 가 아직 m 을 쥐고 있어 m 대기
  step((s) => {
    s.spot.C = "lockWait";
    s.active = ["P", "C"];
  });
  // 5: P 가 unlock(m) 하고 끝남 -> m 비어 있음
  step((s) => {
    s.owner = null;
    s.spot.P = "out";
    s.done.P = true;
    s.active = ["P"];
  });
  // 6: C 가 m 을 다시 얻어 wait(cv, m) 에서 돌아옴
  step((s) => {
    s.owner = "C";
    s.spot.C = "room";
    s.active = ["C"];
  });
  // 7: C 가 item = A 를 확인하고 꺼낸 뒤 unlock(m)
  step((s) => {
    s.item = null;
    s.itemTouch = "read";
    s.owner = null;
    s.spot.C = "out";
    s.done.C = true;
    s.active = ["C"];
  });
  // 8: 정리
  step((s) => {
    s.active = [];
    s.summary = true;
  });
  return out;
}

export function runLostSignal(): CvBasicsState[] {
  const out: CvBasicsState[] = [init("lost-signal")];
  const step = (fn: (s: CvBasicsState) => void) => {
    const next = clone(out[out.length - 1]);
    next.itemTouch = null;
    next.signalLost = false;
    fn(next);
    out.push(next);
  };

  // 1: C 가 잠금 없이 item == null 확인 (잠들기 직전)
  step((s) => {
    s.itemTouch = "read";
    s.cSawEmpty = true;
    s.active = ["C"];
  });
  // 2: 문맥 교환! P 가 들어와 item = A 를 씀
  step((s) => {
    s.owner = "P";
    s.spot.P = "room";
    s.item = "A";
    s.itemTouch = "write";
    s.active = ["P"];
  });
  // 3: P 가 signal(cv) 호출 -> cv 가 비어 신호가 사라짐! P 는 끝남
  step((s) => {
    s.owner = null;
    s.spot.P = "out";
    s.done.P = true;
    s.signalLost = true;
    s.active = ["P"];
  });
  // 4: C 가 이어서 wait(cv) 에 들어감 -> 이미 A 가 있는데 잠듦!
  step((s) => {
    s.spot.C = "cv";
    s.cSawEmpty = false;
    s.active = ["C"];
    s.stuck = true;
  });
  // 5: 정리
  step((s) => {
    s.active = [];
    s.stuck = true;
    s.summary = true;
  });
  return out;
}

export const describe = (s: CvBasicsState): string =>
  `mode ${s.mode} | owner ${s.owner ?? "-"} | item ${s.item ?? "-"} | P:${s.spot.P}${s.done.P ? "(done)" : ""} C:${s.spot.C}${s.done.C ? "(done)" : ""}${s.signalLost ? " | signal-lost" : ""}${s.stuck ? " | stuck" : ""}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<CvBasicsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const ok = runWithLock();
  const okCaptions = [
    say(
      "버퍼 칸 item 은 비어 있고 잠금 m 과 조건 대기열 cv 도 비어 있습니다.",
      "The item slot is empty, mutex m is free, and condition queue cv is empty.",
    ),
    say(
      "소비자 C 가 lock(m) 으로 방에 들어가 item 이 비었음을 확인합니다.",
      "Consumer C locks m, enters the room, and sees that item is empty.",
    ),
    say(
      "C 가 wait(cv, m) 을 부릅니다. 잠금 m 을 원자적으로 놓고 cv 에서 잠듭니다.",
      "C calls wait(cv, m). It atomically releases m and goes to sleep in cv.",
    ),
    say(
      "m 이 비었으므로 생산자 P 가 lock(m) 을 얻고 item 에 A 를 씁니다.",
      "Because m is free, producer P locks m and writes A into item.",
    ),
    say(
      "P 가 signal(cv) 를 부릅니다. C 는 깨어나지만 P 가 아직 m 을 쥐어 m 을 기다립니다.",
      "P calls signal(cv). C leaves cv but waits for m while P still holds it.",
    ),
    say(
      "P 가 unlock(m) 으로 잠금을 놓고 일을 마칩니다.",
      "P calls unlock(m) and finishes its work.",
    ),
    say(
      "C 가 m 을 다시 얻은 뒤에야 wait(cv, m) 에서 돌아옵니다.",
      "C re-acquires m and only then returns from wait(cv, m).",
    ),
    say(
      "C 가 item 에서 A 를 꺼내고 unlock(m) 으로 잠금을 놓습니다.",
      "C checks item, takes A, and releases m with unlock(m).",
    ),
    say(
      "wait(cv, m) 은 잠금을 놓고 잠든 뒤, 깨어나면 잠금을 다시 얻고 돌아옵니다.",
      "wait(cv, m) releases the lock to sleep and re-acquires it before returning.",
    ),
  ];

  const lost = runLostSignal();
  const lostCaptions = [
    say(
      "이번에는 C 가 잠금 없이 item 을 확인하고 wait 로 들어가려는 잘못된 코드입니다.",
      "Here C checks item without holding mutex m before calling wait.",
    ),
    say(
      "C 가 item 이 비었음을 읽고 잠들기로 정합니다. 아직 cv 에 들어가지 못했습니다.",
      "C reads that item is empty and decides to sleep, before entering cv.",
    ),
    say(
      "그 틈에 P 가 실행되어 item 에 A 를 씁니다.",
      "In that gap, P runs and writes A into item.",
    ),
    say(
      "P 가 signal(cv) 를 부르지만 cv 가 비어 신호는 그대로 사라지고 P 는 끝납니다.",
      "P calls signal(cv), but nobody is in cv, so the signal vanishes and P finishes.",
    ),
    say(
      "뒤늦게 C 가 cv 에서 잠듭니다. A 는 이미 있고 깨워 줄 P 는 떠나 영영 잠듭니다.",
      "C now sleeps in cv. A is already there, nobody is left to signal, so C sleeps forever.",
    ),
    say(
      "조건 변수는 신호를 기억하지 않습니다. 확인과 wait 는 반드시 같은 잠금 안에서 합니다.",
      "Condition variables remember nothing. Always check state and call wait under the same lock.",
    ),
  ];

  const toFrames = (states: CvBasicsState[], captions: string[]): Frame<CvBasicsState>[] =>
    states.map((state, i) => ({ state, caption: captions[i] }));

  return [
    { label: say("잠금과 함께", "With the mutex"), frames: toFrames(ok, okCaptions) },
    { label: say("사라진 신호", "Lost signal"), frames: toFrames(lost, lostCaptions) },
  ];
}
