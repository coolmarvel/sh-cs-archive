// 페이지에 딸린 파일 (NET-019, CASE-724). 시간은 load.ts 가 왕복으로 셈하고, 0 은 페이지의 첫 조각이 온 때다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { finished, load, oneAtATime, type Asset } from "./load";

export const PICTURES = 12;
export const LIMIT = 6;

const STYLE = { name: "site.css", line: '<link href="site.css">', inside: null };
/** HTML 에 모두 적힌 페이지 */
export const PLAIN: readonly Asset[] = [
  STYLE,
  { name: "app.js", line: '<script src="app.js">', inside: null },
  { name: "cat.png", line: '<img src="cat.png">', inside: null },
];
/** 파일 안에 다른 파일이 적힌 페이지 */
export const NESTED: readonly Asset[] = [
  STYLE,
  { name: "text.css", line: '@import "text.css"', inside: "site.css" },
  { name: "face.woff2", line: 'url("face.woff2")', inside: "text.css" },
];
/** 같은 페이지인데 HTML 이 글꼴을 미리 알려 준다 */
export const HINTED: readonly Asset[] = NESTED.map((asset) =>
  asset.name === "face.woff2"
    ? { ...asset, line: '<link href="face.woff2">', inside: null }
    : asset,
);

export interface FilesState {
  /** HTML 에 적힌 파일, 파일 안의 파일, 미리 알려 준 글꼴, 그림 12개를 받는 연결들 */
  page: "plain" | "nested" | "hinted" | "pictures";
  /** 지금까지 찾은 파일의 수 */
  found: number;
  clock: number;
}

export const ASSETS = { plain: PLAIN, nested: NESTED, hinted: HINTED } as const;

/** 여섯 연결이 그때까지 다 받은 그림의 수 */
export const received = (at: number) =>
  oneAtATime(PICTURES, LIMIT)
    .flat()
    .filter(({ file, until }) => file && until <= at).length;

export function describe(s: FilesState): string {
  if (s.page === "pictures")
    return `at ${s.clock} ms: HTTP/1.1 has ${received(s.clock)} of ${PICTURES}, HTTP/2 has ${s.clock ? PICTURES : 0}`;
  const seen = load(ASSETS[s.page]).slice(0, s.found);
  return [
    `at ${s.clock} ms`,
    ...seen.map(({ name, from, until }) =>
      until <= s.clock ? `${name} here (${from}-${until})` : `${name} asked at ${from}`,
    ),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<FilesState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const at = (
    page: FilesState["page"],
    found: number,
    clock: number,
    ko: string,
    en: string,
  ): Frame<FilesState> => ({ state: { page, found, clock }, caption: say(ko, en) });

  const plain = [
    at(
      "plain",
      0,
      0,
      "페이지의 첫 조각이 왔습니다. 글자뿐이고, 모양과 그림은 파일의 이름만 적혀 있습니다.",
      "The first piece of the page is here. It is only text: styles and pictures are just file names.",
    ),
    at(
      "plain",
      1,
      0,
      "브라우저는 다 오기를 기다리지 않고 읽습니다. site.css 를 보자마자 청합니다.",
      "The browser reads without waiting for the rest. As soon as it sees site.css, it asks for it.",
    ),
    at(
      "plain",
      3,
      0,
      "app.js 와 cat.png 도 청합니다. HTTP/2 라면 모두 같은 연결에 실어 보냅니다.",
      "It asks for app.js and cat.png as well. With HTTP/2 they all go over the same connection.",
    ),
    at(
      "plain",
      3,
      100,
      "왕복 한 번 뒤에 모두 왔습니다. 페이지 하나를 여는 데 요청이 넷이었습니다.",
      "One round trip later everything is here. Opening one page took four requests.",
    ),
  ];
  const nested = [
    at(
      "nested",
      1,
      0,
      "이번에는 글꼴도 쓰는 페이지입니다. 그런데 HTML 에는 site.css 만 적혀 있습니다.",
      "This page uses a font of its own. But the HTML names only site.css.",
    ),
    at(
      "nested",
      2,
      100,
      "site.css 가 왔습니다. 열어 보니 text.css 도 쓰라고 적혀 있어 또 청합니다.",
      "site.css is here. Inside, it says to use text.css too, so the browser asks again.",
    ),
    at(
      "nested",
      3,
      200,
      "text.css 가 오고서야 글꼴의 이름을 압니다. 세 번째로 청합니다.",
      "Only when text.css is here does the browser learn the name of the font. It asks a third time.",
    ),
    at(
      "nested",
      3,
      300,
      "글꼴은 300 ms 에 왔습니다. 하나가 와야 다음 이름을 아니 왕복이 셋입니다.",
      "The font arrives at 300 ms. Each file had to be here before the next name: three round trips.",
    ),
    at(
      "hinted",
      3,
      100,
      "HTML 에 글꼴 이름을 미리 적으면(preload) site.css 와 함께 청해 100 ms 에 옵니다.",
      "If the HTML names the font up front (preload), it is asked for with site.css and is here at 100 ms.",
    ),
    at(
      "hinted",
      3,
      200,
      "모두 오기까지 300 ms 가 200 ms 로 줄었습니다. 늦게 찾을 파일을 먼저 알려 준 덕분입니다.",
      "Everything is here at 200 ms, not 300, because the late file was announced early.",
    ),
  ];
  const last = finished(oneAtATime(PICTURES, LIMIT));
  const pictures = [
    at(
      "pictures",
      0,
      0,
      "작은 그림 12개를 찾았습니다. HTTP/1.1 은 연결 하나로 한 번에 하나씩만 받습니다.",
      "The page names 12 small pictures. HTTP/1.1 gets them one at a time on each connection.",
    ),
    at(
      "pictures",
      0,
      100,
      "그래서 다섯을 더 엽니다. HTTP/2 는 연결 하나로 열둘을 함께 청해 벌써 다 받았습니다.",
      "So it opens five more. HTTP/2 asked for all twelve on one connection and already has them.",
    ),
    at(
      "pictures",
      0,
      200,
      "새 연결을 여는 데 왕복 둘이 듭니다. 그동안 HTTP/1.1 이 받은 그림은 둘뿐입니다.",
      "Opening a connection takes two round trips. Meanwhile HTTP/1.1 has received just two pictures.",
    ),
    at(
      "pictures",
      0,
      300,
      "이제 여섯 연결이 하나씩 받습니다. 그림이 여덟이 되었습니다.",
      "Now six connections get one picture each. That makes eight.",
    ),
    at(
      "pictures",
      0,
      last,
      "나머지 넷까지 400 ms 가 걸렸습니다. HTTP/2 의 네 배입니다.",
      "With the last four it took 400 ms, four times as long as HTTP/2.",
    ),
  ];
  return [
    { label: say("HTML 에 적힌 파일", "Files named in the HTML"), frames: plain },
    { label: say("파일 안에 적힌 파일", "Files named inside files"), frames: nested },
    { label: say("연결 여섯과 하나", "Six connections or one"), frames: pictures },
  ];
}
