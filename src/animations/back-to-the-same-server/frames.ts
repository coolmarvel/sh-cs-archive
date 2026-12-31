// 지난번 그 서버로 (NET-023): 로그인한 기억이 한 서버에만 있을 때 생기는 일과, 쿠키로 붙들기와 기억을 밖에 두기를 견준다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { SERVERS, type ServerId } from "../taking-a-server-out/frames";

/** 기억을 두는 곳과 서버를 고르는 법 */
export type Way = "turns" | "cookie" | "store";

export interface StickyState {
  way: Way;
  /** 몇 번째 누름인가. 첫째는 로그인이다 */
  click: number;
  to: ServerId;
  /** 로그인한 기억이 있는 곳 */
  memory: ServerId | "store";
  /** 브라우저가 들고 있는 쿠키가 가리키는 서버 */
  cookie: ServerId | null;
  down: ServerId | null;
  done: boolean;
}

/** 다음 차례의 서버. 꺼진 서버는 건너뛴다 */
export function nextTurn(after: ServerId | null, down: ServerId | null): ServerId {
  const start = after === null ? 0 : SERVERS.indexOf(after) + 1;
  for (let i = 0; i < SERVERS.length; i++) {
    const id = SERVERS[(start + i) % SERVERS.length];
    if (id !== down) return id;
  }
  throw new Error("켜진 서버가 없다");
}

/** 쿠키가 가리키는 서버가 켜져 있으면 그곳, 아니면 다음 차례다 */
export const choose = (
  way: Way,
  cookie: ServerId | null,
  last: ServerId | null,
  down: ServerId | null,
): ServerId =>
  way === "cookie" && cookie !== null && cookie !== down ? cookie : nextTurn(last, down);

/** 간 서버가 이 손님을 알아보나 */
export const known = (s: StickyState) => s.memory === "store" || s.memory === s.to;

export function describe(s: StickyState): string {
  return [
    s.way,
    `click ${s.click} to ${s.to}`,
    `memory in ${s.memory}`,
    s.cookie ? `cookie ${s.cookie}` : "",
    s.down ? `${s.down} down` : "",
    known(s) ? "signed in" : "asked to sign in",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<StickyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const story = (way: Way) => {
    const frames: Frame<StickyState>[] = [];
    let last: StickyState | null = null;
    return {
      frames,
      /** 손님이 한 번 누른다 */
      click: (ko: string, en: string, change: { down?: ServerId; done?: boolean } = {}) => {
        const down = change.down ?? null;
        const to = choose(way, last?.cookie ?? null, last?.to ?? null, down);
        last = {
          way,
          click: (last?.click ?? 0) + 1,
          to,
          memory: last?.memory ?? (way === "store" ? "store" : to),
          cookie: way === "cookie" ? to : null,
          down,
          done: change.done ?? false,
        };
        frames.push({ state: last, caption: say(ko, en) });
      },
    };
  };

  const turns = story("turns");
  turns.click(
    "손님이 로그인합니다. s1 의 차례라, 로그인했다는 기억은 s1 에만 남습니다.",
    "A customer signs in. It is the turn of s1, so only s1 remembers that they signed in.",
  );
  turns.click(
    "다음에 누른 것은 s2 로 갑니다. s2 는 모르는 손님이라 다시 로그인하라고 합니다.",
    "The next click goes to s2. It does not know this customer and asks them to sign in again.",
  );
  turns.click(
    "그다음은 s3 입니다. 여기에도 기억이 없어 또 로그인하라고 합니다.",
    "The one after that goes to s3. No memory here either, so it asks once more.",
  );
  turns.click(
    "네 번째에야 s1 로 돌아와 알아봅니다. 서버가 셋이라 세 번에 한 번만 통합니다.",
    "Only the fourth comes back to s1, which knows them. With three servers, one try in three works.",
    { done: true },
  );

  const cookie = story("cookie");
  cookie.click(
    "로그인은 s1 이 맡았습니다. 답이 나갈 때 장비가 쿠키에 SRV=s1 이라고 적어 줍니다.",
    "s1 handles the sign-in. As the answer leaves, the balancer adds a cookie saying SRV=s1.",
  );
  cookie.click(
    "브라우저는 다음에 누를 때 그 쿠키를 함께 보냅니다. 장비가 읽고 s1 로 보냅니다.",
    "On the next click the browser sends the cookie along. The balancer reads it and picks s1.",
  );
  cookie.click(
    "또 눌러도 s1 입니다. 쿠키가 있는 손님에게는 차례를 따지지 않습니다.",
    "Click again and it is s1 again. For a customer with a cookie, turns do not matter.",
  );
  cookie.click(
    "s1 이 꺼지면 다른 곳으로 보낼 수밖에 없습니다. 기억도 s1 과 함께 사라졌습니다.",
    "When s1 goes down, they must be sent elsewhere. The memory was lost together with s1.",
    { down: "s1" },
  );

  const store = story("store");
  store.click(
    "이번에는 로그인한 기억을 s1 안이 아니라, 셋이 함께 쓰는 저장소에 적습니다.",
    "This time the memory of the sign-in is not kept in s1, but in a store that all three share.",
  );
  store.click(
    "다음에 누른 것은 s2 로 갑니다. s2 가 저장소에 물어보고 누구인지 압니다.",
    "The next click goes to s2. It asks the store, and knows who this is.",
  );
  store.click(
    "그다음은 s3 입니다. 어느 서버로 가도 같은 곳에 물으니 모두 알아봅니다.",
    "Then s3. Whichever server gets the click asks the same place, so they all know.",
  );
  store.click(
    "s1 이 꺼져도 s2 가 이어받습니다. 이제 꼭 지켜야 할 곳은 저장소 하나입니다.",
    "Even with s1 down, s2 carries on. The one place that must be kept safe now is the store.",
    { down: "s1", done: true },
  );

  return [
    { label: say("차례대로 보내면", "Taking turns"), frames: turns.frames },
    { label: say("쿠키로 붙들면", "Held by a cookie"), frames: cookie.frames },
    { label: say("기억을 밖에 두면", "Memory outside"), frames: store.frames },
  ];
}
