import { expect, type Locator, type Page } from "@playwright/test";
import { test } from "./test";

// 데스크톱(1440x900)과 모바일(Pixel 7) 두 프로젝트에서 같은 시나리오를 돈다 (playwright.config.ts).
// 화면 사진은 test-results/screens/<프로젝트>-<이름>.png 로 남겨 사람이 눈으로도 확인한다.

import { findSection, publishedLessons, sectionLessons } from "../src/content/catalog";
import { ALL_SITE_PAGES, E2E_SCOPE } from "./scope";

/** 묶음 아래 레슨 수 (레슨을 더할 때마다 기대값을 고치지 않도록 목록에서 센다) */
const lessonCount = (topic: string, groups: string[] = []) =>
  sectionLessons(findSection(topic, groups)!).length;
import { GLUE_AFTER, PARTICLES } from "../src/lib/particles";

const LESSON = "/learn/start/how-to-read/";
const ALL_PAGES = ALL_SITE_PAGES;
const TARGET_PAGES = E2E_SCOPE.pages;

/** 쪽을 스무 개씩 나눈다. 한 시험이 길지 않아 브라우저들이 고르게 나눠 맡고, 실패한 자리가 바로 보인다 (ADR-0017) */
const PAGE_CHUNKS = Array.from({ length: Math.ceil(TARGET_PAGES.length / 20) }, (_, i) =>
  TARGET_PAGES.slice(i * 20, (i + 1) * 20),
);

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

async function snap(page: Page, name: string, projectName: string) {
  // 무대의 움직임이 끝난 뒤 찍는다 (찍는 순간이 움직이는 중이면 사람이 사진을 잘못 읽는다)
  await page.waitForTimeout(800);
  await page.screenshot({
    path: `test-results/screens/${projectName}-${name}.png`,
    fullPage: true,
  });
}

/**
 * 페이지에서 줄 사이에 갈라진 단어(공백으로 나눈 조각)와 짧은 식(m × n)을 찾는다. 담는 칸보다 긴 조각은 갈라질 수밖에 없으니 뺀다.
 * svg 글자, 코드 블록(pre), 화면 읽기 전용 글자, keepText 가 묶지 않는 32단위 넘는 조각은 보지 않는다. (CASE-025)
 * root 를 주면 그 요소들 안만 본다(퀴즈 해설처럼 답한 뒤에 나타나는 곳). player 를 주면 그 번째 재생기의 모든 시나리오를
 * 쪽 안에서 처음부터 끝까지 넘기며(단계마다 왕복하면 수십 분이 걸린다) 단계 설명과, 무대와 재생기의 크기를 본다.
 */
async function findBrokenWords(opts?: { root?: string; player?: number }) {
  if (opts?.player !== undefined) {
    const nth = opts.player;
    const found: string[] = [];
    const sizes = new Set<string>();
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    const figure = document.querySelectorAll<HTMLElement>("figure.anim")[nth];
    const radios = figure.querySelectorAll<HTMLButtonElement>(".anim__options [role=radio]");
    const slider = figure.querySelector<HTMLInputElement>("input.anim__seek")!;
    const caption = figure.querySelector<HTMLElement>(".anim__caption")!;
    const narrow = figure.clientWidth < 600;
    /** 그려진 캔버스들. 폭이 바뀌면 재생기가 다음 화면에서 알맞은 하나로 바꾼다 */
    const drawn = () =>
      [...figure.querySelectorAll<SVGSVGElement>("svg.stage-canvas")]
        .map((svg) => `${svg.viewBox.baseVal.width}x${svg.viewBox.baseVal.height}`)
        .join(" ");
    const canvas = narrow ? "400x460" : "960x540";
    /** React 는 누름과 입력을 바로 이어서 그린다. 그래도 안 바뀌면 화면이 그려질 때까지 기다린다 */
    const until = async (done: () => boolean) => {
      for (let t = 0; t < 60 && !done(); t++)
        await (t < 20 ? null : new Promise((next) => requestAnimationFrame(next)));
      return done();
    };
    const room = document.querySelector(".shell__main")!.clientHeight;
    await until(() => drawn() === canvas);
    for (let s = 0; s === 0 || s < radios.length; s++) {
      radios[s]?.click();
      if (!(await until(() => !radios[s] || radios[s].ariaChecked === "true")))
        found.push(`시나리오 ${s}: 바뀌지 않음`);
      for (let i = 0; i <= Number(slider.max); i++) {
        const where = `시나리오 ${s} 단계 ${i}`;
        const before = slider.getAttribute("aria-valuetext");
        const moved = slider.value !== String(i);
        setValue.call(slider, String(i));
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        if (moved && !(await until(() => slider.getAttribute("aria-valuetext") !== before)))
          found.push(`${where}: 넘어가지 않음`);
        found.push(...brokenIn([caption]).map((what) => `${where}: ${what}`));
        const range = document.createRange();
        range.selectNodeContents(caption);
        const lines = range.getBoundingClientRect().height;
        if (Math.round(lines / parseFloat(getComputedStyle(caption).lineHeight)) > (narrow ? 3 : 2))
          found.push(`${where}: 설명이 자리를 넘음`);
        const { height } = figure.querySelector(".anim__scene")!.getBoundingClientRect();
        sizes.add(`${drawn()} 높이 ${Math.round(height)}`);
        if (!narrow && figure.offsetHeight > room)
          found.push(`${where}: 재생기가 본문 칸보다 높음`);
      }
    }
    // 무대는 어느 레슨에서나 같은 크기이고, 쓰는 캔버스 하나만 그린다 (ADR-0015, 0022).
    // 애니메이션 모음의 무대는 창 높이에 맞추므로(ADR-0025) 단계마다 같은지만 본다
    const height = narrow || figure.closest(".gallery") ? "" : "540";
    for (const size of sizes)
      if (sizes.size > 1 || !size.startsWith(`${canvas} 높이 ${height}`))
        found.push(`무대 ${size}`);
    return found;
  }
  return brokenIn(opts?.root ? [...document.querySelectorAll(opts.root)] : [document.body]);

  function brokenIn(roots: Element[]) {
    const found: string[] = [];
    const nodes: Node[] = [];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          const el = n.parentElement;
          if (!el || el.closest("svg, script, style, pre, .sr-only"))
            return NodeFilter.FILTER_REJECT;
          if (!el.getClientRects().length) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    }
    for (const n of nodes) {
      const text = n.textContent ?? "";
      // 낱말, 그리고 한 덩어리로 묶는 식과 수: m × n, n log n, n - 1, n 장, 10 ms (src/lib/keep-words.tsx)
      const words = [
        /\S+/g,
        /\S*[^\s.,:](?: [×÷] \S+)+/g,
        /(?:\S*(?<![A-Za-z])[nE] )?\S*log [nV]\b\S*/g,
        /(?<![A-Za-z0-9])[a-z](?: [-+=] (?:[a-z](?![A-Za-z])|\d+)| (?:번|장|칸|개|배|층|걸음|줄|분의))/g,
        /\d (?:[mnµ]?s|[KMGT]i?B|kB|B|[kKMGT]?bps|[kMG]?Hz|[kc]?m|mm(?!\/)|kg)\b/g,
      ];
      for (const m of words.flatMap((word) => [...text.matchAll(word)])) {
        const range = document.createRange();
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0.5);
        const lines: number[] = [];
        for (const r of rects)
          if (!lines.some((top) => Math.abs(top - r.top) < 3)) lines.push(r.top);
        if (lines.length < 2) continue;
        // keepText 의 한도(32단위, 한글 2)보다 긴 조각은 좁은 화면에서 넘치지 않게 일부러 묶지 않는다
        const units = [...m[0]].reduce(
          (sum, ch) =>
            sum + (/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3\u4e00-\u9fff]/.test(ch) ? 2 : 1),
          0,
        );
        if (units > 32) continue;
        let block = n.parentElement!;
        while (block.parentElement && getComputedStyle(block).display.startsWith("inline"))
          block = block.parentElement;
        const cs = getComputedStyle(block);
        const room = block.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const width = rects.reduce((sum, r) => sum + r.width, 0);
        if (width <= room + 1) found.push(`${block.tagName.toLowerCase()}: ${m[0]}`);
      }
    }
    return found;
  }
}

