// 남의 주소를 알리면 (NET-020, RFC 6811 2, RFC 9319 3): 같은 주소면 가까운 쪽이, 더 자세한 주소면 모두가 속는다. 확인표(ROA)는 끝 번호와 길이를 본다.
// 누가 속는지는 FRR 10.3 의 BGP 와 RPKI 로 잰 다섯 네트워크와 같다.
import { shortest, type Asn, type Path } from "../path-vector/frames";
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const OWNER = 64504;
export const LIAR = 64505;
/** 표를 보여 주는 세 네트워크 */
export const WATCHED = [64501, 64502, 64503] as const;
export type Watched = (typeof WATCHED)[number];
export type Bits = 24 | 25;

/** 서명된 확인표 한 장: 203.0.113.0/24 는 64504 가 알리고, 가장 길어도 /24 까지다 */
export const ROA = { bits: 24, longest: 24, origin: OWNER } as const;

/** 확인표와 견준 결과. 마지막 번호가 처음 알린 쪽이다 */
export function verdict(bits: Bits, path: Path): "valid" | "invalid" {
  return path[path.length - 1] === ROA.origin && bits <= ROA.longest ? "valid" : "invalid";
}

/** 네트워크마다 들은 길. 앞의 것이 먼저 들은 것이다 */
export type Heard = Readonly<Record<Watched, Readonly<Record<Bits, readonly Path[]>>>>;

export const START: Heard = {
  64501: { 24: [[64502, OWNER]], 25: [] },
  64502: { 24: [[OWNER]], 25: [] },
  64503: { 24: [[64501, 64502, OWNER]], 25: [] },
};

/** 그 주소로 가는 길 가운데 쓰는 것: 번호가 적은 길, 같으면 먼저 들은 길 */
export const used = (heard: Heard, at: Watched, bits: Bits) => shortest(heard[at][bits]);

/** 203.0.113.1 로 가는 패킷이 지나는 네트워크들. 더 자세한 줄이 먼저다 */
export function journey(heard: Heard, from: Watched): Asn[] {
  const way: Asn[] = [from];
  for (let at: Asn = from; at !== OWNER && at !== LIAR;) {
    const path: Path | undefined = used(heard, at, 25) ?? used(heard, at, 24);
    if (!path) break;
    at = path[0];
    way.push(at);
  }
  return way;
}

export const fooled = (heard: Heard, at: Watched) => journey(heard, at).includes(LIAR);

export interface News {
  to: Watched;
  bits: Bits;
  path: Path;
  refused?: boolean;
}

export interface HijackState {
  heard: Heard;
  /** 64505 가 보내는 거짓 소식 */
  news: readonly News[];
  /** 표에서 눈여겨볼 줄 */
  look: readonly Watched[];
  packets: readonly (readonly Asn[])[];
  /** /25 칸을 함께 보인다 */
  half: boolean;
  /** 확인표를 갖고 있다 */
  roa: boolean;
}

