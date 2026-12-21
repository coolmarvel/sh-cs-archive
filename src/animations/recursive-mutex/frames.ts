// 같은 스레드가 두 번 잠그면: 뮤텍스의 종류 (레슨 recursive-mutex). POSIX pthread_mutex_lock 의 표대로 움직이는 작은 모형:
//   RECURSIVE  주인이 다시 잠그면 횟수가 는다. 푼 횟수가 같아져 0 이 되어야 남이 얻는다 (실험: 남의 trylock 은 그때까지 EBUSY)
//   ERRORCHECK 주인이 다시 잠그면 EDEADLK, 주인이 아닌 스레드가 풀면 EPERM, 이미 푼 것을 또 풀면 EPERM
//   NORMAL     주인이 다시 잠그면 자기 자신을 기다려 멈춘다 (실험: 1 초 뒤에도 그대로, 남의 trylock 은 EBUSY)
// 결과 글자는 gcc:14 컨테이너(glibc 2.41)의 relock 실험에서 다섯 번 모두 같게 나온 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Kind = "RECURSIVE" | "ERRORCHECK" | "NORMAL";
export type Who = "T1" | "T2";
export type Op = "lock" | "trylock" | "unlock" | "still";

export interface Call {
  op: Exclude<Op, "still">;
  /** 돌려받은 값. 0, EBUSY, EDEADLK, EPERM. 돌아오지 않았으면 null */
  result: string | null;
}

export interface RelockState {
  kind: Kind;
  owner: Who | null;
  /** 잠근 횟수 (POSIX 의 lock count). 재귀 종류만 센다. 다른 종류이거나 비어 있으면 0 */
  count: number;
  /** NORMAL: 주인이 자기 자신을 기다리며 멈췄다 */
  stuck: boolean;
  /** 멈춘 뒤 흐른 시간(초) */
  stuckFor: number;
  /** 스레드마다 마지막 부름 */
  last: Record<Who, Call | null>;
  /** 이 단계에 부른 스레드 */
  turn: Who | null;
  /** 이 단계에 바뀐 칸 */
  changed: ("owner" | "count")[];
  summary: boolean;
}

const start = (kind: Kind): RelockState => ({
  kind,
  owner: null,
  count: 0,
  stuck: false,
  stuckFor: 0,
  last: { T1: null, T2: null },
  turn: null,
  changed: [],
  summary: false,
});

/** 부름 하나를 POSIX 표대로 처리한다 */
export function apply(prev: RelockState, who: Who, op: Op): RelockState {
  const s = structuredClone(prev);
  s.turn = who;
  if (op === "still") {
    s.stuckFor += 1;
    s.turn = null;
    s.changed = [];
    return s;
  }
  let result: string | null = "0";
  if (op === "lock" || op === "trylock") {
    if (s.owner === null) {
      s.owner = who;
      s.count = s.kind === "RECURSIVE" ? 1 : 0;
    } else if (s.owner === who) {
      if (s.kind === "RECURSIVE") s.count += 1;
      else if (s.kind === "ERRORCHECK") result = op === "lock" ? "EDEADLK" : "EBUSY";
      else if (op === "lock") {
        // NORMAL: 자기 자신을 기다린다. 돌아오지 않는다
        s.stuck = true;
        result = null;
      } else result = "EBUSY";
    } else if (op === "trylock") result = "EBUSY";
    else throw new Error("이 장면에서는 남이 쥔 뮤텍스를 lock 으로 기다리지 않는다");
  } else {
    if (s.owner !== who) result = "EPERM";
    else if (s.kind === "RECURSIVE") {
      s.count -= 1;
      if (s.count === 0) s.owner = null;
    } else {
      s.owner = null;
      s.count = 0;
    }
  }
  s.last[who] = { op, result };
  s.changed = [];
  if (s.owner !== prev.owner) s.changed.push("owner");
  if (s.count !== prev.count) s.changed.push("count");
  return s;
}

export const STEPS: Record<Kind, readonly (readonly [Who, Op])[]> = {
  RECURSIVE: [
    ["T1", "lock"],
    ["T1", "lock"],
    ["T2", "trylock"],
    ["T1", "unlock"],
    ["T2", "trylock"],
    ["T1", "unlock"],
    ["T2", "trylock"],
  ],
  ERRORCHECK: [
    ["T1", "lock"],
    ["T1", "lock"],
    ["T2", "unlock"],
    ["T1", "unlock"],
    ["T1", "unlock"],
  ],
  NORMAL: [
    ["T1", "lock"],
    ["T1", "lock"],
    ["T1", "still"],
    ["T2", "trylock"],
  ],
};

export function run(kind: Kind): RelockState[] {
  let s = start(kind);
  const out = [s];
  for (const [who, op] of STEPS[kind]) {
    s = apply(s, who, op);
    out.push(s);
  }
  return out;
}

