// 64비트 윈도우의 두 시스템 폴더 (OS-003). 첫 시나리오는 32비트 프로그램이 System32 를 부를 때 길이 갈리는 모습,
// 둘째는 이름이 거꾸로인 까닭이다. 파일의 크기와 있고 없음은 윈도우 10 (19045)에서 두 프로그램으로 물어 얻은 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Bits = 32 | 64;
export type Folder = "System32" | "SysWOW64";
/** 리디렉터가 한 일: 그대로 지나감, SysWOW64 로 돌림, 별명을 알아봄, 돌리지 않는 폴더라 지나감 */
export type Route = "plain" | "redirected" | "alias" | "exempt";

/** 두 폴더에 실제로 든 것 (바이트) */
export const FILES: Record<Folder, Readonly<Record<string, number>>> = {
  System32: {
    "cmd.exe": 289792,
    "OpenSSH\\ssh.exe": 1246208,
    "drivers\\etc\\hosts": 1060,
  },
  SysWOW64: { "cmd.exe": 236544 },
};

/** 리디렉터가 돌리지 않는 System32 아래 폴더들 */
export const EXEMPT = [
  "catroot",
  "catroot2",
  "driverstore",
  "drivers\\etc",
  "logfiles",
  "spool",
] as const;

export interface Answer {
  route: Route;
  /** 실제로 찾아보는 폴더. 별명을 모르는 프로그램이면 null */
  folder: Folder | null;
  /** 찾은 파일의 크기. 없으면 null */
  size: number | null;
}

/** C:\Windows\ 아래의 경로를 bits 비트 프로그램이 열 때 */
export function resolve(bits: Bits, path: string): Answer {
  const [head, ...rest] = path.split("\\");
  const inside = rest.join("\\");
  const at = (route: Route, folder: Folder): Answer => ({
    route,
    folder,
    size: FILES[folder][inside] ?? null,
  });
  if (head === "Sysnative")
    return bits === 32 ? at("alias", "System32") : { route: "plain", folder: null, size: null };
  if (head === "SysWOW64") return at("plain", "SysWOW64");
  if (bits === 64) return at("plain", "System32");
  const exempt = EXEMPT.some((e) => inside.toLowerCase().startsWith(`${e}\\`));
  return exempt ? at("exempt", "System32") : at("redirected", "SysWOW64");
}

export interface AskState {
  kind: "ask";
  bits: Bits;
  path: string;
}

export interface NameState {
  kind: "name";
  /** 몇 비트 윈도우인가 */
  windows: Bits;
  /** 묻는 프로그램. 없으면 null */
  program: Bits | null;
  /** SysWOW64 폴더가 생겼나 */
  second: boolean;
  /** 리디렉터가 놓였나 */
  redirector: boolean;
}

export type SystemState = AskState | NameState;

/** 둘째 시나리오에서 System32 에 든 user32.dll 의 비트 수 */
export const nativeBits = (s: NameState): Bits => s.windows;

export function scenarios(locale: Locale): Scenario<SystemState>[] {
  const ko = locale === "ko";
  const ask = (bits: Bits, path: string, caption: string): Frame<SystemState> => ({
    state: { kind: "ask", bits, path },
    caption,
  });
  const name = (state: Omit<NameState, "kind">, caption: string): Frame<SystemState> => ({
    state: { kind: "name", ...state },
    caption,
  });
  return [
    {
      label: ko ? "같은 경로" : "One path",
      frames: [
        ask(
          64,
          "System32\\cmd.exe",
          ko
            ? "64비트 프로그램이 부르면 적힌 그대로 System32 의 파일이 열립니다."
            : "A 64-bit program asks, and the file in System32 opens, just as written.",
        ),
        ask(
          32,
          "System32\\cmd.exe",
          ko
            ? "32비트 프로그램이 같은 경로를 부르면 SysWOW64 의 다른 파일이 열립니다."
            : "A 32-bit program asks for the same path, and another file opens, the one in SysWOW64.",
        ),
        ask(
          32,
          "System32\\OpenSSH\\ssh.exe",
          ko
            ? "System32 에만 있는 파일이라면 32비트 프로그램에는 없는 파일입니다."
            : "If a file exists only in System32, for a 32-bit program it does not exist.",
        ),
        ask(
          32,
          "Sysnative\\OpenSSH\\ssh.exe",
          ko
            ? "Sysnative 라고 적으면 돌리지 않고 진짜 System32 를 보여 줍니다."
            : "Written as Sysnative, the path is not redirected and leads to the real System32.",
        ),
        ask(
          64,
          "Sysnative\\OpenSSH\\ssh.exe",
          ko
            ? "Sysnative 는 실제 폴더가 아닙니다. 64비트 프로그램이 부르면 그런 폴더가 없습니다."
            : "Sysnative is not a real folder. For a 64-bit program there is no such place.",
        ),
        ask(
          32,
          "System32\\drivers\\etc\\hosts",
          ko
            ? "몇몇 폴더는 돌리지 않습니다. hosts 파일은 두 프로그램에 같은 파일입니다."
            : "A few folders are never redirected. The hosts file is the same for both programs.",
        ),
      ],
    },
    {
      label: ko ? "이름의 까닭" : "Why these names",
      frames: [
        name(
          { windows: 32, program: 32, second: false, redirector: false },
          ko
            ? "32비트 윈도우의 프로그램들은 부품이 System32 에 있다고 적어 두었습니다."
            : "On 32-bit Windows, programs were written to find their parts in System32.",
        ),
        name(
          { windows: 64, program: 64, second: false, redirector: false },
          ko
            ? "64비트 윈도우도 폴더와 파일 이름을 그대로 썼습니다. 안에 든 것만 64비트입니다."
            : "64-bit Windows kept the names of the folder and the files. Only what is inside is 64-bit.",
        ),
        name(
          { windows: 64, program: 32, second: true, redirector: false },
          ko
            ? "32비트 프로그램은 64비트 부품을 쓰지 못합니다. 32비트 부품은 SysWOW64 에 따로 둡니다."
            : "A 32-bit program cannot use 64-bit parts. The 32-bit ones are kept apart, in SysWOW64.",
        ),
        name(
          { windows: 64, program: 32, second: true, redirector: true },
          ko
            ? "옛 프로그램은 여전히 System32 라고 부릅니다. 그래서 리디렉터가 길을 돌려줍니다."
            : "Old programs still say System32. That is why a redirector turns them to the other folder.",
        ),
      ],
    },
  ];
}

export function describe(s: SystemState): string {
  if (s.kind === "name")
    return `${s.windows}-bit Windows; System32 holds ${nativeBits(s)}-bit files${s.second ? "; SysWOW64 holds 32-bit files" : ""}; ${s.program}-bit program asks for System32\\user32.dll${s.redirector ? " and is redirected to SysWOW64" : ""}`;
  const a = resolve(s.bits, s.path);
  return `${s.bits}-bit asks for ${s.path}: ${a.route} -> ${a.folder ?? "no such folder"}, ${a.size === null ? "not found" : `${a.size} bytes`}`;
}
