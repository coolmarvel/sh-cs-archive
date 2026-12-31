// IPv4 헤더 읽기 (NET-004). 첫 장면: 실제 20바이트가 한 줄에 네 개씩 벽으로 쌓이고, 읽는 벽돌만 빠져나와 값이 된다.
// 둘째 장면: 길이 칸 둘(IHL, Total Length)이 저마다 어디까지 세는지 본다.
import type { Scenario } from "@/components/stage/scenario";
import { hex, hexOf } from "@/lib/bytes";
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { HELLO, headerBytes, headerChecksum } from "./model";

export const BYTES = headerBytes(HELLO, headerChecksum(HELLO));

export interface Value {
  /** 읽어 낸 값 */
  value: string;
  name: Localized;
}

export interface WallState {
  view: "wall";
  /** line 은 한 줄로 온 모습, wall 은 네 개씩 쌓은 모습 */
  shape: "line" | "wall";
  /** 벽에서 빼낸 바이트의 자리 (0 ~ 19) */
  out: readonly number[];
  /** 이미 읽고 제자리에 돌아간 바이트 */
  read: readonly number[];
  values: readonly Value[];
}

export interface LengthState {
  view: "length";
  /** 4바이트짜리 헤더 조각의 수. 이것이 IHL 이다 */
  ihl: number;
  /** 헤더와 데이터 전체의 바이트 수 */
  total: number;
  show: "none" | "header" | "start" | "total" | "option" | "both";
}

export type HeaderState = WallState | LengthState;

export function describe(s: HeaderState): string {
  if (s.view === "length")
    return `IHL ${s.ihl} = ${s.ihl * 4} bytes, total ${s.total} bytes | data starts at ${s.ihl * 4} | ${s.show}`;
  const bytes = s.out.map((i) => hex(BYTES[i])).join(" ");
  const values = s.values.map((v) => `${v.name.en} ${v.value}`).join(", ");
  return `${s.shape} of 20 bytes | ${bytes ? `${bytes} -> ${values}` : `${s.read.length} read`}`;
}

/** from 부터 n 개 */
const range = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i);
const address = (from: number) => BYTES.slice(from, from + 4).join(".");
const uint16 = (from: number) => (BYTES[from] << 8) | BYTES[from + 1];

