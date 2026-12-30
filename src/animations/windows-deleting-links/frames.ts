// 링크 지우기 (OS-025, CASE-769): 지울 이름이 링크에서 끝나면 링크만, 링크를 지나가면 대상의 진짜 파일이 지워진다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 파일의 처지: 그대로, 방금 바뀜, 지워지는 중, 없음 */
export type Spot = "here" | "changed" | "hit" | "gone";
export interface DeleteState {
  bar: string;
  /** C:\lab 이 남아 있나 */
  lab: boolean;
  /** C:\lab 의 one.txt 와 정션 j */
  own: Spot;
  link: "here" | "picked" | "passed" | "gone";
  /** C:\data 의 a.txt 와 deep 폴더 */
  a: Spot;
  deep: Spot;
  note: { text: string; bad: boolean | null } | null;
}

/** del 에 폴더 이름을 주면 그 안의 파일을 뜻한다. rd 는 그 폴더 자신을 뜻한다 */
export const meant = (command: "rd" | "del", name: string): string =>
  command === "del" && !name.includes("\\") ? `${name}\\*` : name;
/** 이름이 링크에서 끝나나, 링크를 지나가나 */
export const reach = (name: string, link = "j"): "link" | "through" | "elsewhere" =>
  name === link ? "link" : name.startsWith(`${link}\\`) ? "through" : "elsewhere";
/** 하위까지 도는 명령이 정션을 만났을 때 속으로 들어가나 (윈도우 10 22H2 에서 잰 것) */
export const ENTERS = {
  "rd /s": false,
  "del /s": false,
  "attrib /s /d": true,
  "icacls /t": true,
  "takeown /r": true,
  "robocopy /mir": true,
} as const;