export const describe = (s: RelockState) => {
  const call = (w: Who) => {
    const c = s.last[w];
    return c ? `${w} ${c.op} -> ${c.result ?? "blocked"}` : `${w} -`;
  };
  return `${s.kind} | owner ${s.owner ?? "-"} | count ${s.kind === "RECURSIVE" ? s.count : "-"}${s.stuck ? ` | stuck ${s.stuckFor} s` : ""} | ${call("T1")} | ${call("T2")}${
    s.turn ? ` | turn ${s.turn}` : ""
  }${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<RelockState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (kind: Kind, captions: [string, string][], end: [string, string]) => {
    const states = run(kind);
    const frames: Frame<RelockState>[] = states.map((state, k) => ({
      state,
      caption: say(...captions[k]),
    }));
    frames.push({
      state: { ...states[states.length - 1], turn: null, changed: [], summary: true },
      caption: say(...end),
    });
    return frames;
  };

  const recursive = build(
    "RECURSIVE",
    [
      [
        "m 은 재귀 뮤텍스입니다. 주인과 잠근 횟수를 함께 적어 둡니다.",
        "m is a recursive mutex. It records its owner and how many times it is locked.",
      ],
      [
        "T1 이 lock(m) 을 부릅니다. 주인 T1, 횟수 1 입니다.",
        "T1 calls lock(m). Owner T1, count 1.",
      ],
      [
        "T1 이 한 번 더 잠급니다. 멈추지 않고 횟수만 2 가 됩니다.",
        "T1 locks it again. It does not block; only the count goes up to 2.",
      ],
      [
        "T2 의 trylock(m) 은 EBUSY 입니다. 주인이 T1 이기 때문입니다.",
        "T2's trylock(m) returns EBUSY, because T1 is the owner.",
      ],
      [
        "T1 이 한 번 풉니다. 횟수 1, 주인은 아직 T1 입니다.",
        "T1 unlocks once. Count 1, and T1 is still the owner.",
      ],
      ["그래서 T2 의 trylock(m) 은 또 EBUSY 입니다.", "So T2's trylock(m) gets EBUSY again."],
      [
        "T1 이 한 번 더 풀어 횟수 0 이 되면 m 이 비로소 빕니다.",
        "T1 unlocks once more. Only when the count reaches 0 is m free.",
      ],
      [
        "이제 T2 의 trylock(m) 이 0 을 받아 주인이 됩니다.",
        "Now T2's trylock(m) returns 0 and T2 becomes the owner.",
      ],
    ],
    [
      "재귀 뮤텍스는 잠근 만큼 풀어야 남이 얻습니다.",
      "A recursive mutex must be unlocked as many times as it was locked before anyone else can get it.",
    ],
  );

  const errorcheck = build(
    "ERRORCHECK",
    [
      [
        "m 은 오류 검사 뮤텍스입니다. 잘못 쓰면 오류 번호로 알려 줍니다.",
        "m is an error-checking mutex. Misuse comes back as an error number.",
      ],
      ["T1 이 lock(m) 을 부릅니다. 주인은 T1 입니다.", "T1 calls lock(m). T1 is the owner."],
      [
        "T1 이 또 잠그면 멈추는 대신 EDEADLK 가 바로 돌아옵니다.",
        "When T1 locks again, EDEADLK comes back at once instead of a hang.",
      ],
      [
        "주인이 아닌 T2 가 풀려고 하면 EPERM 입니다. 실험에서도 m 은 그대로였습니다.",
        "T2 is not the owner, so its unlock returns EPERM. In the experiment m stayed as it was.",
      ],
      ["T1 이 풉니다. m 이 빕니다.", "T1 unlocks. m is free."],
      [
        "이미 푼 m 을 T1 이 또 풀면 다시 EPERM 입니다.",
        "If T1 unlocks the already free m again, that is EPERM too.",
      ],
    ],
    [
      "오류 검사 뮤텍스는 실수를 멈춤 대신 오류로 바꿔 보여 줍니다.",
      "An error-checking mutex turns mistakes into error numbers instead of hangs.",
    ],
  );

  const normal = build(
    "NORMAL",
    [
      [
        "m 은 보통 뮤텍스입니다. 다시 잠그는지 검사하지 않습니다.",
        "m is a normal mutex. It does not check for a second lock by its owner.",
      ],
      ["T1 이 lock(m) 을 부릅니다. 주인은 T1 입니다.", "T1 calls lock(m). T1 is the owner."],
      [
        "T1 이 또 잠그면 주인인 자기가 풀기를 기다리며 멈춥니다.",
        "When T1 locks again, it waits for the owner, itself, to unlock. It hangs.",
      ],
      [
        "1 초가 지나도 그대로입니다. 풀어 줄 T1 이 바로 멈춘 스레드입니다.",
        "A second later nothing has changed. The thread that would unlock is the one stuck.",
      ],
      [
        "T2 의 trylock(m) 도 EBUSY 입니다. m 은 다시는 비지 않습니다.",
        "T2's trylock(m) also returns EBUSY. m will never be free again.",
      ],
    ],
    [
      "보통 뮤텍스를 주인이 다시 잠그면 영원히 멈춥니다.",
      "If the owner locks a normal mutex again, it hangs forever.",
    ],
  );

  return [
    { label: say("재귀", "Recursive"), frames: recursive },
    { label: say("오류 검사", "Error check"), frames: errorcheck },
    { label: say("보통", "Normal"), frames: normal },
  ];
}
