// 될 만한 길을 모두 적어 놓고 (NET-024): 후보 셋(안쪽 주소, 바깥 주소, 중계 자리)을 모아 맞바꾸고, 가까운 것부터 두드려 답이 온 길을 고른다.
// 주소의 포트는 실험에서 나온 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import type { Side } from "../knocking-from-both-sides/frames";

export type Way = "inside" | "outside" | "relay";
/** 가까운 것부터. 두드리는 차례이기도 하다 */
export const WAYS: readonly Way[] = ["inside", "outside", "relay"];
/** RFC 8445 5.1.2.2 가 권하는 종류 값 */
export const LIKING: Record<Way, number> = { inside: 126, outside: 100, relay: 0 };
/** 주소가 하나이고 흐름이 하나일 때의 우선순위 (5.1.2.1) */
export const priority = (way: Way) => 2 ** 24 * LIKING[way] + 2 ** 8 * 65535 + (256 - 1);

export type Lists = Record<Side, Record<Way, string>>;
export const STEADY: Lists = {
  a: { inside: "192.168.0.10:5000", outside: "198.51.100.40:5000", relay: "192.0.2.50:50022" },
  b: { inside: "192.168.1.20:6000", outside: "203.0.113.9:6000", relay: "192.0.2.50:50070" },
};
/** 두 공유기가 모두 상대마다 새 문을 낼 때 */
export const MOVING: Lists = {
  a: { inside: "192.168.0.10:5000", outside: "198.51.100.40:13317", relay: "192.0.2.50:50061" },
  b: { inside: "192.168.1.20:6000", outside: "203.0.113.9:4700", relay: "192.0.2.50:50012" },
};

export type Result = "none" | "asking" | "lost" | "works" | "unused";
export interface Knock {
  from: Side;
  way: Way;
  /** 길에서 사라짐, 상대의 공유기가 버림, 상대에게 들어감 */
  end: "vanished" | "dropped" | "in";
}
export interface WaysState {
  lists: Lists;
  /** 모으는 장면: 쪽마다 적은 수, 지금 적는 쪽, 맞바꾼 뒤인가 */
  gather: { count: Record<Side, number>; now: Side | null; swapped: boolean } | null;
  results: Record<Way, Result>;
  knock: Knock | null;
  chosen: Way | null;
}

