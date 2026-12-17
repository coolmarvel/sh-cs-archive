// 가장 긴 접두사 고르기 (NET-006). 표 전체를 후보로 놓고 맞지 않는 줄, 짧은 줄, 메트릭이 큰 줄을 차례로 뺀다
// (RFC 1812 5.2.4.3절의 Basic Match, Longest Match, Best Metric).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { networkOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export interface Route {
  id: string;
  net: string;
  len: number;
  /** 넘길 곳 */
  hop: "R" | "R2" | "tun0" | "direct" | "wired" | "wireless";
  metric?: number;
}

/** 본문의 표와 같은 줄, 같은 순서 */
export const TABLE: readonly Route[] = [
  { id: "default", net: "0.0.0.0", len: 0, hop: "R" },
  { id: "vpn", net: "10.20.0.0", len: 16, hop: "tun0" },
  { id: "lab", net: "10.20.30.64", len: 26, hop: "R2" },
  { id: "lan", net: "192.168.0.0", len: 24, hop: "direct" },
  { id: "host", net: "203.0.113.9", len: 32, hop: "R2" },
];

/** 유선과 무선이 모두 연결된 노트북. 메트릭은 예시 값 */
export const LAPTOP: readonly Route[] = [
  { id: "wired", net: "0.0.0.0", len: 0, hop: "wired", metric: 100 },
  { id: "wireless", net: "0.0.0.0", len: 0, hop: "wireless", metric: 600 },
  { id: "lan", net: "192.168.0.0", len: 24, hop: "direct" },
];

/** idle 아직 안 봄, match 맞음, miss 안 맞음, lost 맞지만 짐, win 고른 줄 */
export type Status = "idle" | "match" | "miss" | "lost" | "win";

export interface MatchState {
  dst: string;
  rows: readonly (Route & { status: Status })[];
  /** 메트릭을 견주는 단계인가 */
  metrics: boolean;
  /** 오른쪽의 보낼 곳을 짚는 단계인가 */
  hops: boolean;
  /** 패킷이 고른 줄을 따라 나갔나 */
  sent: boolean;
}

export const matches = (r: Route, dst: string) => networkOf(toInt(dst), r.len) === toInt(r.net);

/** 앞에서부터 같은 비트 수 */
export const shared = (r: Route, dst: string) => {
  const diff = (toInt(dst) ^ toInt(r.net)) >>> 0;
  return diff === 0 ? 32 : Math.clz32(diff);
};

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: MatchState): string {
  const name = (r: Route) => `${r.net}/${r.len}${r.metric ? ` metric ${r.metric}` : ""}`;
  const of = (status: Status) => s.rows.filter((r) => r.status === status).map(name);
  const win = s.rows.find((r) => r.status === "win");
  return (
    [`to ${s.dst}`]
      .concat(
        (["idle", "match", "miss", "lost"] as const).flatMap((status) =>
          of(status).length ? [`${status}: ${of(status).join(", ")}`] : [],
        ),
      )
      .join(" | ") +
    (win ? ` | chosen ${name(win)} -> ${win.hop}` : "") +
    (s.metrics && !win ? ` | comparing metrics${s.hops ? ", set per interface" : ""}` : "") +
    (s.hops && !s.metrics ? ` | exits ${s.rows.map((r) => r.hop).join(", ")}` : "") +
    (s.sent ? " | sent" : "")
  );
}

