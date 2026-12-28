// 쓰기 스큐 (DB-004): 저마다 규칙을 지켰는데 함께 어긴다. 읽은 줄을 붙들면 막히고, 붙들 줄이 없으면 UNIQUE 가 막는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Store } from "../transaction-all-or-nothing/store";
import { describeCall, run, type CallState, type Move, type Who } from "./oncall";

/** 같은 회의실의 10시를 둘이 잡으려 한다. 방과 시간에는 UNIQUE 가 걸려 있다 */
export interface RoomState {
  actor: Who | null;
  did: "start" | "count" | "write" | "commit";
  /** 확정된 10시 예약을 넣은 쪽 */
  booked: Who | null;
  sides: Readonly<
    Record<
      Who,
      { count: number | null; phase: "idle" | "counted" | "wait" | "draft" | "failed" | "done" }
    >
  >;
}

export type SkewState = { kind: "call"; call: CallState } | { kind: "room"; room: RoomState };

export const SKEW: readonly Move[] = [
  { who: "T1", do: "count" },
  { who: "T2", do: "count" },
  { who: "T1", do: "write" },
  { who: "T2", do: "write" },
  { who: "T1", do: "commit" },
  { who: "T2", do: "commit" },
];

export const HELD: readonly Move[] = [
  { who: "T1", do: "count" },
  { who: "T2", do: "count" },
  { who: "T1", do: "write" },
  { who: "T1", do: "commit" },
  { who: "T2", do: "count" },
  { who: "T2", do: "stay" },
];

export const BOOK: readonly { who: Who; do: "count" | "write" | "commit" }[] = [
  { who: "T1", do: "count" },
  { who: "T2", do: "count" },
  { who: "T1", do: "write" },
  { who: "T2", do: "write" },
  { who: "T1", do: "commit" },
  { who: "T2", do: "write" },
];

export function book(moves: typeof BOOK): RoomState[] {
  const EMPTY = 0;
  const mark = { T1: 1, T2: 2 } as const;
  const db = new Store({ ten: EMPTY });
  db.begin("T1");
  db.begin("T2");
  const sides: Record<Who, RoomState["sides"][Who]> = {
    T1: { count: null, phase: "idle" },
    T2: { count: null, phase: "idle" },
  };
  const snap = (actor: Who | null, did: RoomState["did"]): RoomState => {
    const { ten } = db.committed;
    return {
      actor,
      did,
      booked: ten === EMPTY ? null : ten === mark.T1 ? "T1" : "T2",
      sides: { ...sides },
    };
  };
  const states = [snap(null, "start")];
  for (const { who, do: act } of moves) {
    if (act === "count")
      sides[who] = { count: db.see(who).ten === EMPTY ? 0 : 1, phase: "counted" };
    else if (act === "write") {
      // 같은 방과 시간을 넣는 중인 쪽이 있으면 기다리고, 이미 확정된 줄이 있으면 UNIQUE 가 막는다
      if (db.hold(who, "ten") === "wait") sides[who] = { ...sides[who], phase: "wait" };
      else if (db.committed.ten !== EMPTY) sides[who] = { ...sides[who], phase: "failed" };
      else {
        db.write(who, "ten", mark[who]);
        sides[who] = { ...sides[who], phase: "draft" };
      }
    } else {
      db.commit(who);
      sides[who] = { ...sides[who], phase: "done" };
    }
    states.push(snap(who, act));
  }
  return states;
}

