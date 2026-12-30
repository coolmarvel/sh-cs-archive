// 비밀번호가 있는 곳 (OS-022, CASE-738). /etc/shadow 에는 비밀번호가 아니라 소금과 섞은 결과가 있다.
// 결과는 우분투 26.04 의 mkpasswd(yescrypt) 가 실제로 낸 값의 앞 여덟 글자다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 소금과 친 글자마다 나온 결과 (yescrypt, $y$j9T$) */
const MIXED: Readonly<Record<string, string>> = {
  "moIxh9R5 apple77": "ESnBFeO7",
  "moIxh9R5 apple78": "gXCtQWPv",
  "LBoyXmfR apple77": "vuHrKmVh",
};
export const LEE_SALT = "moIxh9R5";
export const PARK_SALT = "LBoyXmfR";

/** 섞기. 소금이 없던 옛 방식이라면 사람이 달라도 같은 값이 나온다 */
export const mix = (salt: string | null, typed: string): string =>
  salt === null ? "7201c65c" : MIXED[`${salt} ${typed}`];

export interface LoginState {
  view: "login";
  /** 친 글자. 아직이면 null */
  typed: string | null;
  /** 섞는 중인가 */
  mixing: boolean;
  /** 나온 결과. 아직이면 null */
  made: string | null;
  stored: string;
  ok: boolean | null;
}
export interface TwinsState {
  view: "twins";
  rows: readonly { name: string; salt: string | null; made: string }[];
  /** 결과가 같아 보이는가 */
  same: boolean;
  /** 결과를 아직 가렸다 */
  hidden: boolean;
  end: { text: string; ok: boolean | null };
}
export interface LockState {
  view: "lock";
  /** shadow 줄의 결과 칸과 만료 칸 */
  field: string;
  expired: boolean;
  doors: readonly { how: "password" | "key"; open: boolean | null }[];
}
export type ShadowState = LoginState | TwinsState | LockState;

/** 잠긴 결과 칸은 느낌표로 시작한다. 섞은 결과는 느낌표로 시작할 수 없다 */
export const enters = (how: "password" | "key", field: string, expired: boolean): boolean =>
  !expired && (how === "key" || !field.startsWith("!"));

