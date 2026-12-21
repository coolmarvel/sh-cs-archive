// 잠금을 쥔 채 사라지면 (레슨 lock-owner-death). 세 시나리오:
//   stalled  튼튼하지 않은 뮤텍스(STALLED). T1 이 잠근 채 끝나면 m 은 영원히 잠긴다. T2 의 trylock 은 EBUSY, CLOCK_MONOTONIC 으로
//            1 초 한도를 둔 clocklock 은 1 초 뒤 ETIMEDOUT (실험: 다섯 번 모두 1000 ms 에 ETIMEDOUT, 잠금 낱말은 1 그대로)
//   exit     출구 하나. 값이 틀리면 rv 에 오류를 담고 out 으로 건너뛰어, 오류 길도 unlock(m) 을 지난다 (OSTEP 29 장의 고쳐 쓴 꼴)
//   robust   튼튼한 뮤텍스(ROBUST). T1 이 잠근 채 끝나면 커널이 주인 죽음을 표시하고, T2 의 lock 은 EOWNERDEAD 로 m 을 얻는다.
//            자료를 고치고 pthread_mutex_consistent 를 부르면 다시 전처럼 쓴다 (실험: 다섯 번 모두 같은 차례)
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Mode = "stalled" | "exit" | "robust";
export type Who = "T1" | "T2";

export interface Call {
  /** lock, trylock, clocklock, unlock, consistent, end(스레드 끝), return */
  op: string;
  /** 돌려받은 값. 기다리는 중이면 null */
  result: string | null;
}

export interface DeathState {
  mode: Mode;
  owner: Who | null;
  /** 주인이 쥔 채 끝났다 */
  ownerGone: boolean;
  /** 튼튼한 뮤텍스: EOWNERDEAD 로 얻고 아직 consistent 를 부르지 않았다 */
  inconsistent: boolean;
  t1: "run" | "gone" | "done";
  t2: "idle" | "wait" | "run";
  last: Record<Who, Call | null>;
  turn: Who | null;
  /** 뮤텍스가 지키는 자료: 그대로, 반쯤 바뀜, 고침 */
  data: "ok" | "half" | "fixed";
  /** clocklock 으로 기다린 시간(ms)과 한도 */
  waited: number;
  limit: number;
  /** exit: T1 이 있는 줄(0 ~ 4)과 건너뛰었는지 */
  line: number | null;
  jumped: boolean;
  summary: boolean;
}

/** exit 시나리오의 다섯 줄 (의사 코드) */
export const EXIT_LINES = {
  ko: [
    "lock(m)",
    "값이 틀리면 rv = 오류, out 으로",
    "자료 바꾸기, rv = 0",
    "out: unlock(m)",
    "return rv",
  ],
  en: [
    "lock(m)",
    "if bad: rv = error, go to out",
    "change data, rv = 0",
    "out: unlock(m)",
    "return rv",
  ],
} as const;

const start = (mode: Mode): DeathState => ({
  mode,
  owner: null,
  ownerGone: false,
  inconsistent: false,
  t1: "run",
  t2: "idle",
  last: { T1: null, T2: null },
  turn: null,
  data: "ok",
  waited: 0,
  limit: 1000,
  line: null,
  jumped: false,
  summary: false,
});

type Step = (s: DeathState) => void;

const call = (s: DeathState, who: Who, op: string, result: string | null) => {
  s.turn = who;
  s.last[who] = { op, result };
};

/** T1 이 lock(m) 으로 얻는다 */
const t1Lock: Step = (s) => {
  s.owner = "T1";
  call(s, "T1", "lock", "0");
};
/** T1 이 자료를 반쯤 바꾼 채 끝난다. 튼튼하지 않은 뮤텍스는 그대로 잠기고, 튼튼한 뮤텍스는 커널이 주인 번호를 지우고 주인 죽음을 표시한다 */
const t1Ends: Step = (s) => {
  s.t1 = "gone";
  s.ownerGone = true;
  s.data = "half";
  if (s.mode === "robust") s.owner = null;
  call(s, "T1", "end", null);
};

