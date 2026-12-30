// 화면이 뜨는 때 (NET-019, CASE-725). 시간은 paint.ts 가 셈하고, 0 은 페이지의 첫 조각이 온 때다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { paintedAt, type Page } from "./paint";

/** 늦은 파일은 서버가 500 ms 늦게 준다. 왕복까지 600 ms 다 */
export const PAGES = {
  css: { css: 600, script: null },
  script: { css: 100, script: { at: 600, defer: false } },
  defer: { css: 100, script: { at: 600, defer: true } },
} as const satisfies Record<string, Page>;

export type PageName = keyof typeof PAGES;

export const LINES: Record<PageName, readonly string[]> = {
  css: ['<link href="site.css">', "<h1>", "<p>", "<p>"],
  script: ['<link href="site.css">', '<script src="app.js">', "<h1>", "<p>"],
  defer: ['<link href="site.css">', '<script defer src="app.js">', "<h1>", "<p>"],
};

export interface PaintState {
  page: PageName;
  clock: number;
  /** 다 읽은 줄의 수 */
  read: number;
  /** 멈춰 서 있는 줄 */
  stuck: number | null;
  /** 끝에 견주는 표 */
  compare: boolean;
}

export const painted = (s: PaintState) => s.clock >= paintedAt(PAGES[s.page]);

export function describe(s: PaintState): string {
  if (s.compare)
    return (["script", "defer"] as const)
      .map((name) => `${name}: on screen at ${paintedAt(PAGES[name])} ms`)
      .join(" | ");
  const lines = LINES[s.page];
  return [
    `at ${s.clock} ms`,
    `read ${s.read} of ${lines.length} lines`,
    ...(s.stuck === null ? [] : [`stopped at ${lines[s.stuck]}`]),
    painted(s) ? "the page is on screen" : "the screen is blank",
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<PaintState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const at = (
    page: PageName,
    state: Partial<PaintState>,
    ko: string,
    en: string,
  ): Frame<PaintState> => ({
    state: { page, clock: 0, read: 0, stuck: null, compare: false, ...state },
    caption: say(ko, en),
  });
  return [
    {
      label: say("CSS 가 늦으면", "When the CSS is late"),
      frames: [
        at(
          "css",
          { read: 1 },
          "페이지의 첫 조각이 왔습니다. 첫 줄에 CSS 가 적혀 있어 곧바로 청합니다.",
          "The first piece of the page is here. Its first line names a CSS file, so that is asked for.",
        ),
        at(
          "css",
          { read: 4 },
          "CSS 를 기다리면서도 아래 줄들은 계속 읽습니다. 제목과 글이 있다는 것을 압니다.",
          "While the CSS is on its way, the browser reads on. It knows there is a heading and some text.",
        ),
        at(
          "css",
          { read: 4, clock: 100 },
          "페이지가 다 왔는데도 화면은 비어 있습니다. 어떤 모양으로 그릴지 아직 모릅니다.",
          "The whole page is here, yet the screen is blank. The browser does not know how it should look.",
        ),
        at(
          "css",
          { read: 4, clock: 600 },
          "CSS 가 오자 비로소 그립니다. 화면이 뜬 때는 CSS 가 온 때입니다.",
          "The CSS arrives and only now does it draw. The page appears when the CSS does.",
        ),
      ],
    },
    {
      label: say("스크립트를 만나면", "When it meets a script"),
      frames: [
        at(
          "script",
          { read: 1 },
          "이번에는 CSS 다음 줄에 스크립트가 있습니다. 둘 다 곧바로 청합니다.",
          "This time a script follows the CSS. Both are asked for at once.",
        ),
        at(
          "script",
          { read: 1, stuck: 1 },
          "스크립트는 페이지를 고칠 수 있습니다. 그래서 받아서 돌릴 때까지 여기서 멈춥니다.",
          "A script may change the page. So the browser stops here until it has arrived and run.",
        ),
        at(
          "script",
          { read: 1, stuck: 1, clock: 100 },
          "페이지도 CSS 도 다 왔습니다. 그래도 화면은 비어 있습니다. 아래 줄을 읽지 못했습니다.",
          "The page and the CSS are both here, but the screen is blank: the lines below were not read.",
        ),
        at(
          "script",
          { read: 4, clock: 600 },
          "스크립트가 와서 돌고 나서야 아래를 읽고 그립니다. 500 ms 를 기다렸습니다.",
          "The script arrives and runs, and only then are the lines below read and drawn. A 500 ms wait.",
        ),
      ],
    },
    {
      label: say("defer 를 붙이면", "With defer"),
      frames: [
        at(
          "defer",
          { read: 2 },
          "같은 스크립트에 defer 를 붙였습니다. 청하기만 하고 멈추지 않습니다.",
          "The same script, now with defer. The browser asks for it but does not stop.",
        ),
        at(
          "defer",
          { read: 4 },
          "아래 줄까지 모두 읽었습니다. 이제 CSS 만 오면 그릴 수 있습니다.",
          "It has read every line below. Now it needs just the CSS to draw.",
        ),
        at(
          "defer",
          { read: 4, clock: 100 },
          "CSS 가 와서 그렸습니다. 스크립트는 아직 오는 중입니다.",
          "The CSS arrives and the page is drawn. The script is still on its way.",
        ),
        at(
          "defer",
          { read: 4, clock: 600 },
          "스크립트가 와서 돕니다. 페이지를 다 읽은 뒤라 모든 줄을 고칠 수 있습니다.",
          "The script arrives and runs. The page has been read to the end, so it can change any line.",
        ),
        at(
          "defer",
          { read: 4, clock: 600, compare: true },
          "낱말 하나로 화면이 500 ms 먼저 떴습니다. 받은 파일은 똑같습니다.",
          "One word made the page appear 500 ms sooner. The files are exactly the same.",
        ),
      ],
    },
  ];
}
