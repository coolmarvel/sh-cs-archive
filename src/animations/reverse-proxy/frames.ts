// 앞에 선 서버 (NET-019, CASE-722). 앞의 서버가 할 일과 앱이 할 일을 나눈다. 느린 손님의 시간은 실험에서 잰 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Stop = "browser" | "front" | "disk" | "app";

/** 오가는 말. locked 는 암호로 싸여 있다는 뜻 */
export interface Word {
  from: Stop;
  to: Stop;
  text: "css" | "page" | "file" | "html" | "refused" | "502" | "504" | "wait";
  locked: boolean;
}

export interface ProxyState {
  view: "work" | "down" | "slow";
  word: Word | null;
  app: "up" | "down" | "busy";
  /** 브라우저가 받은 답: 페이지와 파일 */
  got: { page?: "200" | "502" | "504"; file?: "200" };
  /** 앱이 받은 요청의 머리에 적힌 것을 보인다 */
  told: boolean;
  /** 끝에 되짚어 본다 */
  sum: boolean;
  /** 느린 손님에게 줄 것을 앞의 서버가 먼저 받아 두나. null 은 아직 손님만 본 때 */
  keeps: boolean | null;
}

/** 20 MB 를 초당 5 MB 로 받는 손님과, 그동안 앱이 붙들린 시간 (초) */
export const SLOW = { guest: 3.9, passing: 1.75, keeping: 0.01 } as const;
/** 앱의 답을 기다리는 시간의 기본값 (초) */
export const PATIENCE = 60;

const NAME = {
  css: "GET /static/site.css",
  page: "GET /",
  file: "site.css",
  html: "page",
  refused: "refused",
  wait: "no answer",
  "502": "502",
  "504": "504",
} as const;

export const describe = (s: ProxyState): string =>
  s.view === "slow"
    ? `guest ${SLOW.guest} s | app ${s.keeps === null ? "?" : s.keeps ? SLOW.keeping : SLOW.passing} s`
    : [
        s.word
          ? `${s.word.from} to ${s.word.to}: ${NAME[s.word.text]}${s.word.locked ? " (encrypted)" : ""}`
          : "quiet",
        `app ${s.app}`,
        ...(s.got.page ? [`page ${s.got.page}`] : []),
        ...(s.got.file ? [`file ${s.got.file}`] : []),
        ...(s.told ? ["app sees the real client"] : []),
        ...(s.sum ? ["summary"] : []),
      ].join(" | ");

