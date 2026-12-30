// apt update 는 목록만 받는다 (OS-023, CASE-748): 저장소의 목록, 내 컴퓨터에 받아 둔 목록, 깔린 것은 서로 다른 셋이다.
// install 과 upgrade 는 받아 둔 목록만 보고 정하고, 그 목록에 적힌 파일을 달라고 한다. 요청의 차례는 작은 저장소로 기록해 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Shelf {
  /** 저장소에 지금 있는 판. 목록과 파일이 함께 바뀐다 */
  repo: string;
  /** 내 컴퓨터에 받아 둔 목록에 적힌 판. 받은 적이 없으면 null */
  list: string | null;
  installed: string | null;
}
export type Move = "update" | "look" | "ask" | "get";
export interface SyncState extends Shelf {
  command: string;
  move: Move | null;
  /** 달라고 한 파일의 판 */
  asked: string | null;
  said: { text: string; ok: boolean } | null;
}

/** 목록에 적힌 판의 파일이 저장소에 아직 있나 */
export const found = ({ repo, list }: Shelf): boolean => list !== null && list === repo;

/** 목록만 새로 받는다. 깔린 것은 그대로다 */
export const update = (s: Shelf): Shelf => ({ ...s, list: s.repo });

/** 목록에 적힌 것을 받아 깐다. 없으면 아무것도 바뀌지 않는다 */
export const install = (s: Shelf): Shelf => (found(s) ? { ...s, installed: s.list } : s);

export const describe = (s: SyncState): string =>
  [
    s.command,
    `repository ${s.repo}, list ${s.list ?? "none"}, installed ${s.installed ?? "none"}`,
    ...(s.move ? [s.asked ? `${s.move} ${s.asked}` : s.move] : []),
    ...(s.said ? [s.said.text] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<SyncState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const story = (start: Shelf) => {
    let now = start;
    return (
      command: string,
      move: Move | null,
      ko: string,
      en: string,
      said: SyncState["said"] = null,
    ): Frame<SyncState> => {
      if (move === "update") now = update(now);
      if (move === "get") now = install(now);
      return {
        state: {
          ...now,
          command,
          move,
          asked: move === "ask" || move === "get" ? now.list : null,
          said,
        },
        caption: say(ko, en),
      };
    };
  };
  const fresh = story({ repo: "1.1", list: null, installed: null });
  const newer = story({ repo: "1.2", list: "1.1", installed: "1.1" });
  const stale = story({ repo: "1.2", list: "1.1", installed: null });
  const INSTALL = "apt install shop";
  const UPDATE = "apt update";
  const UPGRADE = "apt upgrade";
  return [
    {
      label: say("처음 쓰는 컴퓨터", "A fresh machine"),
      frames: [
        fresh(
          INSTALL,
          null,
          "저장소에는 shop 1.1 이 있습니다. 새로 띄운 이 컴퓨터에는 아직 목록이 없습니다.",
          "The repository has shop 1.1. This freshly started machine has no list yet.",
        ),
        fresh(
          INSTALL,
          "look",
          "apt 는 받아 둔 목록에서만 이름을 찾습니다. 저장소에는 물어보지도 않습니다.",
          "apt looks the name up only in the list it already has. It does not even ask the repository.",
          { text: "Unable to locate package shop", ok: false },
        ),
        fresh(
          UPDATE,
          "update",
          "apt update 는 목록을 받아 옵니다. 깔린 것은 그대로 비어 있습니다.",
          "apt update fetches the list. Nothing has been installed: that slot is still empty.",
        ),
        fresh(
          INSTALL,
          "look",
          "이제 목록에 shop 1.1 이 있습니다. 파일의 주소와 지문도 함께 적혀 있습니다.",
          "Now the list has shop 1.1, along with the address and fingerprint of its file.",
        ),
        fresh(
          INSTALL,
          "get",
          "목록에 적힌 파일을 받아 깝니다.",
          "The file named in the list is fetched and installed.",
          { text: say("설치 끝", "installed"), ok: true },
        ),
      ],
    },
    {
      label: say("새 판이 나온 날", "The day of a new version"),
      frames: [
        newer(
          UPGRADE,
          null,
          "저장소에 1.2 가 올라왔습니다. 내 목록에는 아직 1.1 이라고 적혀 있습니다.",
          "Version 1.2 has reached the repository. My list still says 1.1.",
        ),
        newer(
          UPGRADE,
          "look",
          "apt upgrade 는 목록과 깔린 것만 견줍니다. 둘 다 1.1 이라 올릴 것이 없다고 합니다.",
          "apt upgrade compares only the list with what is installed. Both say 1.1: nothing to do.",
          { text: "Upgrading: 0", ok: false },
        ),
        newer(
          UPDATE,
          "update",
          "목록을 새로 받으니 1.2 가 적혔습니다. 깔린 것은 아직 1.1 입니다.",
          "A new list arrives and says 1.2. What is installed is still 1.1.",
        ),
        newer(
          UPGRADE,
          "look",
          "이번에는 목록의 1.2 가 깔린 1.1 보다 높습니다. 올릴 것이 하나 있습니다.",
          "This time the list says 1.2, higher than the installed 1.1. There is one to upgrade.",
          { text: "Upgrading: 1", ok: true },
        ),
        newer(
          UPGRADE,
          "get",
          "1.2 를 받아 깝니다. 이제 네 칸이 모두 1.2 입니다.",
          "Version 1.2 is fetched and installed. Now all four cells say 1.2.",
          { text: say("모두 1.2", "all at 1.2"), ok: true },
        ),
      ],
    },
    {
      label: say("낡은 목록으로 깔면", "Installing from an old list"),
      frames: [
        stale(
          INSTALL,
          null,
          "목록을 받은 지 오래되었습니다. 그사이 저장소는 1.1 을 치우고 1.2 를 올렸습니다.",
          "The list is old. Meanwhile the repository removed 1.1 and put up 1.2.",
        ),
        stale(
          INSTALL,
          "look",
          "apt 는 목록이 낡은 줄 모릅니다. 1.1 을 깔 수 있다고 봅니다.",
          "apt has no idea that the list is old. It believes 1.1 can be installed.",
        ),
        stale(
          INSTALL,
          "ask",
          "목록에 적힌 대로 1.1 의 파일을 달라고 합니다. 그 파일은 이제 없습니다.",
          "It asks for the 1.1 file, as the list says. That file is gone.",
          { text: "404 Not Found", ok: false },
        ),
        stale(
          UPDATE,
          "update",
          "목록부터 새로 받습니다.",
          "So the list has to be fetched again first.",
        ),
        stale(
          INSTALL,
          "get",
          "이제 있는 파일을 달라고 합니다. 1.2 가 깔렸습니다.",
          "Now it asks for a file that exists, and 1.2 is installed.",
          { text: say("설치 끝", "installed"), ok: true },
        ),
      ],
    },
  ];
}
