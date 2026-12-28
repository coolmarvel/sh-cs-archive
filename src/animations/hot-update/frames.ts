// 색인을 건드리지 않는 고치기 (DB-005): 색인에 없는 열을 고치면, 색인에 있는 열을 고치면, 페이지에 자리가 없으면.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { PostTable, type Entry, type Slot } from "./post-table";

export type Act = "none" | "visits" | "title" | "read" | "tidy" | "entry" | "vacuum" | "spare";

export interface HotState {
  /** 네 자리가 한 페이지다. 여덟이면 페이지가 둘 */
  slots: readonly Slot[];
  ids: readonly Entry[];
  titles: readonly Entry[];
  act: Act;
  /** 이번 단계에 버전을 쓴 자리 */
  wrote: readonly number[];
  /** 이번 단계에 항목을 적은 색인 */
  entered: readonly ("ids" | "titles")[];
  /** 색인으로 찾아온 쪽이 거친 자리들 */
  path: readonly number[];
}

export function scenarios(locale: Locale): Scenario<HotState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: HotState[], captions: string[]): Scenario<HotState> => ({
    label,
    frames: captions.map((caption, i): Frame<HotState> => ({ state: states[i], caption })),
  });
  const shot = (t: PostTable, act: Act, more: Partial<HotState> = {}): HotState => ({
    ...t.view(),
    act,
    wrote: [],
    entered: [],
    path: [],
    ...more,
  });
  const spring = ko ? "봄" : "Spring";
  const summer = ko ? "여름" : "Summer";

  const a = new PostTable(spring, 10, [null, null, null]);
  const same = [shot(a, "none")];
  const views = (t: PostTable, visits: number) => t.update({ visits }).slot;
  same.push(shot(a, "visits", { wrote: [views(a, 11)] }));
  same.push(shot(a, "read", { path: a.path() }));
  same.push(shot(a, "visits", { wrote: [views(a, 12)] }));
  same.push(shot(a, "visits", { wrote: [views(a, 13)] }));
  a.tidy();
  same.push(shot(a, "tidy"));
  same.push(shot(a, "visits", { wrote: [views(a, 14)] }));

  const b = new PostTable(spring, 10, [null, null, null]);
  const indexed = [shot(b, "none")];
  indexed.push(shot(b, "title", { wrote: [b.update({ title: summer }).slot] }));
  b.addEntry("titles");
  indexed.push(shot(b, "entry", { entered: ["titles"] }));
  b.addEntry("ids");
  indexed.push(shot(b, "entry", { entered: ["ids"] }));
  b.vacuum();
  indexed.push(shot(b, "vacuum"));

  const c = new PostTable(spring, 10, [8, 9, 10, null, null, null, null]);
  const full = [shot(c, "none")];
  full.push(shot(c, "visits", { wrote: [views(c, 11)] }));
  c.addEntry("ids");
  c.addEntry("titles");
  full.push(shot(c, "entry", { entered: ["ids", "titles"] }));
  const d = new PostTable(spring, 10, [8, 9, null, 10, null, null, null]);
  full.push(shot(d, "spare"));
  full.push(shot(d, "visits", { wrote: [views(d, 11)] }));

  return [
    make(ko ? "색인에 없는 열" : "A column with no index", same, [
      ko
        ? "글 7이 자리 1에 있습니다. 번호 색인과 제목 색인이 그 자리를 가리킵니다."
        : "Post 7 is in slot 1. The index on the id and the index on the title both point to that slot.",
      ko
        ? "조회수를 고칩니다. 새 버전이 같은 페이지의 자리 2에 들어가고, 색인은 그대로입니다."
        : "Its view count changes. The new version goes into slot 2 on the same page. The indexes stay as they are.",
      ko
        ? "색인으로 찾아온 쪽은 자리 1의 옛 버전에 적힌 대로 자리 2로 건너갑니다."
        : "A reader who comes from an index finds the old version in slot 1, which leads on to slot 2.",
      ko
        ? "한 번 더 고칩니다. 새 버전은 자리 3에 들어가고, 자리 2에서 3으로 이어집니다."
        : "One more update. The new version goes into slot 3, and slot 2 leads on to it.",
      ko
        ? "또 고치니 자리 4까지 찼습니다. 이 페이지에는 더 넣을 곳이 없습니다."
        : "Another one fills slot 4. There is no room left on this page.",
      ko
        ? "다음에 이 페이지를 읽는 쪽이 정리합니다. 자리 1에는 안내만 남고 2와 3이 빕니다."
        : "The next one to read this page tidies it. Slot 1 keeps only a pointer, and 2 and 3 become free.",
      ko
        ? "빈자리를 다시 써서 또 고칩니다. 네 번 고치는 동안 색인은 한 번도 바뀌지 않았습니다."
        : "The next update reuses a free slot. Four updates, and the indexes have not changed once.",
    ]),
    make(ko ? "색인에 있는 열" : "A column with an index", indexed, [
      ko
        ? "이번에는 제목을 고칩니다. 제목에는 색인이 있습니다."
        : "This time the title changes, and the title has an index.",
      ko
        ? "새 버전은 같은 페이지의 자리 2에 들어갑니다. 그런데 색인에서 온 쪽은 따라가지 않습니다."
        : "The new version goes into slot 2 on the same page. But readers from an index do not follow.",
      ko
        ? "제목 색인에는 새 제목 '여름' 의 항목이 필요합니다. 자리 2를 가리킵니다."
        : "The index on the title needs an entry for the new title, Summer. It points to slot 2.",
      ko
        ? "번호 색인에도 새 항목을 적습니다. 번호는 그대로인데도 그렇습니다."
        : "The index on the id gets a new entry as well, although the id has not changed.",
      ko
        ? "옛 버전과 옛 항목은 짐으로 남습니다. 말끔히 비우는 일은 청소(VACUUM)가 합니다."
        : "The old version and the old entries stay behind. Clearing them away completely is VACUUM's job.",
    ]),
    make(ko ? "자리가 없으면" : "No room on the page", full, [
      ko
        ? "이번에는 다른 글 셋이 함께 있어, 페이지 1에 빈자리가 없습니다."
        : "This time three other posts are there as well, and page 1 has no free slot.",
      ko
        ? "조회수만 고칩니다. 같은 페이지에 자리가 없으니 새 버전은 페이지 2로 갑니다."
        : "Only the view count changes. With no room on the page, the new version goes to page 2.",
      ko
        ? "색인에서 온 쪽은 다른 페이지로 건너가지 않습니다. 두 색인에 새 항목을 적어야 합니다."
        : "Readers from an index do not hop to another page. So both indexes need a new entry.",
      ko
        ? "처음부터 페이지마다 조금씩 비워 둔 표(fillfactor)라면 어떨까요?"
        : "What if a little room had been left on every page from the start (fillfactor)?",
      ko
        ? "새 버전이 같은 페이지에 들어갑니다. 이번에는 색인을 건드리지 않습니다."
        : "The new version fits on the same page. This time the indexes are left alone.",
    ]),
  ];
}

export function describe(s: HotState): string {
  const act = {
    none: "처음",
    visits: "조회수 고치기",
    title: "제목 고치기",
    read: "색인으로 찾아 읽기",
    tidy: "페이지 안의 정리",
    entry: "색인에 적기",
    vacuum: "청소",
    spare: "자리를 비워 둔 페이지",
  }[s.act];
  const slots = s.slots.map((x, i) => {
    const n = `자리 ${i + 1}`;
    if (!x) return `${n} 빔`;
    if (x.kind === "note") return `${n} 안내(자리 ${x.to})`;
    if (x.kind === "other") return `${n} 글 ${x.id}`;
    const next = x.next === null ? "" : `, 다음은 자리 ${x.next}`;
    return `${n} 글 7 ${x.title} ${x.visits}${x.dead ? `(옛 버전${next})` : ""}`;
  });
  const list = (xs: readonly Entry[]) => xs.map((e) => `${e.key} 자리 ${e.slot}`).join(", ");
  const path = s.path.length ? `. 거친 자리 ${s.path.join(", ")}` : "";
  return `${act}. ${slots.join(" / ")}. 번호 색인: ${list(s.ids)}. 제목 색인: ${list(s.titles)}${path}`;
}