export function scenarios(locale: Locale): Scenario<SkewState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: readonly SkewState[],
    captions: string[],
  ): Scenario<SkewState> => ({
    label,
    frames: states.map((state, i): Frame<SkewState> => ({ state, caption: captions[i] })),
  });
  const call = (guard: "none" | "hold", moves: readonly Move[]) =>
    run(guard, moves).map((c): SkewState => ({ kind: "call", call: c }));
  return [
    make(ko ? "저마다 세고 빠지면" : "Both count, both leave", call("none", SKEW), [
      ko
        ? "당직은 kim 과 lee 입니다. 한 명은 꼭 남아야 하는데, 둘이 동시에 빠지려 합니다."
        : "kim and lee are on call. At least one has to stay, but both try to leave at the same time.",
      ko
        ? "T1 이 당직을 셉니다. 2명이니 kim 이 빠져도 한 명이 남습니다."
        : "T1 counts who is on call. There are 2, so one is left even if kim goes.",
      ko
        ? "T2 도 셉니다. 똑같이 2명이니 lee 가 빠져도 한 명이 남습니다."
        : "T2 counts as well. It is 2 again, so one is left even if lee goes.",
      ko ? "T1 이 kim 의 줄을 쉼으로 고칩니다." : "T1 changes kim's row to off.",
      ko
        ? "T2 는 lee 의 줄을 고칩니다. 서로 다른 줄이라 기다릴 일이 없습니다."
        : "T2 changes lee's row. It is a different row, so there is nothing to wait for.",
      ko
        ? "T1 이 확정합니다. 이제 당직은 lee 한 명입니다."
        : "T1 commits. Now lee is the only one on call.",
      ko
        ? "T2 도 오류 없이 확정합니다. 저마다 규칙을 지켰는데 당직이 아무도 없습니다."
        : "T2 commits too, without an error. Each of them kept to the rule, and nobody is on call.",
    ]),
    make(ko ? "읽은 줄을 붙들면" : "Hold the rows you read", call("hold", HELD), [
      ko
        ? "이번에는 T1 도 T2 도 당직인 줄을 FOR UPDATE 로 읽고, 받은 줄의 수를 셉니다."
        : "This time both read the on-call rows with FOR UPDATE and count the rows they get.",
      ko
        ? "T1 이 두 줄을 받아 2명을 셉니다. 읽은 두 줄을 모두 T1 이 붙듭니다."
        : "T1 gets two rows and counts 2. It now holds both of the rows it has read.",
      ko
        ? "T2 도 같은 줄을 읽으려 하지만, T1 이 끝날 때까지 기다립니다."
        : "T2 wants to read the same rows, but has to wait until T1 is finished.",
      ko ? "T1 이 kim 의 줄을 쉼으로 고칩니다." : "T1 changes kim's row to off.",
      ko
        ? "T1 이 확정합니다. 당직은 lee 한 명이고, 붙들던 줄이 풀립니다."
        : "T1 commits. lee is the only one on call, and the rows are free again.",
      ko
        ? "이제야 T2 의 읽기가 답을 받습니다. 당직인 줄은 lee 하나뿐입니다."
        : "Only now does T2's read get its answer. There is one on-call row left, lee's.",
      ko
        ? "lee 까지 빠지면 아무도 남지 않으니, T2 는 아무것도 고치지 않고 끝냅니다."
        : "If lee left too, nobody would remain, so T2 ends without changing anything.",
    ]),
    make(
      ko ? "붙들 줄이 없으면" : "No row to hold",
      book(BOOK).map((room): SkewState => ({ kind: "room", room })),
      [
        ko
          ? "회의실의 10시가 비어 있습니다. 같은 방과 시간은 한 줄뿐이라는 UNIQUE 를 걸어 두었습니다."
          : "The meeting room is free at 10. A UNIQUE rule allows one row for each room and hour.",
        ko
          ? "T1 이 10시 예약을 셉니다. 0건이니 민지의 예약을 넣기로 합니다."
          : "T1 counts the bookings for 10. There are 0, so it decides to add one for Mia.",
        ko
          ? "T2 도 셉니다. 붙들 줄이 없으니 기다릴 일도 없고, 똑같이 0건입니다."
          : "T2 counts too. With no row to hold there is nothing to wait for, and it also gets 0.",
        ko ? "T1 이 민지의 예약을 넣습니다." : "T1 adds the booking for Mia.",
        ko
          ? "T2 가 준호의 예약을 넣으려 합니다. 같은 방과 시간이라 T1 이 끝날 때까지 기다립니다."
          : "T2 tries to add one for Jon. It is the same room and hour, so it waits for T1 to finish.",
        ko
          ? "T1 이 확정합니다. 10시는 민지의 예약입니다."
          : "T1 commits. The booking for 10 belongs to Mia.",
        ko
          ? "T2 의 넣기는 오류로 끝납니다. 규칙이 둘째 예약을 막았습니다."
          : "T2's insert ends in an error. The rule has kept the second booking out.",
      ],
    ),
  ];
}

export function describe(s: SkewState): string {
  if (s.kind === "call") return describeCall(s.call);
  const { actor, did, booked, sides } = s.room;
  const side = (w: Who) => `${w} ${sides[w].phase} 센 예약 ${sides[w].count ?? "없음"}`;
  return `${actor ?? ""} ${did}: 10시 ${booked === null ? "빈 칸" : booked === "T1" ? "민지" : "준호"}, ${side("T1")}, ${side("T2")}`;
}
