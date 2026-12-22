// 막는 유한 큐: 용량, 배압, 종료 (레슨 blocking-bounded-queue). 두 시나리오:
//   backpressure  용량 2 큐가 가득 찼을 때 세 정책: 즉시 실패(EAGAIN), 시간 제한(ETIMEDOUT), 막혀서 기다림(배압).
//   shutdown      큐를 닫고(closed = 1) broadcast(not_empty) 로 잠든 소비자 둘을 깨워 깔끔하게 끝내기.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ThreadTag = "P1" | "P2" | "P3" | "P" | "C" | "C1" | "C2";
export type TState = "idle" | "active" | "sleep" | "reject" | "done";

export interface QueueThread {
  id: ThreadTag;
  side: "prod" | "cons";
  state: TState;
  noteKo?: string;
  noteEn?: string;
}

export interface BoundedQueueState {
  mode: "backpressure" | "shutdown";
  slots: [string | null, string | null];
  touchedSlot: 0 | 1 | null;
  closed: boolean;
  threads: QueueThread[];
  active: readonly ThreadTag[];
  bannerKo: string;
  bannerEn: string;
  bannerTone: "idle" | "active" | "focus" | "danger" | "done";
  summary: boolean;
}

const clone = (s: BoundedQueueState): BoundedQueueState => structuredClone(s);

export const countSlots = (s: BoundedQueueState) => s.slots.filter((x) => x !== null).length;

