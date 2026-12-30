// 그룹과 로그인 (OS-022, CASE-739): 셸은 로그인할 때 /etc/group 을 읽어 번호를 받고, 그 뒤로는 파일이 바뀌어도 그대로 지닌다.
// 번호와 결과는 우분투 26.04 에서 잰 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** /etc/group 의 한 줄 */
export interface Group {
  gid: number;
  name: string;
  members: readonly string[];
}
/** 떠 있는 셸과 지닌 번호 */
export interface Shell {
  id: "old" | "child" | "new";
  gids: readonly number[];
}
export interface GroupsState {
  /** 명령을 친 사람 */
  who: "lee" | "kim";
  command: string;
  file: readonly Group[];
  /** 방금 바뀐 줄 */
  fresh: readonly number[];
  shells: readonly Shell[];
  /** 로그인하며 파일을 읽는 셸 */
  reading: Shell["id"] | null;
  /** 번호를 보고 여는 곳 */
  door: "/srv/dev" | "sudo";
  /** 두드린 셸과 그 답 */
  tried: Shell["id"] | null;
  ok: boolean | null;
}

/** lee 의 기본 그룹 */
export const LEE = 1003;
export const NAMES: Readonly<Record<number, string>> = { [LEE]: "lee", 27: "sudo", 1002: "dev" };
export const NEEDS: Readonly<Record<GroupsState["door"], number>> = { "/srv/dev": 1002, sudo: 27 };

/** 로그인: 그때의 파일에서 lee 가 적힌 줄의 번호를 받는다 */
export const login = (file: readonly Group[]): readonly number[] => [
  LEE,
  ...file.filter(({ members }) => members.includes("lee")).map(({ gid }) => gid),
];

const put = (group: Group): Group =>
  group.members.includes("lee") ? group : { ...group, members: [...group.members, "lee"] };
const take = (group: Group): Group => ({
  ...group,
  members: group.members.filter((name) => name !== "lee"),
});
/** usermod -G 이름 lee. -a 가 없으면 적지 않은 그룹에서는 뺀다 */
export const usermod = (file: readonly Group[], name: string, append: boolean): Group[] =>
  file.map((group) => (group.name === name ? put(group) : append ? group : take(group)));
/** gpasswd -d lee 이름 */
export const remove = (file: readonly Group[], name: string): Group[] =>
  file.map((group) => (group.name === name ? take(group) : group));

/** 두 파일에서 달라진 줄 */
const changed = (before: readonly Group[], after: readonly Group[]) =>
  after
    .filter(({ members }, i) => members.join() !== before[i].members.join())
    .map(({ gid }) => gid);