test("홈은 주제 표와 공개 레슨 링크를 보여 준다", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "CS 학습 아카이브" })).toBeVisible();
  // 주제 칸은 주제마다 하나로 합친 행 머리글 (피드백 2026-12-15)
  for (const topic of ["운영체제", "네트워크", "자료구조와 알고리즘", "데이터베이스"]) {
    await expect(page.getByRole("rowheader", { name: topic })).toBeVisible();
  }
  const os = page.getByRole("rowheader", { name: "운영체제" });
  await expect(os).toHaveAttribute("rowspan", String(lessonCount("os")));
  // 상태 칩은 칸 위에 붙지 않고 세로 가운데
  const chip = page.locator(".home-table__state .sh-chip").first();
  const cell = page.locator("td.home-table__state").first();
  const [c, b] = [await chip.boundingBox(), await cell.boundingBox()];
  expect(Math.abs(c!.y + c!.height / 2 - (b!.y + b!.height / 2))).toBeLessThanOrEqual(2);
  // 단원 칸: 넓은 화면은 따로, 좁은 화면은 숨기고 레슨 위 갈피에 단원부터
  const linuxUnit = page.locator("td.home-table__unit", { hasText: "리눅스" });
  const linuxTrail = page.locator(".home-table__trail", { hasText: "파일 시스템" }).first();
  if (testInfo.project.name === "desktop") {
    await expect(linuxUnit).toBeVisible();
    await expect(linuxUnit).toHaveAttribute("rowspan", String(lessonCount("os", ["linux"])));
    await expect(linuxTrail).toHaveText("파일 시스템 > 리눅스 디렉터리와 마운트", {
      useInnerText: true,
    });
  } else {
    await expect(linuxUnit).toBeHidden();
    await expect(linuxTrail).toHaveText("리눅스 > 파일 시스템 > 리눅스 디렉터리와 마운트", {
      useInnerText: true,
    });
  }
  await snap(page, "home", testInfo.project.name);
  await page.getByRole("main").getByRole("link", { name: "이 아카이브 읽는 법" }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(page.getByRole("heading", { level: 1, name: "이 아카이브 읽는 법" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("단계 재생기: 넘기기, 키보드, 이동, 재생, 시나리오 바꾸기", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto(LESSON);
  const player = page.getByRole("figure", { name: "수를 차례로 더하기" });
  const counter = player.getByTestId("step-counter");
  await player.scrollIntoViewIfNeeded();
  await expect(counter).toHaveText("단계 0 / 6");
  await expect(player.getByRole("button", { name: "이전 단계" })).toBeDisabled();

  const next = player.getByRole("button", { name: "다음 단계" });
  for (let i = 0; i < 3; i++) await next.click();
  await expect(counter).toHaveText("단계 3 / 6");
  await expect(player.getByText("3번째 수 4 를 더합니다. 합은 8 입니다.")).toBeVisible();
  await snap(page, "player-step3", testInfo.project.name);

  await next.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText("단계 2 / 6");
  await page.keyboard.press("Home");
  await expect(counter).toHaveText("단계 0 / 6");

  await player.getByRole("slider", { name: "진행 위치" }).fill("6");
  await expect(counter).toHaveText("단계 6 / 6");
  await expect(player.getByText("수 5개를 모두 더했습니다. 답은 14 입니다.")).toBeVisible();

  // 끝에서 재생하면 처음부터 다시 자동으로 넘어간다
  await player.getByRole("combobox", { name: "재생 속도" }).selectOption("2");
  await player.getByRole("button", { name: "재생" }).click();
  await expect(counter).not.toHaveText("단계 6 / 6");
  await expect(counter).toHaveText("단계 2 / 6", { timeout: 5_000 });
  await player.getByRole("button", { name: "일시정지" }).click();

  // 시나리오를 바꾸면 단계 수가 바뀌고 처음으로 돌아간다
  await player.getByRole("radio", { name: "음수가 섞이면" }).click();
  await expect(counter).toHaveText("단계 0 / 4");
  expect(errors).toEqual([]);
});

test("목차: 넓은 화면은 늘 보이고 좁은 화면은 버튼으로 연다", async ({
  page,
  isMobile,
}, testInfo) => {
  await page.goto("/");
  const nav = page.getByRole("complementary");
  const toggle = page.getByRole("button", { name: "목차" });
  if (!isMobile) {
    await expect(nav).toBeVisible();
    await expect(toggle).toBeHidden();
    return;
  }
  await expect(nav).toBeHidden();
  await toggle.click();
  await expect(nav).toBeVisible();
  await snap(page, "nav-open", testInfo.project.name);
  await nav.getByRole("link", { name: "이 아카이브 읽는 법" }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(nav).toBeHidden();
});

test("탭 아이콘: 모든 화면 틀에 아이콘 링크가 있고 파일이 열린다", async ({ page, request }) => {
  // 두 언어 루트 레이아웃과 404 가 따로라 넷을 다 본다
  for (const path of ["/", "/en/", LESSON, "/no-such-page/"]) {
    await page.goto(path);
    const icons = await page
      .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    expect(icons.map((href) => href.split("?")[0])).toEqual([
      "/favicon.ico",
      "/icon.svg",
      "/apple-icon.png",
    ]);
    for (const href of icons) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()["content-type"], href).toMatch(/^image\//);
    }
  }
});

test("없는 주소는 두 언어 404 화면", async ({ page }) => {
  const response = await page.goto("/learn/nope/missing/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "페이지를 찾을 수 없습니다" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "홈으로" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "CS 학습 아카이브" })).toBeVisible();
});

test("목차 검색: 개념어, 절 제목, 결과 없음, Esc", async ({ page, isMobile }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "목차" }).click();
  const nav = page.getByRole("complementary");
  const box = nav.getByRole("searchbox", { name: "목차 검색" });

  // 띄어쓰기 없이 넣어도 개념어로 레슨을 찾는다
  await box.fill("OSI7계층");
  const results = nav.getByRole("list", { name: "목차 검색" });
  await expect(results).toContainText("OSI 7계층이 하는 일");
  await snap(page, "search-osi", testInfo.project.name);

  // 절 제목 결과는 그 절의 앵커로 이동한다
  await box.fill("단계 재생기");
  await results
    .getByRole("link")
    .filter({ hasText: "절:" })
    .filter({ hasText: "단계 재생기" })
    .click();
  await expect(page).toHaveURL(/\/learn\/start\/how-to-read\/#/);

  // 주제와 묶음 페이지(레슨 목록)는 레슨보다 앞에 나온다 (CASE-059)
  if (isMobile) await page.getByRole("button", { name: "목차" }).click();
  await box.fill("리눅스");
  const first = results.getByRole("link").first();
  await expect(first).toContainText("레슨 목록: 운영체제");
  await expect(first).toHaveAttribute("href", "/learn/os/linux/");

  await box.fill("없는낱말zz");
  await expect(nav.getByRole("status")).toHaveText(
    "검색 결과가 없습니다. 다른 낱말로 찾아 보세요.",
  );
  await box.press("Escape");
  await expect(box).toHaveValue("");
  await expect(nav.getByRole("list", { name: "레슨 목차" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("/ 키로 검색칸에 들어간다", async ({ page, isMobile }) => {
  test.skip(isMobile, "물리 키보드 단축키는 넓은 화면에서만 확인한다");
  await page.goto(LESSON);
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox", { name: "목차 검색" })).toBeFocused();
});

test("검색 결과는 위아래 화살표로 옮겨 다니고 검색칸의 Enter 는 첫 결과를 연다", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "물리 키보드 이동은 넓은 화면에서만 확인한다");
  await page.goto(LESSON);
  const nav = page.getByRole("complementary");
  const box = nav.getByRole("searchbox", { name: "목차 검색" });
  await box.fill("리눅스");
  const links = nav.getByRole("list", { name: "목차 검색" }).getByRole("link");
  await box.press("ArrowDown");
  await expect(links.nth(0)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(links.nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(links.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(links.nth(0)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(box).toBeFocused();
  await box.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(box).toBeFocused();
  await expect(box).toHaveValue("리눅스");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/learn\/os\/linux\/$/);
});

test("검색 목록은 검색칸에 들어갈 때 받고, 못 받으면 다음 입력 때 다시 받는다 (ADR-0019)", async ({
  page,
  isMobile,
}) => {
  const asked: string[] = [];
  let serve: "fail" | "wait" | "pass" = "fail";
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  await page.route("**/search/*.json", async (route) => {
    asked.push(new URL(route.request().url()).pathname);
    if (serve === "fail") return route.abort();
    if (serve === "wait") await held;
    return route.continue();
  });
  await page.goto("/en/learn/start/how-to-read/");
  // 찾기 전에는 받지 않고, 쪽에도 실려 있지 않다(목록 끝 레슨의 절로 확인)
  expect(asked).toEqual([]);
  const list: { sections: { id: string }[] }[] = await (
    await page.request.get("/search/en.json")
  ).json();
  const far = list.at(-1)!.sections[0].id;
  expect(await (await page.request.get(page.url())).text()).not.toContain(far);

  if (isMobile) await page.getByRole("button", { name: "Contents" }).click();
  const nav = page.getByRole("complementary");
  const box = nav.getByRole("searchbox");
  await box.fill("linu");
  await expect(nav.getByRole("status")).toContainText("could not be loaded");
  serve = "wait";
  await box.fill("linux");
  await expect(nav.getByRole("status")).toHaveText("Loading the search list.");
  // 목록이 오기 전에 누른 아래 화살표는 결과가 나오면 듣는다
  await box.press("ArrowDown");
  release();
  serve = "pass";
  const links = nav.getByRole("list").getByRole("link");
  await expect(links.first()).toBeFocused();
  await expect(links.first()).toHaveAttribute("href", "/en/learn/os/linux/");
  const times = asked.length;
  await box.fill("tcp");
  await expect(links.first()).toContainText(/tcp/i);
  expect(asked.length).toBe(times);
  expect(new Set(asked)).toEqual(new Set(["/search/en.json"]));
});

test("언어 전환: 같은 페이지의 영어와 한국어를 오간다", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto(LESSON);
  await page.getByTestId("language-switch").click();
  await expect(page).toHaveURL(/\/en\/learn\/start\/how-to-read\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { level: 1, name: "How to read this archive" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: "Adding numbers one by one" });
  await expect(player.getByTestId("step-counter")).toHaveText("Step 0 / 6");
  await player.getByRole("button", { name: "Next step" }).click();
  const added = "Add number 1, which is 3. The sum is now 3.";
  await expect(player.getByText(added)).toBeVisible();
  // 그림의 이름은 그 언어의 단계 설명이다
  await expect(player.getByRole("img", { name: added })).toBeVisible();
  await snap(page, "lesson-en", testInfo.project.name);

  await page.getByTestId("language-switch").click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await page.getByRole("button", { name: "다음 단계" }).click();
  await expect(
    page.getByRole("img", { name: "1번째 수 3 을 더합니다. 합은 3 입니다." }),
  ).toBeVisible();
  await page.goto("/en/");
  await expect(page.getByRole("heading", { level: 1, name: "CS Study Archive" })).toBeVisible();
  await snap(page, "home-en", testInfo.project.name);
  expect(errors).toEqual([]);
});

test("메뉴바에는 홈, 애니메이션, 사용법, 언어 전환만 있다", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "주 메뉴" });
  await expect(menu.getByRole("link")).toHaveText(["홈", "애니메이션", "사용법"]);
  await expect(page.getByRole("banner").getByRole("link", { name: "sh-cs-archive" })).toHaveCount(
    0,
  );
});

test("넓은 화면: 트리 상자는 패널 벽에서 띄우고 본문은 가운데 둔다", async ({ page, isMobile }) => {
  test.skip(isMobile, "좁은 화면은 본문이 화면 폭을 다 쓴다");
  await page.goto(LESSON);
  const navBox = await page.getByRole("complementary").boundingBox();
  const toggle = await page
    .locator(".sh-tree > li > .sh-tree__row > .sh-tree__toggle")
    .first()
    .boundingBox();
  expect(toggle!.x - navBox!.x).toBeGreaterThanOrEqual(12);

  const main = await page.locator("main").boundingBox();
  const article = await page.locator("main .page").boundingBox();
  const left = article!.x - main!.x;
  const right = main!.x + main!.width - (article!.x + article!.width);
  // 스크롤 막대 폭만큼의 차이는 허용한다
  expect(Math.abs(left - right)).toBeLessThanOrEqual(20);
  expect(left).toBeGreaterThan(40);
  expect(left).toBeLessThan(article!.width / 3);
});

test("운영체제 레슨: 다섯 상태 재생기와 퀴즈 (CASE-013)", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/five-process-states/");
  await expect(
    page.getByRole("heading", { level: 1, name: "다섯 상태와 여섯 전이" }),
  ).toBeVisible();

  const player = page.getByRole("figure", { name: "프로세스 다섯 상태와 여섯 전이" });
  const counter = player.getByTestId("step-counter");
  await player.scrollIntoViewIfNeeded();
  await expect(counter).toHaveText("단계 0 / 5");
  await player.getByRole("slider", { name: "진행 위치" }).fill("4");
  await expect(counter).toHaveText("단계 4 / 5");
  await expect(player.getByText(/입출력이 끝나면 Running\s+이 아니라 Ready/)).toBeVisible();
  await snap(page, "os-player", testInfo.project.name);

  await player.getByRole("radio", { name: "시간 할당 만료" }).click();
  await expect(counter).toHaveText("단계 0 / 4");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const score = quiz.getByTestId("quiz-score");
  await expect(score).toHaveText("맞힌 문제 0개, 푼 문제 0 / 4");
  const q1 = quiz.getByRole("group", { name: "문제 1 / 4" });
  await q1.getByRole("radio", { name: "Waiting" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  const q2 = quiz.getByRole("group", { name: "문제 2 / 4" });
  await q2.getByRole("radio", { name: "Running" }).check();
  await expect(q2.getByRole("status")).toContainText("틀렸습니다. 정답: Ready");
  // 한 번 고르면 다른 보기는 잠긴다
  await expect(q2.getByRole("radio", { name: "New" })).toBeDisabled();
  await expect(score).toHaveText("맞힌 문제 1개, 푼 문제 2 / 4");
  await quiz.scrollIntoViewIfNeeded();
  await snap(page, "os-quiz", testInfo.project.name);
  await quiz.getByRole("button", { name: "다시 풀기" }).click();
  await expect(score).toHaveText("맞힌 문제 0개, 푼 문제 0 / 4");
  await expect(q2.getByRole("radio", { name: "New" })).toBeEnabled();
  expect(errors).toEqual([]);
});

test("Operating systems lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/five-process-states/");
  const player = page.getByRole("figure", { name: "Five process states and six transitions" });
  await player.getByRole("button", { name: "Next step" }).click();
  await expect(player.getByText(/The OS admits P1/)).toBeVisible();
  const quiz = page.getByRole("region", { name: "Check quiz" });
  await quiz
    .getByRole("group", { name: "Question 3 / 4" })
    .getByRole("radio", { name: "1", exact: true })
    .check();
  await expect(quiz.getByTestId("quiz-score")).toHaveText("1 correct, 1 / 4 answered");
});

test("윈도우 경로 레슨의 역슬래시는 원 표시가 아니라 역슬래시 모양이다 (ADR-0006, CASE-023)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/windows-path-kinds/");
  // 고정폭이 아닌 글자에 역슬래시가 있어야(퀴즈 보기의 경로) 한 글자 글꼴이 쓰인다
  const plain = await page.evaluate(() => {
    const walker = document.createTreeWalker(
      document.querySelector("article") ?? document.body,
      NodeFilter.SHOW_TEXT,
    );
    let n = 0;
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (!el || !walker.currentNode.textContent?.includes("\\")) continue;
      if (getComputedStyle(el).fontFamily.replace(/"/g, "").startsWith("sh-backslash")) n++;
    }
    return n;
  });
  expect(plain).toBeGreaterThan(0);
  const backslashFont = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((f) => f.family.replace(/"/g, "") === "sh-backslash")
      .map((f) => f.status);
  });
  expect(backslashFont).toContain("loaded");
  expect(errors).toEqual([]);
});

test("넓은 화면의 레슨 오른쪽 쪽 목차: 왼쪽 목차 | 본문 | 쪽 목차 세 영역, 트리, 한 줄 줄임과 한 줄 말풍선, 지금 절, 보통 폭에서는 숨김 (CASE-045)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "넓은 화면 전용");
  await page.goto("/learn/network/os-stub-resolver/");
  const toc = page.getByRole("navigation", { name: "이 페이지" });
  // 1440 폭은 본문 칸이 1240px 보다 좁아 숨긴다
  await expect(toc).toBeHidden();
  await page.setViewportSize({ width: 1920, height: 1000 });
  await expect(toc).toBeVisible();
  const links = toc.getByRole("link");
  await expect(links).toHaveCount(await page.locator(".lesson__body h2, .lesson__body h3").count());
  // ### 은 ## 아래 안쪽 목록(점선 트리)
  await expect(toc.locator(".lesson-toc__tree > li > ul > li")).toHaveCount(
    await page.locator(".lesson__body h3").count(),
  );
  await expect(links.first()).toHaveAttribute("aria-current", "location");
  // 왼쪽 목차와 본문 사이 = 본문과 쪽 목차 사이(48px 이상), 쪽 목차는 본문 칸 오른쪽 끝(스크롤 막대 제외)에 붙는다
  const gaps = await page.evaluate(() => {
    const main = document.getElementById("main")!;
    const m = main.getBoundingClientRect();
    const right = m.left + main.clientLeft + main.clientWidth;
    const a = document.querySelector("article.lesson")!.getBoundingClientRect();
    const t = document.querySelector(".lesson-toc")!.getBoundingClientRect();
    return { left: a.left - m.left, between: t.left - a.right, right: right - t.right };
  });
  expect(Math.abs(gaps.left - gaps.between)).toBeLessThanOrEqual(1);
  expect(gaps.left).toBeGreaterThanOrEqual(47);
  expect(Math.abs(gaps.right)).toBeLessThanOrEqual(1);
  // 항목은 한 줄: 넘친 항목은 "..." 로 줄고, 마우스를 올리면 그 자리에 전체 제목이 한 줄로(오른쪽 끝을 행 끝에 맞춤)
  for (const h of await links.evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect().height),
  ))
    expect(h).toBeLessThan(24);
  const cutIndex = await links.evaluateAll((els) =>
    els.findIndex((e) => e.scrollWidth > e.clientWidth + 1),
  );
  const cutRow = toc.locator(".lesson-toc__row").nth(cutIndex);
  const tip = toc.locator(".lesson-toc__tip");
  await expect(tip).toBeHidden();
  await cutRow.locator(".lesson-toc__link").hover();
  await expect(tip).toBeVisible();
  expect(await tip.textContent()).toBe(await cutRow.locator(".lesson-toc__link").textContent());
  const tipBox = (await tip.boundingBox())!;
  const rowBox = (await cutRow.boundingBox())!;
  expect(tipBox.height).toBeLessThan(24);
  expect(tipBox.width).toBeGreaterThan(rowBox.width);
  expect(Math.abs(tipBox.x + tipBox.width - (rowBox.x + rowBox.width))).toBeLessThanOrEqual(1);
  await snap(page, "lesson-toc", testInfo.project.name);
  // 절을 누르면 그 절로 내려가고 표시가 따라간다. 목차는 붙어 있어 계속 보인다
  const target = links.nth(3);
  await target.click();
  await expect(target).toHaveAttribute("aria-current", "location");
  await expect(links.first()).not.toHaveAttribute("aria-current", "location");
  await expect(toc).toBeInViewport();
});