export function runBackpressure(): BoundedQueueState[] {
  const start: BoundedQueueState = {
    mode: "backpressure",
    slots: [null, null],
    touchedSlot: null,
    closed: false,
    threads: [
      { id: "P1", side: "prod", state: "idle", noteKo: "try_put", noteEn: "try_put" },
      { id: "P2", side: "prod", state: "idle", noteKo: "200ms", noteEn: "200ms" },
      { id: "P3", side: "prod", state: "idle", noteKo: "put", noteEn: "put" },
      { id: "C", side: "cons", state: "idle", noteKo: "소비자", noteEn: "worker" },
    ],
    active: [],
    bannerKo: "용량 2 유한 큐: 세 가지 가득 참 정책",
    bannerEn: "Capacity-2 queue: three full-queue policies",
    bannerTone: "idle",
    summary: false,
  };
  const out: BoundedQueueState[] = [start];
  const step = (fn: (s: BoundedQueueState) => void) => {
    const next = clone(out[out.length - 1]);
    next.touchedSlot = null;
    fn(next);
    out.push(next);
  };
  const get = (s: BoundedQueueState, id: ThreadTag) => s.threads.find((t) => t.id === id)!;

  // 1: J1, J2 가 들어가 큐가 가득 참
  step((s) => {
    s.slots = ["J1", "J2"];
    s.touchedSlot = 1;
    get(s, "C").state = "active";
    get(s, "C").noteKo = "바쁨";
    get(s, "C").noteEn = "busy";
    s.active = ["P1", "P2"];
    s.bannerKo = "큐 가득 참 (2 / 2)";
    s.bannerEn = "Queue full (2 / 2)";
    s.bannerTone = "focus";
  });
  // 2: P1 try_put(J3) -> 즉시 EAGAIN 거절
  step((s) => {
    const p1 = get(s, "P1");
    p1.state = "reject";
    p1.noteKo = "EAGAIN";
    p1.noteEn = "EAGAIN";
    s.active = ["P1"];
    s.bannerKo = "즉시 실패: 기다리지 않고 EAGAIN";
    s.bannerEn = "Fail fast: returns EAGAIN at once";
    s.bannerTone = "danger";
  });
  // 3: P2 put_timed(J4, 200ms) -> not_full 에서 시간 제한 잠듦
  step((s) => {
    const p2 = get(s, "P2");
    p2.state = "sleep";
    p2.noteKo = "200ms";
    p2.noteEn = "200ms";
    s.active = ["P2"];
    s.bannerKo = "시간 제한: 200ms 만 기다림";
    s.bannerEn = "Timed wait: sleeps up to 200 ms";
    s.bannerTone = "focus";
  });
  // 4: P3 put(J5) -> not_full 에서 무기한 잠듦 (배압)
  step((s) => {
    const p3 = get(s, "P3");
    p3.state = "sleep";
    p3.noteKo = "잠듦";
    p3.noteEn = "blocked";
    s.active = ["P3"];
    s.bannerKo = "무기한 막힘: 배압이 P3 를 늦춤";
    s.bannerEn = "Blocking: backpressure slows P3";
    s.bannerTone = "focus";
  });
  // 5: 200ms 경과 -> P2 ETIMEDOUT
  step((s) => {
    const p2 = get(s, "P2");
    p2.state = "reject";
    p2.noteKo = "ETIMEDOUT";
    p2.noteEn = "ETIMEDOUT";
    s.active = ["P2"];
    s.bannerKo = "200ms 지남: P2 시간 초과 거절";
    s.bannerEn = "200 ms elapsed: P2 returns ETIMEDOUT";
    s.bannerTone = "danger";
  });
  // 6: C 가 J1 을 꺼내고 signal(not_full) -> P3 깨어남
  step((s) => {
    s.slots = [null, "J2"];
    s.touchedSlot = 0;
    get(s, "C").noteKo = "take J1";
    get(s, "C").noteEn = "take J1";
    const p3 = get(s, "P3");
    p3.state = "active";
    p3.noteKo = "깨어남";
    p3.noteEn = "woken";
    s.active = ["C", "P3"];
    s.bannerKo = "자리 1개 생김 -> P3 깨어남";
    s.bannerEn = "1 slot freed -> P3 wakes up";
    s.bannerTone = "active";
  });
  // 7: P3 가 J5 를 빈 칸에 넣고 끝남
  step((s) => {
    s.slots = ["J5", "J2"];
    s.touchedSlot = 0;
    const p3 = get(s, "P3");
    p3.state = "done";
    p3.noteKo = "J5 넣음";
    p3.noteEn = "put J5";
    s.active = ["P3"];
    s.bannerKo = "P3 가 J5 를 넣고 진행";
    s.bannerEn = "P3 inserts J5 and continues";
    s.bannerTone = "done";
  });
  // 8: 정리
  step((s) => {
    s.active = [];
    s.summary = true;
    s.bannerKo = "한도가 배압을 만들고, 정책이 가득 찼을 때를 정함";
    s.bannerEn = "Capacity creates backpressure; policy handles full";
    s.bannerTone = "done";
  });
  return out;
}

