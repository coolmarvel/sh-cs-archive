// 청소가 하는 일 (DB-005): 치우지 않을 때, 고치는 사이사이에 치울 때, 파일이 정말 줄어드는 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { PageFile, count, type Page } from "./page-file";

export type Act = "none" | "update" | "read" | "vacuum" | "front" | "back" | "full";

export interface VacuumState {
  pages: readonly Page[];
  act: Act;
  /** 이번 단계에 쓴 버전. "A 2" 처럼 줄의 이름과 값이다 */
  fresh: readonly string[];
  /** 이번 단계에 파일에서 잘라 낸 페이지의 수 */
  cut: number;
}

const FOUR = ["A", "B", "C", "D"];
const TWELVE = [...FOUR, "E", "F", "G", "H", "I", "J", "K", "L"];

export function scenarios(locale: Locale): Scenario<VacuumState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: VacuumState[],
    captions: string[],
  ): Scenario<VacuumState> => ({
    label,
    frames: captions.map((caption, i): Frame<VacuumState> => ({ state: states[i], caption })),
  });
  const shot = (f: PageFile, act: Act, fresh: string[] = [], cut = 0): VacuumState => ({
    pages: f.pages(),
    act,
    fresh,
    cut,
  });

  const a = new PageFile(FOUR);
  const left = [shot(a, "none")];
  for (let i = 0; i < 2; i++) left.push(shot(a, "update", a.updateAll()));
  left.push(shot(a, "read"));

  const b = new PageFile(FOUR);
  const cleaned = [shot(b, "none"), shot(b, "update", b.updateAll())];
  cleaned.push(shot(b, "vacuum", [], b.vacuum()), shot(b, "update", b.updateAll()));

  const c = new PageFile(TWELVE);
  const shrink = [shot(c, "none")];
  c.remove(FOUR);
  shrink.push(shot(c, "front"));
  shrink.push(shot(c, "vacuum", [], c.vacuum()));
  c.remove(TWELVE.slice(8));
  shrink.push(shot(c, "back"));
  shrink.push(shot(c, "vacuum", [], c.vacuum()));
  c.rewrite();
  shrink.push(shot(c, "full"));

  return [
    make(ko ? "치우지 않으면" : "Without cleaning", left, [
      ko
        ? "줄 넷이 한 페이지를 가득 채웠습니다. 글자가 줄의 이름이고 숫자가 값입니다."
        : "Four rows fill one page. The letter is the name of the row, and the number is its value.",
      ko
        ? "넷을 모두 고칩니다. 옛 버전이 자리를 차지하고 있어, 새 버전은 새 페이지에 들어갑니다."
        : "All four are updated. The old versions still take up their places, so the new ones need a new page.",
      ko
        ? "또 모두 고칩니다. 죽은 버전은 그대로 있고 페이지가 하나 더 늘었습니다."
        : "All four are updated again. The dead versions stay, and the file grows by another page.",
      ko
        ? "줄은 넷인데 파일은 세 페이지입니다. 표를 처음부터 읽는 질의는 셋을 다 읽습니다."
        : "Four rows, but a file of three pages. A query that reads the whole table goes through all three.",
    ]),
    make(ko ? "사이사이 치우면" : "Cleaning in between", cleaned, [
      ko
        ? "같은 표입니다. 이번에는 고친 다음에 청소합니다."
        : "The same table. This time it is cleaned after an update.",
      ko
        ? "한 번 고치면 두 페이지가 되는 것은 똑같습니다."
        : "One update makes it two pages, just as before.",
      ko
        ? "청소(VACUUM)가 아무에게도 보이지 않는 버전 넷을 치웁니다. 파일은 그대로 두 페이지입니다."
        : "VACUUM clears away the four versions nobody can see. The file still has two pages.",
      ko
        ? "또 모두 고칩니다. 새 버전이 비워 둔 자리에 들어가 파일이 늘지 않습니다."
        : "All four are updated again. The new versions go into the cleared places, and the file does not grow.",
    ]),
    make(ko ? "파일이 줄어드는 때" : "When the file shrinks", shrink, [
      ko
        ? "줄 열둘이 세 페이지에 차 있습니다. 파일이 언제 작아지는지 봅니다."
        : "Twelve rows fill three pages. When does the file get smaller?",
      ko
        ? "첫 페이지의 줄 넷을 지웁니다. 지운 버전은 아직 자리에 있습니다."
        : "The four rows on the first page are deleted. Their versions are still in place.",
      ko
        ? "청소하면 첫 페이지가 빕니다. 하지만 파일은 세 페이지 그대로입니다."
        : "Cleaning empties the first page. But the file still has three pages.",
      ko
        ? "이번에는 마지막 페이지의 줄 넷을 지웁니다."
        : "Now the four rows on the last page are deleted.",
      ko
        ? "청소가 마지막 페이지를 비우고 파일에서 잘라 냅니다. 앞의 빈 페이지는 그대로입니다."
        : "Cleaning empties the last page and cuts it off the end of the file. The empty page in front stays.",
      ko
        ? "VACUUM FULL 은 남은 줄만 새 파일에 옮겨 적습니다. 그동안 표를 혼자 쥡니다."
        : "VACUUM FULL copies the remaining rows into a new file. Meanwhile it holds the table alone.",
    ]),
  ];
}

export function describe(s: VacuumState): string {
  const doing = {
    none: "처음",
    update: "모두 고치기",
    read: "표를 처음부터 읽기",
    vacuum: "청소",
    front: "앞의 네 줄 지우기",
    back: "뒤의 네 줄 지우기",
    full: "VACUUM FULL",
  }[s.act];
  const pages = s.pages.map(
    (p, i) =>
      `페이지 ${i + 1}: ${p.map((x) => (x ? `${x.row} ${x.value}${x.dead ? "(죽음)" : ""}` : "빈자리")).join(", ")}`,
  );
  return `${doing}. ${pages.join(" / ")}. 지금의 줄 ${count(s.pages, false)}, 죽은 버전 ${count(s.pages, true)}`;
}
