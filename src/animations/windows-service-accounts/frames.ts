// 서비스의 계정 (OS-009). 서비스는 따로 로그온하므로 로그온 세션이 다르고, 드라이브 문자의 표도 따로다.
// 첫 시나리오는 나와 서비스가 같은 이름 Z: 를 찾는 일, 둘째는 계정마다 다른 권한과 네트워크에서 보이는 이름이다.
// 공유 폴더 \\nas\data, 파일 list.csv, 컴퓨터 이름 PC 는 지어낸 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const SHARE = "\\\\nas\\data";
export const BY_LETTER = "Z:\\list.csv";
export const BY_NAME = `${SHARE}\\list.csv`;

export const WHO = ["me", "service"] as const;
export type Who = (typeof WHO)[number];

/** 로그온 세션마다 따로인 드라이브 문자의 표 */
export const DRIVES: Record<Who, Record<string, string>> = { me: { "Z:": SHARE }, service: {} };

/** 경로가 닿는 곳. 드라이브 문자는 그 세션의 표에서 찾고, \\서버\공유 는 표를 거치지 않는다 */
export function resolve(who: Who, path: string): string | null {
  if (path.startsWith("\\\\")) return path;
  const to = DRIVES[who][path.slice(0, 2)];
  return to ? to + path.slice(2) : null;
}

export interface DriveState {
  kind: "drive";
  who: Who | null;
  path: string | null;
  /** 닿은 곳. 찾지 못했으면 null */
  to: string | null;
  /** 서버가 찾아온 쪽의 이름을 보는 단계 */
  seen: boolean;
}

/** 계정마다 이 컴퓨터에서의 권한과 네트워크에서 보이는 이름 */
export const ACCOUNTS = {
  LocalSystem: { here: "wide", network: "computer" },
  NetworkService: { here: "small", network: "computer" },
  LocalService: { here: "small", network: "nobody" },
  user: { here: "own", network: "own" },
} as const;
export type Account = keyof typeof ACCOUNTS;
export const ACCOUNT_NAMES = Object.keys(ACCOUNTS) as Account[];

export interface AccountState {
  kind: "account";
  at: Account | null;
}

export type AccountsState = DriveState | AccountState;

export function scenarios(locale: Locale): Scenario<AccountsState>[] {
  const ko = locale === "ko";
  const open = (
    who: Who | null,
    path: string | null,
    caption: string,
    seen = false,
  ): Frame<AccountsState> => ({
    state: { kind: "drive", who, path, to: who && path ? resolve(who, path) : null, seen },
    caption,
  });
  const account = (at: Account | null, caption: string): Frame<AccountsState> => ({
    state: { kind: "account", at },
    caption,
  });
  return [
    {
      label: ko ? "Z: 찾기" : "Looking for Z:",
      frames: [
        open(
          null,
          null,
          ko
            ? "공유 폴더 \\\\nas\\data 를 Z: 로 연결해 두었습니다. 내 표에만 적혔습니다."
            : "I have connected the share \\\\nas\\data as Z:. It is written in my table only.",
        ),
        open(
          "me",
          BY_LETTER,
          ko
            ? "내가 Z:\\list.csv 를 엽니다. 내 표에 Z: 가 있어 공유 폴더에 닿습니다."
            : "I open Z:\\list.csv. My table has Z:, so I reach the shared folder.",
        ),
        open(
          "service",
          BY_LETTER,
          ko
            ? "서비스가 같은 이름을 엽니다. 서비스의 표에는 Z: 가 없어 찾지 못합니다."
            : "The service opens the same name. Its table has no Z:, so the path is not found.",
        ),
        open(
          "service",
          BY_NAME,
          ko
            ? "이번에는 공유 폴더의 이름을 그대로 적었습니다. 표를 거치지 않고 닿습니다."
            : "This time the name of the share itself is used. No table is needed to reach it.",
        ),
        open(
          "service",
          BY_NAME,
          ko
            ? "서버는 누가 왔는지 봅니다. LocalSystem 은 이 컴퓨터의 계정 PC$ 로 보입니다."
            : "The server checks who has come. LocalSystem appears as PC$, the account of this computer.",
          true,
        ),
      ],
    },
    {
      label: ko ? "네 가지 계정" : "Four accounts",
      frames: [
        account(
          null,
          ko
            ? "서비스는 늘 어떤 계정으로 돕니다. 그 계정이 할 수 있는 만큼만 할 수 있습니다."
            : "A service always runs as some account. It can do as much as that account may do.",
        ),
        account(
          "LocalSystem",
          ko
            ? "LocalSystem 은 이 컴퓨터에서 거의 다 할 수 있습니다. 바깥에서는 컴퓨터로 보입니다."
            : "LocalSystem may do almost anything here. From outside it looks like the computer.",
        ),
        account(
          "NetworkService",
          ko
            ? "NetworkService 는 여기서 권한이 작습니다. 바깥에서는 역시 컴퓨터로 보입니다."
            : "NetworkService has few rights here. From outside it also looks like the computer.",
        ),
        account(
          "LocalService",
          ko
            ? "LocalService 도 권한이 작습니다. 바깥에는 이름 없이 나갑니다."
            : "LocalService has few rights as well. It goes out without a name.",
        ),
        account(
          "user",
          ko
            ? "사용자 계정을 적으면 그 계정의 권한과 이름으로 돕니다. 비밀번호도 챙겨야 합니다."
            : "With a user account it has the rights and the name of that user, and a password to look after.",
        ),
      ],
    },
  ];
}

export function describe(s: AccountsState): string {
  if (s.kind === "account") {
    const a = s.at ? ACCOUNTS[s.at] : null;
    return a ? `${s.at}: here ${a.here}, on the network ${a.network}` : "four accounts";
  }
  if (!s.who) return `my table: Z: = ${DRIVES.me["Z:"]}; table of the service: empty`;
  const to = s.to ? `reaches ${s.to}` : "path not found";
  return `${s.who} opens ${s.path}: ${to}${s.seen ? ", seen as PC$" : ""}`;
}