export const describe = (s: GroupsState): string =>
  [
    `${s.who}$ ${s.command}`,
    ...s.file.map(({ name, members }) => `${name}: ${members.join(",")}`),
    ...s.shells.map(({ id, gids }) => `${id} [${gids.join(" ")}]`),
    ...(s.tried ? [`${s.tried} at ${s.door} ${s.ok ? "in" : "refused"}`] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<GroupsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (
    part: Partial<GroupsState> & Pick<GroupsState, "command" | "file" | "shells">,
    ko: string,
    en: string,
  ): Frame<GroupsState> => {
    const door = part.door ?? "/srv/dev";
    const at = part.shells.find(({ id }) => id === part.tried);
    return {
      state: {
        who: "lee",
        fresh: [],
        reading: null,
        tried: null,
        ...part,
        door,
        ok: at ? at.gids.includes(NEEDS[door]) : null,
      },
      caption: say(ko, en),
    };
  };
  const old = (gids: readonly number[]): Shell => ({ id: "old", gids });
  const fresh = (file: readonly Group[]): Shell => ({ id: "new", gids: login(file) });

  const dev: Group = { gid: 1002, name: "dev", members: ["kim"] };
  const before = [dev];
  const added = usermod(before, "dev", true);
  const first = old(login(before));

  const sudo: Group = { gid: 27, name: "sudo", members: ["kim", "lee"] };
  const start = [sudo, dev];
  const lost = usermod(start, "dev", false);
  const back = usermod(lost, "sudo", true);

  const gone = remove(added, "dev");
  const holder = old(login(added));

  return [
    {
      label: say("도는 셸은 모른다", "A running shell never knows"),
      frames: [
        frame(
          { command: "id -G", file: before, shells: [first] },
          "lee 의 셸은 로그인할 때 받은 그룹 번호를 지닙니다. 지금은 1003 하나입니다.",
          "lee's shell holds the group numbers it got at login. Right now that is just 1003.",
        ),
        frame(
          { command: "ls /srv/dev", file: before, shells: [first], tried: "old" },
          "/srv/dev 는 1002 를 지닌 쪽만 들어갑니다. 번호가 없으니 거절입니다.",
          "Only a holder of 1002 may enter /srv/dev. The shell does not have it, so it is refused.",
        ),
        frame(
          {
            who: "kim",
            command: "sudo usermod -aG dev lee",
            file: added,
            fresh: changed(before, added),
            shells: [first],
          },
          "관리자가 lee 를 dev 에 넣습니다. 파일의 dev 줄에 lee 가 적힙니다.",
          "The administrator adds lee to dev. The name lee is written into the dev line of the file.",
        ),
        frame(
          { command: "ls /srv/dev", file: added, shells: [first], tried: "old" },
          "같은 셸로 다시 해도 거절입니다. 지닌 번호는 파일이 바뀌어도 그대로입니다.",
          "The same shell is refused again. The numbers it holds do not follow the file.",
        ),
        frame(
          {
            command: "bash",
            file: added,
            shells: [first, { id: "child", gids: first.gids }],
            tried: "child",
          },
          "이 셸이 새 셸을 띄워도 같습니다. 파일을 읽지 않고 번호를 물려받습니다.",
          "A shell started from this one is no better. It inherits the numbers and reads no file.",
        ),
        frame(
          { command: "su - lee", file: added, shells: [first, fresh(added)], reading: "new" },
          "새로 로그인하면 그때의 파일을 읽습니다. 이번에는 1002 까지 받습니다.",
          "A new login reads the file as it is now. This time it receives 1002 as well.",
        ),
        frame(
          { command: "ls /srv/dev", file: added, shells: [first, fresh(added)], tried: "new" },
          "이제 들어갑니다. 바뀐 것은 폴더가 아니라 셸이 지닌 번호입니다.",
          "Now it gets in. What changed is not the folder but the numbers the shell holds.",
        ),
      ],
    },
    {
      label: say("-a 를 빼먹으면", "Forgetting the -a"),
      frames: [
        frame(
          { command: "id -G", file: start, shells: [old(login(start))], door: "sudo" },
          "lee 는 sudo 그룹에 들어 있습니다. 이제 dev 에도 넣으려 합니다.",
          "lee is in the group sudo. Now we want to add lee to dev as well.",
        ),
        frame(
          {
            command: "sudo usermod -G dev lee",
            file: lost,
            fresh: changed(start, lost),
            shells: [old(login(start))],
            door: "sudo",
          },
          "-G 만 쓰면 적은 그룹만 남깁니다. dev 에 들어간 대신 sudo 에서 빠졌습니다.",
          "With -G alone, only the groups you list remain. lee is now in dev but out of sudo.",
        ),
        frame(
          {
            command: "sudo id",
            file: lost,
            shells: [fresh(lost)],
            reading: "new",
            tried: "new",
            door: "sudo",
          },
          "새로 로그인한 lee 는 27 을 받지 못합니다. sudo 를 쓸 수 없습니다.",
          "After a new login lee does not receive 27 and can no longer use sudo.",
        ),
        frame(
          {
            who: "kim",
            command: "sudo usermod -aG sudo lee",
            file: back,
            fresh: changed(lost, back),
            shells: [fresh(lost)],
            door: "sudo",
          },
          "a 는 더하라는 뜻입니다. 다른 관리자가 -aG 로 sudo 를 다시 더합니다.",
          "The a means append. Another administrator adds sudo back with -aG.",
        ),
        frame(
          {
            command: "sudo id",
            file: back,
            shells: [fresh(back)],
            reading: "new",
            tried: "new",
            door: "sudo",
          },
          "다시 로그인하면 셋을 모두 지닙니다. 그룹에 넣을 때는 늘 -aG 입니다.",
          "After logging in again the shell holds all three. To add a group, always use -aG.",
        ),
      ],
    },
    {
      label: say("뺐는데도 들어간다", "Removed, yet still in"),
      frames: [
        frame(
          { command: "ls /srv/dev", file: added, shells: [holder], tried: "old" },
          "lee 의 셸은 1002 를 지니고 있어 /srv/dev 에 들어갑니다.",
          "lee's shell holds 1002, so it can enter /srv/dev.",
        ),
        frame(
          {
            who: "kim",
            command: "sudo gpasswd -d lee dev",
            file: gone,
            fresh: changed(added, gone),
            shells: [holder],
          },
          "관리자가 lee 를 dev 에서 뺍니다. 파일에서는 이름이 사라졌습니다.",
          "The administrator takes lee out of dev. The name is gone from the file.",
        ),
        frame(
          { command: "ls /srv/dev", file: gone, shells: [holder], tried: "old" },
          "그런데 떠 있던 셸은 여전히 들어갑니다. 번호를 거두어 가지 않기 때문입니다.",
          "Yet the shell that was already running still gets in. Its numbers are not taken back.",
        ),
        frame(
          {
            command: "su - lee",
            file: gone,
            shells: [holder, fresh(gone)],
            reading: "new",
            tried: "new",
          },
          "새로 로그인한 셸은 1002 를 받지 못해 거절됩니다.",
          "A shell from a new login does not receive 1002 and is refused.",
        ),
        frame(
          {
            who: "kim",
            command: "sudo pkill -KILL -u lee",
            file: gone,
            shells: [fresh(gone)],
            reading: "new",
            tried: "new",
          },
          "당장 막으려면 lee 의 프로그램을 모두 끝냅니다. 다시 와도 새 번호뿐입니다.",
          "To shut the door at once, end all of lee's programs. The next login gets only the new numbers.",
        ),
      ],
    },
  ];
}