test("긴 쪽 목차: 화면보다 길면 목록만 따로 스크롤하고, 본문을 읽으면 지금 절을 따라간다 (CASE-330)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "넓은 화면 전용");
  // 레슨을 잘게 나눈 뒤로 절이 많은 쪽도 제목이 열두 개라, 창을 낮춰 목록이 넘치게 한다
  await page.setViewportSize({ width: 1920, height: 300 });
  await page.goto("/learn/network/os-stub-resolver/");
  const toc = page.getByRole("navigation", { name: "이 페이지" });
  const list = toc.locator(".lesson-toc__tree");
  const main = page.locator("#main");
  const links = toc.getByRole("link");
  const inList = (index: number) =>
    links.nth(index).evaluate((el) => {
      const r = el.getBoundingClientRect();
      const l = el.closest(".lesson-toc__tree")!.getBoundingClientRect();
      return r.top >= l.top - 1 && r.bottom <= l.bottom + 1;
    });
  const last = (await links.count()) - 1;
  // 목차는 본문 칸 안에 들어오고, 넘치는 만큼은 목록이 스스로 스크롤한다
  expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight + 20)).toBe(true);
  const navBox = (await toc.boundingBox())!;
  const mainBox = (await main.boundingBox())!;
  expect(navBox.y + navBox.height).toBeLessThanOrEqual(mainBox.y + mainBox.height - 15);
  expect(await inList(last)).toBe(false);

  // 목록 위에서 휠을 굴리면 끝 항목까지 보이고 본문과 제목은 그대로다
  await list.hover();
  await page.mouse.wheel(0, 3000);
  await expect.poll(() => inList(last)).toBe(true);
  expect(await main.evaluate((el) => el.scrollTop)).toBe(0);
  await expect(toc.locator(".lesson-toc__title")).toBeInViewport();
  await snap(page, "lesson-toc-scrolled", testInfo.project.name);

  // 아래로 내린 목록에서도 줄인 제목의 말풍선은 잘리지 않고 그 행에 붙는다
  const cut = await links.evaluateAll((els) => {
    const l = els[0].closest(".lesson-toc__tree")!.getBoundingClientRect();
    return els.findIndex(
      (e) => e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().top > l.top + 40,
    );
  });
  await links.nth(cut).hover();
  const tip = toc.locator(".lesson-toc__tip");
  await expect(tip).toBeVisible();
  const tipBox = (await tip.boundingBox())!;
  const rowBox = (await toc.locator(".lesson-toc__row").nth(cut).boundingBox())!;
  expect(Math.abs(tipBox.y - rowBox.y)).toBeLessThanOrEqual(1);
  expect(tipBox.width).toBeGreaterThan(rowBox.width);

  // 손으로 내려 둔 목록은 지금 절이 그대로인 동안 제자리다
  expect(await inList(0)).toBe(false);
  // 본문을 처음부터 끝까지 읽으면 어느 때나 지금 절이 목록 안에 보인다
  const height = await main.evaluate((el) => el.scrollHeight - el.clientHeight);
  await main.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(links.nth(last)).toHaveAttribute("aria-current", "location");
  const seen = new Set<number>();
  for (let i = 0; i <= 20; i++) {
    await main.evaluate((el, top) => el.scrollTo(0, top), (height * i) / 20);
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))),
    );
    const now = await links.evaluateAll((els) =>
      els.findIndex((e) => e.getAttribute("aria-current") === "location"),
    );
    seen.add(now);
    await expect.poll(() => inList(now)).toBe(true);
  }
  expect(seen.has(last)).toBe(true);
  expect(seen.size).toBeGreaterThan(5);
});