export const describe = (s: DeleteState): string =>
  [
    s.bar,
    `lab ${s.lab}`,
    `one.txt ${s.own}`,
    `j ${s.link}`,
    `a.txt ${s.a}`,
    `deep ${s.deep}`,
    s.note?.text ?? "-",
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<DeleteState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (
    bar: string,
    state: Partial<Omit<DeleteState, "bar">>,
    ko: string,
    en: string,
  ): Frame<DeleteState> => ({
    state: {
      lab: true,
      own: "here",
      link: "here",
      a: "here",
      deep: "here",
      note: null,
      ...state,
      bar: `> ${bar}`,
    },
    caption: say(ko, en),
  });
  const good = (ko: string, en: string) => ({ text: say(ko, en), bad: false });
  const bad = (ko: string, en: string) => ({ text: say(ko, en), bad: true });
  const mirror = String.raw`robocopy C:\new C:\lab /mir`;
  const whole = String.raw`rd /s /q C:\lab`;

  return [
    {
      label: say("링크만 지우는 명령", "Only the link is deleted"),
      frames: [
        step(
          "dir",
          {},
          String.raw`j 는 C:\data 를 가리키는 정션입니다. a.txt 와 deep 은 C:\data 에만 있습니다.`,
          String.raw`In C:\lab, j is a junction to C:\data. The file a.txt and the folder deep are only in C:\data.`,
        ),
        step(
          "rd j",
          { link: "picked" },
          "지울 이름이 링크에서 끝납니다. rd 는 링크를 따라가지 않고 링크 자신을 집습니다.",
          "The name to delete ends at the link. rd does not follow the link but takes the link itself.",
        ),
        step(
          "rd j",
          { link: "gone", note: good("정션만 사라졌다", "only the junction is gone") },
          String.raw`정션만 사라지고 C:\data 는 그대로입니다. 대상이 비어 있지 않아도 지워집니다.`,
          String.raw`Only the junction is gone and C:\data is untouched. It works even if the target is not empty.`,
        ),
        step(
          whole,
          { own: "gone", link: "picked" },
          "이번에는 정션이 든 폴더째 지웁니다. 안의 것을 하나씩 지우던 rd 가 정션을 만납니다.",
          "This time we delete the folder with the junction in it. Deleting one thing after another, rd meets j.",
        ),
        step(
          whole,
          {
            lab: false,
            own: "gone",
            link: "gone",
            note: good("정션에서 멈췄다", "it stopped at the junction"),
          },
          String.raw`속으로 들어가지 않고 정션만 떼어 냈습니다. C:\lab 은 사라지고 C:\data 는 남았습니다.`,
          String.raw`It took the junction away without going inside. C:\lab is gone, and C:\data is still there.`,
        ),
      ],
    },
    {
      label: say("속까지 지우는 명령", "What is inside is deleted"),
      frames: [
        step(
          "del j",
          {
            link: "picked",
            note: {
              text: say(
                String.raw`C:\lab\j\*, 계속하시겠습니까(Y/N)?`,
                String.raw`C:\lab\j\*, Are you sure (Y/N)?`,
              ),
              bad: null,
            },
          },
          String.raw`del 에 폴더를 주면 그 안의 파일을 모두 지우라는 뜻입니다. 묻는 글에도 j\* 라고 나옵니다.`,
          String.raw`Give del a folder, and it means all the files inside it. The question it asks says j\* too.`,
        ),
        step(
          "del j",
          { link: "passed", a: "hit" },
          String.raw`j\* 는 링크에서 끝나지 않고 지나갑니다. 링크를 지난 다음은 모두 C:\data 의 것입니다.`,
          String.raw`The name j\* does not end at the link but goes through it. Past the link, everything is in C:\data.`,
        ),
        step(
          "del j",
          {
            a: "gone",
            note: bad("대상의 진짜 파일이 지워졌다", "a real file in the target is gone"),
          },
          String.raw`C:\data 의 진짜 a.txt 가 지워졌습니다. 정션은 남아 있어 잘못된 줄 알아채기 어렵습니다.`,
          String.raw`The real a.txt in C:\data is gone. The junction is still there, so the mistake is hard to notice.`,
        ),
        step(
          String.raw`rd /s /q j\deep`,
          { link: "passed", a: "gone", deep: "hit" },
          String.raw`rd 도 이름이 링크를 지나가면 마찬가지입니다. j\deep 은 C:\data 의 deep 폴더입니다.`,
          String.raw`It is the same with rd when the name goes through the link: j\deep is the folder deep in C:\data.`,
        ),
        step(
          String.raw`rd /s /q j\deep`,
          {
            a: "gone",
            deep: "gone",
            note: bad("대상의 하위 폴더째 지워졌다", "a whole subfolder of the target is gone"),
          },
          "하위 폴더째 사라졌습니다. 이름이 링크에서 끝나는지, 지나가는지가 결과를 가릅니다.",
          "The whole subfolder is gone. What matters is whether the name ends at the link or goes through it.",
        ),
      ],
    },
    {
      label: say("하위까지 도는 명령", "Commands that go into subfolders"),
      frames: [
        step(
          "attrib +r * /s /d",
          { own: "changed", link: "picked" },
          String.raw`C:\lab 의 하위까지 읽기 전용으로 바꾸는 명령입니다. 하나씩 바꾸다가 정션을 만납니다.`,
          String.raw`This makes everything below C:\lab read-only. Changing one thing after another, it meets j.`,
        ),
        step(
          "attrib +r * /s /d",
          {
            own: "changed",
            link: "passed",
            a: "changed",
            deep: "changed",
            note: bad("대상의 파일까지 바뀌었다", "files in the target changed too"),
          },
          String.raw`이 명령은 멈추지 않고 지나갑니다. C:\data 의 파일까지 읽기 전용이 되었습니다.`,
          String.raw`This command does not stop but goes through. The files in C:\data are read-only now too.`,
        ),
        step(
          mirror,
          { link: "picked" },
          "robocopy /mir 는 받는 쪽을 보내는 쪽과 똑같이 맞춥니다. 보내는 쪽에 없는 것은 지웁니다.",
          "robocopy /mir makes the destination match the source. What the source does not have is deleted.",
        ),
        step(
          mirror,
          { link: "passed", a: "hit", deep: "hit" },
          String.raw`C:\new 에는 one.txt 만 있습니다. 그래서 정션 속까지 들어가 C:\data 의 파일을 지웁니다.`,
          String.raw`C:\new has only one.txt. To delete j, it goes into the junction and deletes the files in C:\data.`,
        ),
        step(
          mirror,
          {
            link: "gone",
            a: "gone",
            deep: "gone",
            note: bad("대상 폴더가 비었다", "the target folder is empty"),
          },
          "대상 폴더가 비었습니다. 정션을 건너뛰라는 /xj 를 붙여도 같았습니다. 정션부터 떼고 맞춥니다.",
          "The target folder is empty. Adding /xj, meant to skip junctions, did not help. Remove junctions first.",
        ),
      ],
    },
  ];
}
