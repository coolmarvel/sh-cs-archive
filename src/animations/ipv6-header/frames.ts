// IPv4 헤더가 IPv6 헤더로 바뀌는 과정 (NET-004). 칸마다 비트 수와 자리를 두고, 빠지는 칸, 남는 칸, 새 칸을 나눈다.
// 칸의 비트를 모두 더하면 IPv4 는 160비트(20바이트), IPv6 는 320비트(40바이트)다 (RFC 791 3.1절, RFC 8200 3절).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Field {
  id: string;
  /** 규격의 이름. 좁은 화면에서 길면 short */
  name: string;
  short?: string;
  bits: number;
}

/** RFC 791 의 그림 차례. 깃발과 조각 위치(3 + 13비트)는 한 칸으로 묶었다 */
export const V4: readonly Field[] = [
  { id: "version", name: "Version", short: "Ver", bits: 4 },
  { id: "ihl", name: "IHL", bits: 4 },
  { id: "class", name: "Type of Service", short: "ToS", bits: 8 },
  { id: "length", name: "Total Length", bits: 16 },
  { id: "id", name: "Identification", bits: 16 },
  { id: "frag", name: "Flags, Fragment Offset", short: "Flags, Offset", bits: 16 },
  { id: "hops", name: "Time to Live", short: "TTL", bits: 8 },
  { id: "next", name: "Protocol", bits: 8 },
  { id: "checksum", name: "Header Checksum", bits: 16 },
  { id: "src", name: "Source Address", bits: 32 },
  { id: "dst", name: "Destination Address", bits: 32 },
];

/** RFC 8200 의 그림 차례. 같은 id 가 이어받은 칸이다 */
export const V6: readonly Field[] = [
  { id: "version", name: "Version", short: "Ver", bits: 4 },
  { id: "class", name: "Traffic Class", short: "Class", bits: 8 },
  { id: "flow", name: "Flow Label", bits: 20 },
  { id: "length", name: "Payload Length", bits: 16 },
  { id: "next", name: "Next Header", bits: 8 },
  { id: "hops", name: "Hop Limit", bits: 8 },
  { id: "src", name: "Source Address", bits: 128 },
  { id: "dst", name: "Destination Address", bits: 128 },
];

export interface Placed extends Field {
  /** 왼쪽 끝 비트(0 ~ 31)와 줄 */
  x: number;
  row: number;
  /** 차지하는 줄 수 */
  rows: number;
}

/** 한 줄 32비트로 차례대로 놓는다 */
export function place(fields: readonly Field[]): Placed[] {
  let at = 0;
  return fields.map((f) => {
    const placed = { ...f, x: at % 32, row: Math.floor(at / 32), rows: Math.max(1, f.bits / 32) };
    at += f.bits;
    return placed;
  });
}

export const bitsOf = (fields: readonly { bits: number }[]) =>
  fields.reduce((sum, f) => sum + f.bits, 0);

export interface SwapState {
  layout: "v4" | "v6-short" | "v6";
  fields: readonly Placed[];
  /** 이번 단계에 떨어지는 칸 */
  falling: readonly Placed[];
  /** 떨어진 칸이 있던 빈자리 */
  holes: readonly Placed[];
  /** 이번 단계에 바뀌거나 새로 온 칸의 id */
  hot: readonly string[];
}

