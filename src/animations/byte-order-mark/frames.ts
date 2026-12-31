// 글 앞의 표시 U+FEFF (NET-026): UTF-16 의 차례를 알아내기, 스크립트의 첫 두 바이트를 밀어내기, 첫 칸의 이름을 바꿔 놓기.
import type { Scenario } from "@/components/stage/scenario";
import { codePoint, decode, hex, hexOf, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { ORDERS, type Order } from "../utf-16-and-byte-order/frames";

export const BOM = "\ufeff";
export const GA = "가";
const split = (unit: number, order: Order) => {
  const pair = [unit >> 8, unit & 0xff];
  return order === "be" ? pair : pair.reverse();
};
/** 표시와 '가' 를 그 차례로 적은 바이트 넷 */
export const fileOf = (order: Order): number[] =>
  [BOM, GA].flatMap((c) => split(c.charCodeAt(0), order));
export interface OrderState {
  kind: "order";
  files: 0 | 1 | 2;
  /** try: 둘 다 큰 쪽부터 앞의 두 바이트를 읽어 본다. right: 알아낸 차례로 뒤를 읽는다 */
  read: "none" | "try" | "right";
}
/** 앞의 두 바이트를 큰 쪽부터 읽은 번호 */
export const tried = (bytes: readonly number[]) => (bytes[0] << 8) | bytes[1];
/** 표시를 보고 고른 차례로 뒤의 글을 읽는다 */
export const textOf = (bytes: readonly number[]) =>
  decode(bytes.slice(2), tried(bytes) === 0xfeff ? "utf-16be" : "utf-16le");

export const MARK: readonly number[] = utf8(BOM);
export const LINE = "#!/bin/sh";
export const SCRIPT: readonly number[] = utf8(LINE);
export interface ScriptState {
  kind: "script";
  bom: boolean;
  /** 커널이 첫 두 바이트를 보았나 */
  look: boolean;
}
/** 커널은 파일의 첫 두 바이트가 #! 인지 본다 */
export const starts = (s: ScriptState) => {
  const [a, b] = s.bom ? MARK : SCRIPT;
  return a === SCRIPT[0] && b === SCRIPT[1];
};

export const NAME = "id";
export const WANTED: readonly number[] = utf8(NAME);
export interface TableState {
  kind: "table";
  file: boolean;
  bom: boolean;
  compared: boolean;
}
export const cellOf = (s: TableState): number[] => [...(s.bom ? MARK : []), ...WANTED];
export const same = (s: TableState) =>
  cellOf(s).length === WANTED.length && cellOf(s).every((b, i) => b === WANTED[i]);

export type BomState = OrderState | ScriptState | TableState;

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: BomState): string {
  if (s.kind === "order")
    return `${codePoint(BOM)} ${codePoint(GA)}${ORDERS.slice(0, s.files)
      .map((o) => {
        const bytes = fileOf(o);
        const got =
          s.read === "none"
            ? ""
            : s.read === "try"
              ? ` starts ${hexOf(tried(bytes), 4)}`
              : ` = ${codePoint(textOf(bytes))}`;
        return ` | ${o}: ${text(bytes)}${got}`;
      })
      .join("")}`;
  if (s.kind === "script")
    return `${s.bom ? `${text(MARK)} + ` : ""}${text(SCRIPT)}${s.look ? ` | kernel: ${starts(s) ? "run /bin/sh" : "ENOEXEC"}` : ""}`;
  return `want ${text(WANTED)}${s.file ? ` | file ${text(cellOf(s))}` : ""}${s.compared ? ` | ${same(s) ? "same" : "different"}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<BomState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const order = (
    files: OrderState["files"],
    read: OrderState["read"],
    caption: string,
  ): Frame<BomState> => ({ state: { kind: "order", files, read }, caption });
  const orders = [
    order(
      0,
      "none",
      say(
        "글 '가' 를 적기 전에 맨 앞에 U+FEFF 를 하나 적습니다. 이것이 BOM 입니다.",
        "Before writing the text 가, put one U+FEFF at the very front. That is the BOM.",
      ),
    ),
    order(
      1,
      "none",
      say(
        "큰 쪽부터 적은 파일은 FE FF 로 시작합니다.",
        "A file written big end first starts with FE FF.",
      ),
    ),
    order(
      2,
      "none",
      say(
        "작은 쪽부터 적은 파일은 FF FE 로 시작합니다.",
        "A file written little end first starts with FF FE.",
      ),
    ),
    order(
      2,
      "try",
      say(
        "앞의 둘을 큰 쪽부터 읽어 봅니다. U+FFFE 라는 글자는 없으니 거꾸로 적힌 것입니다.",
        "Try reading the first two big end first. There is no character U+FFFE, so that file is reversed.",
      ),
    ),
    order(
      2,
      "right",
      say(
        "차례를 알았으니 나머지를 읽습니다. 둘 다 '가' 이고, BOM 은 글에 넣지 않습니다.",
        "Now the order is known, so read the rest. Both say 가, and the BOM is left out of the text.",
      ),
    ),
  ];

  const script = (bom: boolean, look: boolean, caption: string): Frame<BomState> => ({
    state: { kind: "script", bom, look },
    caption,
  });
  const scripts = [
    script(
      false,
      false,
      say(
        "셸 스크립트의 첫 줄입니다. 맨 앞의 #! 는 바이트로 23 21 입니다.",
        "Here is the first line of a shell script. The #! at the front is 23 21 in bytes.",
      ),
    ),
    script(
      false,
      true,
      say(
        "커널은 첫 두 바이트가 23 21 이면 뒤에 적힌 /bin/sh 를 실행합니다.",
        "When the first two bytes are 23 21, the kernel runs the /bin/sh written after them.",
      ),
    ),
    script(
      true,
      false,
      say(
        "편집기가 BOM 을 붙여 저장했습니다. 맨 앞에 EF BB BF 가 들어갑니다.",
        "An editor saved the file with a BOM. Now EF BB BF comes first.",
      ),
    ),
    script(
      true,
      true,
      say(
        "이제 첫 두 바이트는 EF BB 입니다. 커널은 실행할 수 없는 형식이라고 답합니다.",
        "The first two bytes are now EF BB. The kernel answers that it cannot run this format.",
      ),
    ),
    script(
      false,
      true,
      say(
        "세 바이트를 지우면 다시 23 21 로 시작해 /bin/sh 가 실행됩니다.",
        "Remove the three bytes and the file starts with 23 21 again, so /bin/sh runs.",
      ),
    ),
  ];

  const table = (
    file: boolean,
    bom: boolean,
    compared: boolean,
    caption: string,
  ): Frame<BomState> => ({ state: { kind: "table", file, bom, compared }, caption });
  const tables = [
    table(
      false,
      true,
      false,
      say(
        "프로그램이 표에서 id 라는 칸을 찾습니다. 바이트로는 69 64 입니다.",
        "A program looks for a column named id in a table. In bytes that is 69 64.",
      ),
    ),
    table(
      true,
      true,
      false,
      say(
        "파일의 첫 칸도 화면에는 id 로 보입니다. 하지만 바이트는 다섯입니다.",
        "The first column in the file also looks like id on screen. But it is five bytes long.",
      ),
    ),
    table(
      true,
      true,
      true,
      say(
        "바이트로 견주면 다른 이름입니다. 프로그램은 id 라는 칸이 없다고 합니다.",
        "Compared byte by byte, the names differ. The program says there is no id column.",
      ),
    ),
    table(
      true,
      false,
      true,
      say(
        "맨 앞의 BOM 을 떼고 견주면 같은 이름입니다.",
        "Take the BOM off the front and compare again. Now the names match.",
      ),
    ),
  ];

  return [
    { label: say("차례를 알려 주는 표시", "A mark that tells the order"), frames: orders },
    { label: say("스크립트 앞에 붙으면", "In front of a script"), frames: scripts },
    { label: say("표의 첫 칸에 붙으면", "In front of a table"), frames: tables },
  ];
}
