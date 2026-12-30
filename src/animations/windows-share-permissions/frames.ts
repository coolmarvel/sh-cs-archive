// 공유 폴더의 두 문 (OS-024, CASE-762): 네트워크로 온 요청은 공유 권한과 파일의 명단이 모두 허락해야 된다.
// 그 컴퓨터 앞에 앉은 사람에게는 공유 권한이 걸리지 않는다. 공유 권한은 읽기, 변경, 모든 권한 셋이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { BUNDLE, type Letter } from "../windows-acl/frames";
import { aceText, type Ace } from "../windows-acl/ace";

export type Want = "read" | "write";
export type ShareRight = "Read" | "Change" | "Full";
/** 공유 권한이 허락하는 일. 모든 권한은 변경에 권한 바꾸기를 더한 것이라 여기서는 변경과 같다 */
export const SHARE: Record<ShareRight, readonly Want[]> = {
  Read: ["read"],
  Change: ["read", "write"],
  Full: ["read", "write"],
};
export interface ShareLine {
  who: string;
  what: ShareRight;
}

export type Way = "net" | "local" | "both";
export interface GateState {
  view: "gate";
  title: string;
  way: Way;
  /** 앞에 앉은 사람의 길까지 그리는 시나리오. 좁은 화면에서 그 길의 자리를 비워 둔다 */
  detour: boolean;
  want: Want | null;
  share: readonly ShareLine[];
  list: readonly Ace[];
  /** 확인한 문의 수. 1 이면 공유 권한까지 */
  at: 0 | 1 | 2;
  /** 방금 고친 문 */
  fresh: "share" | "list" | "all" | null;
}
export interface TableState {
  view: "table";
  shown: number;
}
export type ShareState = GateState | TableState;

/** lee 는 Users 이고 Everyone 이다 */
const isLee = (who: string) => ["lee", "Users", "Everyone"].includes(who);
export const shareAllows = (share: readonly ShareLine[], want: Want): boolean =>
  share.some(({ who, what }) => isLee(who) && SHARE[what].includes(want));
export const listAllows = (list: readonly Ace[], want: Want): boolean =>
  list.some(({ who, what }) => isLee(who) && BUNDLE[what as Letter].includes(want));

export interface Case {
  share: ShareRight;
  list: Letter | null;
}
export const CASES: readonly Case[] = [
  { share: "Read", list: "M" },
  { share: "Change", list: "RX" },
  { share: "Full", list: "M" },
  { share: "Full", list: null },
];
/** 두 권한을 겹친 것. 네트워크로는 둘 다, 앞에 앉으면 명단만 본다 */
export function result({ share, list }: Case, way: "net" | "local"): readonly Want[] {
  const wants: readonly Want[] = ["read", "write"];
  return wants.filter(
    (want) =>
      list !== null &&
      BUNDLE[list].includes(want) &&
      (way === "local" || SHARE[share].includes(want)),
  );
}