test("단계 주소: 시나리오와 단계를 주소로 열고, 복사 단추가 지금 단계 주소를 만든다 (ADR-0010)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  // 시나리오 하나: 일 칸과 요일 칸의 둘째 시나리오(별로 시작하면) 3단계
  await page.goto("/learn/os/cron-day-fields/?s=1&step=3#anim-1");
  const cron = page.locator("figure.anim#anim-1");
  await expect(cron.getByRole("radio", { checked: true })).toHaveText("별로 시작하면");
  await expect(cron.getByTestId("step-counter")).toHaveText(/^단계 3 \/ /);
  await expect(cron).toBeInViewport();
  await expect(cron).toBeFocused();
  // 시나리오를 바꿔도 주소를 또 적용하지 않는다
  await cron.getByRole("radio").first().click();
  await expect(cron.getByTestId("step-counter")).toHaveText(/^단계 0 \/ /);

  // 쪽에 없는 재생기를 가리키면 있는 재생기를 옮기지 않는다
  await page.goto("/learn/os/cron-day-fields/?step=2#anim-2");
  await expect(page.locator("figure.anim#anim-1").getByTestId("step-counter")).toHaveText(
    /^단계 0 \/ /,
  );

  // 복사 단추: 주소 표시줄에 지금 시나리오와 단계가 들어간다
  await page.goto("/learn/os/trylock-and-livelock/");
  const dl = page.getByRole("figure", { name: "trylock 물러서기와 라이브락" });
  await dl.getByRole("radio", { name: "무작위 백오프" }).click();
  await dl.getByRole("button", { name: "다음 단계" }).click();
  await dl.getByRole("button", { name: "다음 단계" }).click();
  await dl.getByRole("button", { name: "이 단계 주소 복사" }).click();
  await expect(page).toHaveURL(/\/learn\/os\/trylock-and-livelock\/\?s=2&step=2#anim-1$/);
  await expect(dl.locator(".sh-statusbar")).toContainText(/주소 복사함|주소 표시줄에 넣음/);
  await dl.getByRole("button", { name: "다음 단계" }).click();
  await expect(dl.locator(".sh-statusbar")).not.toContainText(/주소 복사함|주소 표시줄에 넣음/);
  // 새로 열면 같은 자리
  await page.reload();
  await expect(dl.getByRole("radio", { checked: true })).toHaveText("무작위 백오프");
  await expect(dl.getByTestId("step-counter")).toHaveText("단계 2 / 3");
  expect(errors).toEqual([]);
});

test("직접 입력: 적은 값으로 단계를 새로 만들고, 읽지 못하면 까닭을 알리고, 주소로 같은 값을 다시 연다 (ADR-0024, CASE-837)", async ({
  page,
  isMobile,
}) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/insertion-sort/");
  const player = page.locator("figure.anim#anim-1");
  const counter = player.getByTestId("step-counter");
  await expect(player.getByRole("textbox")).toHaveCount(0);
  await player.getByRole("radio", { name: "직접 입력" }).click();
  const cards = player.getByRole("textbox", { name: "카드" });
  await expect(cards).toHaveValue("5 3 8 1 4");
  // 글자가 16px 보다 작으면 아이폰이 초점을 받을 때 쪽을 확대한다 (DESIGN.md 17.10)
  if (isMobile) await expect(cards).toHaveCSS("font-size", "16px");

  // 입력칸에서는 스페이스와 화살표가 글을 고친다. Enter 로 넣으면 초점이 재생기로 가서 화살표가 단계를 넘긴다
  await cards.fill("3 1");
  await cards.press("End");
  await cards.press("Space");
  await cards.press("2");
  await cards.press("ArrowLeft");
  await expect(cards).toHaveValue("3 1 2");
  await expect(counter).toHaveText(/^단계 0 \/ /);
  await cards.press("Enter");
  await expect(player).toBeFocused();
  await expect(counter).toHaveText("단계 0 / 3");
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(player.locator(".anim__caption")).toHaveText(
    "3장이 정렬되었습니다. 모두 3번 견줬습니다.",
  );

  // 읽지 못한 글은 까닭으로 바뀌고 앞의 장면은 그대로다. 고치면 까닭이 사라진다
  await cards.fill("3 x 2");
  await player.getByRole("button", { name: "적용" }).click();
  await expect(player.locator(".anim__notes")).toHaveText("수가 아닌 것이 있습니다: x");
  await expect(cards).toHaveAttribute("aria-invalid", "true");
  await expect(counter).toHaveText("단계 3 / 3");
  await cards.fill("3 1 2");
  await expect(cards).not.toHaveAttribute("aria-invalid", "true");
  await expect(player.locator(".anim__notes")).toContainText("2개에서 8개");

  // 단계 주소에 값도 담긴다
  await player.getByRole("button", { name: "이 단계 주소 복사" }).click();
  await expect(page).toHaveURL(/\/learn\/dsa\/insertion-sort\/\?s=3&step=3&v=3\+1\+2#anim-1$/);
  await page.reload();
  await expect(player.getByRole("radio", { checked: true })).toHaveText("직접 입력");
  await expect(cards).toHaveValue("3 1 2");
  await expect(counter).toHaveText("단계 3 / 3");

  // [무작위] 는 받을 수 있는 값을 골라 바로 처음 단계부터 보인다
  await player.getByRole("button", { name: "무작위" }).click();
  await expect(cards).not.toHaveValue("3 1 2");
  await expect(counter).toHaveText(/^단계 0 \/ [4-8]$/);
  await expect(player.locator(".sh-field-error")).toHaveCount(0);

  // 칸이 둘인 장면: 글의 링크가 두 칸을 모두 채운다
  await page.goto("/learn/dsa/bst-find-and-insert/");
  await expect(async () => {
    await page.getByRole("link", { name: "10 20 30 40 50 60 70 을 넣고 70 찾기" }).click();
    await expect(counter).toHaveText("단계 0 / 7", { timeout: 1000 });
  }).toPass();
  await expect(player.getByRole("textbox", { name: "나무에 넣은 값" })).toHaveValue(
    "10 20 30 40 50 60 70",
  );
  await expect(player.getByRole("textbox", { name: "찾는 값" })).toHaveValue("70");
  await player.getByRole("slider", { name: "진행 위치" }).fill("7");
  await expect(player.locator(".anim__caption")).toHaveText(
    "70 을 찾았습니다. 그런데 7개를 모두 보아야 했습니다.",
  );
  // 다른 시나리오를 고르면 입력 줄이 사라진다
  await player.getByRole("radio").first().click();
  await expect(player.getByRole("textbox")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("재생기 전체 화면: 단추와 F 키로 들어가고 나오며, 장면이 화면 높이를 채우고 키가 그대로 듣는다", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/opposite-lock-order/");
  const player = page.getByRole("figure", {
    name: "반대 순서 잠금과 교착 상태",
  });
  await player.scrollIntoViewIfNeeded();
  const isFull = () =>
    page.evaluate(() => document.fullscreenElement === document.querySelector("figure.anim"));
  // 단추는 수화 뒤 브라우저가 요소 전체 화면을 지원할 때만 생긴다
  await player.getByRole("button", { name: "전체 화면", exact: true }).click();
  await expect.poll(isFull).toBe(true);
  const exit = player.getByRole("button", { name: "전체 화면 끝내기" });
  await expect(exit).toHaveAttribute("aria-pressed", "true");
  const viewport = page.viewportSize()!;
  const scene = (await player.locator(".anim__scene").boundingBox())!;
  expect(scene.height).toBeGreaterThan(viewport.height * 0.5);
  const svg = (await player.locator(".anim__scene .stage-svg:visible").boundingBox())!;
  expect(svg.y).toBeGreaterThanOrEqual(scene.y - 0.5);
  expect(svg.y + svg.height).toBeLessThanOrEqual(scene.y + scene.height + 0.5);
  // 초점이 재생기에 있어 화살표가 그대로 단계를 옮긴다
  await page.keyboard.press("ArrowRight");
  await expect(player.getByTestId("step-counter")).toHaveText("단계 1 / 5");
  // 시나리오를 바꿔도 전체 화면, 고른 속도, 초점이 그대로다
  const speed = player.getByRole("combobox", { name: "재생 속도" });
  await speed.selectOption("0.5");
  const other = player.getByRole("radio", { checked: false }).first();
  const name = await other.innerText();
  await other.click();
  const chosen = player.getByRole("radio", { checked: true });
  await expect(chosen).toHaveText(name);
  await expect(chosen).toBeFocused();
  await expect(player.getByTestId("step-counter")).toHaveText(/^단계 0 /);
  await expect(speed).toHaveValue("0.5");
  expect(await isFull()).toBe(true);
  // F 로 나오고 다시 들어간다
  await page.keyboard.press("f");
  await expect.poll(isFull).toBe(false);
  await expect(player.getByRole("button", { name: "전체 화면", exact: true })).toBeVisible();
  await player.focus();
  await page.keyboard.press("f");
  await expect.poll(isFull).toBe(true);
  await exit.click();
  await expect.poll(isFull).toBe(false);
  expect(errors).toEqual([]);
});

/** 재생기를 마지막 단계 바로 앞에 두고 스페이스바로 재생한다 */
async function playLastStep(player: Locator) {
  const slider = player.getByRole("slider");
  await slider.fill(String(Number(await slider.getAttribute("max")) - 1));
  await player.focus();
  await player.press("Space");
}

test("애니메이션 모음: 재생 목록을 골라 끝까지 재생하면 다음 시나리오, 다음 애니메이션으로 이어진다 (ADR-0025, CASE-843)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "애니메이션", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "애니메이션 모음" })).toBeVisible();
  await snap(page, "gallery", testInfo.project.name);
  await page.getByRole("table").getByRole("link", { name: "정렬", exact: true }).click();
  await expect(page).toHaveURL(/\/gallery\/dsa\/\?scene=insertion-sort$/);

  // 재생기는 한 번에 하나이고, 이름, 목록, 탭 제목이 지금 장면을 가리킨다
  const player = page.locator("figure.anim");
  const chosen = player.getByRole("radio", { checked: true });
  const status = player.locator(".sh-statusbar .sh-pane--grow");
  const list = page.getByRole("navigation", { name: "재생 목록" });
  const now = list.locator("[aria-current]");
  await expect(player).toHaveAccessibleName("한 장씩 제자리에 끼우며 정렬하기");
  await expect(now).toContainText("삽입 정렬");
  await expect(page).toHaveTitle(/^삽입 정렬: 손에 든 카드처럼 제자리에 끼운다 \| /);
  await snap(page, "gallery-player", testInfo.project.name);

  // 시나리오의 끝에서는 다음 시나리오로
  await player.getByRole("combobox", { name: "재생 속도" }).selectOption("2");
  await playLastStep(player);
  await expect(chosen).toHaveText("거의 정렬됨", { timeout: 10_000 });
  await expect(status).toHaveText("재생 중");

  // 재생하며 보던 중에 고른 시나리오는 바로 재생한다
  await player.getByRole("radio", { name: "거꾸로 놓임" }).click();
  await expect(player.getByTestId("step-counter")).toHaveText(/^단계 0 \/ /);
  await expect(status).toHaveText("재생 중");

  // 마지막 시나리오의 끝에서는 다음 장면으로. 전체 화면, 초점, 속도, 재생이 이어지고 방문 기록은 늘지 않는다
  await player.focus();
  await page.keyboard.press("f");
  const screen = page.locator(".gallery__screen");
  const isFull = () => screen.evaluate((el) => document.fullscreenElement === el);
  await expect.poll(isFull).toBe(true);
  const entries = await page.evaluate(() => history.length);
  await playLastStep(player);
  await expect(player).toHaveAccessibleName("정렬된 두 줄을 한 줄로 합치기", { timeout: 10_000 });
  await expect(page).toHaveURL(/\?scene=merge-two-runs$/);
  await expect(status).toHaveText("재생 중");
  await expect(player).toBeFocused();
  await expect(player.getByRole("combobox", { name: "재생 속도" })).toHaveValue("2");
  expect(await isFull()).toBe(true);
  expect(await page.evaluate(() => history.length)).toBe(entries);

  // N 다음, P 이전. 손으로 멈춘 뒤에는 다음 장면도 멈춰서 기다린다
  await page.keyboard.press("n");
  await expect(player).toHaveAccessibleName("옆끼리 합쳐 두 배씩 긴 줄 만들기");
  await expect(status).toHaveText("재생 중");
  await page.keyboard.press("ArrowRight");
  await expect(status).toHaveText("정지");
  await page.keyboard.press("p");
  await expect(player).toHaveAccessibleName("정렬된 두 줄을 한 줄로 합치기");
  await expect(status).toHaveText("정지");
  await page.keyboard.press("f");
  await expect.poll(isFull).toBe(false);
  expect(errors).toEqual([]);
});

test("애니메이션 모음: 재생 목록의 끝과, 이어서 재생을 끈 시나리오의 끝에서 멈춘다 (CASE-844)", async ({
  page,
}) => {
  await page.goto("/gallery/dsa/?scene=external-sort");
  const player = page.locator("figure.anim");
  const status = player.locator(".sh-statusbar .sh-pane--grow");
  const auto = page.getByRole("checkbox", { name: "이어서 재생" });
  await expect(page.locator(".gallery__place")).toHaveText("12 / 12");
  await player.getByRole("combobox", { name: "재생 속도" }).selectOption("2");
  await player.getByRole("radio").last().click();
  await playLastStep(player);
  await expect(status).toHaveText("끝", { timeout: 10_000 });
  await expect(page).toHaveURL(/\?scene=external-sort$/);

  // 단추로는 다음 재생 목록으로 넘어간다
  await page.getByRole("button", { name: "다음 애니메이션" }).click();
  await expect(page.locator(".gallery__place")).toHaveText(/^1 \/ /);
  await auto.uncheck();
  const chosen = player.getByRole("radio", { checked: true });
  const first = await chosen.innerText();
  await playLastStep(player);
  await expect(status).toHaveText("끝", { timeout: 10_000 });
  await expect(chosen).toHaveText(first);
});

test("애니메이션 모음: 장면의 파일이 늦게 와도 마지막에 고른 장면으로 간다 (CASE-848)", async ({
  page,
}) => {
  await page.goto("/gallery/dsa/?scene=insertion-sort");
  const player = page.locator("figure.anim");
  const first = "한 장씩 제자리에 끼우며 정렬하기";
  await expect(player).toHaveAccessibleName(first);
  await page.route("**/_next/static/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3_000));
    await route.continue();
  });

  // 빨리 두 번 누르면 두 칸을 간다. 파일을 받는 동안에는 앞 장면이 그대로 보인다
  await player.focus();
  await page.keyboard.press("n");
  await page.keyboard.press("n");
  await expect(page).toHaveURL(/\?scene=merge-sort$/);
  await expect(player).toHaveAccessibleName(first);
  await expect(player).toHaveAccessibleName("옆끼리 합쳐 두 배씩 긴 줄 만들기", {
    timeout: 10_000,
  });

  // 고른 장면의 파일을 받는 동안 앞 장면이 끝나도 재생 목록의 다음 장면으로 가지 않는다
  const count = player.getByTestId("step-counter");
  await player.getByRole("combobox", { name: "재생 속도" }).selectOption("2");
  const radios = player.getByRole("radio");
  if ((await radios.count()) > 0) await radios.last().click();
  await playLastStep(player);
  await expect(count).toHaveText(/^단계 (\d+) \/ \1$/, { timeout: 10_000 });
  await page.getByRole("navigation", { name: "재생 목록" }).getByRole("link").last().click();
  await expect(player).toHaveAccessibleName("메모리보다 큰 줄 정렬하기", { timeout: 10_000 });
  await expect(page).toHaveURL(/\?scene=external-sort$/);
});