export const STEPS: Record<Mode, readonly Step[]> = {
  stalled: [
    t1Lock,
    t1Ends,
    (s) => call(s, "T2", "trylock", "EBUSY"),
    (s) => {
      s.t2 = "wait";
      call(s, "T2", "clocklock", null);
    },
    (s) => {
      s.t2 = "idle";
      s.waited = s.limit;
      call(s, "T2", "clocklock", "ETIMEDOUT");
    },
  ],
  exit: [
    (s) => {
      s.line = 0;
      t1Lock(s);
    },
    (s) => {
      s.t2 = "wait";
      call(s, "T2", "lock", null);
    },
    (s) => {
      s.line = 1;
      s.jumped = true;
      s.turn = "T1";
    },
    (s) => {
      s.line = 3;
      s.owner = "T2";
      s.t2 = "run";
      call(s, "T1", "unlock", "0");
      s.last.T2 = { op: "lock", result: "0" };
    },
    (s) => {
      s.line = 4;
      s.t1 = "done";
      call(s, "T1", "return", "rv");
    },
  ],
  robust: [
    t1Lock,
    t1Ends,
    (s) => {
      s.owner = "T2";
      s.t2 = "run";
      s.inconsistent = true;
      call(s, "T2", "lock", "EOWNERDEAD");
    },
    (s) => {
      s.data = "fixed";
      s.turn = "T2";
    },
    (s) => {
      s.inconsistent = false;
      s.ownerGone = false;
      call(s, "T2", "consistent", "0");
    },
    (s) => {
      s.owner = null;
      s.t2 = "idle";
      call(s, "T2", "unlock", "0");
    },
    (s) => {
      s.owner = "T2";
      s.t2 = "run";
      call(s, "T2", "lock", "0");
    },
  ],
};

export function run(mode: Mode): DeathState[] {
  let s = start(mode);
  const out = [s];
  for (const step of STEPS[mode]) {
    s = structuredClone(s);
    s.turn = null;
    step(s);
    out.push(s);
  }
  return out;
}

