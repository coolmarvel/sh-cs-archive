// TCP 헤더 (NET-003): UDP 헤더 네 칸에서 시작해 TCP 의 칸이 하나씩 들어온다. 줄 하나가 4바이트다(RFC 9293 그림 1).
// 칸마다 바이트 수를 적어 두고 크기는 더해서 낸다: 8 -> 20. 자바로 치면 필드 목록을 돌며 sum 하는 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type FieldId =
  "src" | "dst" | "length" | "checksum" | "seq" | "ack" | "offset" | "flags" | "window" | "urgent";
/** 줄(0부터), 그 줄에서 시작하는 바이트, 폭(바이트) */
export interface Cell {
  id: FieldId;
  row: number;
  col: number;
  bytes: number;
}

export const UDP: readonly Cell[] = [
  { id: "src", row: 0, col: 0, bytes: 2 },
  { id: "dst", row: 0, col: 2, bytes: 2 },
  { id: "length", row: 1, col: 0, bytes: 2 },
  { id: "checksum", row: 1, col: 2, bytes: 2 },
];
/** 헤더 길이 칸은 4비트이고 나머지 4비트는 예약이라 함께 1바이트로 센다 */
export const TCP: readonly Cell[] = [
  { id: "src", row: 0, col: 0, bytes: 2 },
  { id: "dst", row: 0, col: 2, bytes: 2 },
  { id: "seq", row: 1, col: 0, bytes: 4 },
  { id: "ack", row: 2, col: 0, bytes: 4 },
  { id: "offset", row: 3, col: 0, bytes: 1 },
  { id: "flags", row: 3, col: 1, bytes: 1 },
  { id: "window", row: 3, col: 2, bytes: 2 },
  { id: "checksum", row: 4, col: 0, bytes: 2 },
  { id: "urgent", row: 4, col: 2, bytes: 2 },
];

export const size = (cells: readonly Cell[]) => cells.reduce((sum, c) => sum + c.bytes, 0);
/** UDP 헤더에도 있던 칸 */
export const isShared = (id: FieldId) => UDP.some((c) => c.id === id);

export interface TcpHeaderState {
  cells: readonly Cell[];
  /** 지금 설명하는 칸 */
  hero: FieldId | null;
  /** 이전 칸과 새 칸을 색으로 가른다 */
  compare: boolean;
}

export function describe(s: TcpHeaderState): string {
  return [
    `${size(s.cells)} bytes: ${s.cells.map((c) => c.id).join(", ")}`,
    ...(s.hero ? [`now ${s.hero}`] : []),
    ...(s.compare
      ? [`new fields ${size(s.cells.filter((c) => !isShared(c.id)))} bytes, length field gone`]
      : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TcpHeaderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<TcpHeaderState>[] = [];
  const have = new Set<FieldId>(TCP.filter((c) => isShared(c.id)).map((c) => c.id));
  const push = (state: TcpHeaderState, ko: string, en: string) =>
    frames.push({ state, caption: say(ko, en) });
  const add = (id: FieldId, ko: string, en: string) => {
    have.add(id);
    push({ cells: TCP.filter((c) => have.has(c.id)), hero: id, compare: false }, ko, en);
  };
  push(
    { cells: UDP, hero: null, compare: false },
    "UDP 헤더에서 시작합니다. 프로그램을 찾는 포트 둘, 길이, 오류 검사용 체크섬입니다.",
    "We start from the UDP header: two ports for the programs, a length and an error check.",
  );
  push(
    { cells: TCP.filter((c) => have.has(c.id)), hero: null, compare: false },
    "길이는 빠지고 포트와 체크섬, 6바이트만 남습니다. 점선은 TCP 가 채울 자리입니다.",
    "The length goes; ports and checksum, 6 bytes, stay. Dashed places are for TCP to fill.",
  );
  add(
    "seq",
    "순서 번호는 조각의 첫 바이트가 몇 번째인지입니다. 섞여 와도 1, 2, 3으로 맞춥니다.",
    "The sequence number is the place of a piece's first byte. Mixed pieces line up as 1, 2, 3.",
  );
  add(
    "ack",
    "확인 번호는 다음에 받고 싶은 바이트입니다. 1번부터 3번까지 받았다면 4입니다.",
    "The acknowledgment number is the byte wanted next: with bytes 1 to 3 here, it is 4.",
  );
  add(
    "flags",
    "깃발은 여덟이고 모두 한 비트씩입니다. SYN 은 열고, ACK 는 확인하고, FIN 은 닫습니다.",
    "There are eight flags, one bit each. Of these, SYN opens, ACK confirms and FIN closes.",
  );
  add(
    "window",
    "창은 이 헤더를 보낸 쪽이 더 받을 수 있는 바이트 수입니다. 막대는 그 예시입니다.",
    "The window is how many more bytes the side sending this header can take, as in the bar.",
  );
  add(
    "offset",
    "앞 4비트가 헤더 길이, 뒤 4비트는 예약입니다. 4바이트 줄이 다섯입니다.",
    "The first 4 bits count 4-byte rows of header, 5 without options. The other 4 bits are reserved.",
  );
  add(
    "urgent",
    "빨간 칸은 급한 데이터, 회색은 보통 데이터입니다. 긴급 포인터가 그 경계를 가리킵니다.",
    "Red blocks are urgent data, grey ones ordinary. The urgent pointer marks where urgent ends.",
  );
  push(
    { cells: TCP, hero: null, compare: true },
    "파란 6바이트는 UDP 에도 있던 칸, 보라색 14바이트는 TCP 가 더한 칸. 모두 20바이트입니다.",
    "The 6 blue bytes are in UDP too. TCP adds the 14 violet ones: 20 bytes in all.",
  );
  return [{ label: say("헤더 쌓기", "Build the header"), frames }];
}