export function describe(s: SwapState): string {
  const falling = s.falling.map((f) => f.name).join(", ");
  return `${s.layout}: ${s.fields.map((f) => f.name).join(", ")} | ${bitsOf(s.fields) / 8} bytes${falling ? ` | dropped ${falling}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<SwapState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<SwapState>[] = [];
  let fields: readonly Placed[] = place(V4);
  let holes: readonly Placed[] = [];
  const push = (change: Partial<SwapState>, ko: string, en: string) =>
    frames.push({
      state: { layout: "v4", fields, falling: [], holes, hot: [], ...change },
      caption: say(ko, en),
    });
  const drop = (ids: readonly string[], ko: string, en: string) => {
    const falling = fields.filter((f) => ids.includes(f.id));
    fields = fields.filter((f) => !ids.includes(f.id));
    holes = [...holes, ...falling];
    push({ falling }, ko, en);
  };

  push(
    {},
    "옵션 없는 IPv4 헤더입니다. 한 줄이 32비트, 다섯 줄이라 20바이트입니다.",
    "An IPv4 header without options. A row is 32 bits, so five rows are 20 bytes.",
  );
  drop(
    ["ihl"],
    "헤더 길이 칸 IHL 이 빠집니다. IPv6 의 기본 헤더는 길이가 늘 같습니다.",
    "The header length, IHL, goes. The basic IPv6 header is always the same size.",
  );
  drop(
    ["id", "frag"],
    "조각에 쓰던 둘째 줄이 모두 빠집니다. 필요할 때만 따로 붙습니다.",
    "The second row, used for fragments, goes too. It is attached separately, only when needed.",
  );
  drop(
    ["checksum"],
    "체크섬도 빠집니다. 라우터가 다시 계산할 것이 없어집니다.",
    "The checksum goes as well, so routers have nothing to recompute.",
  );
  // 남은 칸이 옛 이름 그대로 IPv6 의 자리로 간다. 주소는 아직 한 줄이고 Flow Label 자리는 비어 있다
  const before = new Map(V4.map((f) => [f.id, f]));
  const short = place(V6.map((f) => (f.bits === 128 ? { ...f, bits: 32 } : f)));
  holes = short.filter((f) => f.id === "flow");
  fields = short
    .filter((f) => f.id !== "flow")
    .map((f) => ({ ...f, name: before.get(f.id)!.name, short: before.get(f.id)!.short }));
  push(
    { layout: "v6-short", hot: ["version"] },
    "남은 칸이 새 자리로 갑니다. 맨 앞 Version 의 값은 4 에서 6 이 됩니다.",
    "What is left moves to its new place. The value in Version goes from 4 to 6.",
  );
  /** 칸 하나가 새 이름을 단다 */
  const rename = (id: string, ko: string, en: string) => {
    const to = short.find((f) => f.id === id)!;
    fields = fields.map((f) => (f.id === id ? to : f));
    push({ layout: "v6-short", hot: [id] }, ko, en);
  };
  rename(
    "class",
    "Type of Service 는 Traffic Class 가 됩니다. 하는 일은 같습니다.",
    "Type of Service becomes Traffic Class. It does the same job.",
  );
  rename(
    "length",
    "Total Length 는 Payload Length 가 됩니다. 이제 이 헤더는 빼고 셉니다.",
    "Total Length becomes Payload Length. It no longer counts this header.",
  );
  rename(
    "next",
    "Protocol 은 Next Header 가 됩니다. 바로 뒤에 오는 헤더의 번호입니다.",
    "Protocol becomes Next Header: the number of the header right after this one.",
  );
  rename(
    "hops",
    "TTL 은 Hop Limit 이 됩니다. 이름도 시간이 아니라 홉 수입니다.",
    "TTL becomes Hop Limit. The name now says hops, not time.",
  );
  fields = short;
  holes = [];
  push(
    { layout: "v6-short", hot: ["flow"] },
    "새 칸은 Flow Label 하나, 한 흐름의 패킷에 붙이는 표시입니다.",
    "Only one field is new: the Flow Label, a mark on the packets of one flow.",
  );
  fields = place(V6);
  push(
    { layout: "v6", hot: ["src", "dst"] },
    "출발지와 도착지 주소는 32비트에서 128비트로 네 배씩 길어집니다.",
    "The source and destination addresses each grow four times longer, from 32 to 128 bits.",
  );
  push(
    { layout: "v6" },
    "완성된 IPv6 헤더는 여덟 칸, 40바이트입니다. 그중 32바이트가 주소입니다.",
    "The finished IPv6 header has eight fields and 40 bytes. 32 of them are addresses.",
  );
  return [{ label: say("IPv4 에서 IPv6 로", "From IPv4 to IPv6"), frames }];
}
