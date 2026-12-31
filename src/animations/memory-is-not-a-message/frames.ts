// 메모리의 모습을 그대로 보내면 (NET-027): 주소는 그 메모리에서만 통하고, 틈과 차례는 컴퓨터마다 다르다. 그래서 약속한 모습으로 적는다.
// 메모리의 칸은 맞춤 규칙과 바이트의 차례로 실제로 채우고, 받는 쪽은 받은 바이트를 자기 규칙으로 읽는다.
import type { Scenario } from "@/components/stage/scenario";
import { hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const NAME = "Kim";
export const AGE = 20;
/** 보내는 쪽 메모리에서 글자가 있는 번지와, 받는 쪽이 새로 마련한 번지 */
export const HERE = 5000;
export const THERE = 8200;
/** 받는 쪽 5000번지에 있던 상관없는 바이트 */
export const OTHER = [0x7f, 0x00, 0xc4] as const;

export interface AddressState {
  kind: "address";
  /** copied: 칸을 그대로 베낌. followed: 받은 쪽에서 주소를 찾아감. rebuilt: 글자를 받아 새로 적음 */
  at: "here" | "copied" | "followed" | "rebuilt";
}

export type Order = "little" | "big";
/** 값 셋: 폭이 1, 4, 1바이트 */
export const FIELDS = [
  { id: "age", bytes: 1, value: AGE },
  { id: "score", bytes: 4, value: 1000 },
  { id: "team", bytes: 1, value: 3 },
] as const;
export interface Slot {
  /** 몇 번째 값의 바이트인가. 틈이면 null */
  field: number | null;
  byte: number;
}
const bytesOf = (value: number, width: number, order: Order) => {
  const big = Array.from({ length: width }, (_, i) => (value >>> (8 * (width - 1 - i))) & 0xff);
  return order === "big" ? big : big.reverse();
};
/** 폭이 n 바이트인 값은 n 의 배수인 자리에서 시작하고, 전체 폭도 가장 넓은 값의 배수로 맞춘다 */
export function memoryOf(order: Order): Slot[] {
  const out: Slot[] = [];
  const gap = (unit: number) => {
    while (out.length % unit) out.push({ field: null, byte: 0 });
  };
  FIELDS.forEach(({ bytes, value }, field) => {
    gap(bytes);
    for (const byte of bytesOf(value, bytes, order)) out.push({ field, byte });
  });
  gap(Math.max(...FIELDS.map((f) => f.bytes)));
  return out;
}
/** 약속한 모습: 틈 없이, 큰 쪽부터 */
export const agreed = (): Slot[] =>
  FIELDS.flatMap(({ bytes, value }, field) =>
    bytesOf(value, bytes, "big").map((byte) => ({ field, byte })),
  );
/** 그 칸들에서 field 번째 값을 그 차례로 읽는다 */
export function readField(slots: readonly Slot[], field: number, order: Order): number {
  const own = slots.filter((s) => s.field === field).map((s) => s.byte);
  return (order === "big" ? own : own.reverse()).reduce((n, b) => n * 256 + b, 0);
}
export interface LayoutState {
  kind: "layout";
  at: "values" | "one" | "two" | "mixed" | "agreed";
}

/** 약속: 이름의 길이, 이름, 나이 */
export const PARTS = ["length", "name", "age"] as const;
export type Part = (typeof PARTS)[number];
export const partBytes = (part: Part): number[] =>
  part === "length" ? [utf8(NAME).length] : part === "name" ? utf8(NAME) : [AGE];
export interface AgreeState {
  kind: "agree";
  /** 적은 조각의 수와 읽은 조각의 수 */
  written: number;
  read: number;
}

export type MemoryState = AddressState | LayoutState | AgreeState;

const text = (slots: readonly Slot[]) =>
  slots.map((s) => (s.field === null ? ".." : hex(s.byte))).join(" ");
export function describe(s: MemoryState): string {
  if (s.kind === "address") return `${s.at}: ${HERE} ${NAME} ${AGE}`;
  if (s.kind === "layout")
    return `${s.at}: ${text(memoryOf("little"))} | ${text(memoryOf("big"))} | ${text(agreed())}`;
  const bytes = (n: number) => PARTS.slice(0, n).flatMap(partBytes).map(hex).join(" ");
  return `written ${bytes(s.written) || "-"} | read ${bytes(s.read) || "-"}`;
}

export function scenarios(locale: Locale): Scenario<MemoryState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const address = (at: AddressState["at"], caption: string): Frame<MemoryState> => ({
    state: { kind: "address", at },
    caption,
  });
  const addresses = [
    address(
      "here",
      say(
        "이름 칸에는 글자가 아니라 글자가 있는 주소 5000 이 들어 있습니다.",
        "The name cell doesn't hold the letters. It holds 5000, the address where they are.",
      ),
    ),
    address(
      "copied",
      say(
        "두 칸을 그대로 베껴 다른 컴퓨터로 보냈습니다. 5000 도 그대로 갔습니다.",
        "Both cells were copied to another computer as they were. The 5000 went along too.",
      ),
    ),
    address(
      "followed",
      say(
        "받은 쪽에서 5000번지에 가 보면 상관없는 바이트가 있습니다.",
        "On the receiving side, address 5000 holds some unrelated bytes.",
      ),
    ),
    address(
      "rebuilt",
      say(
        "주소 대신 글자를 보내면 받는 쪽이 자기 메모리에 적고, 자기 주소를 답니다.",
        "Send the letters instead. The receiver stores them and fills in an address of its own.",
      ),
    ),
  ];

  const layout = (at: LayoutState["at"], caption: string): Frame<MemoryState> => ({
    state: { kind: "layout", at },
    caption,
  });
  const layouts = [
    layout(
      "values",
      say(
        "이번에는 주소 없이 수만 셋입니다. 폭은 1, 4, 1바이트입니다.",
        "This time there are only three numbers and no address. They are 1, 4 and 1 bytes wide.",
      ),
    ),
    layout(
      "one",
      say(
        "한 컴퓨터의 메모리에서는 열두 칸입니다. 점선은 자리를 맞추려고 비운 칸입니다.",
        "In one computer's memory they take twelve cells. The dashed ones are left empty for alignment.",
      ),
    ),
    layout(
      "two",
      say(
        "다른 컴퓨터는 1000 을 큰 쪽부터 적습니다. 값은 같은데 바이트가 다릅니다.",
        "Another computer writes 1000 with the big end first. Same value, different bytes.",
      ),
    ),
    layout(
      "mixed",
      say(
        "위의 바이트를 그대로 받아 읽으면 1000 이 3892510720 이 됩니다.",
        "If it takes in the bytes above as they are, 1000 reads as 3892510720.",
      ),
    ),
    layout(
      "agreed",
      say(
        "틈을 빼고 큰 쪽부터 적기로 약속하면 여섯 바이트이고, 둘 다 1000 으로 읽습니다.",
        "Agree to drop the gaps and put the big end first. Now it is six bytes, and both read 1000.",
      ),
    ),
  ];

  const agree = (written: number, read: number, caption: string): Frame<MemoryState> => ({
    state: { kind: "agree", written, read },
    caption,
  });
  const agrees = [
    agree(
      0,
      0,
      say(
        "약속은 이렇습니다. 이름의 길이, 이름의 글자, 나이의 차례로 적습니다.",
        "Here is the agreement: the length of the name, its letters, then the age.",
      ),
    ),
    agree(
      2,
      0,
      say(
        "이름을 적습니다. 길이 3 을 먼저 적고 글자 셋을 적습니다.",
        "Write the name. The length 3 goes first, then the three letters.",
      ),
    ),
    agree(
      3,
      0,
      say(
        "나이 20 까지 적으면 다섯 바이트입니다. 이것을 보냅니다.",
        "Add the age, 20, and it comes to five bytes. These are what is sent.",
      ),
    ),
    agree(
      3,
      2,
      say(
        "받는 쪽은 같은 차례로 읽습니다. 3 을 보고 세 바이트를 이름으로 가져옵니다.",
        "The receiver reads in the same order. It sees 3 and takes three bytes as the name.",
      ),
    ),
    agree(
      3,
      3,
      say(
        "나이까지 읽으면 같은 자료가 받는 쪽에 새로 생깁니다.",
        "Once the age is read too, the same record exists anew on the receiving side.",
      ),
    ),
  ];

  return [
    { label: say("주소는 여기서만 통한다", "Addresses only work here"), frames: addresses },
    { label: say("틈과 차례가 다르면", "Gaps and byte order"), frames: layouts },
    { label: say("약속한 모습으로", "In an agreed form"), frames: agrees },
  ];
}