test("애니메이션 모음: 고른 장면은 주소에 남아 뒤로 가기, 새로 고침, 단계 주소, 언어 전환이 그대로 듣는다 (CASE-845)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  // 묶음 쪽에서 그 묶음의 첫 장면으로
  await page.goto("/learn/dsa/sorting/");
  await page.getByRole("link", { name: "애니메이션만 이어 보기" }).click();
  await expect(page).toHaveURL(/\/gallery\/dsa\/\?scene=insertion-sort$/);
  const player = page.locator("figure.anim");
  const list = page.getByRole("navigation", { name: "재생 목록" });

  // 목록에서 고르면 재생기가 보이는 곳으로 가고, 초점을 받아 화살표가 바로 듣는다
  await list.getByRole("link", { name: /퀵 정렬: 기준은 제자리에/ }).click();
  await expect(player).toHaveAccessibleName("기준이 한 장씩 제자리에 앉기");
  await expect(player).toBeFocused();
  await expect(player.locator(".anim__stage")).toBeInViewport();
  await page.keyboard.press("ArrowRight");
  await expect(player.getByTestId("step-counter")).toHaveText(/^단계 1 \/ /);
  await page.goBack();
  await expect(player).toHaveAccessibleName("한 장씩 제자리에 끼우며 정렬하기");
  await page.goForward();
  await expect(player).toHaveAccessibleName("기준이 한 장씩 제자리에 앉기");

  // 단계 주소에 장면이 담긴다. 새로 고쳐도, 영어로 바꿔도 같은 장면의 같은 단계다
  await player.getByRole("radio", { name: "층으로 보기" }).click();
  await player.getByRole("slider", { name: "진행 위치" }).fill("2");
  await player.getByRole("button", { name: "이 단계 주소 복사" }).click();
  await expect(page).toHaveURL(/\/gallery\/dsa\/\?scene=quick-sort&s=1&step=2#anim-1$/);
  await page.reload();
  await expect(player.getByRole("radio", { checked: true })).toHaveText("층으로 보기");
  await expect(player.getByTestId("step-counter")).toHaveText(/^단계 2 \/ /);
  await page.getByTestId("language-switch").click();
  await expect(page).toHaveURL(/\/en\/gallery\/dsa\/\?scene=quick-sort&s=1&step=2#anim-1$/);
  await expect(player).toHaveAccessibleName("Pivots taking their seats, one by one");
  await expect(player.getByRole("radio", { checked: true })).toHaveText("Layer by layer");
  await expect(player.getByTestId("step-counter")).toHaveText(/^Step 2 \/ /);

  // 재생 목록을 바꾸면 그 목록의 첫 장면, 없는 이름이면 주제의 첫 장면, [레슨 읽기]는 그 장면의 레슨
  await page.getByRole("combobox", { name: "Playlist" }).selectOption("Heaps and priority queues");
  await expect(page).toHaveURL(/\/en\/gallery\/dsa\/\?scene=priority-queue$/);
  await expect(page.locator(".gallery__place")).toHaveText(/^1 \/ /);
  await page.getByRole("link", { name: "Read the lesson" }).click();
  await expect(page).toHaveURL(/\/en\/learn\/dsa\/priority-queue\/$/);
  await page.goto("/gallery/dsa/?scene=no-such");
  await expect(list.locator("[aria-current]")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("레슨 글의 바로 가기 링크는 같은 쪽 재생기를 그 단계로 옮기고 뒤로 가기로 앞 단계에 돌아간다 (ADR-0010)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  const firstLost = "첫 조각(오프셋 0)을 잃었다면 ICMP 없이 카운터만 올리고 조용히 버린다.";
  const holeStep1 = "B 가 frag1(0..551)을 채운다. MF=1 이라 전체 길이는 아직 모른다.";
  await page.goto("/learn/network/ip-reassembly-and-loss/");
  const player = page.getByRole("figure", {
    name: "목적지 재조립 버퍼와 조각 손실 시한",
  });
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const toFirstLost = page.locator('a[data-step-link][href="?s=1&step=4#anim-1"]');
  await expect(toFirstLost).toHaveText("첫 조각 손실 시 침묵 4단계");
  await expect(async () => {
    await toFirstLost.click();
    await expect(player.getByRole("img", { name: firstLost })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page).toHaveURL(/\/learn\/network\/ip-reassembly-and-loss\/\?s=1&step=4#anim-1$/);
  await expect(player.getByRole("radio", { name: "가운데 vs 첫 조각 손실" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(player).toBeInViewport();
  // 단계를 옮긴 뒤 같은 링크를 다시 누르면 그 단계로 돌아간다
  await slider.fill("0");
  await toFirstLost.click();
  await expect(slider).toHaveValue("4");
  // 다른 시나리오를 가리키는 링크
  await page.locator('a[data-step-link][href="?s=0&step=1#anim-1"]').click();
  await expect(player.getByRole("img", { name: holeStep1 })).toBeVisible();
  await expect(page).toHaveURL(/\?s=0&step=1#anim-1$/);
  // 뒤로 가기: 앞의 주소로 돌아가 그 시나리오와 단계를 다시 맞춘다
  await page.goBack();
  await expect(page).toHaveURL(/\?s=1&step=4#anim-1$/);
  await expect(player.getByRole("img", { name: firstLost })).toBeVisible();
  expect(errors).toEqual([]);
});

test("재생기에 초점이 있는 동안만 상태 줄에 키 안내가 보이고, 터치 화면에서는 보이지 않는다", async ({
  page,
  isMobile,
}) => {
  await page.goto("/learn/network/encapsulation/");
  const player = page.getByRole("figure", { name: "캡슐화: 내려가며 싸고 올라가며 푼다" });
  const keys = player.locator(".anim__keys");
  await player.scrollIntoViewIfNeeded();
  await expect(keys).toBeHidden();
  await player.locator(".anim__stage").click({ position: { x: 20, y: 20 } });
  if (isMobile) {
    await expect(keys).toBeHidden();
    return;
  }
  await expect(keys).toBeVisible();
  await expect(keys).toHaveText("스페이스바 재생, 좌우 화살표 한 단계, Home 처음");
  // 상태 칸, 키 안내, 단계 칸이 한 줄에 다 들어간다(안내가 잘리지 않는다)
  expect(await keys.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.locator("main h1").click();
  await expect(keys).toBeHidden();
});

test("스페이스바: 재생기에 초점이 있으면 재생/일시정지, 밖이면 페이지 스크롤", async ({ page }) => {
  await page.goto("/learn/network/encapsulation/");
  const main = page.locator("#main");
  const player = page.getByRole("figure", { name: "캡슐화: 내려가며 싸고 올라가며 푼다" });
  const status = player.locator(".sh-statusbar .sh-pane--grow");
  await player.scrollIntoViewIfNeeded();

  // 무대를 누르면 재생기가 초점을 받고, 스페이스바는 재생/일시정지만 하고 스크롤하지 않는다
  await player.locator(".anim__stage").click({ position: { x: 20, y: 20 } });
  const top = await main.evaluate((el) => el.scrollTop);
  await page.keyboard.press("Space");
  await expect(status).toHaveText("재생 중");
  await page.keyboard.press("Space");
  await expect(status).toHaveText("정지");
  expect(await main.evaluate((el) => el.scrollTop)).toBe(top);

  // 진행 막대에 초점이 있어도 같다. 초점을 줄 때 막대가 화면 밖이면 브라우저가 막대까지 내려 주므로(휴대폰의 긴 좁은
  // 배치) 그 뒤 위치를 기준으로 잰다
  await player.getByRole("slider", { name: "진행 위치" }).focus();
  const sliderTop = await main.evaluate((el) => el.scrollTop);
  await page.keyboard.press("Space");
  await expect(status).toHaveText("재생 중");
  await page.keyboard.press("Space");
  await expect(status).toHaveText("정지");
  expect(await main.evaluate((el) => el.scrollTop)).toBe(sliderTop);

  // 재생 단추에 초점이 있으면 단추의 원래 동작(누르기)으로 한 번만 바뀐다
  await player.getByRole("button", { name: "재생" }).focus();
  await page.keyboard.press("Space");
  await expect(status).toHaveText("재생 중");
  await page.keyboard.press("Space");
  await expect(status).toHaveText("정지");

  // 재생기 밖(본문 글)에 초점이 있으면 브라우저 기본 동작대로 본문이 내려가고 재생기는 그대로
  await page.locator(".lesson__body p").first().click();
  const before = await main.evaluate((el) => el.scrollTop);
  await page.keyboard.press("Space");
  await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBeGreaterThan(before);
  await expect(status).toHaveText("정지");
});

test("재생: 무대가 화면 밖에 있는 동안에는 기다렸다가 다시 보이면 이어 간다 (ADR-0023)", async ({
  page,
}) => {
  await page.goto(LESSON);
  const player = page.getByRole("figure", { name: "수를 차례로 더하기" });
  const counter = player.getByTestId("step-counter");
  const timeLeft = player.locator(".anim__dwell");
  await player.getByRole("combobox", { name: "재생 속도" }).selectOption("2");
  await player.getByRole("button", { name: "재생" }).click();
  await expect(counter).toHaveText("단계 1 / 6", { timeout: 5_000 });

  await page.locator("#main").evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(timeLeft).toHaveCount(0);
  const waiting = (await counter.textContent())!;
  await page.waitForTimeout(3_000); // 2배속에서 한 단계는 아무리 길어도 2.75초다
  await expect(counter).toHaveText(waiting);

  await player.scrollIntoViewIfNeeded();
  await expect(timeLeft).toHaveCount(1);
  await expect(counter).not.toHaveText(waiting, { timeout: 5_000 });
});

test("레슨을 열 때 목차의 링크를 미리 받지 않는다 (ADR-0023)", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await page.goto("/learn/network/nat-translation/");
  await page.waitForLoadState("networkidle");
  // 목차에 보이는 레슨마다 두 개씩, 한 쪽에 115개를 미리 받던 때가 있었다(v1.79.1). 스무 개 남짓이면 된다
  expect(asked.filter((path) => path.endsWith(".txt"))).toEqual([]);
  expect(asked.length).toBeLessThan(30);
});

test("목차 트리: 주제만 펼쳐 두고 지금 페이지까지 가는 길을 펼치며, 묶음마다 여러 단계로 접고 펼친다 (ADR-0012)", async ({
  page,
  isMobile,
}) => {
  const openNav = async () => {
    if (isMobile) await page.getByRole("button", { name: "목차" }).click();
  };
  const tree = page.getByRole("list", { name: "레슨 목차" });
  // 레슨 주소로 바로 열면 그 레슨까지 가는 길(운영체제 > 리눅스 > 시스템 > systemd 와 유닛)만 펼쳐진다
  const group = tree.getByRole("link", { name: "systemd 와 유닛", exact: true });
  const lesson = tree.getByRole("link", { name: "드롭인: 본 파일은 두고 한 줄만 덮는다" });
  await page.goto("/learn/os/systemd-drop-ins/");
  await openNav();
  await expect(lesson).toHaveAttribute("aria-current", "page");
  await expect(tree.getByRole("button", { name: "윈도우 펼치기" })).toBeVisible();
  await expect(tree.getByText("프로세스 상태 전이")).toBeHidden();

  // 홈: 주제 아래 묶음 이름까지만 보인다
  await page.goto("/");
  await openNav();
  await expect(tree.getByRole("link", { name: "리눅스", exact: true })).toBeVisible();
  await expect(group).toBeHidden();
  // 가운데 단계(리눅스, 시스템)를 펼치면 그 아래 묶음이 보이고, 맨 안쪽 묶음을 펼쳐야 레슨이 보인다
  await tree.getByRole("button", { name: "리눅스 펼치기" }).click();
  await tree.getByRole("button", { name: "시스템 펼치기", exact: true }).click();
  await expect(group).toBeVisible();
  await expect(lesson).toBeHidden();
  await tree.getByRole("button", { name: "systemd 와 유닛 펼치기" }).click();
  await expect(lesson).toBeVisible();
  // 가운데 단계를 접으면 그 아래 묶음과 레슨이 함께 숨는다
  await tree.getByRole("button", { name: "리눅스 접기" }).click();
  await expect(group).toBeHidden();
  await expect(lesson).toBeHidden();

  // 길 밖에서 펼친 묶음(전송 계층)은 다른 레슨으로 가도 펼쳐져 있고, 새 레슨의 길(인터넷 계층)도 펼쳐진다
  await tree.getByRole("button", { name: "전송 계층 펼치기" }).click();
  await tree.getByRole("button", { name: "인터넷 계층 펼치기" }).click();
  await tree.getByRole("button", { name: "IP 조각화와 MTU 펼치기" }).click();
  await tree.getByRole("link", { name: "MTU 와 터널 오버헤드" }).click();
  await expect(page).toHaveURL(/\/learn\/network\/mtu-and-tunnels\/$/);
  await openNav();
  await expect(tree.getByRole("link", { name: "MTU 와 터널 오버헤드" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(tree.getByText("TCP 연결")).toBeVisible();
  await expect(tree.getByRole("button", { name: "리눅스 펼치기" })).toBeVisible();
});

test("레슨 출처의 바깥 링크는 글자 링크 + 사이트 이름 + 새 탭", async ({ page }, testInfo) => {
  await page.goto("/learn/os/five-process-states/");
  const link = page.getByRole("link", { name: /Operating Systems: Three Easy Pieces/ });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await expect(link.locator(".ext-link__host")).toHaveText("pages.cs.wisc.edu");
  // 주소를 날것으로 보이지 않는다
  await expect(page.locator(".lesson__body")).not.toContainText("https://");
  await link.scrollIntoViewIfNeeded();
  await snap(page, "sources", testInfo.project.name);
  const crumbs = page.getByRole("navigation", { name: "현재 위치" });
  await expect(crumbs.getByRole("listitem")).toHaveText([
    "운영체제",
    "프로세스",
    "프로세스 상태 전이",
    "다섯 상태와 여섯 전이",
  ]);
});

test("갈피와 목차의 주제, 단원 이름을 눌러 그 아래 레슨 표로 들어간다 (CASE-024)", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/ls-and-mode-bits/");
  const crumbs = page.getByRole("navigation", { name: "현재 위치" });
  // 갈피는 본문 칸 왼쪽 위 (가운데 본문 열이 아니라)
  const main = (await page.locator("main").boundingBox())!;
  const crumbBox = (await crumbs.boundingBox())!;
  expect(crumbBox.x - main.x).toBeLessThanOrEqual(16);
  await expect(crumbs.getByRole("listitem").last()).toHaveAttribute("aria-current", "page");

  await crumbs.getByRole("link", { name: "리눅스", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/os\/linux\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "리눅스" })).toBeVisible();
  // 좁은 화면에서 링크 칸이 44px 로 높아져도 지금 페이지 이름은 같은 글자 줄에 선다
  const tops = await crumbs.getByRole("listitem").evaluateAll((items) =>
    items.map((li) => {
      const text = document.createRange();
      text.selectNodeContents(li.querySelector("a") ?? li);
      return text.getBoundingClientRect().top;
    }),
  );
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
  // 묶음 페이지도 주제 페이지처럼 제목 아래 요약 한 줄. 문장은 단원이 늘 때마다 바뀌므로 목록에서 읽는다
  await expect(page.locator(".page__lead")).toHaveText(
    findSection("os", ["linux"])!.groups.at(-1)!.summary.ko,
  );
  await expect(
    page.getByText(`레슨 ${lessonCount("os", ["linux"])}개`, { exact: true }),
  ).toBeVisible();
  const table = page.locator(".home-table");
  await expect(table.getByRole("link", { name: "ls -l 읽기와 9개 권한 비트" })).toBeVisible();
  await snap(page, "section", testInfo.project.name);
  if (!isMobile) {
    // 표의 단원 칸도 링크: 파일 시스템 페이지로
    await table.getByRole("link", { name: "파일 시스템", exact: true }).click();
    await expect(page).toHaveURL(/\/learn\/os\/linux\/filesystem\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "파일 시스템" })).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "현재 위치" }).getByRole("listitem"),
    ).toHaveText(["운영체제", "리눅스", "파일 시스템"]);
  }

  // 주제 페이지: 그 주제의 레슨 모두, 단원 칸
  await page.goto("/learn/os/");
  await expect(page.getByRole("heading", { level: 1, name: "운영체제" })).toBeVisible();
  await expect(page.locator(".home-table tbody tr")).toHaveCount(lessonCount("os"));

  // 목차의 단원 이름도 링크 (펼침 상자는 그대로)
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "목차" }).click();
  const tree = page.getByRole("list", { name: "레슨 목차" });
  await tree.getByRole("link", { name: "윈도우", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/os\/windows\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "윈도우" })).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "목차" }).click();
  await expect(tree.getByRole("link", { name: "윈도우", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(tree.getByRole("button", { name: "윈도우 접기" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("옛 레슨 주소: 나누기 전 레슨과 뺀 레슨의 주소는 그 묶음 쪽을 보여 준다 (ADR-0016, plans/0006)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  // 나누기 전의 큰 레슨
  await page.goto("/learn/network/dns-resolution/");
  await expect(page.getByRole("heading", { level: 1, name: "DNS 이름 풀이" })).toBeVisible();
  // 사용자 지시(2026-12-21)로 뺀 자바 레슨: 묶음 쪽을 보여 주고 원본 주소는 묶음 주소
  await page.goto("/learn/network/java-dns-cache/");
  await expect(page.getByRole("heading", { level: 1, name: "DNS 이름 풀이" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/dns\/$/);
  await expect(page.locator(".home-table")).not.toContainText("자바");
  await page.goto("/en/learn/os/java-processbuilder/");
  await expect(page.getByRole("heading", { level: 1, name: "fork, exec, wait" })).toBeVisible();
  // 나누기 전의 경쟁 상태와 뮤텍스 (v1.26.0)
  await page.goto("/learn/os/race-mutex/");
  await expect(page.getByRole("heading", { level: 1, name: "경쟁 상태와 뮤텍스" })).toBeVisible();
  // 나누기 전의 세마포어와 생산자 소비자 (v1.27.0)
  await page.goto("/learn/os/semaphore-producer-consumer/");
  await expect(
    page.getByRole("heading", { level: 1, name: "세마포어와 생산자 소비자" }),
  ).toBeVisible();
  // 나누기 전의 교착 상태와 잠금 순서 (v1.28.0)
  await page.goto("/learn/os/deadlock-lock-order/");
  await expect(page.getByRole("heading", { level: 1, name: "교착 상태" })).toBeVisible();
  // 나누기 전의 페이징과 주소 변환 (v1.29.0)
  await page.goto("/learn/os/paging-address-translation/");
  await expect(page.getByRole("heading", { level: 1, name: "페이징과 주소 변환" })).toBeVisible();
  // 나누기 전의 페이지 교체 (v1.30.0)
  await page.goto("/learn/os/page-replacement/");
  await expect(page.getByRole("heading", { level: 1, name: "페이지 교체" })).toBeVisible();
  // 나누기 전의 메모리 매핑과 mmap (v1.31.0)
  await page.goto("/learn/os/mmap/");
  await expect(page.getByRole("heading", { level: 1, name: "메모리 매핑과 mmap" })).toBeVisible();
  // 나누기 전의 리눅스 디렉터리와 마운트 (v1.32.0)
  await page.goto("/learn/os/linux-directories/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 디렉터리와 마운트" }),
  ).toBeVisible();
  // 나누기 전의 파일 서술자와 파이프 (v1.33.0)
  await page.goto("/learn/os/linux-fd-pipes/");
  await expect(page.getByRole("heading", { level: 1, name: "파일 서술자와 파이프" })).toBeVisible();
  // 나누기 전의 inode 와 링크 (v1.34.0)
  await page.goto("/learn/os/linux-inode-links/");
  await expect(page.getByRole("heading", { level: 1, name: "inode 와 링크" })).toBeVisible();
  // 나누기 전의 리눅스 파일 권한과 umask (v1.35.0)
  await page.goto("/learn/os/linux-permissions/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 파일 권한과 umask" }),
  ).toBeVisible();
  // 나누기 전의 리눅스 프로세스와 시그널 (v1.36.0)
  await page.goto("/learn/os/linux-signals/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 프로세스와 시그널" }),
  ).toBeVisible();
  // 나누기 전의 systemd 와 유닛 (v1.37.0)
  await page.goto("/learn/os/systemd-units/");
  await expect(page.getByRole("heading", { level: 1, name: "systemd 와 유닛" })).toBeVisible();
  // 나누기 전의 cron 과 systemd timer (v1.40.0)
  await page.goto("/learn/os/cron-timers/");
  await expect(
    page.getByRole("heading", { level: 1, name: "예약 작업: cron 과 timer" }),
  ).toBeVisible();
  // 나누기 전의 윈도우 드라이브와 경로 (v1.42.0)
  await page.goto("/learn/os/windows-paths/");
  await expect(page.getByRole("heading", { level: 1, name: "드라이브와 경로" })).toBeVisible();
  // 나누기 전의 윈도우 환경 변수와 PATH (v1.44.0)
  await page.goto("/learn/os/windows-env-path/");
  await expect(page.getByRole("heading", { level: 1, name: "환경 변수와 PATH" })).toBeVisible();
  // 나누기 전의 윈도우 레지스트리 (v1.46.0)
  await page.goto("/learn/os/windows-registry/");
  await expect(
    page.getByRole("heading", { level: 1, name: "레지스트리", exact: true }),
  ).toBeVisible();
  // 나누기 전의 복제와 WAL 보내기 (v1.79.0). 묶음의 id 와 옛 레슨의 slug 가 같다
  await page.goto("/learn/db/replication/");
  await expect(page.getByRole("heading", { level: 1, name: "복제", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("목차 폭은 분할 막대로 조절하고 본문 열 폭은 그대로다", async ({
  page,
  isMobile,
}, testInfo) => {
  const splitter = page.getByRole("separator", { name: "목차 너비 조절" });
  await page.goto("/learn/os/five-process-states/");
  if (isMobile) {
    await expect(splitter).toBeHidden();
    return;
  }
  const nav = page.getByRole("complementary");
  const column = page.locator("main .page");
  const navBefore = (await nav.boundingBox())!.width;
  const columnBefore = (await column.boundingBox())!.width;
  expect(Math.round(navBefore)).toBe(288);

  // 오른쪽으로 120 끌면 목차가 120 넓어지고 본문 열 폭은 바뀌지 않는다
  const box = (await splitter.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 62, y, { steps: 4 });
  await page.mouse.move(box.x + 122, y, { steps: 4 });
  await page.mouse.up();
  expect(Math.round((await nav.boundingBox())!.width)).toBe(408);
  expect((await column.boundingBox())!.width).toBeCloseTo(columnBefore, 0);
  await snap(page, "nav-resized", testInfo.project.name);

  // 아주 멀리 끌어도 상한(480)에서 멈추고 본문 열은 그대로다
  const box2 = (await splitter.boundingBox())!;
  await page.mouse.move(box2.x + 2, y);
  await page.mouse.down();
  await page.mouse.move(box2.x + 600, y, { steps: 6 });
  await page.mouse.up();
  expect(Math.round((await nav.boundingBox())!.width)).toBe(480);
  expect((await column.boundingBox())!.width).toBeCloseTo(columnBefore, 0);
  await expect(splitter).toHaveAttribute("aria-valuenow", "480");

  // 키보드: 왼쪽 화살표 한 번에 16, Home 은 최소 폭
  await splitter.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(splitter).toHaveAttribute("aria-valuenow", "464");
  await page.keyboard.press("Home");
  expect(Math.round((await nav.boundingBox())!.width)).toBe(200);

  // 페이지를 옮겨도(새로 고쳐도) 기억하고, 두 번 누르면 처음 폭
  await page.reload();
  expect(Math.round((await nav.boundingBox())!.width)).toBe(200);
  await splitter.dblclick();
  expect(Math.round((await nav.boundingBox())!.width)).toBe(288);
});

test("전체 페이지 정적 HTML 검사: 쪽 목차와 절 제목 일치(CASE-331), 조사 붙임과 제목 띠(CASE-028)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "HTML 내용만 보므로 한 프로젝트면 된다");
  test.slow(); // 모든 쪽을 받으므로 쪽 수만큼 늘어난다
  await page.goto("/");
  const pattern = `${GLUE_AFTER.source.slice(0, -1)}[ \\t]+(?:${PARTICLES.join("|")})(?=[\\s.,:;!?)\\]"']|$)`;
  // 그리지 않고 HTML 을 병렬 fetch + DOMParser 로 읽어 500여 쪽 전체를 수 초 안에 검사한다 (ADR-0017)
  const { wrongToc, seenLessons, badParticles } = await page.evaluate(
    async ({ paths, source }) => {
      const wrongToc: string[] = [];
      const badParticles: string[] = [];
      let seenLessons = 0;
      const re = new RegExp(source, "g");
      const skip = (el: Element | null) =>
        el?.closest("pre, svg, script, style, .sr-only, textarea");

      const inspect = async (path: string) => {
        // 쪽마다 실린 스크립트 글(HTML 의 9할)은 볼 것이 없으므로 풀기 전에 덜어 낸다
        const html = (await (await fetch(path)).text()).replace(/<script[\s\S]*?<\/script>/g, "");
        const doc = new DOMParser().parseFromString(html, "text/html");
        // CASE-331: 레슨 쪽 목차와 본문 절 제목 일치
        if (doc.querySelector(".lesson__body")) {
          seenLessons++;
          const read = (selector: string, id: (el: Element) => string) =>
            [...doc.querySelectorAll(selector)].map(
              (el) => `${id(el)} ${el.textContent!.replace(/\s+/g, " ").trim()}`,
            );
          const body = read(".lesson__body h2, .lesson__body h3", (el) => `#${el.id}`);
          const toc = read(".lesson-toc__link", (el) => decodeURI(el.getAttribute("href")!));
          if (body.length === 0 || body.length !== toc.length) wrongToc.push(`${path} 수가 다름`);
          body.forEach((text, i) => {
            if (text !== toc[i]) wrongToc.push(`${path} ${text} | ${toc[i]}`);
          });
        }
        // CASE-028: 영문/숫자/코드 뒤 띄어 쓴 조사, 제목 띠 노드 분리
        const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
        let text = "";
        for (let n = walker.nextNode(); n; n = walker.nextNode())
          if (!skip(n.parentElement)) text += n.nodeValue;
        for (const m of text.matchAll(re)) {
          badParticles.push(`${path}: ${text.slice(Math.max(0, m.index - 12), m.index + 16)}`);
        }
        for (const el of doc.querySelectorAll(".sh-panel__title")) {
          if (el.childNodes.length > 1) badParticles.push(`${path}: 제목 띠 ${el.textContent}`);
        }
      };

      const CONCURRENCY = 16;
      for (let i = 0; i < paths.length; i += CONCURRENCY) {
        await Promise.all(paths.slice(i, i + CONCURRENCY).map(inspect));
      }
      return { wrongToc, seenLessons, badParticles };
    },
    { paths: [...ALL_PAGES], source: pattern },
  );
  expect(wrongToc).toEqual([]);
  expect(seenLessons).toBe(publishedLessons().length * 2);
  expect(badParticles).toEqual([]);
});

// 모든 쪽(또는 바뀐 쪽)을 한 번씩만 열어 폭을 바꿔 가며 한꺼번에 잰다 (ADR-0017):
// 글꼴과 굵게 없음, 문서 스크롤 없음, 단어 갈라짐(CASE-025), 표의 짧은 이름과 넘침(CASE-360),
// 레슨이면 재생기의 모든 시나리오와 단계, 퀴즈 해설까지.
for (const [n, paths] of PAGE_CHUNKS.entries()) {
  test(`쪽 훑기 ${n + 1}/${PAGE_CHUNKS.length}: ${paths[0]} 부터 ${paths.length}쪽 (CASE-025, CASE-360)`, async ({
    page,
    isMobile,
  }) => {
    test.setTimeout(30_000 + paths.length * 6_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = trackErrors(page);
    const baseSize = page.viewportSize()!;
    const breakWidths = isMobile ? [0, 360] : [1440, 1024, 820];

    for (const path of paths) {
      await page.setViewportSize(baseSize);
      await page.goto(path);

      // 1) 기본 글꼴 맑은 고딕 + 굵게(> 400) 없음 + 문서 자체 가로/세로 스크롤 없음
      const baseAudit = await page.evaluate(() => {
        const family = getComputedStyle(document.body).fontFamily.replace(/"/g, "");
        const heavy = Array.from(document.querySelectorAll("body *"))
          .filter((el) => Number(getComputedStyle(el).fontWeight) > 400)
          .map((el) => el.tagName.toLowerCase() + "." + el.className);
        const el = document.documentElement;
        return {
          familyOk: family.startsWith("sh-backslash, Malgun Gothic"),
          heavy,
          overflowX: el.scrollWidth - el.clientWidth,
          overflowY: el.scrollHeight - el.clientHeight,
        };
      });
      expect(baseAudit.familyOk, `${path} 글꼴`).toBe(true);
      expect(baseAudit.heavy, `${path} 굵게`).toEqual([]);
      expect(baseAudit.overflowX, `${path} 가로 스크롤`).toBeLessThanOrEqual(0);
      expect(baseAudit.overflowY, `${path} 세로 스크롤`).toBeLessThanOrEqual(0);

      // 2) CASE-025: 단어와 경로가 줄 사이에서 갈라지지 않는다 (같은 페이지에서 폭만 변경)
      for (const width of breakWidths) {
        if (width && width !== page.viewportSize()!.width) {
          await page.setViewportSize({ width, height: baseSize.height });
        }
        expect(
          await page.evaluate(findBrokenWords, undefined),
          `CASE-025 ${width || "mobile"} ${path}`,
        ).toEqual([]);
      }

      // 3) CASE-360: 넓은 화면에서 표의 짧은 이름 줄바꿈과 표 가로 넘침 없음
      if (!isMobile) {
        for (const width of [1912, 1280]) {
          await page.setViewportSize({ width, height: 920 });
          const found = await page.evaluate(() => {
            const out: string[] = [];
            const names = ".cell-short, .cell-name, .home-table__unit, .home-table__topic";
            for (const cell of document.querySelectorAll<HTMLElement>(
              `.lesson__table :is(${names})`,
            )) {
              const range = document.createRange();
              range.selectNodeContents(cell);
              const line = parseFloat(getComputedStyle(cell).lineHeight) || 20;
              if (range.getBoundingClientRect().height > line * 1.6)
                out.push(`갈라짐: ${cell.innerText}`);
            }
            for (const box of document.querySelectorAll<HTMLElement>(".lesson__table"))
              if (box.scrollWidth > box.clientWidth + 1)
                out.push(`넘침: ${box.innerText.slice(0, 30)}`);
            return out;
          });
          expect(found, `CASE-360 ${width} ${path}`).toEqual([]);
        }
      }

      // 4) 레슨: 처음 보이는 글만 보면 놓치는 것. 단계 설명은 단계마다 바뀌고, 퀴즈 해설은 답한 뒤에야 보인다
      const widths = isMobile ? [baseSize.width] : [1440, 820];
      // 모음의 재생기는 HTML 에 없고 브라우저가 주소를 읽은 다음에 뜬다 (ADR-0025)
      if (/\/gallery\/./.test(path)) await page.locator("figure.anim").waitFor();
      const players = await page.locator("figure.anim").count();
      const items = page.locator("fieldset.quiz__item");
      const questions = await items.count();
      for (const width of widths) {
        if (players || questions) await page.setViewportSize({ width, height: baseSize.height });
        for (let player = 0; player < players; player++)
          expect(
            await page.evaluate(findBrokenWords, { player }),
            `재생기 ${player} ${width} ${path}`,
          ).toEqual([]);
        for (let q = 0; q < questions; q++)
          await items.nth(q).locator("input[type=radio]").first().check();
        if (!questions) continue;
        await expect(page.locator(".quiz__explain")).toHaveCount(questions);
        expect(
          await page.evaluate(findBrokenWords, { root: ".quiz__body" }),
          `퀴즈 ${width} ${path}`,
        ).toEqual([]);
        // 역따옴표는 코드 글자로 그려져야 한다. 글자 그대로 남으면 퀴즈가 글을 풀지 못한 것이다
        expect(await page.locator(".quiz__body").innerText(), `역따옴표 ${path}`).not.toContain(
          "`",
        );
      }
      expect(errors, path).toEqual([]);
    }
  });
}

test("작은 레슨 영어 쪽: 갈피, 재생기, 퀴즈 (CASE-014)", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/en/learn/network/encapsulation/");
  await expect(page.getByRole("navigation", { name: "You are here" })).toContainText("OSI");
  const player = page.locator("figure.anim").first();
  // React 가 붙기 전에 막대를 옮기면 장면이 그대로라 다시 해 본다
  await expect(async () => {
    await player.getByRole("slider", { name: "Position" }).fill("3");
    await expect(player.getByTestId("step-counter")).toHaveText("Step 3 / 8", { timeout: 1000 });
  }).toPass();
  await expect(player.getByRole("img")).toHaveAccessibleName(/adds an Ethernet header in front/);
  const quiz = page.getByRole("region", { name: "Check quiz" });
  const q1 = quiz.getByRole("group", { name: "Question 1 / 4" });
  await q1.getByRole("radio").first().check();
  await expect(q1.getByRole("status")).toBeVisible();
  expect(errors).toEqual([]);
});

test("표의 A -> B 열은 화살표가 세로 한 줄에 선다 (CASE-026)", async ({ page }) => {
  await page.goto("/learn/os/five-process-states/");
  const arrows = page.locator("td.flow__arrow");
  await expect(arrows).toHaveCount(6);
  const xs = await arrows.evaluateAll((cells) =>
    cells.map((c) => Math.round(c.getBoundingClientRect().left)),
  );
  expect(new Set(xs).size).toBe(1);
  // 출발 칸은 가장 긴 이름(Running) 폭 + 여백 정도로 좁다
  const from = await page
    .locator("td.flow__from")
    .first()
    .evaluate((c) => c.getBoundingClientRect().width);
  expect(from).toBeLessThan(90);
});