export function describe(s: WaysState): string {
  if (s.gather) {
    const have = (side: Side) =>
      `${side.toUpperCase()} has ${
        WAYS.slice(0, s.gather!.count[side])
          .map((way) => s.lists[side][way])
          .join(", ") || "nothing"
      }`;
    return [have("a"), have("b"), s.gather.swapped ? "lists swapped" : ""]
      .filter(Boolean)
      .join(" | ");
  }
  return [
    s.knock ? `${s.knock.from.toUpperCase()} knocks ${s.knock.way}: ${s.knock.end}` : "",
    WAYS.map((way) => `${s.lists.b[way]} ${s.results[way]}`).join(", "),
    s.chosen ? `picked ${s.chosen}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<WaysState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<WaysState>) => {
    const frames: Frame<WaysState>[] = [];
    let s: WaysState = {
      lists: STEADY,
      gather: null,
      results: { inside: "none", outside: "none", relay: "none" },
      knock: null,
      chosen: null,
      ...start,
    };
    const show = (change: Partial<WaysState>, ko: string, en: string) => {
      s = { ...s, knock: null, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return {
      frames,
      show,
      /** 두드린다. 결과를 적으면 표도 바뀐다 */
      knock: (knock: Knock, result: Result | null, ko: string, en: string) =>
        show(
          { knock, results: result ? { ...s.results, [knock.way]: result } : s.results },
          ko,
          en,
        ),
      pick: (way: Way, ko: string, en: string) =>
        show(
          {
            chosen: way,
            results: {
              ...s.results,
              ...(s.results.relay === "none" && { relay: "unused" as const }),
            },
          },
          ko,
          en,
        ),
    };
  };

  const list = run({});
  const at = (a: number, b: number, now: Side | null, swapped = false) => ({
    gather: { count: { a, b }, now, swapped },
  });
  list.show(
    at(1, 0, "a"),
    "A 가 제 카드에 적힌 안쪽 주소를 적습니다. 같은 집에서만 통하는 주소입니다.",
    "A writes down the inside address on its own card. It works only within the same home.",
  );
  list.show(
    at(2, 0, "a"),
    "서버에 물어 바깥 주소를 적습니다. 공유기 바깥에서 보이는 주소입니다.",
    "It asks the server and writes down its outside address, the one seen beyond the router.",
  );
  list.show(
    at(3, 0, "a"),
    "중계 자리도 하나 얻어 적습니다. 앞의 둘이 모두 안 될 때 쓸 것입니다.",
    "It gets a relay place and writes that down too, in case neither of the others works.",
  );
  list.show(
    at(3, 3, "b"),
    "B 도 제 쪽에서 똑같이 셋을 모읍니다.",
    "B gathers its own three in the same way.",
  );
  list.show(
    at(3, 3, null, true),
    "서버를 거쳐 목록을 맞바꿉니다. 이제 서로를 두드릴 주소가 셋씩 있습니다.",
    "They swap lists through the server. Each now has three addresses to knock on.",
  );

  const homes = run({});
  homes.show(
    {},
    "A 가 받은 B 의 목록입니다. 가까운 안쪽 주소부터 차례로 두드립니다.",
    "This is B's list, now in A's hands. A knocks in order, from the nearest address on.",
  );
  homes.knock(
    { from: "a", way: "inside", end: "vanished" },
    "lost",
    "안쪽 주소는 B 의 집에서만 통합니다. 기다려도 답이 없습니다.",
    "The inside address works only in B's home. However long A waits, no answer comes.",
  );
  homes.knock(
    { from: "a", way: "outside", end: "dropped" },
    "asking",
    "바깥 주소를 두드립니다. B 의 공유기에는 낯선 상대라 첫 것은 버려집니다.",
    "A knocks on the outside address. To B's router A is a stranger, so the first is dropped.",
  );
  homes.knock(
    { from: "b", way: "outside", end: "in" },
    null,
    "B 도 A 의 바깥 주소를 두드립니다. A 가 먼저 열어 둔 문이라 들어옵니다.",
    "B knocks on A's outside address too. A has already opened that door, so it gets in.",
  );
  homes.knock(
    { from: "a", way: "outside", end: "in" },
    "works",
    "B 의 것을 받은 A 는 곧바로 다시 두드립니다. 이번에는 답이 옵니다.",
    "Having heard from B, A knocks again at once. This time an answer comes back.",
  );
  homes.pick(
    "outside",
    "곧장 가는 길이 되었으니 이 길로 고릅니다. 중계 자리는 쓰지 않습니다.",
    "The direct way works, so that is the one they pick. The relay stays unused.",
  );

  const doors = run({ lists: MOVING });
  doors.knock(
    { from: "a", way: "inside", end: "vanished" },
    "lost",
    "두 공유기가 모두 상대마다 새 문을 냅니다. 안쪽 주소는 이번에도 답이 없습니다.",
    "Both routers open a new door for every peer. The inside address is silent once more.",
  );
  doors.knock(
    { from: "a", way: "outside", end: "dropped" },
    "asking",
    "바깥 주소를 두드립니다. 서버에게만 열린 문이라 B 의 공유기가 버립니다.",
    "A knocks on the outside address. That door is open to the server only, so B's router drops it.",
  );
  doors.knock(
    { from: "b", way: "outside", end: "dropped" },
    "lost",
    "B 의 것도 버려집니다. A 의 그 문도 서버에게만 열려 있습니다. 이 길은 안 됩니다.",
    "B's knock is dropped too, because A's door is open to the server only as well. This way is closed.",
  );
  doors.knock(
    { from: "a", way: "relay", end: "in" },
    "works",
    "중계 서버를 거쳐 두드립니다. 이번에는 답이 옵니다.",
    "A knocks through the relay server. This time an answer comes back.",
  );
  doors.pick(
    "relay",
    "멀리 도는 길이지만 되는 것은 이것뿐입니다. 이 길로 고릅니다.",
    "It is the long way around, but the only one that works. They pick it.",
  );

  return [
    { label: say("후보 모으기", "Gathering"), frames: list.frames },
    { label: say("두 집이면", "Two homes"), frames: homes.frames },
    { label: say("두 문이 다 바뀌면", "Both doors move"), frames: doors.frames },
  ];
}