export function runShutdown(): BoundedQueueState[] {
  const start: BoundedQueueState = {
    mode: "shutdown",
    slots: ["J1", null],
    touchedSlot: null,
    closed: false,
    threads: [
      { id: "P", side: "prod", state: "active", noteKo: "열림", noteEn: "open" },
      { id: "C1", side: "cons", state: "idle", noteKo: "준비", noteEn: "ready" },
      { id: "C2", side: "cons", state: "idle", noteKo: "준비", noteEn: "ready" },
    ],
    active: [],
    bannerKo: "남은 작업 J1 하나, 소비자 둘이 일하는 중",
    bannerEn: "One job J1 left, two consumers active",
    bannerTone: "idle",
    summary: false,
  };
  const out: BoundedQueueState[] = [start];
  const step = (fn: (s: BoundedQueueState) => void) => {
    const next = clone(out[out.length - 1]);
    next.touchedSlot = null;
    fn(next);
    out.push(next);
  };
  const get = (s: BoundedQueueState, id: ThreadTag) => s.threads.find((t) => t.id === id)!;

  // 1: C1 이 J1 꺼내고, C2 는 빈 큐에서 not_empty 잠듦
  step((s) => {
    s.slots = [null, null];
    s.touchedSlot = 0;
    get(s, "C1").state = "active";
    get(s, "C1").noteKo = "J1 처리";
    get(s, "C1").noteEn = "run J1";
    get(s, "C2").state = "sleep";
    get(s, "C2").noteKo = "잠듦";
    get(s, "C2").noteEn = "asleep";
    s.active = ["C1", "C2"];
    s.bannerKo = "큐 비어 C2 가 not_empty 에서 잠듦";
    s.bannerEn = "Queue empty: C2 sleeps in not_empty";
    s.bannerTone = "focus";
  });
  // 2: C1 도 J1 마치고 빈 큐에서 잠듦
  step((s) => {
    get(s, "C1").state = "sleep";
    get(s, "C1").noteKo = "잠듦";
    get(s, "C1").noteEn = "asleep";
    s.active = ["C1"];
    s.bannerKo = "C1, C2 둘 다 not_empty 에서 잠듦";
    s.bannerEn = "Both C1 and C2 sleep in not_empty";
    s.bannerTone = "focus";
  });
  // 3: P 가 closed = 1 로 두고 broadcast(not_empty) 호출
  step((s) => {
    s.closed = true;
    get(s, "P").state = "done";
    get(s, "P").noteKo = "close()";
    get(s, "P").noteEn = "close()";
    get(s, "C1").state = "active";
    get(s, "C1").noteKo = "깨어남";
    get(s, "C1").noteEn = "woken";
    get(s, "C2").state = "active";
    get(s, "C2").noteKo = "깨어남";
    get(s, "C2").noteEn = "woken";
    s.active = ["P", "C1", "C2"];
    s.bannerKo = "closed = 1 + broadcast(not_empty)";
    s.bannerEn = "closed = 1 + broadcast(not_empty)";
    s.bannerTone = "active";
  });
  // 4: C2 가 count == 0 && closed 보고 EOF 로 종료
  step((s) => {
    get(s, "C2").state = "done";
    get(s, "C2").noteKo = "EOF 종료";
    get(s, "C2").noteEn = "EOF exit";
    s.active = ["C2"];
    s.bannerKo = "C2: 비었고 닫힘 -> EOF 로 종료";
    s.bannerEn = "C2: empty and closed -> exits on EOF";
    s.bannerTone = "done";
  });
  // 5: C1 도 EOF 로 종료
  step((s) => {
    get(s, "C1").state = "done";
    get(s, "C1").noteKo = "EOF 종료";
    get(s, "C1").noteEn = "EOF exit";
    s.active = ["C1"];
    s.bannerKo = "C1 도 EOF 로 종료, 잠든 스레드 없음";
    s.bannerEn = "C1 exits on EOF too; no thread hangs";
    s.bannerTone = "done";
  });
  // 6: 정리
  step((s) => {
    s.active = [];
    s.summary = true;
    s.bannerKo = "닫힘 표시와 broadcast 로 모든 소비자를 안전하게 끝냄";
    s.bannerEn = "Closed flag plus broadcast exits every consumer cleanly";
    s.bannerTone = "done";
  });
  return out;
}

