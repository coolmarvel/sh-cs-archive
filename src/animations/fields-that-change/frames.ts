// 약속이 바뀌어도 읽히게 (NET-027): 자리로만 적은 바이트는 칸이 하나 늘면 밀리고, 번호표를 붙이면 모르는 칸을 건너뛰고,
// 지운 번호를 다시 쓰면 옛 자료가 엉뚱하게 읽힌다. 적는 쪽과 읽는 쪽을 실제로 돌린다.
import type { Scenario } from "@/components/stage/scenario";
import { hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Field = "name" | "city" | "age" | "height";
export const VALUES = { name: "Kim", city: "Seoul", age: 20, height: 170 } as const;

/** 자리로 적기: 글은 길이와 글자, 수는 4바이트 */
export const OLD: readonly Field[] = ["name", "age"];
export const NEW: readonly Field[] = ["name", "city", "age"];
export interface Piece {
  field: Field;
  bytes: number[];
}
export const pieceOf = (field: Field): Piece => {
  const value = VALUES[field];
  return {
    field,
    bytes: typeof value === "string" ? [value.length, ...utf8(value)] : [0, 0, 0, value],
  };
};
export const write = (fields: readonly Field[]) => fields.map(pieceOf);
/** 옛 약속으로 읽기: 길이, 그만큼의 글자, 그다음 4바이트가 나이 */
export function readOld(bytes: readonly number[]) {
  const end = 1 + bytes[0];
  const four = bytes.slice(end, end + 4);
  return {
    name: String.fromCharCode(...bytes.slice(1, end)),
    from: end,
    age: four.reduce((n, b) => n * 256 + b, 0),
  };
}
export interface PlaceState {
  kind: "place";
  newer: boolean;
  read: boolean;
}

/** 번호표를 붙인 칸. 종류는 뒤에 오는 것의 길이를 아는 데 쓴다 */
export interface Tagged {
  no: number;
  type: "text" | "number";
  field: Field;
}
export const ONE: readonly Tagged[] = [
  { no: 1, type: "text", field: "name" },
  { no: 2, type: "number", field: "age" },
];
export const TWO: readonly Tagged[] = [...ONE, { no: 3, type: "text", field: "city" }];
/** 형식 문서의 규칙: 번호를 세 자리 밀고 종류를 더한 한 바이트, 글이면 길이, 그다음 값 */
export function tagged({ no, type, field }: Tagged): number[] {
  const value = VALUES[field];
  const tag = (no << 3) | (type === "text" ? 2 : 0);
  return typeof value === "string" ? [tag, value.length, ...utf8(value)] : [tag, value];
}
export interface TagState {
  kind: "tag";
  at: "old" | "new" | "known" | "skipped" | "missing";
}

export interface ReuseState {
  kind: "reuse";
  at: "stored" | "reused" | "wrong" | "retired";
}

export type FieldState = PlaceState | TagState | ReuseState;

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: FieldState): string {
  if (s.kind === "place") {
    const bytes = write(s.newer ? NEW : OLD).flatMap((p) => p.bytes);
    const got = readOld(bytes);
    return `${text(bytes)}${s.read ? ` = ${got.name} ${got.age}` : ""}`;
  }
  if (s.kind === "tag")
    return `${s.at}: ${(s.at === "old" || s.at === "missing" ? ONE : TWO).map((t) => text(tagged(t))).join(" | ")}`;
  return `${s.at}: 2 ${VALUES.age}`;
}

export function scenarios(locale: Locale): Scenario<FieldState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const place = (newer: boolean, read: boolean, caption: string): Frame<FieldState> => ({
    state: { kind: "place", newer, read },
    caption,
  });
  const places = [
    place(
      false,
      false,
      say(
        "이름과 나이를 차례로 적은 바이트입니다. 어느 칸인지는 자리로만 압니다.",
        "Here are a name and an age written in order. Only the position says which is which.",
      ),
    ),
    place(
      false,
      true,
      say(
        "읽는 프로그램도 같은 차례를 알고 있으니 그대로 읽습니다.",
        "The reading program knows the same order, so it reads them correctly.",
      ),
    ),
    place(
      true,
      false,
      say(
        "새 판은 이름과 나이 사이에 도시를 끼워 적습니다.",
        "A new version of the writer puts a city between the name and the age.",
      ),
    ),
    place(
      true,
      true,
      say(
        "옛 프로그램은 이름 다음의 네 바이트를 나이로 읽습니다. 도시의 바이트입니다.",
        "The old program reads the four bytes after the name as the age. They belong to the city.",
      ),
    ),
  ];

  const tag = (at: TagState["at"], caption: string): Frame<FieldState> => ({
    state: { kind: "tag", at },
    caption,
  });
  const tags = [
    tag(
      "old",
      say(
        "이번에는 칸마다 번호표를 붙입니다. 이름은 1번, 나이는 2번입니다.",
        "This time each field carries a number tag. The name is number 1 and the age is number 2.",
      ),
    ),
    tag(
      "new",
      say(
        "새 판이 도시를 3번으로 더했습니다. 1번과 2번은 그대로입니다.",
        "The new version adds the city as number 3. Numbers 1 and 2 stay as they were.",
      ),
    ),
    tag(
      "known",
      say(
        "옛 프로그램은 아는 번호 1과 2를 읽습니다. 자리가 바뀌어도 상관없습니다.",
        "The old program reads numbers 1 and 2, which it knows. Their position doesn't matter.",
      ),
    ),
    tag(
      "skipped",
      say(
        "3번은 모르는 번호입니다. 번호표에 적힌 종류로 길이를 알아내 건너뜁니다.",
        "Number 3 is unknown. The kind on the tag tells how long it is, so the program skips it.",
      ),
    ),
    tag(
      "missing",
      say(
        "거꾸로 새 프로그램이 옛 자료를 읽으면 3번이 없습니다. 도시를 빈 값으로 둡니다.",
        "The other way around, a new program finds no number 3 in old data. It leaves the city empty.",
      ),
    ),
  ];

  const reuse = (at: ReuseState["at"], caption: string): Frame<FieldState> => ({
    state: { kind: "reuse", at },
    caption,
  });
  const reuses = [
    reuse(
      "stored",
      say(
        "저장해 둔 옛 자료입니다. 2번 칸은 나이 20 입니다.",
        "This is old data that was stored earlier. Field 2 is the age, 20.",
      ),
    ),
    reuse(
      "reused",
      say(
        "나이를 없앤 뒤, 비어 있는 2번을 키에 다시 썼습니다.",
        "The age was dropped, and the free number 2 was given to the height.",
      ),
    ),
    reuse(
      "wrong",
      say(
        "새 프로그램이 옛 자료를 읽으면 키가 20 입니다. 오류도 나지 않습니다.",
        "Now the new program reads the old data as a height of 20. No error is raised.",
      ),
    ),
    reuse(
      "retired",
      say(
        "없앤 번호는 다시 쓰지 않습니다. 키를 3번으로 하면 옛 2번은 건너뜁니다.",
        "Never use a dropped number again. Make the height number 3, and the old 2 is skipped.",
      ),
    ),
  ];

  return [
    { label: say("자리로만 적으면", "Position only"), frames: places },
    { label: say("번호표를 붙이면", "With number tags"), frames: tags },
    { label: say("지운 번호를 다시 쓰면", "Reusing a number"), frames: reuses },
  ];
}
