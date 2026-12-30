// 대표 게이트웨이가 모르는 것 (NET-021): VRRP 의 알림은 PC 쪽 선으로만 오간다. 바깥쪽이 끊긴 것도, 서로 못 듣는 것도 그 알림으로는 가리지 못한다.
// 우선값의 비교와 기다리는 시간은 RFC 9568. 깎는 값(60, 30)은 사람이 정한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { PRIORITY, patience, tenths, type Router } from "../shared-gateway-address/frames";

export type { Router };

export interface BlindState {
  /** 바깥쪽 선이 끊기면 깎기로 한 값. 지켜보지 않으면 0 */
  cost: number;
  active: readonly Router[];
  cut: "uplink" | "between" | null;
  /** R1 이 다른 스위치에 붙어 있나 */
  split: boolean;
  packet: { by: Router; end: "out" | "lost" } | null;
  /** 돌아온 답이 간 라우터 */
  reply: Router | null;
  /** 알림을 보낸 라우터. 가다가 막히면 blocked */
  word: { from: Router; blocked?: boolean } | null;
  wait: { gone: number; limit: number } | null;
  done: boolean;
}

/** 알림에 적는 우선값. 지켜보던 선이 끊기면 깎는다 */
export const priority = (s: BlindState, r: Router) =>
  PRIORITY[r] - (r === "R1" && s.cut === "uplink" ? s.cost : 0);

/** 서로의 알림이 닿을 때 대표가 될 라우터 */
export const winner = (s: BlindState): Router =>
  priority(s, "R1") > priority(s, "R2") ? "R1" : "R2";

/** PC 의 패킷이 바깥에 닿고 답까지 돌아오나 */
export function works(s: BlindState): boolean {
  if (s.split) return s.cut !== "between";
  return !(s.cut === "uplink" && s.active.includes("R1"));
}

export function describe(s: BlindState): string {
  return [
    s.split ? "two switches" : "one switch",
    `R1 ${priority(s, "R1")} R2 ${priority(s, "R2")}`,
    `active ${s.active.join(",")}`,
    s.cut ? `cut ${s.cut}` : "",
    s.word ? `${s.word.from} announces${s.word.blocked ? ", blocked" : ""}` : "",
    s.wait ? `R2 waits ${s.wait.gone}/${s.wait.limit}` : "",
    s.packet ? `packet ${s.packet.by} ${s.packet.end}` : "",
    s.reply ? `reply to ${s.reply}` : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<BlindState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<BlindState>) => {
    const frames: Frame<BlindState>[] = [];
    let s: BlindState = {
      cost: 0,
      active: ["R1"],
      cut: null,
      split: false,
      packet: null,
      reply: null,
      word: null,
      wait: null,
      done: false,
      ...start,
    };
    return {
      frames,
      show: (change: Partial<BlindState>, ko: string, en: string) => {
        s = { ...s, packet: null, reply: null, word: null, wait: null, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };
  const limit = tenths(patience(PRIORITY.R2));
  const out = (by: Router) => ({ by, end: "out" as const });
  const lost = (by: Router) => ({ by, end: "lost" as const });

  const blind = run({});
  blind.show(
    { packet: out("R1") },
    "R1 이 대표입니다. PC 의 패킷은 R1 을 지나 바깥으로 나갑니다.",
    "R1 is active. The PC's packets go out through R1.",
  );
  blind.show(
    { cut: "uplink" },
    "R1 에서 바깥으로 가는 선이 끊겼습니다. PC 쪽 선은 멀쩡합니다.",
    "The link from R1 to the outside breaks. Its link on the PC's side is fine.",
  );
  blind.show(
    { word: { from: "R1" } },
    "알림은 PC 쪽 선으로 다닙니다. R1 은 계속 알리고, R2 가 듣기에는 아무 일도 없습니다.",
    "The messages travel on the PC's side. R1 keeps sending them, so R2 notices nothing.",
  );
  blind.show(
    { packet: lost("R1") },
    "PC 의 패킷은 계속 R1 에게 가서 버려집니다. 멀쩡한 R2 쪽 길은 놀고 있습니다.",
    "The PC's packets still go to R1 and die there. The good path through R2 sits idle.",
  );

  const track = run({ cost: 60 });
  track.show(
    {},
    "R1 에게 바깥쪽 선을 지켜보게 합니다. 끊기면 제 우선값을 60 깎기로 정합니다.",
    "R1 is told to watch its outside link. If it breaks, R1 lowers its own priority by 60.",
  );
  track.show(
    { cut: "uplink", word: { from: "R1" } },
    "끊겼습니다. R1 의 우선값이 90 이 되고, 다음 알림부터 90 이라고 적습니다.",
    "It breaks. R1's priority drops to 90, and its next message says 90.",
  );
  track.show(
    { active: ["R1", "R2"], wait: { gone: limit, limit } },
    `R2 는 제 ${PRIORITY.R2} 보다 낮은 알림을 세지 않습니다. ${limit}초를 채우고 대표로 나섭니다.`,
    `R2 does not count messages below its own ${PRIORITY.R2}. Once ${limit} seconds are up, it takes over.`,
  );
  track.show(
    { active: ["R2"], packet: out("R2"), done: true },
    `R1 은 ${PRIORITY.R2} 이라는 알림을 듣고 물러납니다. PC 의 패킷이 다시 나갑니다.`,
    `R1 hears ${PRIORITY.R2} and steps back. The PC's packets get out again.`,
  );
  track.show(
    { cost: 30, active: ["R1"], packet: lost("R1"), done: false },
    "30 만 깎기로 했다면 120 이라 그대로 R1 입니다. 차례가 뒤집힐 만큼 깎아야 합니다.",
    "Had it been 30, R1 would be at 120 and stay active. The drop must be big enough to swap them.",
  );

  const split = run({ split: true });
  split.show(
    { word: { from: "R1" } },
    "이번에는 스위치가 둘입니다. R1 의 알림은 두 스위치 사이의 선을 지나 R2 에게 갑니다.",
    "Two switches this time. R1's messages cross the link between them to reach R2.",
  );
  split.show(
    { cut: "between", word: { from: "R1", blocked: true } },
    "그 선이 끊겼습니다. R2 에게는 R1 이 꺼진 것과 똑같이 들립니다.",
    "That link breaks. To R2 it sounds exactly as if R1 had gone down.",
  );
  split.show(
    { active: ["R1", "R2"], wait: { gone: limit, limit } },
    "R2 도 대표로 나섭니다. 같은 주소로 일하는 라우터가 둘이 되었습니다.",
    "R2 takes over as well. Now two routers are working under one address.",
  );
  split.show(
    { packet: out("R2") },
    "PC 의 패킷은 R2 를 지나 잘 나갑니다. 여기까지는 멀쩡해 보입니다.",
    "The PC's packet goes out through R2 just fine. So far, so good.",
  );
  split.show(
    { reply: "R1" },
    "바깥에서 아는 길은 R1 쪽입니다. 답은 R1 에게 가고, R1 은 PC 를 찾지 못해 버립니다.",
    "But the outside knows the path through R1. The reply lands there, and R1 cannot find the PC.",
  );

  return [
    { label: say("바깥쪽이 끊기면", "Outside link breaks"), frames: blind.frames },
    { label: say("지켜보게 하면", "Told to watch"), frames: track.frames },
    { label: say("서로 못 들으면", "Out of earshot"), frames: split.frames },
  ];
}