export const describe = (s: BoundedQueueState): string => {
  const slots = s.slots.map((x) => x ?? "_").join(",");
  const ths = s.threads.map((t) => `${t.id}:${t.state}`).join(" ");
  return `mode ${s.mode} | slots [${slots}] | closed ${s.closed ? 1 : 0} | ${ths}${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<BoundedQueueState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const bp = runBackpressure();
  const bpCap = [
    say(
      "용량이 2 인 막는 유한 큐입니다. 생산자 셋이 서로 다른 정책으로 작업을 넣습니다.",
      "A blocking bounded queue of capacity 2. Three producers use three different policies.",
    ),
    say(
      "J1 과 J2 가 들어가 두 칸이 가득 찼고, 소비자 C 는 앞선 일을 처리하느라 바쁩니다.",
      "J1 and J2 fill both slots while consumer C is still busy with earlier work.",
    ),
    say(
      "P1 은 비차단 try_put 을 부릅니다. 가득 차 있으니 기다리지 않고 EAGAIN 을 받습니다.",
      "P1 calls non-blocking try_put. Because the queue is full, it gets EAGAIN at once.",
    ),
    say(
      "P2 는 200ms 한도를 주고 기다립니다. 자리가 없어 not_full 에서 잠듭니다.",
      "P2 calls put with a 200 ms timeout and sleeps in not_full.",
    ),
    say(
      "P3 는 무기한 막히는 put 을 부릅니다. 잠들어 기다리며 생산 속도가 자연히 늦춰집니다.",
      "P3 calls blocking put and sleeps, so backpressure slows it to C's pace.",
    ),
    say(
      "200ms 가 지나도 자리가 나지 않아 P2 는 ETIMEDOUT 을 받고 J4 를 거절합니다.",
      "After 200 ms with no room, P2 wakes with ETIMEDOUT and rejects J4.",
    ),
    say(
      "C 가 J1 을 꺼내고 signal(not_full) 을 부르자 잠들어 있던 P3 가 깨어납니다.",
      "C takes J1 and signals not_full, waking the blocked P3.",
    ),
    say(
      "P3 가 빈 칸에 J5 를 넣고 다음 일을 이어 갑니다.",
      "P3 places J5 into the freed slot and moves on.",
    ),
    say(
      "유한 용량이 배압을 만들고, 호출 쪽은 즉시 거절, 시간 제한, 막힘 중 고릅니다.",
      "A bounded capacity creates backpressure; callers pick fail-fast, timed wait, or block.",
    ),
  ];

  const sd = runShutdown();
  const sdCap = [
    say(
      "큐에 마지막 작업 J1 이 남아 있고, 소비자 C1 과 C2 가 큐에서 일을 꺼냅니다.",
      "One final job J1 remains in the queue while consumers C1 and C2 pull work.",
    ),
    say(
      "C1 이 J1 을 꺼내 처리하는 사이 C2 는 빈 큐를 보고 not_empty 에서 잠듭니다.",
      "C1 takes J1; C2 sees the queue is empty and sleeps in not_empty.",
    ),
    say(
      "C1 도 J1 을 마치고 빈 큐를 보고 not_empty 에서 잠듭니다.",
      "C1 finishes J1, finds the queue empty, and sleeps in not_empty too.",
    ),
    say(
      "P 가 closed = 1 로 바꾸고 broadcast(not_empty) 로 둘 다 깨웁니다.",
      "With no more work, P sets closed = 1 and calls broadcast(not_empty), waking both.",
    ),
    say(
      "C2 가 큐가 비었고 닫혔음을 확인하고 EOF 를 받아 반복문을 빠져나갑니다.",
      "C2 sees count == 0 and closed == 1, receives EOF, and exits its loop.",
    ),
    say(
      "C1 도 같은 조건을 보고 깔끔하게 끝납니다. 잠든 채 남는 스레드가 없습니다.",
      "C1 sees the same condition and exits cleanly. No thread is left hanging.",
    ),
    say(
      "닫힘 표시와 broadcast, 또는 소비자 수만큼 독약 항목을 넣어 안전하게 종료합니다.",
      "Shut down cleanly with a closed flag plus broadcast, or one poison item per consumer.",
    ),
  ];

  const toFrames = (states: BoundedQueueState[], captions: string[]): Frame<BoundedQueueState>[] =>
    states.map((state, i) => ({ state, caption: captions[i] }));

  return [
    { label: say("가득 찬 큐 정책", "Full queue policies"), frames: toFrames(bp, bpCap) },
    { label: say("안전한 종료", "Clean shutdown"), frames: toFrames(sd, sdCap) },
  ];
}