export const describe = (s: ShareState): string => {
  if (s.view === "table")
    return (
      CASES.slice(0, s.shown)
        .map(
          (c) =>
            `${c.share} + ${c.list ?? "none"}: network ${result(c, "net").join(" ") || "refused"}, local ${result(c, "local").join(" ") || "refused"}`,
        )
        .join(" | ") || "empty"
    );
  const doors = [
    ...(s.way !== "local" && s.want && s.at > 0
      ? [`share ${shareAllows(s.share, s.want) ? "yes" : "no"}`]
      : []),
    ...(s.want && s.at > 1 ? [`list ${listAllows(s.list, s.want) ? "yes" : "no"}`] : []),
  ];
  return [
    s.title,
    `share ${s.share.map(({ who, what }) => `${who}:${what}`).join(" ")}`,
    `list ${s.list.map(aceText).join(" ")}`,
    ...(s.want ? [`${s.way} ${s.want}`] : []),
    ...doors,
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<ShareState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const NET = String.raw`\\FILES\team\plan.txt`;
  const HERE = String.raw`D:\team\plan.txt`;
  const doing = (path: string, want: Want) =>
    want === "read"
      ? say(`lee: ${path} 열기`, `lee: open ${path}`)
      : say(`lee: ${path} 저장`, `lee: save ${path}`);
  const gate = (
    part: Pick<GateState, "share" | "list"> & Partial<GateState>,
    ko: string,
    en: string,
  ): Frame<ShareState> => {
    const { way = "net", want = null } = part;
    const title =
      way === "both"
        ? say("lee: 어느 길로든 plan.txt 열기", "lee: open plan.txt either way")
        : want
          ? doing(way === "local" ? HERE : NET, want)
          : String.raw`\\FILES\team = D:\team`;
    return {
      state: { view: "gate", title, way, detour: false, want, at: 0, fresh: null, ...part },
      caption: say(ko, en),
    };
  };
  const seated: typeof gate = (part, ko, en) => gate({ ...part, detour: true }, ko, en);
  const table = (shown: number, ko: string, en: string): Frame<ShareState> => ({
    state: { view: "table", shown },
    caption: say(ko, en),
  });

  const everyone = (what: ShareRight): ShareLine[] => [{ who: "Everyone", what }];
  const kim: Ace = { who: "kim", what: "F" };
  const lee = (what: string): Ace[] => [{ who: "lee", what }, kim];
  const kimShare: ShareLine[] = [{ who: "kim", what: "Full" }];
  const users: Ace[] = [kim, { who: "Users", what: "RX" }];

  return [
    {
      label: say("둘 다 허락해야", "Both have to allow it"),
      frames: [
        gate(
          { share: everyone("Read"), list: lee("M") },
          "FILES 라는 컴퓨터가 폴더 team 을 공유합니다. 네트워크로 오면 문을 둘 지납니다.",
          "A computer called FILES shares the folder team. Over the network, there are two doors.",
        ),
        gate(
          { share: everyone("Read"), list: lee("M"), want: "read", at: 1 },
          "lee 가 다른 컴퓨터에서 엽니다. 첫 문은 공유 권한이고, 읽기는 누구나 됩니다.",
          "lee opens it from another computer. The first door is the share, and everyone may read.",
        ),
        gate(
          { share: everyone("Read"), list: lee("M"), want: "read", at: 2 },
          "둘째 문은 파일의 명단입니다. lee:(M) 이 있으니 열립니다.",
          "The second door is the list of the file. It has lee:(M), so the file opens.",
        ),
        gate(
          { share: everyone("Read"), list: lee("M"), want: "write", at: 1 },
          "고친 것을 저장합니다. 공유 권한이 읽기뿐이라 명단에 M 이 있어도 거절입니다.",
          "lee saves a change. The share only allows reading, so M on the list does not help.",
        ),
        gate(
          { share: everyone("Change"), list: lee("M"), want: "write", at: 2, fresh: "share" },
          "공유 권한을 변경으로 넓혔습니다. 두 문이 모두 허락하니 저장됩니다.",
          "The share is widened to Change. Now both doors allow it, and the file is saved.",
        ),
        gate(
          { share: everyone("Change"), list: lee("RX"), want: "write", at: 2, fresh: "list" },
          "이번에는 명단을 RX 로 좁혔습니다. 둘째 문에서 거절입니다. 좁은 쪽이 답입니다.",
          "Now the list is narrowed to RX, and the second door refuses. The narrower one decides.",
        ),
      ],
    },
    {
      label: say("그 컴퓨터 앞에 앉으면", "Sitting at that computer"),
      frames: [
        seated(
          { share: kimShare, list: users },
          "공유 권한에는 kim 만 있습니다. 그런데 파일의 명단에는 Users 의 읽기가 남아 있습니다.",
          "The share only has kim. The list of the file, however, still lets Users read.",
        ),
        seated(
          { share: kimShare, list: users, want: "read", at: 1 },
          "lee 가 네트워크로 엽니다. 공유 권한에 없으니 첫 문에서 거절입니다.",
          "lee tries over the network and is refused at the first door, not being on the share.",
        ),
        seated(
          { share: kimShare, list: users, way: "local", want: "read", at: 2 },
          "lee 가 FILES 앞에 앉아 엽니다. 이 길에서는 공유 권한을 보지 않으니 열립니다.",
          "lee sits down at FILES itself. The share is not checked on this way, so the file opens.",
        ),
        seated(
          { share: everyone("Full"), list: [kim], fresh: "all" },
          "거르는 곳을 하나로 모읍니다. 공유 권한은 넓게 열고, 명단에서 Users 를 뺍니다.",
          "Let one place decide. The share is opened wide, and Users is taken off the list.",
        ),
        seated(
          { share: everyone("Full"), list: [kim], want: "read", at: 2 },
          "네트워크로 오면 첫 문은 지나지만 명단에 lee 가 없어 거절입니다.",
          "Over the network, lee passes the first door but is not on the list: refused.",
        ),
        seated(
          { share: everyone("Full"), list: [kim], way: "both", want: "read", at: 2 },
          "앞에 앉아도 보는 명단은 같습니다. 이제 어느 길로 와도 답이 같습니다.",
          "At the computer itself, the same list is read. Now the answer is the same either way.",
        ),
      ],
    },
    {
      label: say("두 권한을 겹치면", "Putting the two together"),
      frames: [
        table(
          0,
          "한 사람이 받은 두 권한을 겹칩니다. 네트워크로는 둘 다, 앞에 앉으면 명단만 봅니다.",
          "Two permissions for one person. The network needs both, at the computer the list is enough.",
        ),
        table(
          1,
          "공유가 읽기면 명단이 M 이어도 네트워크로는 읽기뿐입니다. 앞에 앉으면 고칩니다.",
          "Share Read, list M: reading only over the network, but changing at the computer itself.",
        ),
        table(
          2,
          "공유가 변경이어도 명단이 RX 면 읽기뿐입니다. 어느 길로 와도 같습니다.",
          "Share Change, list RX: reading only, whichever way one comes.",
        ),
        table(
          3,
          "공유를 모든 권한으로 열어 두면 네트워크로 와도 명단이 답을 정합니다.",
          "With the share open to Full Control, the list decides over the network as well.",
        ),
        table(
          4,
          "명단에 줄이 없으면 공유가 모든 권한이어도 거절입니다. 명단만 잘 적으면 됩니다.",
          "With no line on the list, even Full Control on the share is refused. Get the list right.",
        ),
      ],
    },
  ];
}