export const describe = (s: DeathState) => {
  const c = (w: Who) => {
    const x = s.last[w];
    if (!x) return `${w} -`;
    return x.op === "end" ? `${w} ended` : `${w} ${x.op} -> ${x.result ?? "waiting"}`;
  };
  return `${s.mode} | owner ${s.owner ?? "-"}${s.ownerGone ? " (owner gone)" : ""}${s.inconsistent ? " | inconsistent" : ""} | T1 ${s.t1} | T2 ${s.t2} | data ${s.data}${
    s.mode === "exit" ? ` | line ${s.line ?? "-"}${s.jumped ? " jumped" : ""}` : ""
  }${s.waited ? ` | waited ${s.waited} ms` : ""} | ${c("T1")} | ${c("T2")}${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<DeathState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (mode: Mode, captions: [string, string][], end: [string, string]) => {
    const states = run(mode);
    const frames: Frame<DeathState>[] = states.map((state, k) => ({
      state,
      caption: say(...captions[k]),
    }));
    frames.push({
      state: { ...states[states.length - 1], turn: null, summary: true },
      caption: say(...end),
    });
    return frames;
  };

  const stalled = build(
    "stalled",
    [
      [
        "m 은 튼튼하지 않은(STALLED) 뮤텍스입니다. T1 이 m 을 쥐고 자료를 바꾸려 합니다.",
        "m is a non-robust (stalled) mutex. T1 will hold m while it changes the data.",
      ],
      ["T1 이 lock(m) 으로 주인이 됩니다.", "T1 calls lock(m) and becomes the owner."],
      [
        "T1 이 자료를 반쯤 바꾼 채 풀지 않고 끝납니다. m 은 잠긴 채입니다.",
        "T1 ends with the data half changed and never unlocks. m stays locked.",
      ],
      [
        "T2 의 trylock(m) 은 EBUSY 입니다. 주인은 이미 없는데도 그렇습니다.",
        "T2's trylock(m) returns EBUSY, even though the owner no longer exists.",
      ],
      [
        "T2 가 CLOCK_MONOTONIC 으로 1 초 한도를 두고 clocklock(m) 으로 기다립니다.",
        "T2 waits with clocklock(m) and a 1 second limit on CLOCK_MONOTONIC.",
      ],
      [
        "1 초가 지나 ETIMEDOUT 이 돌아옵니다. m 은 여전히 잠겨 있습니다.",
        "After 1 second ETIMEDOUT comes back. m is still locked.",
      ],
    ],
    [
      "풀 주인이 없어 m 은 영원히 잠깁니다. 한도 덕에 T2 는 멈추지 않고 알아챘습니다.",
      "With no owner left to unlock, m is locked forever. Thanks to the limit, T2 noticed instead of hanging.",
    ],
  );

  const exit = build(
    "exit",
    [
      [
        "출구를 out 하나로 모은 코드입니다. 오류도 out 을 지나 나갑니다.",
        "This code has a single exit, out. Errors leave through out too.",
      ],
      ["T1 이 lock(m) 으로 주인이 됩니다.", "T1 calls lock(m) and becomes the owner."],
      ["T2 도 lock(m) 을 부르고 줄에서 잠듭니다.", "T2 also calls lock(m) and sleeps in the line."],
      [
        "값이 틀렸습니다. T1 은 rv 에 오류를 담고 out 으로 건너뜁니다.",
        "The value is bad. T1 puts an error in rv and jumps to out.",
      ],
      [
        "out 의 unlock(m) 이 m 을 풉니다. 기다리던 T2 가 주인이 됩니다.",
        "unlock(m) at out releases m. The waiting T2 becomes the owner.",
      ],
      [
        "T1 은 return rv 로 오류를 돌려줍니다. 자료는 그대로입니다.",
        "T1 returns the error in rv. The data was never touched.",
      ],
    ],
    [
      "오류 길도 unlock(m) 을 지나므로 m 이 잠긴 채 남지 않습니다.",
      "The error path also passes unlock(m), so m is never left locked.",
    ],
  );

  const robust = build(
    "robust",
    [
      [
        "m 은 튼튼한 뮤텍스입니다. 주인이 쥔 채 끝나면 다음 주인에게 알려 줍니다.",
        "m is a robust mutex. If its owner terminates while holding it, the next owner is told.",
      ],
      ["T1 이 lock(m) 으로 주인이 됩니다.", "T1 calls lock(m) and becomes the owner."],
      [
        "T1 이 자료를 반쯤 바꾼 채 끝납니다. 커널이 주인 번호를 지우고 주인 죽음을 적습니다.",
        "T1 ends with the data half changed. The kernel clears the owner ID and marks m as owner died.",
      ],
      [
        "T2 의 lock(m) 은 EOWNERDEAD 입니다. m 은 얻었지만 자료를 믿을 수 없습니다.",
        "T2's lock(m) returns EOWNERDEAD. T2 holds m, but the data cannot be trusted.",
      ],
      ["T2 가 반쯤 바뀐 자료를 고칩니다.", "T2 repairs the half changed data."],
      [
        "T2 가 consistent(m) 을 부릅니다. m 은 다시 정상입니다.",
        "T2 calls consistent(m). m is back to normal.",
      ],
      ["T2 가 unlock(m) 으로 풉니다.", "T2 calls unlock(m)."],
      [
        "다음 lock(m) 은 그냥 0 을 돌려줍니다. m 은 다시 전처럼 쓰입니다.",
        "The next lock(m) simply returns 0. m works as before.",
      ],
    ],
    [
      "EOWNERDEAD 는 m 과 함께 자료를 고칠 차례를 넘겨줍니다.",
      "EOWNERDEAD hands over m together with the job of repairing the data.",
    ],
  );

  return [
    { label: say("쥔 채 끝남", "Ends holding"), frames: stalled },
    { label: say("출구 하나", "Single exit"), frames: exit },
    { label: say("튼튼한 뮤텍스", "Robust mutex"), frames: robust },
  ];
}
