// ARP 캐시 한 줄의 삶 (NET-005). 리눅스 이웃 표의 상태 기계를 실제로 돌린다: 사건 하나를 받으면 다음 상태가 정해진다.
// 확인(PROBE)에서 세 번 답이 없으면 FAILED 이고, 모두에게 묻는 것은 그다음 보낼 때다 (커널 문서 ip-sysctl 의 mcast_resolicit 기본 0).
// 시간은 arp(7) 의 기본값(유효 15 ~ 45초, 첫 확인까지 5초, 확인 사이 1초)에 맞춘 예시다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type NudState = "INCOMPLETE" | "REACHABLE" | "STALE" | "DELAY" | "PROBE" | "FAILED";
export type NudEvent =
  | "answer" // 답이 왔다
  | "progress" // 윗계층이 잘 가고 있다고 알렸다 (TCP 의 ACK)
  | "timeout" // 유효 시간이 조용히 끝났다
  | "send" // 보낼 데이터가 생겼다
  | "no news" // 미룬 5초 동안 소식이 없다
  | "unicast lost" // 알던 MAC 으로 세 번 물었는데 답이 없다
  | "broadcast lost"; // 모두에게 세 번 물었는데 답이 없다

export const NEIGHBOR = { ip: "192.168.0.20", mac: "02:00:00:00:00:0b" };

const TABLE: Partial<Record<NudState, Partial<Record<NudEvent, NudState>>>> = {
  INCOMPLETE: { answer: "REACHABLE", "broadcast lost": "FAILED" },
  REACHABLE: { progress: "REACHABLE", timeout: "STALE" },
  STALE: { send: "DELAY" },
  DELAY: { progress: "REACHABLE", "no news": "PROBE" },
  PROBE: { answer: "REACHABLE", "unicast lost": "FAILED" },
  FAILED: { send: "INCOMPLETE" },
};

export function next(state: NudState, event: NudEvent): NudState {
  const to = TABLE[state]?.[event];
  if (!to) throw new Error(`${state} 에서는 ${event} 가 일어나지 않는다`);
  return to;
}

export interface CacheState {
  nud: NudState;
  event: NudEvent | null;
  /** 장면을 시작한 뒤 흐른 초 */
  seconds: number;
  /** 줄에 MAC 이 적혀 있나 */
  mac: string | null;
}

export function describe(s: CacheState): string {
  return `${NEIGHBOR.ip} ${s.mac ?? "?"} ${s.nud} | after ${s.seconds}s${s.event ? ` | ${s.event}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<CacheState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(start: NudState) {
    const frames: Frame<CacheState>[] = [];
    let s: CacheState = {
      nud: start,
      event: null,
      seconds: 0,
      mac: start === "INCOMPLETE" ? null : NEIGHBOR.mac,
    };
    return {
      frames,
      show: (ko: string, en: string) => frames.push({ state: s, caption: say(ko, en) }),
      on(event: NudEvent, seconds: number, ko: string, en: string) {
        const nud = next(s.nud, event);
        const blank = nud === "FAILED" || nud === "INCOMPLETE";
        s = { nud, event, seconds, mac: blank ? null : NEIGHBOR.mac };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  }

  const alive = story("INCOMPLETE");
  alive.show(
    "방금 모두에게 B 의 MAC 을 물었습니다. 답이 오기 전의 줄이 INCOMPLETE 입니다.",
    "A has just asked everyone for B's MAC. Until the answer comes, the line is INCOMPLETE.",
  );
  alive.on(
    "answer",
    1,
    "답이 오면 REACHABLE 입니다. 15 ~ 45초 가운데 무작위로 고른 동안 믿습니다.",
    "With the answer the line is REACHABLE: trusted for a random time from 15 to 45 seconds.",
  );
  alive.on(
    "progress",
    20,
    "TCP 의 ACK 가 오면 B 가 살아 있다는 뜻이라 유효 시간이 늘어납니다.",
    "A TCP ACK shows that B is alive, so the line stays valid for longer.",
  );
  alive.on(
    "timeout",
    60,
    "조용히 시간이 끝나면 STALE 입니다. 지우지 않고 의심만 합니다.",
    "When the time runs out in silence it turns STALE: kept, but under suspicion.",
  );
  alive.on(
    "send",
    90,
    "B 에게 보낼 것이 생기면 DELAY 입니다. 5초 동안 소식을 기다립니다.",
    "With something to send to B it becomes DELAY, waiting 5 seconds for news.",
  );
  alive.on(
    "no news",
    95,
    "소식이 없으면 PROBE 입니다. 적어 둔 MAC 으로 B 에게 바로 묻습니다.",
    "No news, so PROBE: ask B directly, using the MAC in the line.",
  );
  alive.on(
    "answer",
    96,
    "B 가 답하면 다시 REACHABLE 입니다. 모두를 귀찮게 하지 않았습니다.",
    "B answers and the line is REACHABLE again, without bothering everyone.",
  );

  const gone = story("STALE");
  gone.show(
    "B 의 전원이 꺼졌습니다. A 의 캐시에는 줄이 그대로 남아 있습니다.",
    "B has been switched off, but its line is still in A's cache.",
  );
  gone.on(
    "send",
    10,
    "A 가 B 에게 보내려 합니다. 먼저 5초 동안 소식을 기다립니다.",
    "A wants to send to B. First it waits 5 seconds for news.",
  );
  gone.on(
    "no news",
    15,
    "소식이 없으니 적어 둔 MAC 으로 바로 묻기 시작합니다.",
    "No news comes, so it starts asking the MAC in the line directly.",
  );
  gone.on(
    "unicast lost",
    18,
    "세 번 물어도 답이 없으면 FAILED 입니다. 적어 둔 MAC 은 이제 쓰지 않습니다.",
    "Three questions, no answer: FAILED. The MAC that was noted is no longer used.",
  );
  gone.on(
    "send",
    30,
    "A 가 또 보내려 하면 처음처럼 모두에게 묻습니다. 다시 INCOMPLETE 입니다.",
    "When A has data again, it asks everyone as it did at first: INCOMPLETE once more.",
  );
  gone.on(
    "broadcast lost",
    33,
    "이것도 세 번 답이 없어 FAILED 입니다. B 가 켜져야 답이 옵니다.",
    "Three more without an answer: FAILED. Only B switched on again can answer.",
  );

  return [
    { label: say("B 가 살아 있다", "B is alive"), frames: alive.frames },
    { label: say("B 가 꺼졌다", "B is off"), frames: gone.frames },
  ];
}