export function describe(s: HijackState): string {
  return [
    ...WATCHED.map((n) => {
      const rows = ([24, 25] as const).flatMap((b) => {
        const path = used(s.heard, n, b);
        return path ? [`/${b} ${path.join(" ")}`] : [];
      });
      return `${n}: ${rows.join(", ")}${fooled(s.heard, n) ? " (fooled)" : ""}`;
    }),
    ...s.news.map(
      (m) => `news to ${m.to}: /${m.bits} ${m.path.join(" ")}${m.refused ? " refused" : ""}`,
    ),
    ...s.packets.map((p) => `packet ${p.join(" ")}`),
    s.look.length ? `look ${s.look.join(" ")}` : "",
    s.roa ? "signed table" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<HijackState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const reel = (fixed: Partial<HijackState>) => {
    const frames: Frame<HijackState>[] = [];
    let heard = START;
    return {
      frames,
      /** 거짓 길이 이웃에게, 그리고 그 이웃에게서 들은 나에게까지 퍼진다 */
      spread: (bits: Bits, path: Path) => {
        const add = (at: Watched, p: Path) => {
          heard = { ...heard, [at]: { ...heard[at], [bits]: [...heard[at][bits], p] } };
        };
        add(64503, path);
        add(64502, path);
        for (const n of [64502, 64503] as const)
          if (used(heard, n, bits) === path) add(64501, [n, ...path]);
      },
      show: (change: Partial<HijackState>, ko: string, en: string) =>
        frames.push({
          state: {
            heard,
            news: [],
            look: [],
            packets: [],
            half: false,
            roa: false,
            ...fixed,
            ...change,
          },
          caption: say(ko, en),
        }),
      send: (...from: Watched[]) => ({ packets: from.map((n) => journey(heard, n)) }),
    };
  };
  const both = (bits: Bits, path: Path, refused = false): News[] =>
    ([64502, 64503] as const).map((to) => ({ to, bits, path, refused }));

  const same = reel({});
  same.show(
    {},
    "203.0.113.0/24 의 주인은 64504 입니다. 세 네트워크가 모두 주인 쪽으로 보냅니다.",
    "64504 owns 203.0.113.0/24. All three networks send toward the owner.",
  );
  same.show(
    { news: both(24, [LIAR]) },
    "64505 가 같은 주소를 제 것이라고 알립니다. 듣는 쪽은 거짓인지 알 길이 없습니다.",
    "64505 announces the same block as its own. The listeners cannot tell that it is false.",
  );
  same.spread(24, [LIAR]);
  same.show(
    { look: [64503] },
    "64503 은 속습니다. 원래 길은 번호가 셋인데 거짓 길은 하나뿐입니다.",
    "64503 is fooled. The true path has three numbers and the false one only one.",
  );
  same.show(
    { look: [64501, 64502] },
    "64502 와 나는 두 길의 번호 수가 같습니다. FRR 은 비기면 쓰던 길을 그대로 둡니다.",
    "For 64502 and me the counts are equal. In a tie, FRR keeps the path already in use.",
  );
  same.show(
    same.send(64501, 64503),
    "가까운 쪽만 속았습니다. 64503 의 패킷은 64505 로, 내 패킷은 주인에게 갑니다.",
    "Only the nearer side is fooled. Packets of 64503 go to 64505, and mine reach the owner.",
  );

  const half = reel({ half: true });
  half.show(
    {},
    "다시 처음입니다. 표에는 /24 로 가는 길만 있습니다.",
    "Back to the start. The tables hold only the way to the /24.",
  );
  half.show(
    { news: both(25, [LIAR]) },
    "64505 가 이번에는 앞쪽 절반인 203.0.113.0/25 를 제 것이라고 알립니다.",
    "This time 64505 announces only the first half, 203.0.113.0/25, as its own.",
  );
  half.spread(25, [LIAR]);
  half.show(
    { look: [...WATCHED] },
    "/24 와는 다른 주소라 견주지 않습니다. 세 네트워크의 표에 새 줄로 들어갑니다.",
    "It is a different block from the /24, so nothing is compared. It enters as a new row.",
  );
  half.show(
    { look: [64502] },
    "패킷을 보낼 때는 더 자세한 줄이 이깁니다. 주인과 바로 붙은 64502 마저 속습니다.",
    "When sending, the more specific row wins. Even 64502, right next to the owner, is fooled.",
  );
  half.show(
    half.send(64501, 64503),
    "203.0.113.1 로 가는 패킷이 어디서 떠나든 64505 로 갑니다. 하나도 주인에게 닿지 않습니다.",
    "Packets for 203.0.113.1 now end at 64505 wherever they start. None reaches the owner.",
  );

  const check = reel({ roa: true });
  check.show(
    {},
    "주소의 주인이 서명한 확인표를 미리 받아 둡니다. 주인의 번호와 가장 긴 길이가 있습니다.",
    "The networks now hold a table signed by the owner: its number and the longest length.",
  );
  check.show(
    { news: both(25, [LIAR]) },
    "64505 가 다시 /25 를 알립니다. 받은 쪽은 표에 넣기 전에 확인표와 견줍니다.",
    "64505 announces the /25 again. The receivers check it against the signed table first.",
  );
  check.show(
    { news: both(25, [LIAR], verdict(25, [LIAR]) === "invalid") },
    "끝 번호가 64504 가 아니고 길이도 /24 를 넘습니다. 어긋난 소식이니 버립니다.",
    "The last number is not 64504, and the length is over /24. It does not match, so it is dropped.",
  );
  const forged: Path = [LIAR, OWNER];
  check.show(
    { news: both(24, forged, verdict(24, forged) === "invalid") },
    "이번에는 번호를 지어냅니다. 주소는 /24 그대로 두고 끝에 64504 를 붙입니다.",
    "Next it forges the numbers: the /24 as it is, with 64504 added at the end.",
  );
  check.spread(24, forged);
  check.show(
    { look: [64503] },
    "끝 번호와 길이가 맞아 통과합니다. 64503 은 셋보다 짧은 이 길을 고릅니다.",
    "Last number and length match, so it passes. 64503 picks it, as two is fewer than three.",
  );
  check.show(
    check.send(64501, 64503),
    "확인표로는 앞쪽 번호가 참인지 알 수 없습니다. 그래도 /25 로 모두를 속이는 길은 막았습니다.",
    "The table cannot tell if the numbers in front are true. Still, fooling everyone is now blocked.",
  );

  return [
    { label: say("같은 주소", "Same block"), frames: same.frames },
    { label: say("더 자세한 주소", "More specific"), frames: half.frames },
    { label: say("확인표로 막기", "Signed table"), frames: check.frames },
  ];
}
