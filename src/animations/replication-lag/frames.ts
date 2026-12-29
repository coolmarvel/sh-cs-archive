// 로그가 지나는 네 위치: 보냄, 씀, 내림, 다시 함. 어디서 밀리느냐에 따라 벌어지는 자리가 다르다 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { BYTES, START } from "@/animations/streaming-replication/pair";

/** 확정 하나가 차지하는 바이트: 고친 기록 하나와 확정 기록 하나 */
export const STEP = BYTES.change + BYTES.commit;
export const PLACES = ["sent", "write", "flush", "replay"] as const;
export type Place = (typeof PLACES)[number];
/** 확정할 때마다 A 가 받는 값. 맨 앞이 시작 값이다 */
export const VALUES = [100, 70, 50, 20] as const;

export interface LagState {
  /** 주 서버에서 확정한 수 */
  end: number;
  /** 위치마다 몇 번째 확정까지 갔나 */
  at: Record<Place, number>;
  /** 이번 단계에 움직인 위치 */
  moved: readonly Place[];
  /** 막힌 곳 */
  blocked: "network" | "replay" | null;
  /** 주 서버가 꺼졌나 */
  down: boolean;
}
export const positionOf = (n: number) => START + n * STEP;
/** 대기 서버가 다시 하지 못한 바이트 */
export const behind = (s: LagState) => (s.end - s.at.replay) * STEP;

export function scenarios(locale: Locale): Scenario<LagState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: LagState[], captions: string[]): Scenario<LagState> => ({
    label,
    frames: captions.map((caption, i): Frame<LagState> => ({ state: states[i], caption })),
  });
  const all = (n: number): Record<Place, number> => ({ sent: n, write: n, flush: n, replay: n });
  const still = (n: number): LagState => ({
    end: n,
    at: all(n),
    moved: [],
    blocked: null,
    down: false,
  });

  const one = still(0);
  const walk: LagState[] = [one, { ...one, end: 1 }];
  const at = all(0);
  for (const place of PLACES) {
    at[place] = 1;
    walk.push({ ...one, end: 1, at: { ...at }, moved: [place] });
  }

  const stuck = { ...still(1), blocked: "replay" as const };
  const ahead = (n: number): Record<Place, number> => ({ ...all(n), replay: 1 });
  const replay: LagState[] = [
    still(1),
    stuck,
    { ...stuck, end: 2, at: ahead(2), moved: ["sent", "write", "flush"] },
    { ...stuck, end: 3, at: ahead(3), moved: ["sent", "write", "flush"] },
    { ...still(3), moved: ["replay"] },
  ];

  const cut = { ...still(1), blocked: "network" as const };
  const only = (n: number): Record<Place, number> => ({ ...all(1), sent: n });
  const network: LagState[] = [
    still(1),
    cut,
    { ...cut, end: 2, at: only(2), moved: ["sent"] },
    { ...cut, end: 3, at: only(3), moved: ["sent"] },
    { ...cut, end: 3, at: only(3), down: true },
  ];

  return [
    make(ko ? "네 위치" : "Four positions", walk, [
      ko
        ? "로그의 끝도, 네 위치도 모두 1000입니다. 뒤처진 것이 없습니다."
        : "The log ends at 1000, and all four positions are at 1000. Nothing is behind.",
      ko
        ? "주 서버에서 A 를 70으로 고치고 확정했습니다. 로그의 끝이 1112가 되었습니다."
        : "On the primary, A is changed to 70 and committed. The log now ends at 1112.",
      ko
        ? "주 서버가 1112까지 보냈습니다. 대기 서버에 닿았는지는 아직 모릅니다."
        : "The primary has sent everything up to 1112. It cannot tell yet whether it arrived.",
      ko
        ? "대기 서버가 받아서 썼다고 알려 옵니다. 운영체제에 넘긴 것이고, 디스크는 아직입니다."
        : "The standby reports that it has written it: handed to its operating system, not yet on disk.",
      ko
        ? "디스크에 내렸다고 알려 옵니다. 이제 대기 서버가 꺼졌다 켜져도 이 기록은 남습니다."
        : "It reports a flush. These records now survive even if the standby goes down.",
      ko
        ? "다시 했다고 알려 옵니다. 이제야 대기 서버에서 읽어도 70이 나옵니다."
        : "It reports the replay. Only now does a read on the standby get 70.",
    ]),
    make(ko ? "다시 하기가 밀릴 때" : "Replay falls behind", replay, [
      ko
        ? "모두 1112에 있습니다. 대기 서버에서 읽으면 70입니다."
        : "Everything is at 1112. A read on the standby gets 70.",
      ko
        ? "대기 서버에서 다시 하기만 멈췄습니다. 받는 일은 계속합니다."
        : "On the standby, only the replay has stopped. It still receives the log.",
      ko
        ? "A 를 50으로 고쳐 확정했습니다. 앞의 세 위치는 1224로 가고, 다시 함만 남습니다."
        : "A is changed to 50 and committed. Three positions move to 1224. The replay stays.",
      ko
        ? "20으로 또 고칩니다. 224바이트 뒤처졌지만, 로그는 대기 서버의 디스크에 다 있습니다."
        : "A becomes 20. The standby is 224 bytes behind, but the whole log is on its disk.",
      ko
        ? "다시 하기가 풀리자 받아 둔 기록을 차례로 다시 합니다. 읽으면 20입니다."
        : "The replay goes on, and it works through the records it has. A read gets 20.",
    ]),
    make(ko ? "길이 막힐 때" : "The network is stuck", network, [
      ko ? "이번에도 모두 1112에서 시작합니다." : "Again, everything starts out at 1112.",
      ko
        ? "두 서버 사이의 길이 막혔습니다. 주 서버는 아직 모릅니다."
        : "The network between the two is stuck. The primary does not know it yet.",
      ko
        ? "50으로 고쳐 확정합니다. 보냈다고는 했지만, 대기 서버의 위치는 하나도 움직이지 않습니다."
        : "A becomes 50, committed. It counts as sent, but no position on the standby moves.",
      ko
        ? "20으로 또 확정합니다. 224바이트가 주 서버와 길 위에만 있습니다."
        : "A becomes 20, committed. Those 224 bytes exist only on the primary and in the network.",
      ko
        ? "이때 주 서버를 잃으면 뒤의 두 확정은 대기 서버에 없습니다. 읽으면 70입니다."
        : "If the primary is lost now, the last two commits are not on the standby. A read gets 70.",
    ]),
  ];
}

export function describe(s: LagState): string {
  const names = { sent: "보냄", write: "씀", flush: "내림", replay: "다시 함" };
  const places = PLACES.map((p) => `${names[p]} ${positionOf(s.at[p])}`).join(", ");
  const why = { network: "길이 막힘", replay: "다시 하기가 멈춤" };
  return [
    `로그의 끝 ${positionOf(s.end)}`,
    places,
    `읽으면 ${VALUES[s.at.replay]}`,
    s.blocked ? why[s.blocked] : null,
    s.down ? "주 서버 꺼짐" : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
