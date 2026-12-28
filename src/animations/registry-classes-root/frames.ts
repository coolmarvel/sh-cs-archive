// HKEY_CLASSES_ROOT 는 두 곳의 Classes 를 겹쳐 본 화면이다 (OS-008).
// 첫 시나리오는 .abc 키 하나의 값들이 겹치는 모습, 둘째는 HKCR 이라는 이름으로 적을 때 실제로 적히는 쪽을 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 모두의 것(HKLM)과 내 것(HKCU) */
export type Side = "machine" | "user";

export const HALF: Record<Side, string> = {
  machine: "HKLM\\SOFTWARE\\Classes",
  user: "HKCU\\Software\\Classes",
};

/** 이름이 빈 값은 그 키의 기본값이다 */
export interface Value {
  name: string;
  data: string;
}

export interface Merged extends Value {
  from: Side;
}

/** 두 곳을 겹쳐 본 값들. 이름이 같으면 내 쪽 것이 보이고, 이름마다 따로 정한다 */
export function merge(machine: readonly Value[], user: readonly Value[] | null): Merged[] {
  const mine = user ?? [];
  const both = machine.map((m): Merged => {
    const over = mine.find((u) => u.name === m.name);
    return over ? { ...over, from: "user" } : { ...m, from: "machine" };
  });
  const added = mine.filter((u) => !machine.some((m) => m.name === u.name));
  return [...both, ...added.map((u): Merged => ({ ...u, from: "user" }))];
}

/** HKCR 이라는 이름으로 적을 때 실제로 적히는 쪽. 내 쪽에 이미 있는 키의 값만 내 쪽으로 간다 */
export const landing = (what: "key" | "value", mineHasKey: boolean): Side =>
  what === "value" && mineHasKey ? "user" : "machine";

export interface ReadState {
  kind: "read";
  machine: readonly Value[];
  /** 내 쪽에 키가 아직 없으면 null */
  user: readonly Value[] | null;
  /** 이번에 바뀐 값의 이름 */
  now: string | null;
}

export interface WriteState {
  kind: "write";
  /** 적으라고 댄 이름 */
  asked: string;
  what: "key" | "value";
  key: Ext;
  /** 적히기 전에 내 쪽에 있던 키 */
  mine: readonly Ext[];
  side: Side;
  /** 관리자가 아니므로 내 쪽만 적을 수 있다 */
  ok: boolean;
}

export type ClassesState = ReadState | WriteState;

export type Ext = ".abc" | ".new";
export const EXTS: readonly Ext[] = [".abc", ".new"];
/** 모두의 쪽에 처음부터 있는 키 */
export const MACHINE_HAS: readonly Ext[] = [".abc"];

const MACHINE: readonly Value[] = [
  { name: "", data: "Abc.File" },
  { name: "Content Type", data: "text/plain" },
];
const MY_DEFAULT: Value = { name: "", data: "My.File" };
const MY_EXTRA: Value = { name: "PerceivedType", data: "text" };

const viaRoot = (key: Ext, what: "key" | "value", mine: readonly Ext[]): WriteState => {
  const side = landing(what, mine.includes(key));
  return { kind: "write", asked: `HKCR\\${key}`, what, key, mine, side, ok: side === "user" };
};
const direct = (key: Ext, mine: readonly Ext[]): WriteState => ({
  kind: "write",
  asked: `${HALF.user}\\${key}`,
  what: "key",
  key,
  mine,
  side: "user",
  ok: true,
});

export function scenarios(locale: Locale): Scenario<ClassesState>[] {
  const ko = locale === "ko";
  const read = (
    user: readonly Value[] | null,
    now: string | null,
    caption: string,
  ): Frame<ClassesState> => ({ state: { kind: "read", machine: MACHINE, user, now }, caption });
  const write = (state: WriteState, caption: string): Frame<ClassesState> => ({ state, caption });
  return [
    {
      label: ko ? "겹쳐 보기" : "One view of two keys",
      frames: [
        read(
          null,
          null,
          ko
            ? "HKCR\\.abc 를 열면 두 곳의 .abc 를 겹쳐서 보여 줍니다. 아직 내 쪽에는 키가 없습니다."
            : "HKCR\\.abc shows two keys named .abc laid over each other. My side has no such key yet.",
        ),
        read(
          [],
          null,
          ko
            ? "내 쪽에 빈 .abc 키가 생겼습니다. 적힌 값이 없으니 모두의 값이 그대로 비칩니다."
            : "An empty key .abc appears on my side. It hides nothing: the values for everybody show through.",
        ),
        read(
          [MY_DEFAULT],
          "",
          ko
            ? "내 쪽에 기본값을 적었습니다. 이름이 같은 값 하나만 가려집니다."
            : "I set the default value on my side. It covers only the value with the same name.",
        ),
        read(
          [MY_DEFAULT, MY_EXTRA],
          "PerceivedType",
          ko
            ? "모두의 쪽에 없는 이름을 적으면 그 값도 함께 보입니다."
            : "A value whose name only my side has is shown along with the others.",
        ),
        read(
          [MY_EXTRA],
          "",
          ko
            ? "내 기본값을 지우면 가려져 있던 모두의 값이 다시 보입니다."
            : "When I delete my default value, the one for everybody shows again.",
        ),
      ],
    },
    {
      label: ko ? "적는 쪽" : "Where a write goes",
      frames: [
        write(
          viaRoot(".abc", "value", []),
          ko
            ? "HKCR\\.abc 에 값을 적습니다. 내 쪽에 .abc 가 없어 모두의 쪽으로 가고, 거부됩니다."
            : "I write a value into HKCR\\.abc. My side has no such key, so it goes to everybody's side: refused.",
        ),
        write(
          viaRoot(".abc", "value", [".abc"]),
          ko
            ? "내 쪽에 .abc 키가 있으면 똑같이 해도 내 쪽에 적힙니다."
            : "Once my side has a key .abc, the very same request writes to my side.",
        ),
        write(
          viaRoot(".new", "key", [".abc"]),
          ko
            ? "HKCR 에 새 키를 만들면 모두의 쪽으로 갑니다. 관리자가 아니라서 거부됩니다."
            : "A new key in HKCR goes to everybody's side. I am not an administrator, so it is refused.",
        ),
        write(
          direct(".new", [".abc"]),
          ko
            ? "내 쪽의 이름을 직접 대면 만들어집니다. 이 키도 HKCR 에 보입니다."
            : "If I name my own side directly, the key is made. It shows up in HKCR as well.",
        ),
      ],
    },
  ];
}

const list = (values: readonly Value[]) =>
  values.map((v) => `${v.name || "(Default)"}=${v.data}`).join(", ") || "no values";

export function describe(s: ClassesState): string {
  if (s.kind === "write") {
    const what = s.what === "key" ? "make the key" : "write a value into";
    return `${what} ${s.asked}: goes to ${HALF[s.side]}, ${s.ok ? "written" : "refused"}`;
  }
  const mine = s.user === null ? "no key" : list(s.user);
  const view = merge(s.machine, s.user)
    .map((m) => `${m.name || "(Default)"}=${m.data} from ${m.from === "user" ? "HKCU" : "HKLM"}`)
    .join(", ");
  return `HKLM: ${list(s.machine)}; HKCU: ${mine}; HKCR shows ${view}`;
}
