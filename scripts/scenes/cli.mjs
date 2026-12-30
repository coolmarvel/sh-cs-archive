// 장면을 사이트 없이 그림으로 본다 (ADR-0022). 작업 컨테이너 안에서 돌린다:
//   npm run docker:run -- npm run scenes -- sheet nat-translation          모든 단계를 한 장에 (시나리오마다)
//   npm run docker:run -- npm run scenes -- film nat-translation:0:3       3단계에서 4단계로 넘어가는 동안의 연속 사진
//   npm run docker:run -- npm run scenes -- look 이름 heap-push:0:2 heap-push:0:2:narrow:en ...   고른 단계들을 한 장에
//   npm run docker:run -- npm run scenes -- audit [slug ...]               그림 검사만 (없으면 모든 장면, 두 언어, 두 크기)
// 옵션: --lang=en  --view=narrow|both  --zoom=0.7. 그림은 .scenes/ 에 남는다(git 이 보지 않는다, 바꾸려면 SCENE_OUT).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { benchPage, openBench, sceneNames } from "./bench.mjs";

const [mode, ...rest] = process.argv.slice(2);
const options = Object.fromEntries(
  rest.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")),
);
const wants = rest.filter((a) => !a.startsWith("--"));
const locale = options.lang ?? "ko";
const views = { both: [true, false], narrow: [false] }[options.view] ?? [true];
const out = process.env.SCENE_OUT ?? ".scenes";
const file = (name) => join(out, `${name}.png`);

const MODES = { serve, sheet, film, look, audit };
if (!(mode in MODES)) {
  console.error(
    `쓰는 법: npm run scenes -- <${Object.keys(MODES).join("|")}> ... (맨 위 설명 참고)`,
  );
  process.exit(1);
}
if (mode === "serve") await serve();
else {
  mkdirSync(out, { recursive: true });
  const names = [
    ...new Set((mode === "look" ? wants.slice(1) : wants).map((w) => w.split(":")[0])),
  ];
  const bench = await openBench(names.length ? { names } : {});
  const browser = await chromium.launch();
  try {
    await MODES[mode](browser, bench.url);
  } finally {
    await browser.close();
    await bench.close();
  }
}

/** e2e/stage.spec.ts 가 쓰는 서버 (playwright.config.ts 가 띄우고 끈다) */
async function serve() {
  const { url } = await openBench({ port: Number(process.env.BENCH_PORT ?? 8085) });
  console.log(url);
}

async function save(page, selector, name) {
  await page.locator(selector).screenshot({ path: file(name) });
  console.log(file(name));
}

async function sheet(browser, url) {
  const page = await benchPage(browser, url);
  for (const want of wants) {
    const [name, only] = want.split(":");
    const sizes = await page.evaluate(
      async ([n, l]) => (await window.bench.load(n, l)).scenarios.map((s) => s.frames.length),
      [name, locale],
    );
    for (const [s, count] of sizes.entries()) {
      if (only && Number(only) !== s) continue;
      for (const wide of views) {
        const cells = Array.from({ length: count }, (_, i) => ({ name, locale, s, i, wide }));
        const zoom = Number(options.zoom ?? (wide ? 0.68 : 0.8));
        await page.evaluate(([list, z]) => window.bench.gallery(list, z), [cells, zoom]);
        await save(page, ".gallery", `${name}-${s}-${wide ? "wide" : "narrow"}-${locale}`);
      }
    }
  }
}

async function look(browser, url) {
  const page = await benchPage(browser, url);
  const [title, ...cells] = wants;
  const list = cells.map((cell) => {
    const [name, s = "0", i = "0", ...more] = cell.split(":");
    const wide = !more.includes("narrow");
    return { name, locale: more.includes("en") ? "en" : "ko", s: Number(s), i: Number(i), wide };
  });
  await page.evaluate(([l, z]) => window.bench.gallery(l, z), [list, Number(options.zoom ?? 0.5)]);
  await save(page, ".gallery", title);
}

/** 넘어가는 동안의 모습. 시계와 움직임을 멈춰 두고 정한 때로 옮겨 가며 찍는다 */
async function film(browser, url) {
  const times = [0, 120, 240, 360, 500, 650, 800, 950, 1200, 1500];
  const wide = views[0];
  const width = Math.round((wide ? 960 : 400) * Number(options.zoom ?? (wide ? 0.68 : 0.95)));
  for (const want of wants) {
    const [name, s = "0", i = "0"] = want.split(":");
    const page = await benchPage(browser, url, { reducedMotion: "no-preference" });
    await page.evaluate(() => {
      const raf = window.requestAnimationFrame.bind(window);
      const waiting = new Map();
      let clock = 0;
      let id = 0;
      performance.now = () => clock;
      window.__seek = (time) => {
        clock = time;
        const calls = [...waiting.values()];
        waiting.clear();
        for (const call of calls) call(clock);
        for (const move of document.getAnimations()) {
          move.pause();
          move.currentTime = time;
        }
        return new Promise((done) => raf(() => raf(done)));
      };
      window.__freeze = () => {
        window.requestAnimationFrame = (call) => (waiting.set(++id, call), id);
        window.cancelAnimationFrame = (n) => waiting.delete(n);
      };
    });
    await page.evaluate((a) => window.bench.open(...a), [name, locale, Number(s), wide, Number(i)]);
    await page.evaluate(() => window.bench.settled().then(window.__freeze));
    await page.evaluate((n) => window.bench.go(n), Number(i) + 1);
    const shots = [];
    for (const time of times) {
      await page.evaluate((t) => window.__seek(t), time);
      const png = await page.locator(".anim__scene").screenshot();
      shots.push(
        `<div><img src="data:image/png;base64,${png.toString("base64")}" />${time}ms</div>`,
      );
    }
    await page.close();
    const strip = await browser.newPage({ viewport: { width: 2000, height: 900 } });
    await strip.setContent(
      `<style>
        body { margin: 0; color: #fff; background: #2a3140; font: 14px sans-serif; }
        #strip { display: flex; flex-wrap: wrap; gap: 8px; width: max-content; max-width: 1990px; padding: 8px; }
        img { display: block; width: ${width}px; }
      </style><div id="strip">${shots.join("")}</div>`,
    );
    await save(strip, "#strip", `film-${name}-${s}-${i}`);
    await strip.close();
  }
}

async function audit(browser, url) {
  const queue = wants.length ? [...wants] : sceneNames();
  const total = queue.length;
  const found = new Map();
  let steps = 0;
  await Promise.all(
    Array.from({ length: Number(options.lanes ?? 3) }, async () => {
      const page = await benchPage(browser, url);
      for (let name = queue.shift(); name; name = queue.shift())
        for (const lang of ["ko", "en"])
          for (const wide of [true, false]) {
            const seen = await page.evaluate((a) => window.bench.audit(...a), [name, lang, wide]);
            steps += seen.steps;
            for (const problem of seen.problems)
              found.set(name, [
                ...(found.get(name) ?? []),
                `${lang} ${wide ? "넓은" : "좁은"} ${problem}`,
              ]);
          }
    }),
  );
  for (const [name, problems] of found) console.log(name, problems);
  console.log(`장면 ${total}개, 단계 ${steps}개, 걸린 장면 ${found.size}개`);
  if (found.size) process.exitCode = 1;
}
