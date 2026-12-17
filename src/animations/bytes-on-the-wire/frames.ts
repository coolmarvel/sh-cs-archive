// 글자에서 바이트, 비트로 (NET-002 의 6계층). 바이트 값은 TextEncoder 로 실제로 바꿔 얻고, 되읽기도 실제로 한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const utf8 = (text: string): number[] => [...new TextEncoder().encode(text)];
export const hex = (byte: number) => byte.toString(16).toUpperCase().padStart(2, "0");
export const bits = (byte: number) => byte.toString(2).padStart(8, "0");

/**
 * windows-1252 로 읽기: 바이트 하나가 글자 하나다. 0xA0 위는 유니코드와 값이 같고, 0x80 은 유로 기호다
 * (유니코드 컨소시엄의 CP1252.TXT). 이 장면에 나오는 바이트만 다룬다
 */
export const cp1252 = (byte: number) => (byte === 0x80 ? "€" : String.fromCharCode(byte));

export interface Cell {
  id: string;
  label: string;
  /** 바이트 아래에 작게 적는 원래 글자 */
  sub?: string;
}

export interface BytesState {
  cells: readonly Cell[];
  /** 칸에 든 것: text 보낼 글자, bytes 바이트, back 되읽은 글자, broken 잘못 읽은 글자 */
  look: "text" | "bytes" | "back" | "broken";
  /** 열어 보는 칸과 그 비트 */
  open: { index: number; bits: string } | null;
  /** 비트가 신호가 되어 선 위에 있나 */
  signal: boolean;
  /** 칸 줄이 선 위 어디에 있나 (둘째 시나리오) */
  place: "center" | "left" | "right";
  /** 읽는 쪽이 쓰는 문자 집합 */
  reader: "UTF-8" | "windows-1252" | null;
}

/** 바이트가 받는 쪽에 닿아 아직 읽기 전인가 */
export const arrived = (s: BytesState) =>
  s.look === "bytes" && (s.reader !== null || s.place === "right");

export function describe(s: BytesState): string {
  const row = s.cells.map((c) => c.label).join(" ");
  const open = s.open ? ` | bits ${s.open.bits}${s.signal ? " as a signal" : ""}` : "";
  return `${arrived(s) ? "arrived " : ""}${s.look}: ${row}${open}${s.reader ? ` | read as ${s.reader}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<BytesState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const word = "Hello";
  const sent = utf8(word);
  const letters = [...word].map((label, i): Cell => ({ id: `c${i}`, label }));
  const bytes = sent.map((b, i): Cell => ({ id: `c${i}`, label: hex(b), sub: word[i] }));
  // 받는 쪽은 아직 읽지 않았으므로 원래 글자를 적지 않는다
  const unread = bytes.map(({ id, label }): Cell => ({ id, label }));
  const back = [...new TextDecoder().decode(new Uint8Array(sent))].map((label, i): Cell => ({
    id: `c${i}`,
    label,
  }));
  const base: BytesState = {
    cells: letters,
    look: "text",
    open: null,
    signal: false,
    place: "center",
    reader: null,
  };
  const h = { index: 0, bits: bits(sent[0]) };
  const hello: Frame<BytesState>[] = [
    {
      state: base,
      caption: say(
        "채팅 프로그램이 Hello 를 보내려 합니다. 아직은 글자입니다.",
        "A chat program wants to send Hello. So far it is text.",
      ),
    },
    {
      state: { ...base, cells: bytes, look: "bytes" },
      caption: say(
        "글자를 UTF-8 바이트로 바꿉니다. H 는 48 이 됩니다.",
        "The text becomes UTF-8 bytes. H turns into 48.",
      ),
    },
    {
      state: { ...base, cells: bytes, look: "bytes", open: h },
      caption: say(
        "바이트 하나는 비트 8개입니다. 48 을 펼치면 01001000 입니다.",
        "One byte is eight bits. Open up 48 and you get 01001000.",
      ),
    },
    {
      state: { ...base, cells: bytes, look: "bytes", open: h, signal: true },
      caption: say(
        "선에는 이 비트가 신호로 지나갑니다. 1 을 높게 그렸습니다.",
        "On the wire the bits travel as a signal. The 1s are drawn higher.",
      ),
    },
    {
      state: { ...base, cells: unread, look: "bytes", open: h, reader: "UTF-8" },
      caption: say(
        "받는 쪽은 비트를 8개씩 묶어 바이트로 되돌립니다. 나머지 글자도 똑같이 옵니다.",
        "The receiver groups the bits by eight and has the byte again. The other letters travel the same way.",
      ),
    },
    {
      state: { ...base, cells: back, look: "back", reader: "UTF-8" },
      caption: say(
        "같은 UTF-8 로 읽으면 글자가 그대로 돌아옵니다.",
        "Read with the same UTF-8, the text comes back unchanged.",
      ),
    },
  ];

  const ga = "가"; // 가
  const gaBytes = utf8(ga);
  const gaCells = gaBytes.map((b, i): Cell => ({ id: `b${i}`, label: hex(b) }));
  const start: BytesState = { ...base, cells: [{ id: "ga", label: ga }], place: "left" };
  const landed: BytesState = { ...start, cells: gaCells, look: "bytes", place: "right" };
  const broken: Frame<BytesState>[] = [
    {
      state: start,
      caption: say(
        "이번에는 한글 한 글자를 보냅니다.",
        "This time a single Korean character is sent.",
      ),
    },
    {
      state: { ...start, cells: gaCells, look: "bytes" },
      caption: say(
        "한글은 UTF-8 로 한 글자가 3바이트입니다.",
        "In UTF-8 one Korean character takes three bytes.",
      ),
    },
    {
      state: landed,
      caption: say(
        "바이트 셋은 하나도 바뀌지 않고 도착합니다.",
        "All three bytes arrive without a single change.",
      ),
    },
    {
      state: {
        ...landed,
        cells: gaBytes.map((b, i): Cell => ({ id: `b${i}`, label: cp1252(b), sub: hex(b) })),
        look: "broken",
        reader: "windows-1252",
      },
      caption: say(
        "받는 쪽이 windows-1252 로 읽으면 바이트마다 다른 글자가 됩니다.",
        "Read as windows-1252, each byte turns into a character of its own.",
      ),
    },
    {
      state: {
        ...landed,
        cells: [{ id: "ga2", label: new TextDecoder().decode(new Uint8Array(gaBytes)) }],
        look: "back",
        reader: "UTF-8",
      },
      caption: say(
        "보낸 쪽과 같은 UTF-8 로 읽으면 글자가 되살아납니다.",
        "Read it as UTF-8, as the sender did, and the character is back.",
      ),
    },
  ];
  return [
    { label: say("바이트와 비트", "Bytes and bits"), frames: hello },
    { label: say("글자가 깨질 때", "Garbled text"), frames: broken },
  ];
}