export function scenarios(locale: Locale): Scenario<HeaderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<HeaderState>[] = [];
  let read: number[] = [];
  const step = (out: number[], values: Value[], ko: string, en: string) => {
    frames.push({
      state: { view: "wall", shape: "wall", out, read, values },
      caption: say(ko, en),
    });
    read = [...read, ...out];
  };

  frames.push({
    state: { view: "wall", shape: "line", out: [], read: [], values: [] },
    caption: say(
      "A 가 B 에게 HELLO 를 보낼 때의 IPv4 헤더입니다. 상자 하나가 1바이트입니다.",
      "The IPv4 header when A sends HELLO to B. One box is one byte, in hexadecimal.",
    ),
  });
  step(
    [],
    [],
    "네 개씩 쌓으면 다섯 줄입니다. 규격의 그림도 한 줄이 4바이트입니다.",
    "Stack them four to a row and you get five rows, just like the figure in the standard.",
  );
  step(
    [0],
    [
      { value: String(BYTES[0] >> 4), name: { ko: "버전", en: "Version" } },
      { value: String(BYTES[0] & 0x0f), name: { ko: "IHL, 헤더 길이", en: "IHL, header length" } },
    ],
    "첫 바이트 45 에는 칸이 둘입니다. 버전 4 와, 헤더 길이를 적는 IHL 5 입니다.",
    "The first byte, 45, holds two fields: version 4, and the IHL, the header length, 5.",
  );
  step(
    [1],
    [{ value: String(BYTES[1]), name: { ko: "Type of Service", en: "Type of Service" } }],
    "다음 00 은 서비스 품질을 적는 칸입니다. 따로 바라는 것이 없어 0 입니다.",
    "Next, 00 is for the quality of service. This packet asks for nothing special, so it is 0.",
  );
  step(
    range(2, 2),
    [{ value: String(uint16(2)), name: { ko: "전체 길이", en: "Total Length" } }],
    "002D 를 이어 읽으면 45 입니다. 헤더와 데이터를 합친 전체 길이입니다.",
    "002D read as one number is 45: the length of the whole packet, header and data.",
  );
  step(
    range(4, 2),
    [{ value: String(uint16(4)), name: { ko: "Identification", en: "Identification" } }],
    "둘째 줄은 조각용입니다. 앞의 0001 은 보낸 쪽이 붙인 패킷 번호, 1 입니다.",
    "The second row is for fragments. First 0001, the number the sender gave this packet: 1.",
  );
  step(
    range(6, 2),
    [
      { value: "DF", name: { ko: "조각 내지 마라", en: "Don't Fragment" } },
      {
        value: String(uint16(6) & 0x1fff),
        name: { ko: "조각의 위치", en: "Fragment Offset" },
      },
    ],
    "4000 에서 깃발은 DF 만 켜져 있습니다. 조각이 아니라서 위치는 0 입니다.",
    "In 4000 only the DF flag is on. This packet is not a fragment, so the offset is 0.",
  );
  step(
    [8],
    [{ value: String(BYTES[8]), name: { ko: "TTL, 남은 수명", en: "TTL, remaining life" } }],
    "셋째 줄의 40 은 64, 곧 TTL 입니다. 라우터를 지날 때마다 줄어듭니다.",
    "The third row starts with 40, which is 64: the TTL. Every router lowers it.",
  );
  step(
    [9],
    [{ value: String(BYTES[9]), name: { ko: "Protocol, TCP", en: "Protocol, TCP" } }],
    "그 옆 06 은 데이터 칸에 든 것의 번호입니다. 6 은 TCP 입니다.",
    "Next to it, 06 is the number of what the data part holds. 6 means TCP.",
  );
  step(
    range(10, 2),
    [{ value: `0x${hexOf(uint16(10), 4)}`, name: { ko: "헤더 체크섬", en: "Header Checksum" } }],
    "3CAB 는 헤더 체크섬입니다. 헤더가 망가졌는지 확인하는 값입니다.",
    "3CAB is the header checksum. It tells whether the header was damaged.",
  );
  step(
    range(12, 4),
    [{ value: address(12), name: { ko: "출발지 주소", en: "Source Address" } }],
    "넷째 줄은 보낸 곳 A 입니다. C0 은 192, 바이트 하나가 숫자 하나입니다.",
    "The fourth row is the sender, A. C0 is 192: one byte is one number of the address.",
  );
  step(
    range(16, 4),
    [{ value: address(16), name: { ko: "도착지 주소", en: "Destination Address" } }],
    "마지막 줄은 받을 곳 B 입니다. 라우터는 이 주소로 길을 고릅니다.",
    "The last row is the destination, B. Routers choose the path by this address.",
  );
  step(
    [],
    [],
    "20바이트를 다 읽었습니다. 어느 IPv4 헤더든 이 칸들이 같은 자리에 있습니다.",
    "All 20 bytes are read. Every IPv4 header has these fields in these same places.",
  );

  const lengths: Frame<HeaderState>[] = [];
  const measure = (
    ihl: number,
    show: LengthState["show"],
    ko: string,
    en: string,
    total = HELLO.totalLength + (ihl - 5) * 4,
  ) => lengths.push({ state: { view: "length", ihl, total, show }, caption: say(ko, en) });
  measure(
    5,
    "none",
    "같은 패킷을 길게 폈습니다. IP 헤더, TCP 헤더 20바이트, HELLO 다섯 글자입니다.",
    "The same packet laid out: the IP header, a TCP header of 20 bytes, and HELLO, 5 letters.",
  );
  measure(
    5,
    "header",
    "IHL 은 4바이트짜리를 셉니다. 다섯 개이니 20바이트입니다.",
    "IHL counts pieces of 4 bytes. Five of them make 20 bytes.",
  );
  measure(
    5,
    "start",
    "맨 앞에서 20바이트를 건너뛴 곳이 TCP 의 시작입니다.",
    "Skip 20 bytes from the front, and you are where TCP begins.",
  );
  measure(
    5,
    "total",
    "전체 길이는 1바이트씩 모두 셉니다. 20 + 20 + 5 = 45 입니다.",
    "Total Length counts single bytes, all of them: 20 + 20 + 5 = 45.",
  );
  measure(
    6,
    "option",
    "보라색 옵션 4바이트가 끼면 IHL 은 6 입니다. TCP 는 24바이트 뒤에서 시작합니다.",
    "With the violet option, 4 bytes, the IHL becomes 6, and TCP now starts after 24 bytes.",
  );
  measure(
    6,
    "total",
    "전체 길이도 늘어난 옵션만큼 커집니다. 45 + 4 = 49 입니다.",
    "Total Length grows by the same option: 45 + 4 = 49.",
  );
  measure(
    6,
    "both",
    "IHL 은 TCP 가 시작하는 곳을, 전체 길이는 패킷이 끝나는 곳을 알려 줍니다.",
    "The IHL tells where TCP begins, and Total Length tells where the packet ends.",
  );
  return [
    { label: say("다섯 줄 읽기", "Read five rows"), frames },
    { label: say("길이 둘", "Two lengths"), frames: lengths },
  ];
}