export function scenarios(locale: Locale): Scenario<ProxyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const base: ProxyState = {
    view: "work",
    word: null,
    app: "up",
    got: {},
    told: false,
    sum: false,
    keeps: null,
  };
  const at = (part: Partial<ProxyState>, ko: string, en: string): Frame<ProxyState> => ({
    state: { ...base, ...part },
    caption: say(ko, en),
  });
  const outside = (from: Stop, to: Stop, text: Word["text"]): Word => ({
    from,
    to,
    text,
    locked: true,
  });
  const inside = (from: Stop, to: Stop, text: Word["text"]): Word => ({
    from,
    to,
    text,
    locked: false,
  });

  return [
    {
      label: say("하는 일", "What it does"),
      frames: [
        at(
          {},
          "브라우저는 앞의 서버하고만 말합니다. 페이지를 만드는 앱은 그 뒤에 따로 있습니다.",
          "The browser only talks to the front server. The app that builds pages stands behind it.",
        ),
        at(
          { word: outside("browser", "front", "css") },
          "암호로 싼 요청이 왔습니다. 열쇠는 앞의 서버가 쥐고 있어 여기서 풉니다.",
          "An encrypted request arrives. The front server holds the keys, so it is opened here.",
        ),
        at(
          { word: inside("disk", "front", "file") },
          "site.css 는 제 디스크에 있는 파일입니다. 앱을 부르지 않고 바로 내줍니다.",
          "site.css is a file on its own disk. It is handed out at once, without calling the app.",
        ),
        at(
          { word: outside("browser", "front", "page") },
          "이번에는 / 입니다. 파일이 아니라 앱이 그때그때 만드는 페이지입니다.",
          "Now the request is for /. That is not a file but a page the app builds each time.",
        ),
        at(
          { word: inside("front", "app", "page"), told: true },
          "앱에게 넘깁니다. 앱에게는 앞의 서버만 보이니, 진짜 손님이 누구인지 적어 줍니다.",
          "It is passed on. The app sees only the front server, so a note says who the real client is.",
        ),
        at(
          { word: inside("app", "front", "html"), told: true },
          "앱이 만든 페이지를 돌려줍니다. 이 길에는 암호가 없습니다.",
          "The app hands back the page it built. There is no encryption on this stretch.",
        ),
        at(
          { word: outside("front", "browser", "html"), told: true },
          "앞의 서버가 다시 암호로 싸서 보냅니다. 브라우저는 앱이 있는 줄도 모릅니다.",
          "The front server encrypts it again and sends it. The browser never learns about the app.",
        ),
        at(
          { sum: true, told: true },
          "앞의 서버가 암호와 파일과 손님을 맡습니다. 앱은 페이지만 만들면 됩니다.",
          "The front server takes care of keys, files and visitors. The app only has to build pages.",
        ),
      ],
    },
    {
      label: say("앱이 멈추면", "When the app stops"),
      frames: [
        at(
          { view: "down", app: "down" },
          "앱이 멈췄습니다. 앞의 서버는 아직 돌고 있습니다.",
          "The app has stopped. The front server is still running.",
        ),
        at(
          { view: "down", app: "down", word: outside("browser", "front", "page") },
          "브라우저가 / 를 청합니다. 이름, 연결, 열쇠는 평소처럼 잘 됩니다.",
          "The browser asks for /. The name, the connection and the keys all work as usual.",
        ),
        at(
          { view: "down", app: "down", word: inside("app", "front", "refused") },
          "앞의 서버가 앱에 연결하려 하지만 거절당합니다.",
          "The front server tries to connect to the app and is refused.",
        ),
        at(
          {
            view: "down",
            app: "down",
            word: outside("front", "browser", "502"),
            got: { page: "502" },
          },
          "그래서 502 를 답합니다. 뒤에서 제대로 된 답을 받지 못했다는 말입니다.",
          "So it answers 502. That means it got no proper answer from behind.",
        ),
        at(
          {
            view: "down",
            app: "down",
            word: inside("disk", "front", "file"),
            got: { page: "502", file: "200" },
          },
          "디스크의 파일은 청하면 그대로 나갑니다. 앱이 멈춰도 모양과 그림은 내줄 수 있습니다.",
          "Files on the disk still go out when asked for, even though the app is down.",
        ),
        at(
          { view: "down", app: "busy", word: inside("front", "app", "wait"), got: { file: "200" } },
          `앱이 돌고는 있는데 답이 없다면 기다립니다. nginx 는 ${PATIENCE}초가 기본입니다.`,
          `If the app runs but does not answer, the front server waits. For nginx the default is ${PATIENCE} s.`,
        ),
        at(
          {
            view: "down",
            app: "busy",
            word: outside("front", "browser", "504"),
            got: { page: "504", file: "200" },
          },
          "그래도 답이 없으면 504 입니다. 앱은 아직 그 일을 하고 있을 수 있습니다.",
          "Still nothing, so it answers 504. The app may well be working on it even now.",
        ),
      ],
    },
    {
      label: say("느린 손님", "A slow visitor"),
      frames: [
        at(
          { view: "slow" },
          `회선이 느린 손님이 20 MB 를 받습니다. 다 받는 데 ${SLOW.guest}초가 걸립니다.`,
          `A visitor on a slow line downloads 20 MB. It takes ${SLOW.guest} seconds.`,
        ),
        at(
          { view: "slow", keeps: false },
          `받는 대로 흘려보내면 앱도 ${SLOW.passing}초를 붙들려 있습니다.`,
          `If the data is only passed along, the app is tied up for ${SLOW.passing} seconds as well.`,
        ),
        at(
          { view: "slow", keeps: true },
          `앞의 서버가 먼저 다 받아 두면 앱은 ${SLOW.keeping}초 만에 풀려납니다.`,
          `If the front server takes it all in first, the app is free again after ${SLOW.keeping} s.`,
        ),
        at(
          { view: "slow", keeps: true, sum: true },
          "손님이 기다리는 시간은 같습니다. 그사이 앱은 다른 손님의 페이지를 만듭니다.",
          "The visitor waits just as long. Meanwhile the app builds pages for others.",
        ),
      ],
    },
  ];
}