export const describe = (s: ShadowState): string => {
  if (s.view === "login")
    return [
      `stored ${s.stored}`,
      `typed ${s.typed ?? "nothing"}`,
      ...(s.made ? [`made ${s.made}`] : []),
      ...(s.ok === null ? [] : [s.ok ? "let in" : "refused"]),
    ].join(" | ");
  if (s.view === "twins")
    return [
      ...s.rows.map(({ name, salt, made }) => `${name} ${salt ?? "-"} ${s.hidden ? "?" : made}`),
      s.end.text,
    ].join(" | ");
  return [
    `field ${s.field}`,
    ...(s.expired ? ["expired"] : []),
    ...s.doors.map(({ how, open }) => `${how} ${open === null ? "?" : open ? "in" : "refused"}`),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<ShadowState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const stored = mix(LEE_SALT, "apple77");
  const login = (part: Partial<LoginState>, ko: string, en: string): Frame<ShadowState> => ({
    state: { view: "login", typed: null, mixing: false, made: null, stored, ok: null, ...part },
    caption: say(ko, en),
  });
  const tried = (typed: string): Partial<LoginState> => {
    const made = mix(LEE_SALT, typed);
    return { typed, mixing: true, made, ok: made === stored };
  };
  const twins = (
    salted: boolean,
    hidden: boolean,
    end: TwinsState["end"],
    ko: string,
    en: string,
  ): Frame<ShadowState> => {
    const rows = [
      { name: "lee", salt: salted ? LEE_SALT : null },
      { name: "park", salt: salted ? PARK_SALT : null },
    ].map((row) => ({ ...row, made: mix(row.salt, "apple77") }));
    return {
      state: { view: "twins", rows, same: rows[0].made === rows[1].made, hidden, end },
      caption: say(ko, en),
    };
  };
  const lock = (
    locked: boolean,
    expired: boolean,
    tried: readonly ("password" | "key")[],
    ko: string,
    en: string,
  ): Frame<ShadowState> => {
    const field = `${locked ? "!" : ""}$y$j9T$moIx...`;
    return {
      state: {
        view: "lock",
        field,
        expired,
        doors: (["password", "key"] as const).map((how) => ({
          how,
          open: tried.includes(how) ? enters(how, field, expired) : null,
        })),
      },
      caption: say(ko, en),
    };
  };

  return [
    {
      label: say("로그인할 때", "Logging in"),
      frames: [
        login(
          {},
          "lee 의 줄에는 비밀번호가 없습니다. 방식과 소금, 섞은 결과만 있습니다.",
          "lee's line holds no password: only a method, a salt and the mixed result.",
        ),
        login(
          { typed: "apple77" },
          "lee 가 비밀번호를 칩니다. 친 글자는 어디에도 저장되지 않습니다.",
          "lee types the password. What was typed is not stored anywhere.",
        ),
        login(
          { typed: "apple77", mixing: true },
          "적혀 있던 방식과 소금을 꺼내, 친 글자와 함께 섞습니다.",
          "The stored method and salt are taken out and mixed with what was typed.",
        ),
        login(
          tried("apple77"),
          "나온 결과가 적힌 결과와 같습니다. 그래서 맞는 비밀번호입니다.",
          "The outcome equals the stored result, so the password is right.",
        ),
        login(
          tried("apple78"),
          "한 글자만 달라도 결과가 통째로 달라집니다. 거절입니다.",
          "Change one character and the whole result is different. Refused.",
        ),
      ],
    },
    {
      label: say("같은 비밀번호 둘", "Two equal passwords"),
      frames: [
        twins(
          true,
          true,
          { text: say("둘 다 apple77", "both use apple77"), ok: null },
          "lee 와 park 이 우연히 같은 비밀번호를 골랐습니다. 소금은 서로 다릅니다.",
          "lee and park happen to pick the same password. Their salts differ.",
        ),
        twins(
          true,
          false,
          { text: say("같은 줄 아무도 모른다", "nobody can tell they match"), ok: true },
          "소금이 다르니 결과도 다릅니다. 파일이 새도 같은 비밀번호인 줄 모릅니다.",
          "Different salts give different results. Even a leaked file does not show they match.",
        ),
        twins(
          false,
          false,
          { text: say("하나를 알면 둘 다 뚫린다", "crack one, get both"), ok: false },
          "소금이 없다면 결과가 같습니다. 미리 만든 표 하나로 모두를 한꺼번에 찾습니다.",
          "Without a salt the results are equal, and one ready-made table cracks everyone at once.",
        ),
        twins(
          true,
          false,
          {
            text: say("사람마다 처음부터 찍어 봐야 한다", "each must be guessed from scratch"),
            ok: true,
          },
          "소금은 비밀이 아닙니다. 한 사람씩 처음부터 찍게 만드는 것이 몫입니다.",
          "The salt is no secret. Its job is to force guessing one person at a time.",
        ),
      ],
    },
    {
      label: say("잠그면", "Locking it"),
      frames: [
        lock(
          false,
          false,
          ["password", "key"],
          "lee 는 두 길로 들어옵니다. 비밀번호를 치거나, ssh 열쇠를 씁니다.",
          "lee can come in two ways: typing the password or using an ssh key.",
        ),
        lock(
          true,
          false,
          [],
          "passwd -l lee 는 결과의 맨 앞에 느낌표를 붙입니다. 나머지는 그대로입니다.",
          "passwd -l lee puts an exclamation mark in front of the result. The rest stays.",
        ),
        lock(
          true,
          false,
          ["password"],
          "무엇을 쳐도 느낌표로 시작하는 결과는 안 나옵니다. 비밀번호 길이 막힙니다.",
          "No input ever mixes to something starting with that mark, so the password way is shut.",
        ),
        lock(
          true,
          false,
          ["password", "key"],
          "우분투의 ssh 는 열쇠를 볼 때 이 결과를 견주지 않습니다. 잠갔는데도 들어옵니다.",
          "In Ubuntu, ssh does not check this result when a key is used. It still gets in.",
        ),
        lock(
          true,
          true,
          ["password", "key"],
          "사람을 막으려면 계정을 만료시킵니다. 이제 어느 길로도 못 들어옵니다.",
          "To keep the person out, expire the account. Now neither way works.",
        ),
      ],
    },
  ];
}