export function scenarios(locale: Locale): Scenario<MatchState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (dst: string, table: readonly Route[]) => {
    const frames: Frame<MatchState>[] = [];
    let s: MatchState = {
      dst,
      rows: table.map((r) => ({ ...r, status: "idle" as const })),
      metrics: false,
      hops: false,
      sent: false,
    };
    const push = (ko: string, en: string, hops = false) => {
      s = { ...s, hops };
      frames.push({ state: s, caption: say(ko, en) });
    };
    /** 조건에 맞는 줄의 상태를 바꾼다 */
    const mark = (status: Status, when: (r: Route & { status: Status }) => boolean) => {
      s = { ...s, rows: s.rows.map((r) => (when(r) ? { ...r, status } : r)) };
    };
    return {
      frames,
      push,
      mark,
      miss: (when: (r: Route) => boolean = () => true) =>
        mark("miss", (r) => r.status === "idle" && !matches(r, dst) && when(r)),
      keep: () => mark("match", (r) => r.status === "idle" && matches(r, dst)),
      best: () => Math.max(...s.rows.filter((r) => r.status === "match").map((r) => r.len)),
      weigh: () => {
        s = { ...s, metrics: true };
      },
      send: () => {
        s = { ...s, sent: true };
      },
    };
  };

  const longer = build("10.20.30.77", TABLE);
  longer.push(
    "10.20.30.77 로 가는 패킷과 표의 다섯 줄입니다. 접두사가 길수록 막대가 깁니다.",
    "A packet for 10.20.30.77 and five rows of a table. The longer the prefix, the longer the bar.",
  );
  longer.push(
    "오른쪽은 보낼 곳입니다. R 과 R2 는 라우터, tun0 은 VPN 터널, 바로는 내 서브넷입니다.",
    "On the right is the exit: routers R and R2, the VPN tunnel tun0, and direct for my own subnet.",
    true,
  );
  longer.miss();
  longer.push(
    "먼저 안 맞는 줄부터 뺍니다. 이 둘은 첫 비트부터 다릅니다.",
    "First drop the rows that do not match. These two differ from the very first bit.",
  );
  longer.keep();
  longer.push(
    "남은 셋은 접두사만큼의 앞 비트가 같아 모두 맞습니다. 어느 줄을 따를까요?",
    "In the other three the prefix bits agree, so they all match. Which one should it follow?",
  );
  longer.mark("lost", (r) => r.len === 0);
  longer.push(
    "기본 경로는 길이가 0 이라 가장 먼저 집니다.",
    "The default route has length 0, so it loses first.",
  );
  longer.mark("lost", (r) => r.status === "match" && r.len < longer.best());
  longer.push(
    "/16 도 /26 보다 짧습니다. 더 넓은 범위를 뭉뚱그린 줄입니다.",
    "The /16 is shorter than the /26 too. It covers a wider range.",
  );
  longer.mark("win", (r) => r.status === "match");
  longer.send();
  longer.push(
    "가장 긴 줄이 가장 자세한 줄입니다. /26 이 이겨 패킷은 라우터 R2 로 갑니다.",
    "The longest row is the most specific one. The /26 wins and the packet goes to router R2.",
  );

  const last = build("203.0.113.20", TABLE);
  last.push(
    "같은 표에 이번에는 203.0.113.20 이 왔습니다.",
    "The same table, and this time 203.0.113.20 arrives.",
  );
  last.miss((r) => r.len < 32);
  last.push(
    "가운데 세 줄은 접두사 안의 비트가 달라 빠집니다.",
    "The three rows in the middle differ inside their prefix, so they drop out.",
  );
  last.miss();
  last.push(
    "/32 는 앞 27비트까지 같지만 28번째가 다릅니다. 하나라도 다르면 탈락입니다.",
    "The /32 agrees for 27 bits and differs at the 28th. One difference is enough to drop it.",
  );
  last.keep();
  last.push(
    "남은 것은 길이 0 인 기본 경로뿐입니다. 견줄 비트가 없어 늘 맞습니다.",
    "Only the default route is left. With length 0 there are no bits to compare, so it always matches.",
  );
  last.mark("win", (r) => r.status === "match");
  last.send();
  last.push(
    "가장 짧아도 혼자 남으면 이깁니다. 라우터 R 에게 맡깁니다.",
    "Even the shortest wins when it stands alone. The packet goes to router R.",
  );

  const tie = build("203.0.113.20", LAPTOP);
  tie.push(
    "유선과 무선이 모두 연결된 노트북이 203.0.113.20 에 보냅니다. 기본 경로가 둘입니다.",
    "A laptop on both cable and Wi-Fi sends to 203.0.113.20. It has two default routes.",
  );
  tie.miss();
  tie.push(
    "셋째 줄은 내 서브넷으로 가는 길입니다. 203.0.113.20 과 맞지 않아 뺍니다.",
    "The third row is for my own subnet. It does not match 203.0.113.20, so it drops out.",
  );
  tie.keep();
  tie.push(
    "남은 둘은 길이가 0 으로 같습니다. 길이로는 정할 수 없습니다.",
    "The two that remain both have length 0. Length cannot decide.",
  );
  tie.weigh();
  tie.push(
    "이때만 메트릭을 봅니다. 길마다 매긴 비용이고, 작은 쪽을 먼저 씁니다.",
    "Only now does the metric matter, the cost given to each road. The smaller one is preferred.",
  );
  tie.push(
    "값은 운영체제가 장치를 보고 매기거나 관리자가 정합니다. 100 과 600 은 예시입니다.",
    "The system sets it by the kind of device, or an administrator does. 100 and 600 are examples.",
    true,
  );
  tie.mark("lost", (r) => r.status === "match" && r.metric! > LAPTOP[0].metric!);
  tie.mark("win", (r) => r.status === "match");
  tie.push("100 이 600 보다 작으니 유선이 이깁니다.", "100 is less than 600, so the cable wins.");
  tie.send();
  tie.push(
    "맞는 줄만 남기고, 가장 긴 줄을 고르고, 길이가 같으면 작은 메트릭을 씁니다.",
    "Keep the rows that match, take the longest, and on a tie take the smaller metric.",
  );
  return [
    { label: say("여럿이 맞으면", "Several match"), frames: longer.frames },
    { label: say("하나만 남으면", "One is left"), frames: last.frames },
    { label: say("길이가 같으면", "Equal lengths"), frames: tie.frames },
  ];
}
