import { expect, test as base, type Page } from "@playwright/test";

// 데스크톱(1440x900)과 모바일(Pixel 7) 두 프로젝트에서 같은 시나리오를 돈다 (playwright.config.ts).
// 화면 사진은 test-results/screens/<프로젝트>-<이름>.png 로 남겨 사람이 눈으로도 확인한다.

import {
  allSections,
  findSection,
  lessonHref,
  publishedLessons,
  sectionHref,
  sectionLessons,
} from "../src/content/catalog";

/** 묶음 아래 레슨 수 (레슨을 더할 때마다 기대값을 고치지 않도록 목록에서 센다) */
const lessonCount = (topic: string, groups: string[] = []) =>
  sectionLessons(findSection(topic, groups)!).length;
import { GLUE_AFTER, PARTICLES } from "../src/lib/particles";

/**
 * 쪽을 연 뒤 React 가 조작 요소에 붙을 때까지(hydration) 기다린다. 정적 HTML 은 먼저 보이므로, 그 사이에 막대나 단추를
 * 움직이면 입력이 사라지고 처음 값으로 돌아간다(v1.6.0 cron 영어 시험, 기계가 바쁠 때만 실패). React 는 붙인 요소에
 * __reactProps$ 로 시작하는 속성을 단다. 조작 요소가 없는 404 쪽은 바로 지나간다.
 */
const test = base.extend({
  page: async ({ page }, provide) => {
    const hydrated = () =>
      page.waitForFunction(() =>
        [...document.querySelectorAll("input, select, button")].every((el) =>
          Object.keys(el).some((key) => key.startsWith("__reactProps$")),
        ),
      );
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      await hydrated();
      return response;
    };
    page.reload = async (options) => {
      const response = await reload(options);
      await hydrated();
      return response;
    };
    await provide(page);
  },
});

const LESSON = "/learn/start/how-to-read/";
/** 두 언어의 모든 공개 레슨 주소 (목록에서 바로 만든다) */
const ALL_PAGES = [
  "/",
  "/en/",
  ...publishedLessons().flatMap(({ topic, lesson }) => [
    lessonHref("ko", topic.id, lesson.slug),
    lessonHref("en", topic.id, lesson.slug),
  ]),
  // 주제, 묶음 페이지 (피드백 2026-12-15)
  ...allSections().flatMap((s) => [sectionHref("ko", s), sectionHref("en", s)]),
];

// 모든 페이지를 도는 시험의 시간 한도. 고정 한도는 레슨이 늘 때마다 차례로 넘었다(v0.9.0, v0.45.0, v0.49.0).
// 휴대폰에서 쪽마다 0.5 ~ 0.6초가 걸려 넉넉히 쪽당 1.5초 + 30초로 쪽 수에 맞춰 늘린다
const ALL_PAGES_TIMEOUT = 30_000 + ALL_PAGES.length * 1_500;

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

async function snap(page: Page, name: string, projectName: string) {
  // 무대의 spring 이동이 끝난 뒤 찍는다 (찍는 순간이 움직이는 중이면 사람이 사진을 잘못 읽는다)
  await page.waitForTimeout(800);
  await page.screenshot({
    path: `test-results/screens/${projectName}-${name}.png`,
    fullPage: true,
  });
}

/**
 * 페이지에서 줄 사이에 갈라진 단어(공백으로 나눈 조각)를 찾는다. 담는 칸보다 긴 조각은 갈라질 수밖에 없으니 뺀다.
 * svg 글자, 코드 블록(pre), 화면 읽기 전용 글자, keepText 가 묶지 않는 32단위 넘는 조각은 보지 않는다. (CASE-025)
 * root 를 주면 그 요소들 안만 본다(퀴즈 해설처럼 답한 뒤에 나타나는 곳). player 를 주면 그 번째 재생기를
 * 페이지 안에서 처음부터 끝까지 넘기며 단계마다 단계 설명을 본다(단계마다 왕복하면 수십 분이 걸린다).
 */
async function findBrokenWords(opts?: { root?: string; player?: number }) {
  if (opts?.player !== undefined) {
    const fig = document.querySelectorAll("figure.anim")[opts.player];
    const slider = fig.querySelector<HTMLInputElement>("input.anim__seek")!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    const all: string[] = [];
    for (let i = 0; i <= Number(slider.max); i++) {
      const before = slider.getAttribute("aria-valuetext");
      const moved = slider.value !== String(i);
      setValue.call(slider, String(i));
      slider.dispatchEvent(new Event("input", { bubbles: true }));
      // React 가 단계를 바꿔 그릴 때까지(aria-valuetext 가 바뀔 때까지) 기다린다
      for (let t = 0; t < 30 && moved && slider.getAttribute("aria-valuetext") === before; t++)
        await frame();
      await frame();
      if (moved && slider.getAttribute("aria-valuetext") === before)
        all.push(`단계 ${i}: 넘어가지 않음`);
      all.push(...brokenIn([fig.querySelector(".anim__caption")!]).map((f) => `단계 ${i}: ${f}`));
    }
    return all;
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
      for (const m of (n.textContent ?? "").matchAll(/\S+/g)) {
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
    await expect(linuxTrail).toHaveText("파일 시스템", { useInnerText: true });
  } else {
    await expect(linuxUnit).toBeHidden();
    await expect(linuxTrail).toHaveText("리눅스 > 파일 시스템", { useInnerText: true });
  }
  await snap(page, "home", testInfo.project.name);
  await page.getByRole("main").getByRole("link", { name: "이 아카이브 읽는 법" }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(page.getByRole("heading", { level: 1, name: "이 아카이브 읽는 법" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("기본 글꼴은 맑은 고딕이고 어느 페이지에도 굵게가 없다", async ({ page }) => {
  // 모든 페이지를 돈다. 레슨이 늘수록 길어져 기본 30초를 넘었다(v0.9.0)
  test.setTimeout(ALL_PAGES_TIMEOUT);
  for (const path of ALL_PAGES) {
    await page.goto(path);
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    // 맨 앞 sh-backslash 는 역슬래시 한 글자(U+005C)만 맡는다 (ADR-0006)
    expect(family.replace(/"/g, "").startsWith("sh-backslash, Malgun Gothic"), path).toBe(true);
    const heavy = await page.evaluate(() =>
      Array.from(document.querySelectorAll("body *"))
        .filter((el) => Number(getComputedStyle(el).fontWeight) > 400)
        .map((el) => el.tagName.toLowerCase() + "." + el.className),
    );
    expect(heavy, path).toEqual([]);
  }
});

test("단계 재생기: 넘기기, 키보드, 이동, 재생, 입력 바꾸기", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto(LESSON);
  const player = page.getByRole("figure", { name: "배열의 합 구하기" });
  const counter = player.getByTestId("step-counter");
  await player.scrollIntoViewIfNeeded();
  await expect(counter).toHaveText("단계 0 / 6");
  await expect(player.getByRole("button", { name: "이전 단계" })).toBeDisabled();

  const next = player.getByRole("button", { name: "다음 단계" });
  for (let i = 0; i < 3; i++) await next.click();
  await expect(counter).toHaveText("단계 3 / 6");
  await expect(player.getByText("a[2] = 4 을 더해 sum 은 8")).toBeVisible();
  await expect(player.locator('[aria-current="step"]')).toContainText("sum += a[i];");
  await snap(page, "player-step3", testInfo.project.name);

  await next.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText("단계 2 / 6");
  await page.keyboard.press("Home");
  await expect(counter).toHaveText("단계 0 / 6");

  await player.getByRole("slider", { name: "진행 위치" }).fill("6");
  await expect(counter).toHaveText("단계 6 / 6");
  await expect(player.getByText("반복이 끝나 합계 14 을 돌려준다")).toBeVisible();

  // 끝에서 재생하면 처음부터 다시 자동으로 넘어간다
  await player.getByRole("combobox", { name: "재생 속도" }).selectOption("2");
  await player.getByRole("button", { name: "재생" }).click();
  await expect(counter).not.toHaveText("단계 6 / 6");
  await expect(counter).toHaveText("단계 2 / 6", { timeout: 5_000 });
  await player.getByRole("button", { name: "일시정지" }).click();

  // 입력을 바꾸면 단계 수가 바뀌고 처음으로 돌아간다
  await player.getByRole("radio", { name: "입력 2" }).click();
  await expect(counter).toHaveText("단계 0 / 5");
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

test("문서 자체에는 가로, 세로 스크롤이 생기지 않는다 (본문 칸만 스크롤)", async ({ page }) => {
  // 모든 페이지를 차례로 연다: 레슨이 늘수록 길어진다
  test.setTimeout(ALL_PAGES_TIMEOUT);
  for (const path of ALL_PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(() => {
      const el = document.documentElement;
      return { x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight };
    });
    expect(overflow.x, `${path} 가로`).toBeLessThanOrEqual(0);
    // 화면 틀이 100dvh 이므로 문서가 세로로 넘치면 어딘가 absolute 요소가 새고 있다는 뜻
    expect(overflow.y, `${path} 세로`).toBeLessThanOrEqual(0);
  }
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
  await expect(results).toContainText("OSI 7계층과 캡슐화");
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

test("언어 전환: 같은 페이지의 영어와 한국어를 오간다", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto(LESSON);
  await page.getByTestId("language-switch").click();
  await expect(page).toHaveURL(/\/en\/learn\/start\/how-to-read\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { level: 1, name: "How to read this archive" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: "Sum of an array" });
  await expect(player.getByTestId("step-counter")).toHaveText("Step 0 / 6");
  await player.getByRole("button", { name: "Next step" }).click();
  await expect(player.getByText("Add a[0] = 3, so sum is 3")).toBeVisible();
  await snap(page, "lesson-en", testInfo.project.name);

  await page.getByTestId("language-switch").click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await page.goto("/en/");
  await expect(page.getByRole("heading", { level: 1, name: "CS Study Archive" })).toBeVisible();
  await snap(page, "home-en", testInfo.project.name);
  expect(errors).toEqual([]);
});

test("메뉴바에는 홈, 사용법, 언어 전환만 있다", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "주 메뉴" });
  await expect(menu.getByRole("link")).toHaveText(["홈", "사용법"]);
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

test("운영체제 레슨: 프로세스 상태 재생기와 퀴즈", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/process-states/");
  await expect(page.getByRole("heading", { level: 1, name: "프로세스 상태 전이" })).toBeVisible();

  const player = page.getByRole("figure", { name: "프로세스 상태 전이 (CPU 1개)" });
  const counter = player.getByTestId("step-counter");
  await player.scrollIntoViewIfNeeded();
  await expect(counter).toHaveText("단계 0 / 9");
  await player.getByRole("slider", { name: "진행 위치" }).fill("6");
  await expect(player.getByText(/t=5 {2}P1 입출력 완료: Waiting -> Ready/)).toBeVisible();
  await snap(page, "os-player", testInfo.project.name);

  await player.getByRole("radio", { name: "시간 할당 만료" }).click();
  await expect(counter).toHaveText("단계 0 / 12");
  await player.getByRole("radio", { name: "섞어서" }).click();
  await expect(counter).toHaveText("단계 0 / 11");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const score = quiz.getByTestId("quiz-score");
  await expect(score).toHaveText("맞힌 문제 0개, 푼 문제 0 / 4");
  const q1 = quiz.getByRole("group", { name: "문제 1 / 4" });
  await q1.getByRole("radio", { name: "Waiting" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  const q2 = quiz.getByRole("group", { name: "문제 2 / 4" });
  await q2.getByRole("radio", { name: "Running" }).check();
  await expect(q2.getByRole("status")).toContainText("틀렸습니다. 정답은 Ready 입니다.");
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
  await page.goto("/en/learn/os/process-states/");
  const player = page.getByRole("figure", { name: "Process state transitions (one CPU)" });
  await player.getByRole("button", { name: "Next step" }).click();
  await expect(player.getByText("t=0  P1 admitted: New -> Ready. Ready queue [P1]")).toBeVisible();
  const quiz = page.getByRole("region", { name: "Check quiz" });
  await quiz
    .getByRole("group", { name: "Question 3 / 4" })
    .getByRole("radio", { name: "1", exact: true })
    .check();
  await expect(quiz.getByTestId("quiz-score")).toHaveText("1 correct, 1 / 4 answered");
});

test("네트워크 레슨: OSI 7계층 캡슐화 재생기와 퀴즈", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/osi-layers/");
  await expect(page.getByRole("heading", { level: 1, name: "OSI 7계층과 캡슐화" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "현재 위치" }).getByRole("listitem"),
  ).toHaveText(["네트워크", "계층 모델", "OSI 7계층과 캡슐화"]);

  const player = page.getByRole("figure", { name: "OSI 7계층 캡슐화와 역캡슐화" });
  const counter = player.getByTestId("step-counter");
  await player.scrollIntoViewIfNeeded();
  await expect(counter).toHaveText("단계 0 / 14");
  // 4번째 장면: 보내는 쪽 4계층이 TCP 헤더를 붙인다 (CASE-014)
  await player.getByRole("slider", { name: "진행 위치" }).fill("3");
  await expect(
    player.getByText(/4계층\(전송\): TCP 헤더\(출발 포트 50000, 도착 포트 5000\)/),
  ).toBeVisible();
  await expect(player.getByRole("img", { name: /^보내는 쪽 4계층: TCP \| / })).toBeVisible();
  // TCP/IP 4계층 묶음 틀과 이 계층이 보는 헤더 값 (말풍선)
  await expect(
    player.locator(".stage-group-label:visible", { hasText: "TCP/IP 인터넷 계층" }).first(),
  ).toBeVisible();
  await expect(player.locator(".stage-callout-label:visible")).toHaveText(
    "TCP 헤더: 출발 포트 50000, 도착 포트 5000",
  );
  await snap(page, "osi-player", testInfo.project.name);
  // 6계층: 글자 11개가 UTF-8 바이트 11개가 된다 (H = 48)
  await player.getByRole("slider", { name: "진행 위치" }).fill("1");
  const strip = player.locator(".stage-strip-label:visible");
  await expect(strip.first()).toHaveText("H");
  await expect(
    player.getByRole("img", { name: /^보내는 쪽 6계층: 48 65 6C 6C 6F 20 / }),
  ).toBeVisible();

  await player.getByRole("radio", { name: "OSI 모델 그대로" }).click();
  await expect(counter).toHaveText("단계 0 / 14");
  await player.getByRole("button", { name: "다음 단계" }).click();
  await expect(player.getByRole("img", { name: /^보내는 쪽 6계층: PH \| AH \| / })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "세그먼트" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  await expect(quiz.getByTestId("quiz-score")).toHaveText("맞힌 문제 1개, 푼 문제 1 / 6");
  expect(errors).toEqual([]);
});

test("운영체제 레슨: 리눅스 디렉터리, 마운트와 경로 해석 재생기, 퀴즈", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/linux-directories/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 디렉터리 구조와 마운트" }),
  ).toBeVisible();

  // 마운트 재생기 (CASE-021): mount 단계에서 /mnt/usb 는 vfat, 위 띠에 친 명령
  const mount = page.getByRole("figure", { name: "USB 를 /mnt/usb 에 붙였다 떼기" });
  await mount.scrollIntoViewIfNeeded();
  await mount.getByRole("slider", { name: "진행 위치" }).fill("2");
  await expect(mount.locator(".stage-command-label:visible")).toHaveText(
    "$ mount /dev/sdb1 /mnt/usb",
  );
  await expect(
    mount.getByRole("img", { name: /^\$ mount \/dev\/sdb1 \/mnt\/usb: \/mnt\/usb \(vfat\)/ }),
  ).toBeVisible();
  await expect(
    mount.locator(".stage-tree-name:visible", { hasText: "old.txt (가려짐)" }),
  ).toBeVisible();

  // 경로 해석 재생기 (CASE-020): /proc/self 링크를 만나면 링크 내용 4242 가 남은 경로 앞에 끼워진다
  const resolve = page.getByRole("figure", { name: "경로 해석 따라가기 (예시 시스템)" });
  await resolve.scrollIntoViewIfNeeded();
  await resolve.getByRole("radio", { name: "/proc/self" }).click();
  await resolve.getByRole("slider", { name: "진행 위치" }).fill("2");
  await expect(resolve.locator(".stage-chip-label:visible")).toHaveText([
    "/",
    "proc",
    "self",
    "4242",
    "status",
  ]);
  await expect(resolve.getByText(/self: 심볼릭 링크, 가리키는 곳 4242/)).toBeVisible();
  await snap(page, "linux-player", testInfo.project.name);
  await resolve.getByRole("radio", { name: "없는 이름" }).click();
  await resolve.getByRole("slider", { name: "진행 위치" }).fill("3");
  await expect(resolve.getByRole("img", { name: /ENOENT$/ })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /지워지지 않고 가려진다/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("운영체제 레슨: 윈도우 드라이브와 경로 정규화 재생기, 퀴즈 (CASE-023)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/windows-paths/");
  await expect(
    page.getByRole("heading", { level: 1, name: "윈도우 드라이브와 경로" }),
  ).toBeVisible();

  const norm = page.getByRole("figure", { name: "윈도우 경로 정규화 다섯 단계 (예시 시스템)" });
  await norm.scrollIntoViewIfNeeded();
  const slider = norm.getByRole("slider", { name: "진행 위치" });
  // 드라이브 상대: 2단계에서 프로세스 현재 디렉터리가 아니라 D: 의 마지막 현재 디렉터리가 붙는다
  await norm.getByRole("radio", { name: "D:파일" }).click();
  await slider.fill("2");
  await expect(
    norm.getByRole("img", { name: "현재 디렉터리 붙이기: D:\\data\\report.txt" }),
  ).toBeVisible();
  // 상대 경로: 끝까지 가면 C: 가 볼륨 장치 이름으로 바뀐다
  await norm.getByRole("radio", { name: "상대 경로" }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    norm.getByRole("img", {
      name: "볼륨 찾기: \\Device\\HarddiskVolume3\\Users\\Public\\notes.txt",
    }),
  ).toBeVisible();
  await snap(page, "windows-player", testInfo.project.name);
  // \\?\ 는 2-5단계를 건너뛰어 끝 마침표가 남는다
  await norm.getByRole("radio", { name: "\\\\?\\" }).click();
  await slider.fill("2");
  await expect(norm.getByRole("img", { name: /: \\\\\?\\C:\\temp\\hidden\.$/ })).toBeVisible();

  // 탑재된 폴더: C: 볼륨의 \Mnt\DDrive 아래는 D: 볼륨에서 찾는다
  const mounted = page.getByRole("figure", { name: "탑재된 폴더를 지나는 경로" });
  await mounted.scrollIntoViewIfNeeded();
  const mountedSlider = mounted.getByRole("slider", { name: "진행 위치" });
  await mountedSlider.fill(String(await mountedSlider.getAttribute("max")));
  await expect(
    mounted.getByRole("img", { name: "볼륨 찾기: \\Device\\HarddiskVolume4\\photos\\cat.jpg" }),
  ).toBeVisible();

  // 역슬래시는 ₩ 가 아니라 역슬래시 모양으로 (ADR-0006): 한 글자 글꼴이 실제로 쓰였다
  const backslashFont = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((f) => f.family.replace(/"/g, "") === "sh-backslash")
      .map((f) => f.status);
  });
  expect(backslashFont).toContain("loaded");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "D:\\data\\report.txt" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Windows lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/windows-paths/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Windows drives and paths" }),
  ).toBeVisible();
  const norm = page.getByRole("figure", {
    name: "The five steps of Windows path normalization (example system)",
  });
  await norm.getByRole("radio", { name: "UNC" }).click();
  await norm.getByRole("slider", { name: "Position" }).fill("4");
  await expect(
    norm.getByRole("img", { name: "Evaluate . and ..: \\\\server\\share\\x.txt" }),
  ).toBeVisible();
});

test("네트워크 레슨: TCP 와 UDP 가 같은 손실과 순서 바뀜을 겪는 재생기, 퀴즈 (CASE-027)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/tcp-udp/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TCP 와 UDP: 세그먼트와 데이터그램" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: "같은 손실, 같은 순서 바뀜: TCP 와 UDP" });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // TCP: 중복 ACK 2개로는 빠른 재전송이 없고 t=19 에 타이머가 끝나 3번을 다시 보낸다
  await slider.fill("8");
  await expect(player.getByRole("img", { name: "TCP t=19: HE" })).toBeVisible();
  await expect(player.getByText("재전송 타이머 만료(t=19)")).toBeVisible();
  await snap(page, "tcp-udp-player", testInfo.project.name);
  // 끝: 앱은 HELLO 를 순서대로 읽는다
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "TCP t=27: HELLO" })).toBeVisible();
  // UDP: 하나는 사라지고 순서가 바뀐 채 H, E, O, L
  await player.getByRole("radio", { name: "UDP" }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "UDP t=9: HEOL" })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "3", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("TCP and UDP lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/tcp-udp/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TCP and UDP: segments and datagrams" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: "Same loss, same reordering: TCP and UDP" });
  await player.getByRole("radio", { name: "UDP" }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "UDP t=9: HEOL" })).toBeVisible();
  // 장면 위 자바 한 줄은 좁은 화면에서도 공백에서 줄을 바꿔 잘리지 않는다(sh-toolbar 의 nowrap 을 되돌림)
  const overflow = await player
    .locator(".anim__input")
    .evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("네트워크 레슨: IP 헤더의 TTL 과 체크섬이 라우터마다 바뀌는 재생기, 퀴즈 (CASE-029)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/ip-header/");
  await expect(page.getByRole("heading", { level: 1, name: "IP 헤더와 TTL" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "라우터를 지날 때마다 바뀌는 IPv4 헤더 (주소는 문서용 예시)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // R1 이 TTL 을 줄이고 체크섬을 다시 계산한다: 0x3CAB -> 0x3DAB
  await slider.fill("2");
  await expect(player.getByRole("img", { name: "R1: IP TTL 63" })).toBeVisible();
  await expect(
    player.locator(".stage-field-value:visible", { hasText: "0x3CAB -> 0x3DAB" }),
  ).toHaveCount(1);
  await snap(page, "ip-ttl-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "B: IP TTL 61" })).toBeVisible();
  // TTL 2: R2 에서 0 이 되어 버리고, ICMP Time Exceeded 가 A 로 돌아온다
  await player.getByRole("radio", { name: "TTL 2 로 출발" }).click();
  await slider.fill("4");
  await expect(player.getByRole("img", { name: "R2: IP TTL 0 X" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "A: ICMP TTL 63" })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "20바이트" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("IP header lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/ip-header/");
  await expect(
    page.getByRole("heading", { level: 1, name: "The IP header and TTL" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "How the IPv4 header changes at each router (documentation addresses)",
  });
  await player.getByRole("radio", { name: "Start with TTL 2" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("5");
  await expect(player.getByRole("img", { name: "R2: ICMP TTL 64" })).toBeVisible();
});

test("리눅스 레슨: 권한 검사가 칸마다 한 부류만 보는 재생기, umask 비트 계산, 퀴즈 (CASE-030, CASE-031)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/linux-permissions/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 파일 권한과 umask" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "커널의 권한 검사: 경로 칸마다 한 부류만 본다 (예시 시스템)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 그룹으로 통과: 파일은 그룹 묶음의 r 로 읽고 열린다
  await slider.fill("4");
  await expect(player.getByRole("img", { name: "/srv/team/report.txt: group pass" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "open" })).toBeVisible();
  // 소유자는 그룹으로 내려가지 않는다: 060 은 소유자 --- 에서 거부
  await player.getByRole("radio", { name: "소유자 묶음만" }).click();
  await slider.fill("4");
  await expect(player.getByRole("img", { name: "/srv/team/report.txt: owner deny" })).toBeVisible();
  await expect(
    player.locator(".stage-perm-step-label:visible", { hasText: "그룹은 묻지 않음" }),
  ).toBeVisible();
  await snap(page, "permissions-player", testInfo.project.name);
  // 길목에서 막힘: 754 의 그 밖 r-- 에 x 가 없다
  await player.getByRole("radio", { name: "길목에서 막힘" }).click();
  await slider.fill("3");
  await expect(player.getByRole("img", { name: "/srv/team: other deny" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "eacces" })).toBeVisible();

  const umask = page.getByRole("figure", { name: "숫자 모드와 umask 를 비트로 계산하기" });
  await umask.scrollIntoViewIfNeeded();
  await umask.getByRole("radio", { name: "umask 027" }).click();
  const us = umask.getByRole("slider", { name: "진행 위치" });
  await us.fill("2");
  await expect(umask.getByRole("img", { name: "027: result 640" })).toBeVisible();
  await us.fill("3");
  await expect(umask.getByRole("img", { name: "027: result 750" })).toBeVisible();
  // 빼기는 틀린다: 0666 - 033 = 633
  await umask.getByRole("radio", { name: "umask 033" }).click();
  await us.fill(String(await us.getAttribute("max")));
  await expect(umask.getByRole("img", { name: "033: minus 633" })).toBeVisible();
  await expect(umask.locator(".stage-perm-verdict:visible")).toHaveText("틀림");
  await snap(page, "umask-player", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "rwxr-xr--" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Linux permissions lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/linux-permissions/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Linux file permissions and umask" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "The kernel's permission check: one class per path entry (example system)",
  });
  await player.getByRole("radio", { name: "Blocked on the way" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("3");
  await expect(player.getByRole("img", { name: "/srv/team: other deny" })).toBeVisible();
  const umask = page.getByRole("figure", { name: "Numeric modes and umask, bit by bit" });
  await umask.getByRole("radio", { name: "umask 022" }).click();
  await umask.getByRole("slider", { name: "Position" }).fill("4");
  await expect(umask.locator(".stage-perm-verdict:visible")).toHaveText("same");
});

test("자료구조 레슨: BFS 재생기의 큐와 배열, 꺼낼 때 표시하는 실수, 격자 미로, 퀴즈 (CASE-007, CASE-032, CASE-033)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/bfs/");
  await expect(page.getByRole("heading", { level: 1, name: "너비 우선 탐색(BFS)" })).toBeVisible();
  const player = page.getByRole("figure", { name: "BFS: 큐에서 꺼낸 순서가 거리 순서" });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // C 를 꺼냈을 때 D 는 이미 표시되어 다시 넣지 않는다
  await slider.fill("9");
  await expect(player.getByRole("img", { name: "C | D" })).toBeVisible();
  await expect(player.getByText("이웃 D 는 이미 방문 표시가 있다")).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText("if (!marked[w])");
  await snap(page, "bfs-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "order A B C D E" })).toBeVisible();
  // 꺼낼 때 표시하면 D 가 큐에 두 번
  await player.getByRole("radio", { name: "꺼낼 때 표시하면" }).click();
  await slider.fill("9");
  await expect(player.getByRole("img", { name: "C | D D" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "order A B C D D E E" })).toBeVisible();
  // 격자 미로: G 까지 7걸음
  await player.getByRole("radio", { name: "격자 미로" }).click();
  const max = Number(await slider.getAttribute("max"));
  await slider.fill(String(max - 1));
  await expect(
    player.getByRole("img", { name: "path 0,0 0,1 0,2 0,3 1,3 2,3 2,4 3,4" }),
  ).toBeVisible();
  await expect(player.getByText("최단 경로 7걸음")).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "A, B, C, D, E" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("자료구조 레슨: DFS 재생기의 호출 스택, 스택 반복문의 덮어쓰기, BFS 와 길 비교, 퀴즈 (CASE-038, CASE-039, CASE-040)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/dfs/");
  await expect(page.getByRole("heading", { level: 1, name: "깊이 우선 탐색(DFS)" })).toBeVisible();
  const player = page.getByRole("figure", { name: "DFS: 한 갈래를 끝까지 가고 돌아온다" });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 재귀: 호출 스택이 가장 깊을 때 A B D C
  await slider.fill("6");
  await expect(player.getByRole("img", { name: "visit C | A B D C" })).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText(
    "marked[v] = true;",
  );
  await snap(page, "dfs-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end A B D C E post C E D B A" })).toBeVisible();
  // 스택 반복문: B 가 또 쌓이며 edgeTo[B] 를 덮어쓴다
  await player.getByRole("radio", { name: "스택 반복문", exact: true }).click();
  await slider.fill("7");
  await expect(player.getByRole("img", { name: "push B over | B B" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end A C D E B" })).toBeVisible();
  // 길 비교: DFS 는 A B D C, BFS 는 A C
  await player.getByRole("radio", { name: "길 비교", exact: true }).click();
  await slider.fill("4");
  await expect(player.getByRole("img", { name: "walk | A B D C" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end path A C" })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "A, B, D, C, E" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("DFS lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/dfs/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Depth-first search (DFS)" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "DFS: follow one branch to the end, then back up",
  });
  await player.getByRole("radio", { name: "Stack loop", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end A C D E B" })).toBeVisible();
});

test("자료구조 레슨: 다익스트라 재생기의 우선순위 큐와 낡은 항목, BFS 와 길 비교, 음수 간선, 퀴즈 (CASE-050, CASE-051, CASE-052)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/dijkstra/");
  await expect(page.getByRole("heading", { level: 1, name: "다익스트라 최단 경로" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "다익스트라: 가장 가까운 정점부터 확정한다 (예시 그래프)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 기본: C 에서 B 를 4 에서 3 으로 고치고 (3,B) 를 넣는다. (4,B) 는 남는다
  await slider.fill("6");
  await expect(player.getByRole("img", { name: "fix C-B 3 | (3,B) (4,B)" })).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText(
    "pq.offer(new Entry(nd, w));",
  );
  await snap(page, "dijkstra-player", testInfo.project.name);
  await slider.fill("12");
  await expect(player.getByRole("img", { name: "stale (4,B) | (8,D) (9,D)" })).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText("continue;");
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end 0 3 1 8 11" })).toBeVisible();
  // BFS 와 비교: 간선 3개 무게 12, 간선 4개 무게 11
  await player.getByRole("radio", { name: "BFS 와 비교", exact: true }).click();
  await slider.fill("2");
  await expect(player.getByRole("img", { name: "bfsPath A B D E" })).toBeVisible();
  await slider.fill("5");
  await expect(player.getByRole("img", { name: "path A C B D E" })).toBeVisible();
  // 음수 간선: 확정한 B 는 고치지 않는다
  await player.getByRole("radio", { name: "음수 간선", exact: true }).click();
  await slider.fill("8");
  await expect(player.getByRole("img", { name: "skip C->B 1 | -" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end 0 2 4 3 | true 0 1 4 2" })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "A, C, B, D, E" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("힙 레슨: 넣기의 위로 올리기, 꺼내기의 아래로 내리기, 한꺼번에 만들기", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/heap/");
  await expect(page.getByRole("heading", { level: 1, name: "힙과 우선순위 큐" })).toBeVisible();
  const player = page.getByRole("figure", { name: "최소 힙: 넣기, 꺼내기, 한꺼번에 만들기" });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 넣기: 0 이 부모(인덱스 2)와 바꿔 올라간다
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "swap | [1,3,0,7,4,5,2] n=7 | k=2 other=- | -" }),
  ).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText("swap(a, p, k);");
  await snap(page, "heap-player", testInfo.project.name);
  // 꺼내기: 두 자식 가운데 작은 쪽을 고른다
  await player.getByRole("radio", { name: "꺼내기(poll)", exact: true }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "choose | [6,3,2,7,4,5] n=6 | k=0 other=2 | 1" }),
  ).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText("c++;");
  await expect(player.locator(".stage-heap-chip-label")).toHaveText("꺼낸 값: 1");
  // 한꺼번에 만들기: 끝은 힙
  await player.getByRole("radio", { name: "한꺼번에 만들기(heapify)", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "end | [1,4,2,9,8,7,6] n=7 | k=- other=- | -" }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "4", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Heap lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/heap/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Heaps and priority queues" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Min-heap: insert, remove the minimum, build at once",
  });
  await player.getByRole("radio", { name: "Build at once (heapify)", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("9");
  await expect(
    player.getByRole("img", { name: "swap | [1,9,2,4,8,7,6] n=7 | k=1 other=- | -" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("9 > 1");
});

test("DNS 레슨: 루트와 com 의 위임 안내, 캐시에서 TTL 180, 부정 캐시 870", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/dns-resolution/");
  await expect(page.getByRole("heading", { level: 1, name: "DNS 이름 풀이" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "DNS: 재귀 리졸버가 이름 하나를 풀 때 오가는 메시지",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 처음 묻기: 루트의 위임 안내가 com 의 NS 와 glue 를 캐시에 넣는다
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "t=0 | root->resolver R 50213 | cache 4" }),
  ).toBeVisible();
  await expect(player.locator(".stage-dns-cache--fresh:visible")).toHaveCount(2);
  await expect(
    player.locator(".stage-dns-record:visible", {
      hasText: "a.gtld-servers.net. 172800 A 192.5.6.30",
    }),
  ).toHaveCount(1);
  await snap(page, "dns-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "t=0 | resolver->stub R 4321 | cache 7" }),
  ).toBeVisible();
  // 캐시와 CNAME: 바깥에 묻지 않고 TTL 180
  await player.getByRole("radio", { name: "캐시와 CNAME", exact: true }).click();
  await slider.fill("2");
  await expect(
    player.locator(".stage-dns-record:visible", { hasText: "www.example.com. 180 A 203.0.113.80" }),
  ).toHaveCount(1);
  await expect(player.locator(".stage-dns-cache-used:visible")).toHaveCount(1);
  // 없는 이름: 30초 뒤 부정 캐시에서 SOA TTL 870
  await player.getByRole("radio", { name: "없는 이름", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "t=150 | resolver->stub R 4325 NX | cache 8" }),
  ).toBeVisible();
  await expect(player.locator(".stage-dns-gap-label:visible")).toHaveText("30초 뒤");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "example.com 의 권한 서버", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("DNS lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/dns-resolution/");
  await expect(page.getByRole("heading", { level: 1, name: "DNS name resolution" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "DNS: the messages exchanged while a recursive resolver resolves one name",
  });
  await player.getByRole("radio", { name: "No such name", exact: true }).click();
  await player.getByRole("slider", { name: "Position" }).fill("3");
  await expect(
    player.getByRole("img", { name: "t=120 | auth->resolver R 39001 NX | cache 8" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("the smaller of the SOA's 3600");
});

test("서브넷과 라우팅 레슨: 가장 긴 접두사, /32 의 다른 비트, 기본 경로", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/subnet-routing/");
  await expect(page.getByRole("heading", { level: 1, name: "서브넷과 라우팅 표" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "라우팅 표: 가장 긴 접두사로 다음 홉 고르기",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 같은 서브넷: 192.168.0.0/24 가 맞아 가장 긴 줄이 된다
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "192.168.0.30 | 192.168.0.0/24 match | best 192.168.0.0/24",
    }),
  ).toBeVisible();
  // 더 긴 접두사: /26 이 이겨 R2 로
  await player.getByRole("radio", { name: "더 긴 접두사", exact: true }).click();
  await slider.fill("3");
  await expect(player.locator(".stage-route-band-label:visible")).toHaveText("/26");
  await snap(page, "routing-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "10.20.30.77 | 10.20.30.64/26 match | best 10.20.30.64/26 chosen | ARP 192.168.0.254",
    }),
  ).toBeVisible();
  // 기본 경로: /32 줄은 다른 비트 네 칸
  await player.getByRole("radio", { name: "기본 경로", exact: true }).click();
  await slider.fill("5");
  await expect(player.locator(".stage-route-diff:visible")).toHaveCount(8);
  await expect(player.locator(".anim__caption")).toContainText("28번째 비트가 달라");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "192.168.5.255", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Subnet and routing lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/subnet-routing/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Subnets and the routing table" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Routing table: picking the next hop by longest prefix",
  });
  await player.getByRole("radio", { name: "Default route", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "203.0.113.20 | 0.0.0.0/0 match | best 0.0.0.0/0 chosen | ARP 192.168.0.1",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("stays 203.0.113.20");
});

test("격리 수준 레슨: 다시 읽기, 갱신 손실의 40001 과 다시 하기, 당직 두 명", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/isolation-levels/");
  await expect(
    page.getByRole("heading", { level: 1, name: "격리 수준과 이상 현상" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "격리 수준: 두 트랜잭션이 같은 행을 만날 때 (PostgreSQL 에서 본 결과)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 다시 읽기 READ COMMITTED: 세 번째 읽기는 150
  await slider.fill("5");
  await expect(
    player.getByRole("img", { name: "A=150 | T1 active T2 committed | T1 SELECT A > 150" }),
  ).toBeVisible();
  // 갱신 손실 REPEATABLE READ: 깨어난 UPDATE 가 40001
  await player.getByRole("radio", { name: "갱신 손실", exact: true }).click();
  await player.getByRole("radio", { name: "REPEATABLE READ", exact: true }).click();
  await slider.fill("6");
  await expect(
    player.getByRole("img", { name: "A=150 | T1 committed T2 aborted | T2 (UPDATE) > 40001" }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip--error:visible")).toHaveCount(1);
  await snap(page, "isolation-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "A=180 | T1 committed T2 committed | T2 COMMIT > COMMIT" }),
  ).toBeVisible();
  // 당직 두 명: REPEATABLE READ 는 둘 다 빠진다
  await player.getByRole("radio", { name: "당직 두 명", exact: true }).click();
  await player.getByRole("radio", { name: "REPEATABLE READ", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "kim=off lee=off | T1 committed T2 committed | T2 COMMIT > COMMIT",
    }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "130", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Isolation levels lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/isolation-levels/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Isolation levels and anomalies" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Isolation levels: two transactions meet on the same rows (as observed in PostgreSQL)",
  });
  await player.getByRole("radio", { name: "Two doctors on call", exact: true }).click();
  await player.getByRole("radio", { name: "SERIALIZABLE", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "kim=off lee=on | T1 committed T2 aborted | T2 COMMIT > 40001",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("read/write dependencies");
});

test("Dijkstra lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/dijkstra/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Dijkstra's shortest paths" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Dijkstra: settle the nearest vertex first (example graph)",
  });
  await player.getByRole("radio", { name: "Negative edge", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end 0 2 4 3 | true 0 1 4 2" })).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("B 1");
});

test("데이터베이스 레슨: B+트리 인덱스 재생기의 찾기, 범위 읽기, 넣기와 쪼개기, 퀴즈 (CASE-053, CASE-054, CASE-055)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/btree-index/");
  await expect(page.getByRole("heading", { level: 1, name: "인덱스와 B-트리" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "B+트리 인덱스: 찾기, 범위 읽기, 넣기와 쪼개기 (예시 트리)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 찾기: 뿌리에서 30 앞에 멈추고 셋째 잎으로
  await slider.fill("3");
  await expect(player.getByRole("img", { name: "compare 30 | reads 1 | -" })).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText("x >= n.key(i)");
  await snap(page, "btree-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end | reads 2 | 25" })).toBeVisible();
  // 범위 읽기: 잎 링크로 옆 잎을 읽는다
  await player.getByRole("radio", { name: "범위 읽기", exact: true }).click();
  await slider.fill("5");
  await expect(player.getByRole("img", { name: "next [21 25] | reads 3 | 18" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end | reads 4 | 18 21 25 30" })).toBeVisible();
  // 넣기와 쪼개기: 뿌리가 넘쳐 쪼개지고 높이 3
  await player.getByRole("radio", { name: "넣기와 쪼개기", exact: true }).click();
  await slider.fill("8");
  await expect(
    player.getByRole("img", {
      name: "insert | [12 21 30 36] / [3 7] [12 18] [21 25 27] [30 34] [36 40]",
    }),
  ).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "end | [30] / [12 21] [36] / [3 7] [12 18] [21 25 27] [30 34] [36 40]",
    }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: "노드 하나가 페이지 하나라서 키를 수백 개 담으므로, 한 단계 내려갈 때마다 후보가 수백분의 1로 줄어든다",
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("B-tree index lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/btree-index/");
  await expect(page.getByRole("heading", { level: 1, name: "Indexes and B-trees" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "B+tree index: search, range scan, insert and split (example tree)",
  });
  await player.getByRole("radio", { name: "Range scan", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end | reads 4 | 18 21 25 30" })).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("18, 21, 25, 30");
});

test("네트워크 레슨: 이더넷과 ARP 재생기의 ARP 요청과 응답, 스위치 배우기, 다른 네트워크로, 퀴즈 (CASE-056, CASE-057, CASE-058)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/ethernet-arp/");
  await expect(
    page.getByRole("heading", { level: 1, name: "이더넷 프레임과 MAC, ARP" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "이더넷과 ARP: 스위치 하나에 붙은 랜에서 프레임이 가는 길 (예시 네트워크)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // ARP 요청은 브로드캐스트라 포트 2, 3, 4 로 넘친다
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "flood | ff<0a 0x0806 | wire 2u 3u 4u | sw 0a:1 | arp -" }),
  ).toBeVisible();
  await snap(page, "arp-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "end | 0b<0a 0x0800 | wire - | sw 0a:1 0b:2 | arp 20=0b" }),
  ).toBeVisible();
  // 표에 없는 목적지로 가는 유니캐스트도 넘친다
  await player.getByRole("radio", { name: "스위치 배우기", exact: true }).click();
  await slider.fill("2");
  await expect(player.locator(".stage-arp-decision:visible").last()).toHaveText(
    "모르는 목적지 0b: 1, 2, 4 에 보냄",
  );
  // 방금 배운 줄은 2px 테두리(공용 표 칸 규칙에 덮이지 않는다)
  await expect(player.locator(".stage-arp-cell--new:visible").first()).toHaveCSS(
    "stroke-width",
    "2px",
  );
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "flood | 0b<0c 0x0800 | wire 1u 2u 4u | sw 0c:3 | arp 20=0b" }),
  ).toBeVisible();
  // 다른 네트워크: 게이트웨이의 MAC 을 묻고, IP 목적지는 그대로
  await player.getByRole("radio", { name: "다른 네트워크로", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "end | 01<0a 0x0800 | wire - | sw 0a:1 01:4 | arp 1=01" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("203.0.113.20");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "ff:ff:ff:ff:ff:ff", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Ethernet and ARP lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/ethernet-arp/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Ethernet frames, MAC addresses and ARP" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Ethernet and ARP: how frames travel on a LAN with one switch (example network)",
  });
  await player.getByRole("radio", { name: "Switch learning", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "end | 0b<0c 0x0800 | wire - | sw 0c:3 0b:2 | arp 20=0b" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("aging");
});

test("리눅스 프로세스와 시그널 레슨: 좀비와 거두기, SIGTERM 무시 뒤 SIGKILL, 고아 입양", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/learn/os/linux-signals/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 프로세스와 시그널" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "리눅스 프로세스와 시그널: 만들기, 거두기, 끝내기 (예시 PID)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // exit 한 자식은 부모가 wait 로 읽을 때까지 좀비(Z)로 표에 남고, 부모는 SIGCHLD 를 받는다
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "exit | 1/0:S 100/1:S 200/100:Z | SIGCHLD 200>100 | exit 200=0",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-sig-chip-label:visible")).toHaveText("SIGCHLD 17");
  // 좀비의 STAT 칸과 이번 단계의 줄은 2px 테두리(공용 표 칸 규칙에 덮이지 않는다)
  await expect(player.locator(".stage-sig-cell--zombie:visible")).toHaveCSS("stroke-width", "2px");
  await snap(page, "signals-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end | 1/0:S 100/1:S | - | $?=0" })).toBeVisible();
  // SIGTERM 을 무시하는 301 은 SIGKILL 로만 끝나고, 셸이 거두며 받는 $? 는 128 + 9
  await player.getByRole("radio", { name: "SIGTERM 과 SIGKILL", exact: true }).click();
  await slider.fill("5");
  await expect(
    player.getByRole("img", { name: "ignore | 1/0:S 100/1:S 301/100:S | - | -" }),
  ).toBeVisible();
  await slider.fill("7");
  await expect(
    player.getByRole("img", { name: "kill | 1/0:S 100/1:S | - | signal 301=9" }),
  ).toBeVisible();
  await expect(player.locator("svg.stage-svg:visible")).toContainText("$ wait 301; echo $?");
  await expect(player.locator("svg.stage-svg:visible")).toContainText("$? = 137");
  // 부모가 먼저 끝나면 자식의 PPID 가 1 이 된다
  await player.getByRole("radio", { name: "고아", exact: true }).click();
  await slider.fill("2");
  await expect(
    player.getByRole("img", { name: "adopt | 1/0:S 100/1:S 400/100:Z 401/1:S | - | exit 400=0" }),
  ).toBeVisible();
  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", { name: "fork 로 받은 PID 가 exec 뒤에도 그대로다", exact: true })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("TCP 핸드셰이크 레슨: 맺기, 데이터와 ACK, 끊기와 TIME-WAIT", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/learn/network/tcp-handshake/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TCP 3-way 핸드셰이크와 연결 종료" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "TCP 연결: 맺기, 주고받기, 끊기 (예시 주소와 번호)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 서버가 SYN 을 받고 SYN, ACK 로 답한다: ack 는 1000 + 1
  await slider.fill("2");
  await expect(
    player.getByRole("img", {
      name: "synack | C SYN-SENT 1000/1001/- | S SYN-RECEIVED 5000/5001/1001 | S>C SYN+ACK 5000/1001/0",
    }),
  ).toBeVisible();
  const scene = player.locator("svg.stage-svg:visible");
  await expect(scene).toContainText("SYN-RECEIVED");
  await expect(player.locator(".stage-tcp-cell--new:visible").first()).toHaveCSS(
    "stroke-width",
    "2px",
  );
  await snap(page, "tcp-player", testInfo.project.name);
  // 끊기: 먼저 닫은 클라이언트가 TIME-WAIT, 2MSL 뒤 CLOSED
  await player.getByRole("radio", { name: "연결 끊기", exact: true }).click();
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "ack-c | C TIME-WAIT 1102/1102/5302 | S LAST-ACK 5301/5302/1102 | C>S ACK 1102/5302/0",
    }),
  ).toBeVisible();
  await expect(scene).toContainText("2MSL");
  await slider.fill("7");
  await expect(
    player.getByRole("img", {
      name: "end | C CLOSED 1102/1102/5302 | S CLOSED 5302/5302/1102 | -",
    }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "5001", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("TCP handshake lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/tcp-handshake/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TCP three-way handshake and connection close" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "A TCP connection: open, exchange, close (example addresses and numbers)",
  });
  await player.getByRole("radio", { name: "Data and ACK", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("2");
  await expect(
    player.getByRole("img", {
      name: "ack-s | C ESTABLISHED 1001/1101/5001 | S ESTABLISHED 5001/5001/1101 | S>C ACK 5001/1101/0",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("ack=1101");
});

test("윈도우 레지스트리 레슨: HKCU 별칭과 하이브, HKCR 합친 보기, 32비트 리디렉션", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/learn/os/windows-registry/");
  await expect(
    page.getByRole("heading", { level: 1, name: "윈도우 레지스트리 구조" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "윈도우 레지스트리: 키 경로를 따라 값 찾기 (예시 키와 SID)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // HKCU 는 HKEY_USERS 의 SID 키, 값 Path 는 REG_EXPAND_SZ 글자 그대로
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "find | - | HKEY_CURRENT_USER:alias S-1-5-21-...-1001\\Environment:hit | key Environment | hit Path",
    }),
  ).toBeVisible();
  const scene = player.locator("svg.stage-svg:visible");
  await expect(scene).toContainText("C:\\Users\\user\\NTUSER.DAT");
  await expect(scene).toContainText("(기본값)");
  await expect(player.locator(".stage-reg-cell--hit:visible").first()).toHaveCSS(
    "stroke-width",
    "2px",
  );
  await snap(page, "registry-player", testInfo.project.name);
  // HKCR: 사용자 쪽이 이기고, 없으면 기계 쪽
  await player.getByRole("radio", { name: "HKCR 합친 보기", exact: true }).click();
  await slider.fill("2");
  await expect(
    player.getByRole("img", {
      name: "shadow | - | HKEY_CLASSES_ROOT:alias Classes\\.txt:hit Classes\\.txt:shadow | key .txt | hit -",
    }),
  ).toBeVisible();
  await slider.fill("5");
  await expect(scene).toContainText(".log 키 없음");
  await expect(scene).toContainText("(기본값) = txtfile");
  // 32비트 프로그램은 WOW6432Node 아래로
  await player.getByRole("radio", { name: "32비트 리디렉션", exact: true }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "read32 | 32 | WOW6432Node\\ExampleApp:hit | key ExampleApp | hit InstallDir",
    }),
  ).toBeVisible();
  await expect(scene).toContainText("C:\\Program Files (x86)\\ExampleApp");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "사용자 프로필 폴더의 NTUSER.DAT", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Windows registry lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/windows-registry/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Windows registry structure" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Windows registry: following a key path to a value (example keys and SID)",
  });
  await player.getByRole("radio", { name: "32-bit redirection", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "flag | 32 | SOFTWARE\\ExampleApp:hit | key ExampleApp | hit InstallDir",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("KEY_WOW64_64KEY");
});

test("윈도우 서비스 레슨: StartService 의 기본값, 1051 거절, 셋째 실패 뒤 아무것도 하지 않음", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/windows-services/");
  await expect(
    page.getByRole("heading", { level: 1, name: "윈도우 서비스와 프로세스" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "윈도우 서비스: 시작, 멈춤, 복구 때 SCM 이 보는 서비스 상태",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 시작하기: StartService 가 돌아온 순간은 SCM 이 넣은 기본값
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "W32Time START_PENDING | success | lock held" }),
  ).toBeVisible();
  await expect(player.locator(".stage-svc-cell--changed:visible")).toHaveCount(2);
  await snap(page, "services-player", testInfo.project.name);
  // 의존 서비스와 멈춤: 돌고 있는 SessionEnv 때문에 1051
  await player.getByRole("radio", { name: "의존 서비스와 멈춤", exact: true }).click();
  await slider.fill("1");
  await expect(
    player.getByRole("img", {
      name: "LanmanWorkstation RUNNING, SessionEnv RUNNING, Netlogon STOPPED | 1051",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-svc-cell--reason:visible")).toHaveCount(1);
  await expect(
    player.locator(".stage-svc-chip-label:visible", {
      hasText: "1051 ERROR_DEPENDENT_SERVICES_RUNNING",
    }),
  ).toHaveCount(1);
  // 실패와 복구: 셋째 실패는 마지막 칸, 아무것도 하지 않음
  await player.getByRole("radio", { name: "실패와 복구", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "Spooler STOPPED | - | failures 3 action 3" }),
  ).toBeVisible();
  await expect(player.locator(".stage-svc-line--fresh:visible")).toHaveCount(1);
  await expect(
    player.locator(".stage-svc-chip-label:visible", { hasText: "실패 횟수 3" }),
  ).toHaveCount(1);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: "SCM 이 멈춤 요청을 전하지 않고 1051 ERROR_DEPENDENT_SERVICES_RUNNING 을 돌려준다",
      exact: true,
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Windows services lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/windows-services/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Windows services and processes" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Windows services: the service states the SCM sees during start, stop and recovery",
  });
  await player.getByRole("radio", { name: "Failure and recovery", exact: true }).click();
  await player.getByRole("slider", { name: "Position" }).fill("1");
  await expect(
    player.getByRole("img", { name: "Spooler STOPPED | - | failures 1 action 1" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText(
    "A queued restart cannot be cancelled",
  );
});

test("병합 정렬과 퀵 정렬 레슨: 같으면 왼쪽(안정), Lomuto 는 5b 를 5a 앞으로, 정렬된 입력은 다섯 층", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/merge-quick-sort/");
  await expect(page.getByRole("heading", { level: 1, name: "병합 정렬과 퀵 정렬" })).toBeVisible();
  const player = page.getByRole("figure", { name: "병합 정렬과 퀵 정렬: 같은 배열, 같은 두 5" });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 병합 정렬: 마지막 합치기에서 5b 와 5a 가 같아 왼쪽(else 줄)
  await slider.fill("13");
  await expect(
    player.getByRole("img", { name: "2 3 5a 3 5b 9 | [0, 6) | compares 9" }),
  ).toBeVisible();
  await expect(player.locator(".code-lines__row[data-active]")).toContainText("a[k] = aux[i++];");
  await expect(player.locator(".anim__caption")).toContainText("왼쪽을 쓴다 (안정)");
  await snap(page, "sort-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "2 3 5a 5b 8 9 | - | compares 11" })).toBeVisible();
  // 퀵 정렬: 마지막 분할의 바꾸기로 5b 가 5a 앞
  await player.getByRole("radio", { name: "퀵 정렬", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "2 3 5b 5a 8 9 | - | compares 9 depth 3" }),
  ).toBeVisible();
  // 이미 정렬된 입력: 호출 막대가 다섯 층(범례 막대 하나 더)
  await player.getByRole("radio", { name: "이미 정렬된 입력", exact: true }).click();
  await slider.fill("5");
  await expect(
    player.getByRole("img", { name: "1 2 3 4 5 6 | [0, 2) | compares 15 depth 5" }),
  ).toBeVisible();
  await expect(player.locator(".stage-sort-call")).toHaveCount(6);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "[2, 3, 5a, 5b, 8, 9]", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("MVCC 레슨: RC 는 150 으로 바뀌고 RR 은 100 을 지키며, VACUUM 은 T2 가 끝난 뒤에야 lp1 을 치운다", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/mvcc-snapshots/");
  await expect(page.getByRole("heading", { level: 1, name: "MVCC 와 스냅숏" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "MVCC: 행 버전의 xmin, xmax 와 T2 스냅숏의 판정 (PostgreSQL, 예시 xid)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 갱신 읽기, READ COMMITTED: T1 의 UPDATE 는 옛 버전 두 칸과 새 버전 네 칸을 바꾸고, T2 는 문장 사이라 스냅숏이 없다
  await slider.fill("2");
  await expect(
    player.getByRole("img", { name: "lp1 600/601 100, lp2 601/0 150 | - | -" }),
  ).toBeVisible();
  await expect(player.locator(".stage-mvcc-cell--changed:visible")).toHaveCount(6);
  await expect(player.locator(".stage-mvcc-chip--changed:visible")).toHaveCount(1);
  await snap(page, "mvcc-player", testInfo.project.name);
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "lp1 600/601 100 hidden, lp2 601/0 150 visible | 602:602: | read 150",
    }),
  ).toBeVisible();
  // REPEATABLE READ: 같은 단계에서 처음 스냅숏으로 100
  await player.getByRole("radio", { name: "REPEATABLE READ", exact: true }).click();
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "lp1 600/601 100 visible, lp2 601/0 150 hidden | 601:601: | read 100",
    }),
  ).toBeVisible();
  // 청소: T2 가 끝난 뒤의 VACUUM 이 lp1 을 redirect 로
  await player.getByRole("radio", { name: "청소", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "lp1 redirect lp2, lp2 601/0 150 | - | vacuum 602 removed 1 kept 0",
    }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: "보인다. 753 은 스냅숏의 xmax 이상이라 아직 안 끝난 것으로 판정되므로",
      exact: true,
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("MVCC lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/mvcc-snapshots/");
  await expect(page.getByRole("heading", { level: 1, name: "MVCC and snapshots" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "MVCC: row versions' xmin and xmax and what T2's snapshot sees (PostgreSQL, example xids)",
  });
  await player.getByRole("radio", { name: "Rolled-back update", exact: true }).click();
  await player.getByRole("slider", { name: "Position" }).fill("4");
  await expect(
    player.getByRole("img", {
      name: "lp1 600/601 100 visible, lp2 601/0 999 hidden | 602:602: | read 100",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("pg_xact says aborted");
});

test("NAT 레슨: 같은 포트의 두 PC 는 바깥 포트로 갈리고, 규칙 없는 들어오는 SYN 은 막힌다", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/nat-private/");
  await expect(page.getByRole("heading", { level: 1, name: "NAT 와 사설 주소" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "NAT: 공유기 R 의 주소 변환 표 (NAPT, 예시 주소)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 나가는 연결: R 이 출발지만 바꿔 내보내고 체크섬 값을 적는다
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "SYN R -> S out 198.51.100.40:50000 -> 203.0.113.80:443 | 1: 192.168.0.10:50000 198.51.100.40:50000 203.0.113.80:443 out | rule -",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-nat-field--changed:visible")).toHaveCount(1);
  // 가로 선은 높이 0 이라 보임 판정에서 빠진다. 화살촉으로 센다
  await expect(player.locator(".stage-nat-arrow:visible")).toHaveCount(1);
  await expect(player.locator(".anim__caption")).toContainText("TCP 체크섬 1774 -> adca");
  await snap(page, "nat-player", testInfo.project.name);
  // 두 PC 같은 포트: 마지막 단계에 두 줄, 50000 으로 온 데이터는 A 에게
  await player.getByRole("radio", { name: "두 PC 같은 포트", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "data R -> A in 203.0.113.80:443 -> 192.168.0.10:50000 | 1: 192.168.0.10:50000 198.51.100.40:50000 203.0.113.80:443 out, 2: 192.168.0.20:50000 198.51.100.40:3732 203.0.113.80:443 out | rule -",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("섞이지 않는다");
  // 들어오는 연결: 표에도 규칙에도 없으면 안으로 보내지 않는다
  await player.getByRole("radio", { name: "들어오는 연결", exact: true }).click();
  await slider.fill("2");
  await expect(
    player.getByRole("img", {
      name: "SYN C -> R at 192.0.2.77:40000 -> 198.51.100.40:8080 blocked | empty | rule -",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-nat-chip--blocked:visible")).toHaveCount(1);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", { name: "B 에게 50000 이 아닌 다른 바깥 포트를 준다", exact: true })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("NAT lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/nat-private/");
  await expect(
    page.getByRole("heading", { level: 1, name: "NAT and private addresses" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "NAT: router R's translation table (NAPT, example addresses)",
  });
  await player.getByRole("radio", { name: "Incoming connection", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("2");
  await expect(player.locator(".anim__caption")).toContainText("does not send it in");
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "SYN-ACK R -> C out 198.51.100.40:8080 -> 192.0.2.77:40000 | 1: 192.168.0.20:80 198.51.100.40:8080 192.0.2.77:40000 forward | rule 8080 -> 192.168.0.20:80",
    }),
  ).toBeVisible();
});

test("HTTP 레슨: Content-Length 는 12바이트만 읽고, HEAD 의 응답은 Content-Length 가 있어도 본문이 없다", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/http-messages/");
  await expect(page.getByRole("heading", { level: 1, name: "HTTP 요청과 응답" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "HTTP/1.1 응답 읽기: 본문은 어디서 끝나나 (RFC 9112 6.3절)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // Content-Length: 빈 줄에서 규칙 6, 그다음 단계에 본문 12바이트
  await slider.fill("5");
  await expect(
    player.getByRole("img", { name: "cursor 4 body rule 6 read 0/12 - | blank 83" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("규칙 6");
  await expect(player.locator(".stage-http-cell--changed:visible")).toHaveCount(2);
  await slider.fill("6");
  await expect(
    player.getByRole("img", { name: "cursor 5 done rule 6 read 12/12 keep | body 85 hello, http" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("본문 12바이트를 읽었다");
  await snap(page, "http-player", testInfo.project.name);
  // 본문 없는 응답: HEAD 의 응답은 빈 줄에서 끝나고, 다음 바이트는 둘째 응답의 상태 줄
  await player.getByRole("radio", { name: "본문 없는 응답", exact: true }).click();
  await slider.fill("4");
  await expect(
    player.getByRole("img", { name: "cursor 3 done rule 1 read 0/0 keep | blank 57" }),
  ).toBeVisible();
  await expect(
    player.locator(".stage-http-cell-text:visible", { hasText: "규칙 1: HEAD 의 응답" }),
  ).toHaveCount(1);
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "cursor 4 start rule - read 0/? - | status 59 HTTP/1.1 304 Not Modified",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-http-chip--current:visible")).toHaveCount(1);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "둘째 응답의 상태 줄", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("HTTP lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/http-messages/");
  await expect(
    page.getByRole("heading", { level: 1, name: "HTTP requests and responses" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Reading an HTTP/1.1 response: where does the body end (RFC 9112 section 6.3)",
  });
  await player.getByRole("radio", { name: "chunked", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("5");
  await expect(player.locator(".anim__caption")).toContainText("hexadecimal c = 12");
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "cursor 9 done rule 4 read 25/25 keep | end 111" }),
  ).toBeVisible();
});

test("Merge sort and quick sort lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/merge-quick-sort/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Merge sort and quick sort" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Merge sort and quick sort: the same array, the same two 5s",
  });
  await player.getByRole("radio", { name: "Quick sort", exact: true }).click();
  await player.getByRole("slider", { name: "Position" }).fill("12");
  await expect(
    player.getByRole("img", { name: "2 3 5b 5a 8 9 | [2, 4) | compares 9 depth 3" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("place pivot 5b at index 2");
});

test("systemd 레슨: After= 를 기다리는 작업, 시작 횟수 제한, SuccessExitStatus=143 과 TimeoutStopSec", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/learn/os/systemd-units/");
  await expect(page.getByRole("heading", { level: 1, name: "systemd 와 유닛" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "systemd: 유닛의 상태와 저널 (systemctl, 예시 시각과 PID)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 시작 순서: network-online.target 이 먼저 도달해도 app.service 는 postgresql.service 를 더 기다린다
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "t=1.200; multi-user.target inactive (dead) job=start/waiting; network-online.target active (active); postgresql.service activating (start) job=start/running; redis.service active (running); app.service inactive (dead) job=start/waiting",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-sd-cell--changed:visible")).toHaveCount(3);
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "t=2.020; multi-user.target active (active); network-online.target active (active); postgresql.service active (running); redis.service active (running); app.service active (running)",
    }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("이제 도달합니다");
  await snap(page, "systemd-player", testInfo.project.name);
  // 죽으면 다시: 10초 창 안 다섯 번째 시작 뒤 여섯 번째는 거절
  await player.getByRole("radio", { name: "죽으면 다시", exact: true }).click();
  await slider.fill("12");
  await expect(
    player.getByRole("img", {
      name: "t=7.5; crash.service failed (failed) result=exit-code n=5; band ooooox",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-sd-tick--refused:visible")).toHaveCount(1);
  await expect(player.locator(".anim__caption")).toContainText("시작 제한에 걸립니다");
  // 멈추기: TimeoutStopSec=3s 를 넘기면 SIGKILL, SuccessExitStatus= 가 없으면 143 이 실패
  await player.getByRole("radio", { name: "멈추기", exact: true }).click();
  await player.getByRole("radio", { name: "TimeoutStopSec=3s", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "t=3.090; app.service failed (failed) result=timeout; timer 3.090/3s procs 0 hook killed",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-sd-timer-fill--over:visible")).toHaveCount(1);
  await player.getByRole("radio", { name: "없음", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "t=0.512; app.service failed (failed) result=exit-code; timer 0.512/90s procs 0 hook done",
    }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "두 유닛이 순서 없이 동시에 시작한다", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("systemd lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/systemd-units/");
  await expect(page.getByRole("heading", { level: 1, name: "systemd and units" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "systemd: unit states and the journal (systemctl, example times and PIDs)",
  });
  await player.getByRole("radio", { name: "Restart on failure", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "t=9.5; crash.service active (running) pid=4326; band o" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("opens a new 10-second window");
});

test("운영체제 레슨: 경쟁 상태 재생기의 잃어버린 증가, 뮤텍스의 기다리는 줄, CAS 실패와 다시 읽기, 퀴즈 (CASE-099, CASE-100, CASE-101)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/race-mutex/");
  await expect(page.getByRole("heading", { level: 1, name: "경쟁 상태와 뮤텍스" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "두 스레드와 공유 변수 count: 한 줄씩 끼어드는 순서 (예시 순서)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 끼어들기: T2 가 T1 의 읽기와 쓰기 사이에 읽어 둘 다 1 을 쓴다
  await expect(async () => {
    await slider.fill("2");
    await expect(
      player.getByRole("img", {
        name: "count=0 finished=0; T1 ready next=2 r=0; T2 running next=2 r=0",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "count=1 finished=2; T1 done next=- r=1; T2 done next=- r=1" }),
  ).toBeVisible();
  await expect(player.locator(".stage-race-tally--lost:visible")).toHaveText("잃은 증가 1");
  // 뮤텍스: 주인이 T1 인 동안 T2 는 lock() 줄에서 멈춰 기다리는 줄에 선다
  await player.getByRole("radio", { name: "뮤텍스" }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "count=0 finished=0; T1 ready next=3 r=0; T2 blocked next=1 r=-; lock=T1 wait=T2",
    }),
  ).toBeVisible();
  await snap(page, "race-player", testInfo.project.name);
  await slider.fill("6");
  await expect(
    player.getByRole("img", { name: /T2 ready next=1 r=-; lock=- wait=-$/ }),
  ).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "count=2 finished=2; T1 done next=- r=1; T2 done next=- r=2; lock=- wait=-",
    }),
  ).toBeVisible();
  // CAS: T2 의 compareAndSet(0, 1) 은 실패하고 반복문 처음으로 돌아간다
  await player.getByRole("radio", { name: "CAS" }).click();
  await slider.fill("4");
  await expect(
    player.getByRole("img", { name: /T2 running next=3 r=0; cas T2 0!=1 fail$/ }),
  ).toBeVisible();
  await expect(player.locator(".stage-race-cas-result:visible")).toHaveText(
    "기대 0, 실제 1: 실패 (false)",
  );

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /2,000,000 보다 작은 값이 나올 수 있다/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Race conditions lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/race-mutex/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Race conditions and mutexes" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Two threads and a shared count, one line at a time (example schedule)",
  });
  await player.getByRole("radio", { name: "CAS" }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "count=2 finished=2; T1 done next=- r=0; T2 done next=- r=1; cas T2 1==1 ok",
    }),
  ).toBeVisible();
});

test("네트워크 레슨: ICMP 재생기의 ping 왕복, traceroute 의 Time Exceeded 와 Port Unreachable, Frag Needed 와 경로 MTU, 퀴즈 (CASE-102, CASE-103, CASE-104)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/icmp-ping/");
  await expect(
    page.getByRole("heading", { level: 1, name: "ICMP 와 ping, traceroute" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "ICMP: ping, traceroute, 경로 MTU 찾기 (A, R1, R2, B 실험 망)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // ping: B 가 주소를 맞바꾼 Echo 응답을 TTL 64 로 새로 보내고, A 에는 라우터 둘을 지나 62 로 닿는다
  await expect(async () => {
    await slider.fill("4");
    await expect(player.getByRole("img", { name: "B echoReply 0/0 ttl 64 len 84" })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "A arrive 0/0 ttl 62 len 84" })).toBeVisible();
  await expect(player.locator(".stage-icmp-term--last:visible")).toHaveText(
    "64 bytes from 10.0.3.10: icmp_seq=1 ttl=62",
  );
  // traceroute: TTL 1 탐침을 R1 이 버리고 Time Exceeded, 담긴 원래 헤더의 TTL 은 1
  await player.getByRole("radio", { name: "traceroute" }).click();
  await slider.fill("2");
  await expect(
    player.getByRole("img", { name: "R1 timeExceeded 11/0 ttl 64 len 88" }),
  ).toBeVisible();
  await expect(player.locator(".stage-icmp-val--key:visible")).toHaveText(["TTL 1, 60 B"]);
  await expect(player.locator(".stage-icmp-drop-label:visible")).toHaveText("버림");
  await snap(page, "icmp-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "A arrive 3/3 ttl 62 len 88" })).toBeVisible();
  await expect(player.locator(".stage-icmp-term-note:visible")).toHaveText([
    "Time Exceeded, R1",
    "Time Exceeded, R2",
    "Port Unreachable, B",
  ]);
  // 경로 MTU: R1 이 다음 홉 MTU 1400 을 담은 Frag Needed, 담긴 TTL 은 줄기 전 64. 같은 크기는 커널이 거절
  await player.getByRole("radio", { name: "경로 MTU" }).click();
  await slider.fill("2");
  await expect(player.getByRole("img", { name: "R1 fragNeeded 3/4 ttl 64 len 576" })).toBeVisible();
  await expect(player.locator(".stage-icmp-val--key:visible")).toHaveText([
    "다음 홉 MTU 1400",
    "TTL 64, 1500 B",
  ]);
  await slider.fill("4");
  await expect(player.getByRole("img", { name: "A refuse pmtu 1400" })).toBeVisible();
  await expect(player.locator(".stage-icmp-term-pmtu:visible")).toHaveText(
    "경로 MTU 기억: 1400 (600초)",
  );
  await expect(player.locator(".stage-icmp-term--last:visible")).toHaveText(
    "ping: sendmsg: Message too large",
  );

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "1", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("ICMP lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/icmp-ping/");
  await expect(
    page.getByRole("heading", { level: 1, name: "ICMP, ping and traceroute" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "ICMP: ping, traceroute and path MTU discovery (the A, R1, R2, B lab network)",
  });
  await player.getByRole("radio", { name: "Path MTU" }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "A arrive 0/0 ttl 62 len 1400" })).toBeVisible();
  await expect(player.locator(".stage-icmp-term--last:visible")).toHaveText(
    "1380 bytes from 10.0.3.10: icmp_seq=1 ttl=62",
  );
  await expect(player.locator(".stage-icmp-term-pmtu:visible")).toHaveText(
    "Path MTU cache: 1400 (600 s)",
  );
});

test("데이터베이스 레슨: 잠금 재생기의 기다리기, 교착 상태와 40P01, 같은 순서, 퀴즈 (CASE-105, CASE-106, CASE-107)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/locks-deadlock/");
  await expect(page.getByRole("heading", { level: 1, name: "잠금과 교착 상태" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "행 잠금과 교착 상태: 두 트랜잭션과 accounts 의 두 행 (예시 시각)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const errorText = async () =>
    (await player.locator(".stage-locks-err-text:visible").allTextContents())
      .join(" ")
      .replace(/\s+/g, " ");
  // 기다리기: T2 의 FOR UPDATE 는 T1 을 기다리고, 1초 뒤 검사는 고리를 찾지 못한다
  await expect(async () => {
    await slider.fill("4");
    await expect(
      player.getByRole("img", {
        name: "t=1; T1 active next=3; T2 waiting next=2; id1=100 lock=T1 wait=T2; id2=100; graph T2>T1",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "t=2; T1 active next=4; T2 waiting next=2; id1=100 draft=T1:150 lock=T1 wait=T2; id2=100; graph T2>T1; check T2 none",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText([
    "id 1 기다림 1.0 s",
    "고리 없음",
  ]);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "t=3; T1 committed next=-; T2 committed next=-; id1=180; id2=100; graph -",
    }),
  ).toBeVisible();
  // 교착 상태: 2.5초에 고리가 생기고, 먼저 기다린 T1 이 3초에 검사해 40P01 로 중단된다
  await player.getByRole("radio", { name: "교착 상태" }).click();
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "t=2.5; T1 waiting next=3; T2 waiting next=3; id1=100 draft=T1:70 lock=T1 wait=T2; id2=100 draft=T2:50 lock=T2 wait=T1; graph T1>T2,T2>T1 cycle",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-locks-err-empty:visible")).toHaveText("오류 없음");
  await slider.fill("7");
  await expect(player.getByRole("img", { name: /check T1 found; T1 40P01$/ })).toBeVisible();
  await expect(player.locator(".stage-locks-val:visible").first()).toHaveText("ERROR 40P01");
  await expect(player.locator(".stage-locks-err-text:visible").first()).toHaveText(
    "ERROR:  deadlock detected",
  );
  expect(await errorText()).toContain(
    "DETAIL: Process 4101 waits for ShareLock on transaction 752; blocked by process 4102. Process 4102 waits for ShareLock on transaction 751; blocked by process 4101.",
  );
  await snap(page, "locks-player", testInfo.project.name);
  await slider.fill("8");
  await expect(player.locator(".stage-locks-val:visible").first()).toHaveText("ROLLBACK");
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "t=3; T1 aborted next=-; T2 committed next=-; id1=150; id2=50; graph -",
    }),
  ).toBeVisible();
  // 같은 순서: T2 는 아무것도 쥐지 않은 채 첫 행에서 기다리므로 고리가 생기지 않는다
  await player.getByRole("radio", { name: "같은 순서" }).click();
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "t=2; T1 active next=3; T2 waiting next=2; id1=100 draft=T1:70 lock=T1 wait=T2; id2=100; graph T2>T1; check T2 none",
    }),
  ).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "t=2; T1 committed next=-; T2 committed next=-; id1=120; id2=80; graph -",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-locks-err-empty:visible")).toHaveText("오류 없음");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /곧바로 100 을 받는다/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Locks and deadlocks lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/locks-deadlock/");
  await expect(page.getByRole("heading", { level: 1, name: "Locks and deadlocks" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Row locks and deadlock: two transactions and two rows of accounts (example times)",
  });
  await player.getByRole("radio", { name: "Deadlock" }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("7");
  await expect(player.getByRole("img", { name: /check T1 found; T1 40P01$/ })).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText([
    "aborted",
    "active",
    "cycle found",
  ]);
});

test("네트워크 레슨: HTTPS 재생기의 TLS 1.3 한 바퀴, 믿을 수 없는 인증서, TLS 1.2, 퀴즈 (CASE-108, CASE-109, CASE-110)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/https-tls/");
  await expect(
    page.getByRole("heading", { level: 1, name: "HTTPS 와 TLS 핸드셰이크" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "HTTPS: TLS 1.3 핸드셰이크, 믿을 수 없는 인증서, TLS 1.2 (실험 망의 shop.example)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // TLS 1.3: 클라이언트가 Finished 를 보내면 양쪽 모두 응용 데이터 키, 왕복 1
  await expect(async () => {
    await slider.fill("8");
    await expect(
      player.getByRole("img", {
        name: "last C:ChangeCipherSpec/ccs1,C:Finished/app69; client application/application; server application/application; rtt 1; name=pass period=pass chain=pass; alert -; http -",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-https-rtt:visible")).toHaveText("왕복 1");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "통과",
    "통과",
    "통과",
  ]);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: /http HTTP\/1\.1 200 OK$/ })).toBeVisible();
  await expect(player.locator(".stage-https-name:visible")).toContainText([
    "HTTP GET /hello.txt",
    "HTTP 200 OK",
  ]);
  // 엿보는 쪽은 Hello 두 개의 평문 값 7개만 읽는다: 경로도 Host 도 없다
  const chips = player.locator(".stage-https-chip-label:visible");
  await expect(chips).toHaveCount(7);
  await expect(chips.first()).toHaveText("SNI shop.example");
  await snap(page, "https-player", testInfo.project.name);
  // 믿을 수 없는 인증서: 사슬 검사 실패, 뒤따른 두 레코드는 읽지 않고 평문 경고 unknown_ca(48)
  await player.getByRole("radio", { name: "믿을 수 없는 인증서" }).click();
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: /^last C:Alert\/alert2;.*chain=fail; alert unknown_ca; http -$/,
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText([
    "Alert unknown_ca(48)",
    "실패",
    "Example Lab Root CA",
  ]);
  await expect(player.locator(".stage-https-name--unread:visible")).toHaveText([
    "CertificateVerify",
    "Finished",
  ]);
  // TLS 1.2: 인증서가 평문이라 엿보는 쪽이 이름을 읽고, 요청은 왕복 둘 뒤에 나간다
  await player.getByRole("radio", { name: "TLS 1.2" }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: /rtt 2;.*http HTTP\/1\.1 200 OK$/ })).toBeVisible();
  await expect(player.locator(".stage-https-chip-label:visible")).toContainText([
    "cert shop.example",
    "cert Example Lab Issuing CA",
  ]);
  await expect(player.locator(".stage-https-legend:visible")).toContainText(["세션 키"]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /SNI 에 든 이름 shop\.example/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("HTTPS lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/https-tls/");
  await expect(
    page.getByRole("heading", { level: 1, name: "HTTPS and the TLS handshake" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "HTTPS: the TLS 1.3 handshake, an untrusted certificate and TLS 1.2 (shop.example on a lab network)",
  });
  await player.getByRole("radio", { name: "Untrusted certificate" }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("6");
  await expect(player.getByRole("img", { name: /alert unknown_ca; http -$/ })).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText(["pass", "fail"]);
  await expect(player.locator(".stage-https-len:visible")).toContainText(["not read", "not read"]);
});

test("운영체제 레슨: cron 재생기의 다음 실행 찾기, 날짜 두 칸, 꺼진 동안, 퀴즈 (CASE-111, CASE-112, CASE-113)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/cron-timers/");
  await expect(
    page.getByRole("heading", { level: 1, name: "cron 과 systemd timer" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "cron 과 systemd timer: 다음 실행 찾기, 날짜 두 칸, 꺼진 동안 (예시 시각)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 다음 실행: 17:48 은 분 칸에서 걸려 다음 시의 0분으로 건너뛴다. 확인 칩은 월, 날짜, 시, 분 차례
  await expect(async () => {
    await slider.fill("1");
    await expect(
      player.getByRole("img", {
        name: "line */15 9-17 * * 1-5; now 2026-12-18 Fri 17:47; cand 2026-12-18 Fri 17:48; fail minute -> 2026-12-18 Fri 18:00",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "월 맞음",
    "날짜 맞음",
    "시 맞음",
    "분 아님",
  ]);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.locator(".stage-cron-run-text:visible")).toHaveText([
    "12월 21일 월 09:00,",
    "12월 21일 월 09:15,",
    "12월 21일 월 09:30",
  ]);
  // 날짜 두 칸: 두 칸 모두 제한이면 OR 라 1일, 15일과 모든 금요일
  await player.getByRole("radio", { name: "날짜 두 칸" }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "cron 0 12 1,15 * 5; dom 1,15; dow 4,11,18,25; rule or; runs 1,4,11,15,18,25",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-cron-cell--run:visible")).toHaveCount(6);
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText(["OR: 둘 중 하나"]);
  await snap(page, "cron-player", testInfo.project.name);
  // systemd 와 스프링은 늘 AND 라 12월에는 한 번도 돌지 않는다
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: /^systemd Fri \*-\*-01,15 12:00;.*rule and; runs -; next 2027-01-01 Fri 12:00$/,
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-cron-cell--run:visible")).toHaveCount(0);
  await expect(player.locator(".stage-cron-legend:visible")).toContainText([
    "스프링 0 0 12 1,15 * FRI",
  ]);
  // 꺼진 동안: 03:00 에 셋 다 놓치고, 켜질 때 Persistent=true 만 곧바로 따라잡는다
  await player.getByRole("radio", { name: "꺼진 동안" }).click();
  await slider.fill("2");
  await expect(
    player.getByRole("img", { name: /^t 2026-12-16 Wed 03:00; power off;/ }),
  ).toBeVisible();
  await expect(player.locator(".stage-cron-missed:visible")).toHaveCount(3);
  await expect(player.locator(".stage-cron-ran:visible")).toHaveCount(0);
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "t 2026-12-16 Wed 08:20; power on; cron runs 1 last 12-15 Tue 03:00 next 12-17 Thu 03:00; timer runs 1 last 12-15 Tue 03:00 next 12-17 Thu 03:00; persistent runs 2 last 12-16 Wed 08:20 next 12-17 Thu 03:00 stamp 12-16 Wed 08:20",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-cron-ran:visible")).toHaveCount(1);
  await expect(player.locator(".stage-cron-stamp:visible")).toHaveText([
    "stamp 12월 16일 수 08:20",
  ]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /매달 1일과 15일, 그리고 모든 금요일/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("cron lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/cron-timers/");
  await expect(
    page.getByRole("heading", { level: 1, name: "cron and systemd timers" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "cron and systemd timers: finding the next run, two day fields, while off (example times)",
  });
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("1");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "month ok",
    "day ok",
    "hour ok",
    "minute no",
  ]);
  await expect(player.locator(".anim__caption")).toContainText("Candidate");
  await player.getByRole("radio", { name: "While off" }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "on",
    "2 runs",
    "2 runs",
    "3 runs",
  ]);
});

test("운영체제 레슨: 교착 상태 재생기의 반대 순서, 같은 순서, tryLock 물러서기, 퀴즈 (CASE-114, CASE-115, CASE-116)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/deadlock-lock-order/");
  await expect(
    page.getByRole("heading", { level: 1, name: "교착 상태와 잠금 순서" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "교착 상태: 두 잠금을 반대 순서로, 같은 순서로, tryLock 으로 (예시 시각)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 반대 순서: 둘째 잠금에서 서로를 기다리는 고리, 검사기가 보고해도 아무도 깨어나지 않는다
  await expect(async () => {
    await slider.fill("5");
    await expect(
      player.getByRole("img", {
        name: "t 1004ms; T1 WAITING holds A wants B; T2 WAITING holds B wants A; edges T1>T2,T2>T1; cycle T1>T2>T1; found 1 deadlock",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "WAITING",
    "A",
    "WAITING",
    "B",
    "T2",
    "T1",
    "고리 T1 > T2 > T1",
    "교착 상태 발견",
  ]);
  await expect(player.locator(".stage-dl-node--cycle:visible")).toHaveCount(2);
  await snap(page, "deadlock-player", testInfo.project.name);
  // 같은 순서: T2 는 아무것도 쥐지 않은 채 기다려 화살표는 하나, 고리는 없다
  await player.getByRole("radio", { name: "같은 순서" }).click();
  await slider.fill("2");
  await expect(
    player.getByRole("img", {
      name: "t 2ms; T1 RUNNABLE holds A; T2 WAITING holds - wants A; edges T2>T1",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-dl-edge:visible")).toHaveCount(1);
  await expect(player.locator(".stage-dl-node--cycle:visible")).toHaveCount(0);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", {
      name: "t 10ms; T1 TERMINATED holds -; T2 TERMINATED holds -; edges -",
    }),
  ).toBeVisible();
  // tryLock: 기다림에 끝이 있어 고리가 풀린다
  await player.getByRole("radio", { name: "tryLock 물러서기" }).click();
  await slider.fill("4");
  await expect(
    player.getByRole("img", { name: /edges T1>T2,T2>T1~; cycle T1>T2>T1$/ }),
  ).toBeVisible();
  await expect(player.locator(".stage-dl-edge--timed:visible")).toHaveCount(1);
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "t 54ms; T1 WAITING holds A wants B; T2 RUNNABLE holds B; edges T1>T2; tryLock false",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-dl-small:visible")).toContainText(["시도 1번"]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /순환 대기: 기다림의 화살표가 한 방향으로만/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Deadlock lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/deadlock-lock-order/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Deadlock and lock ordering" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Deadlock: two locks in opposite order, in the same order, with tryLock (example times)",
  });
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("5");
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText([
    "cycle T1 > T2 > T1",
    "deadlock found",
  ]);
  await expect(player.locator(".stage-dl-edge-label:visible")).toHaveText([
    "waits for B",
    "waits for A",
  ]);
});

test("운영체제 레슨: 세마포어 재생기의 바른 순서, 뮤텍스 먼저, if 로 기다림, 퀴즈 (CASE-117, CASE-118, CASE-119)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/semaphore-producer-consumer/");
  await expect(
    page.getByRole("heading", { level: 1, name: "세마포어와 생산자 소비자" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "생산자와 소비자: 세마포어 둘과 뮤텍스, 그리고 모니터의 wait (예시 시각)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 바른 순서: 버퍼가 차면 생산자가 empty 에서 기다리고, 소비자는 mutex 를 쥐고 꺼낸다
  await expect(async () => {
    await slider.fill("13");
    await expect(
      player.getByRole("img", {
        name: "t 13ms; q [1,2]; empty 0 full 1 mutex 0; P WAITING wants empty; C RUNNABLE holds mutex",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-sem-value:visible")).toHaveText(["1", "2"]);
  // 뮤텍스 먼저: 모두 기다리는데 덤프는 교착 상태를 보고하지 않는다
  await player.getByRole("radio", { name: "뮤텍스 먼저" }).click();
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "t 1003ms; q []; empty 2 full 0 mutex 0; P WAITING wants mutex; C WAITING holds mutex wants full; all waiting; no deadlock found",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "WAITING",
    "WAITING",
    "mutex",
    "C",
    "P",
    "모두 기다림",
    "교착 상태 보고 없음",
  ]);
  await snap(page, "semaphore-player", testInfo.project.name);
  // if 로 기다림: notifyAll 로 깬 두 소비자가 입구에 서고, 늦게 들어간 쪽이 빈 버퍼에서 꺼낸다
  await player.getByRole("radio", { name: "if 로 기다림" }).click();
  await slider.fill("8");
  await expect(
    player.getByRole("img", {
      name: "t 8ms; q [1]; monitor P entry C2,C1 waitset -; P RUNNABLE holds q; C1 BLOCKED wants monitor; C2 BLOCKED wants monitor",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-dl-state--blocked:visible")).toHaveCount(4);
  await slider.fill("14");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "TERMINATED",
    "TERMINATED",
    "NoSuchElementException",
    "TERMINATED",
  ]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /^3\. release 는 부를 때마다/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Semaphore lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/semaphore-producer-consumer/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Semaphores and producer-consumer" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Producer and consumer: two semaphores and a mutex, then a monitor's wait (example times)",
  });
  await player.getByRole("radio", { name: "Mutex first" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("4");
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText([
    "all waiting",
    "no deadlock found",
  ]);
  await expect(player.locator(".stage-dl-owner:visible")).toHaveText([
    "permits",
    "permits",
    "permits",
  ]);
});

test("네트워크 레슨: IP 조각화 재생기의 조각 나누기, 잃은 조각, DF 와 경로 MTU, 퀴즈 (CASE-120, CASE-121, CASE-122)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/ip-fragmentation-mtu/");
  await expect(page.getByRole("heading", { level: 1, name: "IP 조각화와 MTU" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "IP 조각화: MTU 576 링크를 지나는 1500바이트, 잃은 조각, DF 와 경로 MTU (예시 시각)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 라우터가 쪼갬: 1500바이트가 R 에서 572, 572, 396 세 조각이 되고 오프셋 칸은 0, 69, 138
  await expect(async () => {
    await slider.fill("2");
    await expect(
      player.getByRole("img", {
        name: "t 1ms; frag1@R len 572 id 33661 off 0 MF, frag2@R len 572 id 33661 off 69 MF, frag3@R len 396 id 33661 off 138; reasm -; A pmtu 1500",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "frag1",
    "frag2",
    "frag3",
    "pmtu 1500",
  ]);
  await expect(player.locator(".stage-ipf-cell:visible", { hasText: "(552)" })).toHaveText(
    "69 (552)",
  );
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "t 2ms; no packets; reasm id 33661 done 1480; A pmtu 1500; B got ICMP Echo 1480",
    }),
  ).toBeVisible();
  // 조각 잃음: 가운데 조각이 사라져 구멍이 남고, 30초 뒤 버리면서 Time Exceeded 코드 1
  await player.getByRole("radio", { name: "조각 잃음" }).click();
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "t 2ms; frag1@B len 572 id 33661 off 0 MF, frag2@lost len 572 id 33661 off 69 MF, frag3@B len 396 id 33661 off 138; reasm id 33661 have 0-551,1104-1479 of 1480 until 30002ms; A pmtu 1500",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "frag1",
    "frag2 잃음",
    "frag3",
    "pmtu 1500",
  ]);
  await expect(player.locator(".stage-ipf-hole:visible")).toHaveText(["552-1103"]);
  await snap(page, "ipfrag-player", testInfo.project.name);
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "t 30002ms; icmp@B len 576 id 43912 off 0 icmp 11/1; reasm id 33661 expired; A pmtu 1500",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-ipf-hole:visible")).toHaveCount(0);
  // DF 와 경로 MTU: Frag Needed 를 받은 A 가 경로 MTU 576, MSS 536 으로 다시 보낸다
  await player.getByRole("radio", { name: "DF 와 경로 MTU" }).click();
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "t 2ms; seg1@A len 576 id 25351 off 0 DF, seg2@A len 576 id 25352 off 0 DF, seg3@A len 428 id 25353 off 0 DF; reasm -; A pmtu 576 mss 536",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "seg1",
    "seg2",
    "seg3",
    "pmtu 576",
    "mss 536",
  ]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /^572, 572, 396\s이고 칸 값은 0, 69, 138$/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("IP fragmentation lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/ip-fragmentation-mtu/");
  await expect(
    page.getByRole("heading", { level: 1, name: "IP fragmentation and MTU" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "IP fragmentation: 1500 bytes over an MTU 576 link, a lost fragment, DF and path MTU (example times)",
  });
  await player.getByRole("radio", { name: "Fragment lost" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("5");
  await expect(player.locator(".stage-iso-chip-label:visible")).toContainText(["frag2 lost"]);
  await expect(player.locator(".stage-ipf-hole:visible")).toHaveText(["552-1103"]);
  await expect(player.locator(".stage-dl-small:visible")).toContainText([
    "Reassembly at B",
    "waits until 30002ms",
  ]);
});

test("데이터베이스 레슨: WAL 재생기의 커밋과 체크포인트, 장애 뒤 다시 하기, 기다리지 않는 커밋, 퀴즈 (CASE-123, CASE-124, CASE-125)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/wal-crash-recovery/");
  await expect(page.getByRole("heading", { level: 1, name: "WAL 과 장애 복구" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "WAL 과 장애 복구: 커밋, 체크포인트, 장애 뒤 다시 하기, 기다리지 않는 커밋 (PostgreSQL 17, 실험의 LSN)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const log = async () =>
    (await player.locator(".stage-wal-logtext:visible").allTextContents()).join(" ");
  // 커밋: WAL 을 0/15B4610 까지 내린 뒤에야 답하고, 바뀐 페이지는 아직 메모리에만 있다(dirty)
  await expect(async () => {
    await slider.fill("3");
    await expect(
      player.getByRole("img", {
        name: "server running; insert 0/15B4610 flush 0/15B4610; wal REDO@0/15B44D8 CKPT@0/15B4530 INSERT 742@0/15B45A8 COMMIT 742@0/15B45E8; buffer [1] lsn 0/15B45E8 dirty; disk [] lsn 0/0; control in production ckpt 0/15B4530 redo 0/15B44D8; tx 742 committed",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "742 커밋됨",
    "서버 도는 중",
    "dirty",
  ]);
  await expect(
    player.locator(".stage-dl-small:visible", { hasText: "0 으로 채운 페이지" }),
  ).toHaveCount(1);
  // 체크포인트: 더러운 페이지를 쓰고 REDO 위치를 0/15B4678 로 옮긴다
  await slider.fill("8");
  await expect(
    player.getByRole("img", {
      name: "server running; insert 0/15B4748 flush 0/15B4748; wal REDO@0/15B4678 CKPT@0/15B46D0; buffer [1,2] lsn 0/15B4650 clean; disk [1,2] lsn 0/15B4650; control in production ckpt 0/15B46D0 redo 0/15B4678; tx 742 committed, 743 committed",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-wal-mono:visible", { hasText: /^REDO\s0\// })).toHaveText([
    "REDO 0/15B4678",
  ]);
  await expect
    .poll(log)
    .toBe(
      "LOG:  checkpoint complete: wrote 2 buffers (0.0%); ... lsn=0/15B46D0, redo lsn=0/15B4678",
    );
  // 장애와 다시 하기: 복구가 REDO 위치 0/15B44D8 부터 읽고, 접속을 받지 않는 동안 WAL 위치는 -
  await player.getByRole("radio", { name: "장애와 다시 하기" }).click();
  await slider.fill("7");
  await expect(
    player.getByRole("img", {
      name: "server recovering; insert 0/15B4678 flush 0/15B4678; wal REDO@0/15B44D8 CKPT@0/15B4530 INSERT 742@0/15B45A8 COMMIT 742@0/15B45E8 INSERT 743@0/15B4610 COMMIT 743@0/15B4650; buffer none; disk [] lsn 0/0; control in crash recovery ckpt 0/15B4530 redo 0/15B44D8; replay 0/15B44D8; tx 742 committed, 743 committed",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "742 커밋됨",
    "743 커밋됨",
    "복구 중",
  ]);
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(1);
  await expect(player.locator(".stage-wal-mono:visible", { hasText: /^insert/ })).toHaveText([
    "insert -",
  ]);
  await expect
    .poll(log)
    .toBe("LOG:  database system was not properly shut down; automatic recovery in progress");
  await snap(page, "wal-player", testInfo.project.name);
  await slider.fill("12");
  await expect(
    player.getByRole("img", {
      name: "server running; insert 0/15B46F0 flush 0/15B46F0; wal CKPT_SHUTDOWN@0/15B4678; buffer [1,2] lsn 0/15B4650 clean; disk [1,2] lsn 0/15B4650; control in production ckpt 0/15B4678 redo 0/15B4678; tx 742 committed, 743 committed",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(0);
  // 기다리지 않는 커밋: 메모리에만 있던 기록 넷이 장애로 사라지고 T744, T745 의 행은 없다
  await player.getByRole("radio", { name: "기다리지 않는 커밋" }).click();
  await slider.fill("3");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "742 커밋됨",
    "743 커밋됨",
    "744 커밋됨 off",
    "745 커밋됨 off",
    "서버 도는 중",
    "dirty",
  ]);
  await slider.fill("8");
  await expect(
    player.getByRole("img", {
      name: "server running; insert 0/15B46F0 flush 0/15B46F0; wal CKPT_SHUTDOWN@0/15B4678; buffer [1,2] lsn 0/15B4650 clean; disk [1,2] lsn 0/15B4650; control in production ckpt 0/15B4678 redo 0/15B4678; tx 742 committed, 743 committed, 744 lost, 745 lost",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "742 커밋됨",
    "743 커밋됨",
    "744 사라짐 off",
    "745 사라짐 off",
    "서버 도는 중",
  ]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /공유\s버퍼의\s더러운\s페이지다$/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("WAL lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/wal-crash-recovery/");
  await expect(
    page.getByRole("heading", { level: 1, name: "WAL and crash recovery" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "WAL and crash recovery: commit, checkpoint, redo after a crash, commit without waiting (PostgreSQL 17, LSNs from the lab)",
  });
  await player.getByRole("radio", { name: "Commit without waiting" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("8");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "742 committed",
    "743 committed",
    "744 lost off",
    "745 lost off",
    "server running",
  ]);
  await expect(player.locator(".stage-dl-name:visible")).toHaveText(["Memory", "Disk"]);
});

test("운영체제 레슨: 페이징 재생기의 TLB 와 표 걷기, 페이지 부재와 SIGSEGV, PCID 와 TLB 비우기, 퀴즈 (CASE-126, CASE-127, CASE-128, CASE-129)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/paging-address-translation/");
  await expect(page.getByRole("heading", { level: 1, name: "페이징과 주소 변환" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "페이징과 주소 변환: TLB, 두 단계 페이지 표, 페이지 부재, 문맥 교환 (16비트 장난감 기계)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  const counts = async () =>
    (await player.locator(".stage-pg-counts:visible").allTextContents())
      .join(" ")
      .replace(/\s+/g, " ");
  // 표 걷기 끝: 0x2A7C 가 프레임 0x3F 의 위치 7C 로, TLB 에 PCID 1 로 들어간다
  await expect(async () => {
    await slider.fill("4");
    await expect(
      player.getByRole("img", {
        name: "A pcid 1 cr3 01; read 2A7C; done; tlb 1:2A>3FW; L1@01 1>02:PWUA 2>03:PWUA 4>04:PWUA; L2@03 A>3F:PWUA B>41:PWU; pa 3F7C; rss 5; hit 0 miss 1 reads 2 faults 0",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(player.locator(".stage-pg-cell:visible")).toHaveText(["2", "A", "7C", "3F", "7C"]);
  await expect(chips).toHaveText(["read", "번역 끝", "프로세스 A"]);
  // 같은 페이지는 TLB 적중으로 표를 읽지 않는다
  await slider.fill("5");
  await expect(chips).toHaveText(["read", "TLB 적중", "프로세스 A"]);
  await expect.poll(counts).toBe("TLB 적중 1 TLB 부재 1 표 읽기 2 페이지 부재 0");

  // 페이지 부재: 힙의 비어 있는 2단계 칸에 쓰기, 오류 코드 6(쓰기, 사용자, 없음)
  await player.getByRole("radio", { name: "페이지 부재" }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "A pcid 1 cr3 01; write 4304; fault look L2@04[3]!; tlb empty; L1@01 1>02:PWUA 2>03:PWU 4>04:PWUA; L2@04 0>50:PWUAD 3>-; pa -; fault 6; rss 5; hit 0 miss 1 reads 2 faults 1",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText(["write", "페이지 부재", "프로세스 A", "부재", "오류 코드 6"]);
  await expect(player.locator(".stage-dl-small:visible", { hasText: /번\s[01]:/ })).toHaveText([
    "0번 0: 페이지 없음",
    "1번 1: 쓰기",
    "2번 1: 사용자 모드",
  ]);
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(1);
  await snap(page, "paging-player", testInfo.project.name);
  // 코드 페이지에 쓰기: 보호 위반 오류 코드 7, 영역이 r-xp 라 SIGSEGV
  await slider.fill("12");
  await expect(chips).toHaveText([
    "write",
    "SIGSEGV",
    "프로세스 A",
    "위반",
    "오류 코드 7",
    "SIGSEGV",
  ]);

  // PCID: B 로 바꿔도 A 의 항목이 남고 돌아온 A 는 적중
  await player.getByRole("radio", { name: "PCID 로 교환" }).click();
  await slider.fill("6");
  await expect(
    player.getByRole("img", {
      name: "B pcid 2 cr3 09; read 2A7C; done; tlb 1:2A>3FW 2:2A>61W; L1@09 1>0B:PWUA 2>0A:PWUA; L2@0A A>61:PWUA; pa 617C; rss 2; hit 1 miss 1 reads 2 faults 0",
    }),
  ).toBeVisible();
  await slider.fill("8");
  await expect(chips).toHaveText(["read", "TLB 적중", "프로세스 A"]);
  // TLB 비우고 교환: 돌아온 A 가 표를 다시 걸어 표 읽기가 4
  await player.getByRole("radio", { name: "TLB 비우고 교환" }).click();
  await slider.fill("11");
  await expect.poll(counts).toBe("TLB 적중 1 TLB 부재 2 표 읽기 4 페이지 부재 0");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /^위치\s0x678,\s페이지\s번호\s0x7f3a12345$/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Paging lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/paging-address-translation/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Paging and address translation" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Paging and address translation: TLB, two-level page tables, page faults, context switches (a 16-bit toy machine)",
  });
  await player.getByRole("radio", { name: "Page fault" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("12");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "write",
    "SIGSEGV",
    "process A",
    "denied",
    "code 7",
    "SIGSEGV",
  ]);
  await expect(player.locator(".stage-dl-small:visible", { hasText: /^bit\s0/ })).toHaveText([
    "bit 0 = 1: protection",
  ]);
});

test("네트워크 레슨: 포트와 소켓 재생기의 한 포트 연결 셋, 이미 쓰는 포트, TIME-WAIT, UDP, 퀴즈 (CASE-140, CASE-141, CASE-142, CASE-143)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/ports-sockets/");
  await expect(page.getByRole("heading", { level: 1, name: "포트와 소켓" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "포트와 소켓: 한 포트의 여러 연결, 이미 쓰는 포트, TIME-WAIT, UDP",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // accept 가 큐의 연결에 fd 4 를 준다
  await expect(async () => {
    await slider.fill("5");
    await expect(
      player.getByRole("img", {
        name: "198.51.100.20[100/3 tcp LISTEN 0.0.0.0:8080 *:* r, 100/4 tcp ESTAB 198.51.100.20:8080 192.0.2.10:50000 r] 192.0.2.10[300/3 tcp ESTAB 192.0.2.10:50000 198.51.100.20:8080]; 100: accept(3) = 4",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(chips).toHaveText(["LISTEN", "ESTAB", "ESTAB"]);
  // 같은 로컬 포트 8080 의 연결 셋: 데이터 조각은 네 값이 맞는 fd 5 로
  await slider.fill("9");
  await expect(chips).toHaveText(["LISTEN", "ESTAB", "ESTAB", "ESTAB", "ESTAB", "ESTAB", "ESTAB"]);
  await expect(player.locator(".stage-ps-mono:visible", { hasText: /->\s100\/5$/ })).toHaveCount(1);
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(1);
  await snap(page, "ports-player", testInfo.project.name);

  // 이미 쓰는 포트: 두 번째 서버의 bind 가 EADDRINUSE, 자바는 BindException
  await player.getByRole("radio", { name: "이미 쓰는 포트" }).click();
  await slider.fill("2");
  await expect(chips).toHaveText(["LISTEN", "new", "EADDRINUSE"]);
  await expect(
    player.locator(".stage-dl-small:visible", { hasText: "BindException: Address already in use" }),
  ).toHaveCount(1);

  // TIME-WAIT 뒤 다시 켜기: SO_REUSEADDR 를 끈 새 소켓은 실패, 켠 소켓은 성공
  await player.getByRole("radio", { name: "TIME-WAIT 뒤 다시 켜기" }).click();
  await slider.fill("5");
  await expect(chips).toHaveText(["TIME-WAIT", "new", "EADDRINUSE"]);
  await expect(player.locator(".stage-ps-mono:visible", { hasText: /^57s$/ })).toHaveCount(1);
  await slider.fill("7");
  await expect(
    player.getByRole("img", {
      name: "198.51.100.20[- tcp TIME-WAIT 198.51.100.20:8080 192.0.2.10:50000 r tw56, 101/3 tcp - 0.0.0.0:8080 *:* r]; 101: bind(3, 0.0.0.0:8080) = 0",
    }),
  ).toBeVisible();

  // UDP: connect 한 B 의 소켓은 다른 상대의 데이터그램을 받지 않는다
  await player.getByRole("radio", { name: "UDP 소켓" }).click();
  await slider.fill("7");
  await expect(player.locator(".stage-chip-pkt--drop:visible")).toHaveCount(1);
  await expect(
    player.locator(".stage-ps-mono:visible", { hasText: /->\s받는\s소켓\s없음$/ }),
  ).toHaveCount(1);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: /^LISTEN\s소켓\s하나와\saccept\s가\s만든\s연결\s소켓\s둘이\s모두\s로컬\s포트\s18080\s이고,\s연결은\s상대\s포트로\s갈린다$/,
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Ports and sockets lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/ports-sockets/");
  await expect(page.getByRole("heading", { level: 1, name: "Ports and sockets" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Ports and sockets: many connections on one port, a port in use, TIME-WAIT, UDP",
  });
  await player.getByRole("radio", { name: "A port already in use" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("2");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "LISTEN",
    "new",
    "EADDRINUSE",
  ]);
  await player.getByRole("radio", { name: "UDP sockets" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("7");
  await expect(
    player.locator(".stage-ps-mono:visible", { hasText: /->\sno\ssocket$/ }),
  ).toHaveCount(1);
});

test("자료구조 레슨: 해시 테이블 재생기의 넣기와 사슬, 16칸에서 32칸으로, 충돌과 트리, 퀴즈 (CASE-150, CASE-151, CASE-152)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/hash-table/");
  await expect(
    page.getByRole("heading", { level: 1, name: "해시 테이블과 충돌 처리" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "해시 테이블: hashCode 와 칸 번호, 사슬, 32칸으로 늘리기, 트리가 되는 칸 (OpenJDK 21 HashMap)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const keys = player.locator(".stage-ht-key:visible");
  // "lemon" 은 "kiwi" 와 같은 2번 칸, hash 가 달라 equals 없이 사슬 끝에 붙는다
  await expect(async () => {
    await slider.fill("9");
    await expect(
      player.getByRole("img", {
        name: "put lemon=3; hashCode 0x06217AF3 hash 0x06217CD2 index 2; at 2.1; cap 16 0:plum 2:kiwi,lemon; size 3 threshold 12; returns null; equals 0 compareTo 0",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(keys).toHaveText(["plum", "kiwi", "lemon"]);
  await expect(
    player.locator(".stage-pg-mono:visible", { hasText: /^&\s15\s=\s2\s\(0010\)$/ }),
  ).toHaveCount(1);
  // get("lemon"): equals 한 번으로 3 을 찾는다
  await slider.fill("15");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText(["3"]);
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(1);
  await snap(page, "hash-player", testInfo.project.name);

  // 16칸에서 32칸으로: 1번 칸의 사슬을 hash & 16 으로 lo, hi 로 나눈다
  await player.getByRole("radio", { name: "16칸에서 32칸으로" }).click();
  await slider.fill("4");
  await expect(player.locator(".stage-ht-key:visible", { hasText: /\s(lo|hi)$/ })).toHaveText([
    "1 lo",
    "17 hi",
    "33 lo",
    "49 hi",
  ]);
  await slider.fill("5");
  await expect(
    player.getByRole("img", {
      name: "put 26=v26; hashCode 0x0000001A hash 0x0000001A index 10; at 1; cap 32 1:1,33 17:17,49; old cap 16 4:4,20 7:7,23,39 10:10,26 13:29 15:15; size 13 threshold 24; equals 0 compareTo 0",
    }),
  ).toBeVisible();

  // 충돌과 트리: 16칸이면 트리 대신 resize(), 64칸에서 11번째 키가 트리를 만든다
  await player.getByRole("radio", { name: "충돌과 트리" }).click();
  await slider.fill("2");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText(["null", "resize()"]);
  await slider.fill("12");
  await expect(player.locator(".stage-ht-node--red:visible").first()).toBeVisible();
  await expect(
    player.getByRole("img", {
      name: "get BBAaBB; hashCode 0x7460E8C0 hash 0x74609CA0 index 32; at 32.10; cap 64 32:tree(AaBBAa;11); size 11 threshold 48; returns 11; equals 6 compareTo 4",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-bt-edge--path:visible")).toHaveCount(4);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: /^2번\.\s위\s16비트를\s섞은\shash\s0x06217CD2\s의\s아래\s4비트\s0010$/,
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Hash tables lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/hash-table/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Hash tables and collisions" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Hash table: hashCode and bucket index, chaining, growing to 32 buckets, a bin that becomes a tree (OpenJDK 21 HashMap)",
  });
  await player.getByRole("radio", { name: "From 16 to 32 buckets" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("4");
  await expect(player.getByText(/^The chain in bucket 1 \(1, 17, 33, 49\)/)).toBeVisible();
  await expect(
    player.locator(".stage-dl-small:visible", { hasText: /^old table, 16 buckets$/ }),
  ).toHaveCount(1);
});

test("운영체제 레슨: 페이지 교체 재생기의 OPT, FIFO 3칸과 4칸, LRU, 시계, 퀴즈 (CASE-160, CASE-161, CASE-162, CASE-163, CASE-164)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/page-replacement/");
  await expect(page.getByRole("heading", { level: 1, name: "페이지 교체" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "페이지 교체: OPT, FIFO 3칸과 4칸, LRU, 시계 정책이 같은 참조열에서 내는 부재",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // OPT: 4번째 참조 4 에서 가장 늦게 쓰일 페이지 3 을 내보낸다
  await expect(async () => {
    await slider.fill("4");
    await expect(
      player.getByRole("img", {
        name: "opt 4/12 4 victim; [1:n5 2:n6 3:n10*]; faults 4 hits 0 wb 0",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(chips).toHaveText(["F", "F", "F", "F", "내보냄"]);
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(1);
  await snap(page, "page-replacement-player", testInfo.project.name);

  // FIFO 4칸: 칸이 늘었는데 부재가 10번 (Belady 의 이상 현상)
  await player.getByRole("radio", { name: "FIFO 4칸" }).click();
  await slider.fill("19");
  await expect(
    player.getByRole("img", {
      name: "fifo4 12/12 5 done; [4:t11 5:t12 2:t9 3:t10]; faults 10 hits 2 wb 0",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-iso-chip-label:visible", { hasText: /^F$/ })).toHaveCount(10);

  // 시계: 8번째 참조에서 더티 페이지 3 을 내보내며 되쓰기
  await player.getByRole("radio", { name: "시계" }).click();
  await slider.fill("13");
  await expect(
    player.getByRole("img", {
      name: "clock 8/10 2 victim writeback; [4:A- 1:-D 3:-D*]; hand 2; faults 5 hits 3 wb 0",
    }),
  ).toBeVisible();
  for (const label of ["바늘", "내보냄", "되쓰기"])
    await expect(
      player.locator(".stage-iso-chip-label:visible", { hasText: new RegExp(`^${label}$`) }),
    ).toHaveCount(1);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: /^3칸\s9번,\s4칸\s10번$/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Page replacement lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/page-replacement/");
  await expect(page.getByRole("heading", { level: 1, name: "Page replacement" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Page replacement: faults from OPT, FIFO with 3 and 4 frames, LRU and clock on the same reference string",
  });
  await player.getByRole("radio", { name: "Clock" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("13");
  await expect(
    player.locator(".stage-iso-chip-label:visible", { hasText: /^write back$/ }),
  ).toHaveCount(1);
  await expect(player.locator(".stage-dl-small:visible", { hasText: /^last used/ })).toHaveCount(0);
});

test("운영체제 레슨: 메모리 매핑과 mmap 재생기의 공유 파일 매핑, 개인 파일 매핑, 익명 매핑과 fork, 퀴즈 (CASE-180, CASE-181, CASE-182, CASE-184)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/mmap/");
  await expect(page.getByRole("heading", { level: 1, name: "메모리 매핑과 mmap" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "메모리 매핑: MAP_SHARED 와 MAP_PRIVATE 파일 매핑, 익명 매핑과 fork 의 쓰기 시 복사",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // 공유 매핑: 읽기 전용 칸에 X 를 쓰면 작은 부재가 나고, 복사 없이 쓰기를 허용하며 F0 이 더러워진다
  await expect(async () => {
    await slider.fill("4");
    await expect(
      player.getByRole("img", {
        name: "shared notify; 100: p[0] = 'X'; 100[rw-s F0w -] minor 1 major 1; F0:cache0 X dirty m1, F1:free, F2:free; disk A B",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(chips).toHaveText(["작은 부재", "쓰기 허용", "더러움"]);
  await expect(player.locator(".stage-dl-pc:visible")).toHaveCount(1);
  await snap(page, "mmap-player", testInfo.project.name);

  // 개인 매핑: 첫 쓰기에서 F1 에 복사하고 파일은 A 그대로
  await player.getByRole("radio", { name: "MAP_PRIVATE 파일" }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "private cow; 100: p[0] = 'Y'; 100[rw-p F1w -] minor 2 major 0; F0:cache0 A m0, F1:anon Y m1, F2:free; disk A B",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText(["작은 부재", "복사"]);

  // 익명 매핑과 fork: 자식이 복사한 뒤 부모의 쓰기는 복사 없이 F0 을 다시 쓴다
  await player.getByRole("radio", { name: "익명 매핑과 fork" }).click();
  await slider.fill("7");
  await expect(
    player.getByRole("img", {
      name: "fork reuse; 100: p[0] = 'Q'; 100[rw-p F0w -] minor 3 major 0; 101[rw-p F1w -] minor 1 major 0; Z:zero m0, F0:anon Q m1, F1:anon C m1, F2:free",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText(["작은 부재", "복사 없음"]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: /^큰\s부재\s1,\s없음,\s작은\s부재\s1\.\s첫\s쓰기에서\s커널이\s페이지가\s더러워졌음을\s안다$/,
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Memory mapping lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/mmap/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Memory mapping and mmap" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Memory mapping: / });
  await player.getByRole("radio", { name: "Anonymous and fork" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("6");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText(["minor fault", "copy"]);
});

test("운영체제 레슨: CPU 스케줄링 재생기의 FCFS, SRTF 선점과 같은 값, RR 줄 서기, 퀴즈 (CASE-240, CASE-242, CASE-243)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/cpu-scheduling/");
  await expect(page.getByRole("heading", { level: 1, name: "CPU 스케줄링 비교" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "CPU 스케줄링: FCFS, SJF, SRTF, RR 이 같은 프로세스 넷을 돌리는 순서와 평균 대기 시간",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // FCFS 끝: 버스트 1 인 C 가 7 을 기다렸고 평균 대기는 4.75 (호위 효과)
  await expect(async () => {
    await slider.fill("13");
    await expect(
      player.getByRole("img", {
        name: "fcfs done 12 run -; queue []; left A0 B0 C0 D0; wait A0 B5 C7 D7; preempt 0; avg w4.75 t7.75 r4.75",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();

  // SRTF: 새로 온 C 가 B 를 밀어내고, 그 다음 시각에는 남은 시간이 같은 B 와 D 가운데 먼저 온 B 를 고른다
  await player.getByRole("radio", { name: "SRTF", exact: true }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "srtf t2 run C; queue [A B]; left A5 B2 C0 D2; wait A2 B1 C0 D0; preempt 2",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText(["C", "A", "B", "밀려남", "도착", "끝"]);
  await snap(page, "cpu-scheduling-player", testInfo.project.name);
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "srtf t3 run B; queue [A D]; left A5 B1 C0 D2; wait A3 B1 C0 D1; preempt 2",
    }),
  ).toBeVisible();

  // RR 퀀텀 2: 같은 시각에 새로 온 C 가 퀀텀을 다 쓴 A 보다 앞에 선다
  await player.getByRole("radio", { name: "RR 퀀텀 2" }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "rr t2 run B q1/2; queue [C A]; left A4 B2 C1 D2; wait A1 B1 C1 D0; preempt 1",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText(["B", "C", "A", "밀려남", "도착"]);

  // 정지 장면 (ADR-0014): 글 옆 그림이 재생기의 같은 단계를 그리고, 링크가 재생기를 그 단계로 옮긴다
  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(3);
  const srtf3 = "srtf t2 run C; queue [A B]; left A5 B2 C0 D2; wait A2 B1 C0 D0; preempt 2";
  await expect(stills.nth(1).getByRole("img", { name: srtf3 })).toBeVisible();
  await stills.nth(1).scrollIntoViewIfNeeded();
  await snap(page, "cpu-scheduling-still", testInfo.project.name);
  await stills.nth(1).getByRole("link", { name: "재생기에서 보기 (3단계)" }).click();
  await expect(player.getByRole("img", { name: srtf3 })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "4.75" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("CPU scheduling lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/cpu-scheduling/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Comparing CPU scheduling" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^CPU scheduling: / });
  await player.getByRole("radio", { name: "SRTF", exact: true }).click();
  await player.getByRole("slider", { name: "Position" }).fill("2");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    "B",
    "A",
    "preempted",
    "new",
  ]);
});

test("자료구조 레슨: 이진 탐색 재생기의 있는 키, 없는 키, lowerBound 와 upperBound, 퀴즈 (CASE-190, CASE-191, CASE-193, CASE-194)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/binary-search/");
  await expect(page.getByRole("heading", { level: 1, name: "이진 탐색" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "이진 탐색: 있는 키, 없는 키, 같은 값 여럿, lowerBound 와 upperBound",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // 있는 키: 네 칸만 보고 12 를 돌려준다
  await expect(async () => {
    await slider.fill("8");
    await expect(
      player.getByRole("img", {
        name: "binarySearch(a, 62); found; lo 12 hi 12 mid 12; probes 4; left 15,7,3,1; rel < < < < < < < < < < < < = > >; result 12",
      }),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(chips).toHaveText([/^돌려줌\s12$/]);
  // 찾은 칸은 하나이고 값은 62 (범례의 "찾음" 견본도 같은 클래스라 값 글자가 붙은 칸만 센다)
  await expect(player.locator(".stage-bs-cell--found:visible + .stage-bs-value")).toHaveText([
    "62",
  ]);
  await snap(page, "binary-search-player", testInfo.project.name);

  // 없는 키: lo 가 hi 를 넘어 끝나고 -(9 + 1) = -10, 넣을 자리에 경계선
  await player.getByRole("radio", { name: "없는 키" }).click();
  await slider.fill("10");
  await expect(
    player.getByRole("img", {
      name: "binarySearch(a, 40); return; lo 9 hi 8 mid -; probes 4; left 15,7,3,1,0; rel < < < < < < < < < > > > > > >; result -10",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText([/^돌려줌\s-10$/]);
  // 세로선은 폭이 0 이라 :visible 로 잡히지 않는다. 한 배치 장면이라 숨은 사본도 없다
  await expect(player.locator("line.stage-sort-boundary")).toHaveCount(1);

  // lowerBound: 반열린 구간이라 끝 다음 자리(a.length)가 점선 칸으로 보인다
  await player.getByRole("radio", { name: "lowerBound" }).click();
  await slider.fill("4");
  await expect(
    player.getByRole("img", {
      name: "lowerBound(a, 5); move; lo 0 hi 3 mid 3; probes 2; left 15,7,3; rel . . . >= >= >= >= >= >= >= >= >= >= >= >=; result -",
    }),
  ).toBeVisible();
  await expect(player.locator(".stage-bs-cell--ghost:visible")).toHaveCount(1);

  // upperBound: 5 보다 큰 첫 칸 6, 개수 6 - 1 = 5
  await player.getByRole("radio", { name: "upperBound" }).click();
  await slider.fill("10");
  await expect(chips).toHaveText([/^돌려줌\s6$/]);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 7" });
  await q1
    .getByRole("radio", { name: /^-10\.\s넣을\s자리\s9\s를\s-\(9\)\s-\s1\s로\s감싼\s값$/ })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Binary search lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/binary-search/");
  await expect(page.getByRole("heading", { level: 1, name: "Binary search" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Binary search: a present key, a missing key, a repeated value, lowerBound and upperBound",
  });
  await player.getByRole("radio", { name: "Missing key" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("10");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([/^returns\s-10$/]);
});

test("자료구조 레슨: 배열과 연결 리스트 재생기의 다섯 시나리오, 정지 장면, 퀴즈 (CASE-300 ~ CASE-304)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/array-linked-list/");
  await expect(page.getByRole("heading", { level: 1, name: "배열과 연결 리스트" })).toBeVisible();
  const player = page.getByRole("figure", { name: /^배열과 연결 리스트: 가운데 넣기와 빼기/ });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const scene = (name: RegExp) => player.getByRole("img", { name });
  await expect(async () => {
    await slider.fill("11");
    await expect(scene(/^done add\(2, X\) .*moves=4 .*hops=2 links=4$/)).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  await snap(page, "array-linked-list-player", testInfo.project.name);

  await player.getByRole("radio", { name: "가운데 빼기" }).click();
  await slider.fill("9");
  await expect(scene(/^linked remove\(4\) .*moves=3 .*hops=3 links=2$/)).toBeVisible();

  await player.getByRole("radio", { name: "가까운 끝부터" }).click();
  await slider.fill("11");
  await expect(scene(/^linked it\.add\(Y\) .*hops=0 links=8 \| next=F$/)).toBeVisible();

  await player.getByRole("radio", { name: "배열 늘리기" }).click();
  await slider.fill("14");
  await expect(scene(/^done add\(J\) .*size=10\/13 \| copies=19$/)).toBeVisible();

  await player.getByRole("radio", { name: "원형 배열" }).click();
  await slider.fill("11");
  await expect(scene(/^deque offer\(I\) .*head=11 tail=3 size=6 copies=9$/)).toBeVisible();

  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(4);
  await stills.nth(0).scrollIntoViewIfNeeded();
  await snap(page, "array-linked-list-still", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 7" });
  await q1.getByRole("radio").nth(1).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("array and linked list lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/array-linked-list/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Arrays and linked lists" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Arrays and linked lists: inserting/ });
  await player.getByRole("radio", { name: "Growing the array" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("14");
  await expect(player.getByRole("img", { name: /copies=19$/ })).toBeVisible();
});

test("데이터베이스 레슨: 정규화 재생기의 이상 현상, 표 나누기, 종속 검사, 잘못 나누기, 정지 장면, 퀴즈 (CASE-290, CASE-292, CASE-294, CASE-295)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/normalization/");
  await expect(
    page.getByRole("heading", { level: 1, name: "정규화: 1NF, 2NF, 3NF" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^정규화: 주문 장부 한 장에/ });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const scene = (name: RegExp) => player.getByRole("img", { name });
  await expect(async () => {
    await slider.fill("4");
    await expect(scene(/^anomaly conflict: buyer -> city = conflict 4; /)).toBeVisible({
      timeout: 1000,
    });
  }).toPass();

  await player.getByRole("radio", { name: "표 나누기" }).click();
  await slider.fill("5");
  await expect(scene(/^split buyers: .*copies left 0$/)).toBeVisible();
  await snap(page, "normalization-player", testInfo.project.name);

  await player.getByRole("radio", { name: "종속 검사" }).click();
  await slider.fill("3");
  await expect(scene(/^check price-3: .*violated 3; /)).toBeVisible();

  await player.getByRole("radio", { name: "잘못 나누기" }).click();
  await slider.fill("6");
  await expect(scene(/^lossy compare: .*invented 3; .*JOIN\(.*\) 7 rows/)).toBeVisible();

  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(4);
  await stills.nth(2).scrollIntoViewIfNeeded();
  await snap(page, "normalization-still", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 7" });
  await q1.getByRole("radio").nth(2).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("normalization lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/normalization/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Normalization: 1NF, 2NF and 3NF" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Normalization: anomalies in one order sheet/ });
  await player.getByRole("radio", { name: "A bad split" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("8");
  await expect(player.getByRole("img", { name: /^lossy join-good: .*equal 4; / })).toBeVisible();
});

test("네트워크 레슨: DHCP 재생기의 처음 받기, 재바인딩, 두 서버, NAK, 정지 장면, 퀴즈 (CASE-260, CASE-264, CASE-265, CASE-266)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/dhcp-lease/");
  await expect(page.getByRole("heading", { level: 1, name: "DHCP 로 주소 받기" })).toBeVisible();
  const player = page.getByRole("figure", { name: /^DHCP: PC 와 서버가 주고받는 메시지/ });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const scene = (name: RegExp) => player.getByRole("img", { name });
  await expect(async () => {
    await slider.fill("6");
    await expect(scene(/BOUND 192\.0\.2\.100 \| A 192\.0\.2\.100 leased$/)).toBeVisible({
      timeout: 1000,
    });
  }).toPass();

  await player.getByRole("radio", { name: "갱신과 재바인딩" }).click();
  await slider.fill("6");
  await expect(scene(/^t=4950 \| REQUEST C->all \| REBINDING 192\.0\.2\.100 /)).toBeVisible();
  await snap(page, "dhcp-lease-player", testInfo.project.name);

  await player.getByRole("radio", { name: "두 서버" }).click();
  await slider.fill("3");
  await expect(scene(/OFFER B->C .*B 192\.0\.2\.150 offered$/)).toBeVisible();

  await player.getByRole("radio", { name: "옛 주소와 NAK" }).click();
  await slider.fill("2");
  await expect(scene(/NAK A->all \| INIT no address/)).toBeVisible();

  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(4);
  await stills.nth(1).scrollIntoViewIfNeeded();
  await snap(page, "dhcp-lease-still", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 7" });
  await q1.getByRole("radio").nth(2).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("DHCP lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/dhcp-lease/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Getting an address with DHCP" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^DHCP: messages between a PC/ });
  await player.getByRole("radio", { name: "Old address" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("2");
  await expect(player.getByRole("img", { name: /NAK A->all/ })).toBeVisible();
});

test("운영체제 레슨: inode 와 링크 재생기의 링크 수, 매달린 링크, 열린 채 지우기, 로그 교체, 정지 장면, 퀴즈 (CASE-280, CASE-283, CASE-284, CASE-285)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/linux-inode-links/");
  await expect(
    page.getByRole("heading", { level: 1, name: "inode 와 하드 링크, 심볼릭 링크" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^이름, inode, 데이터 블록: / });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const scene = (name: RegExp) => player.getByRole("img", { name });
  await expect(async () => {
    await slider.fill("2");
    await expect(
      scene(/^hard link; .*names a\.txt>13 b\.txt>13; inodes 13 file links 2 /),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();

  await player.getByRole("radio", { name: "심볼릭 링크" }).click();
  await slider.fill("5");
  await expect(scene(/^sym enoent; .*No such file or directory$/)).toBeVisible();

  await player.getByRole("radio", { name: "열린 채 지우기" }).click();
  await slider.fill("3");
  await expect(scene(/^open unlink; .*names none; .*links 0 open 1 .*df 2 du 0$/)).toBeVisible();
  await snap(page, "linux-inode-links-player", testInfo.project.name);

  await player.getByRole("radio", { name: "로그 교체" }).click();
  await slider.fill("5");
  await expect(scene(/^rotate reopen; .*fd 14; /)).toBeVisible();

  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(4);
  await stills.nth(1).scrollIntoViewIfNeeded();
  await snap(page, "linux-inode-links-still", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q5 = quiz.getByRole("group", { name: "문제 5 / 7" });
  await q5.getByRole("radio", { name: "app.log.1", exact: true }).check();
  await expect(q5.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("inode and links lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/linux-inode-links/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Inodes, hard links and symbolic links" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Names, inodes and data blocks: / });
  await player.getByRole("radio", { name: "log rotation" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("5");
  await expect(player.locator(".stage-iso-chip-label:visible", { hasText: "reopen" })).toHaveCount(
    1,
  );
});

test("운영체제 레슨: fork, exec, wait 재생기의 셸 순서, 상태 값, 입양, 정지 장면, 퀴즈 (CASE-230, CASE-233, CASE-234, CASE-236, CASE-238)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/fork-exec-wait/");
  await expect(
    page.getByRole("heading", { level: 1, name: "fork, exec, wait 와 프로세스 나무" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^프로세스 만들기와 거두기: / });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const scene = (name: RegExp) => player.getByRole("img", { name });
  await expect(async () => {
    await slider.fill("8");
    await expect(
      scene(/^shell exec; 200: execve\(.*200 uname R \[ppid 100, pgid 200, fd0 tty, fd1 out\.txt/),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();

  await player.getByRole("radio", { name: "wait 와 상태" }).click();
  await slider.fill("8");
  await expect(
    scene(/^wait reap; 300: waitpid\(-1, &st, 0\) = 302; .*st 0x000f.*302 by 300$/),
  ).toBeVisible();

  await player.getByRole("radio", { name: "이중 fork" }).click();
  await slider.fill("4");
  await expect(scene(/^daemon orphan; .*402 server R \[ppid 1, sid 401\]/)).toBeVisible();
  await snap(page, "fork-exec-wait-player", testInfo.project.name);

  await player.getByRole("radio", { name: "fork 두 번" }).click();
  await slider.fill("10");
  await expect(scene(/^twice write; .*out 4 lines$/)).toBeVisible();

  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(4);
  await expect(stills.nth(3).getByRole("img", { name: /^daemon orphan; / })).toBeVisible();
  await stills.nth(1).scrollIntoViewIfNeeded();
  await snap(page, "fork-exec-wait-still", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q4 = quiz.getByRole("group", { name: "문제 4 / 7" });
  await q4.getByRole("radio", { name: "시그널 15(SIGTERM)로 끝났다" }).check();
  await expect(q4.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("fork, exec, wait lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/fork-exec-wait/");
  await expect(
    page.getByRole("heading", { level: 1, name: "fork, exec, wait and the process tree" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Making and reaping processes: / });
  await player.getByRole("radio", { name: "double fork" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("4");
  await expect(player.locator(".stage-iso-chip-label:visible", { hasText: "adopted" })).toHaveCount(
    1,
  );
});

test("자료구조 레슨: 이진 탐색 트리 재생기의 찾기, 후속자 베끼기, 한 줄 나무, 레드블랙, 정지 장면, 퀴즈 (CASE-250, CASE-252, CASE-253, CASE-254)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/binary-search-tree/");
  await expect(
    page.getByRole("heading", { level: 1, name: "이진 탐색 트리와 균형" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "이진 탐색 트리: 찾기, 넣기, 지우기와 균형",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const scene = (name: string) => player.getByRole("img", { name, exact: true });
  await expect(async () => {
    await slider.fill("3");
    await expect(
      scene("hit find(60) | 50(30(20 40) 70(60 80)) | p=60 | h=3 cmp=3 | found"),
    ).toBeVisible({ timeout: 1000 });
  }).toPass();

  // 자식이 둘이면 후속자의 키를 베낀다
  await player.getByRole("radio", { name: "지우기" }).click();
  await slider.fill("8");
  await expect(
    scene("copy remove(50) | 60(40 70(60(- 65) 80)) | p=60 s=60 | h=4 cmp=1 | copied"),
  ).toBeVisible();

  // 레드블랙: 35 를 넣고 두 번 돌린 뒤 50 까지 넣은 모양이 TreeMap 과 같다
  await player.getByRole("radio", { name: "레드블랙" }).click();
  await slider.fill("14");
  await expect(scene("done put(50) | 20B(10B 35R(30B 40B(- 50R))) | - | h=4 | ok")).toBeVisible();
  await snap(page, "binary-search-tree-player", testInfo.project.name);

  // 정지 장면: 정렬된 입력이 만든 한 줄 나무
  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(4);
  await expect(
    stills.nth(2).getByRole("img", { name: /^attach add\(60\) \| 10\(- 20\(- 30.* h=6 / }),
  ).toBeVisible();
  await stills.nth(2).scrollIntoViewIfNeeded();
  await snap(page, "binary-search-tree-still", testInfo.project.name);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 7" });
  await q1.getByRole("radio", { name: "40", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Binary search tree lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/binary-search-tree/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Binary search trees and balance" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Binary search tree: / });
  await player.getByRole("radio", { name: "Sorted input" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("5");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText(["a chain"]);
});

test("자료구조 레슨: 동적 계획법 재생기의 메모 적중, 배낭 표와 거꾸로 따라가기, 1차원 방향, 퀴즈 (CASE-220, CASE-221, CASE-222, CASE-224)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/dsa/dynamic-programming/");
  await expect(
    page.getByRole("heading", { level: 1, name: "동적 계획법: 메모와 표 채우기" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "동적 계획법: 피보나치 메모, 0/1 배낭 표와 거꾸로 따라가기, 1차원 배열의 반복 방향",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // 메모: 10단계에서 memo[2] 를 다시 쓰고, 끝까지 11번 불러 3번 적중
  await expect(async () => {
    await slider.fill("10");
    await expect(chips).toHaveText(["메모 적중"], { timeout: 1000 });
  }).toPass();
  await slider.fill("16");
  await expect(
    player.getByRole("img", {
      name: "fib(6); return; stack -; calls 11 hits 3; values 0 1 1 2 3 5 8; current -; deps 0,6; result 8",
    }),
  ).toBeVisible();

  // 0/1 배낭 표: 거꾸로 따라가 A 와 C 를 고르고 값은 17
  await player.getByRole("radio", { name: "0/1 배낭 표" }).click();
  await slider.fill("19");
  await expect(
    player.getByRole("img", {
      name: "knapsack W 6 table; done; item -; work 21; values 0 0 0 0 0 0 0 | 0 0 8 8 8 8 8 | 0 0 8 8 8 15 15 | 0 0 8 8 9 15 17; current -; deps -; result 17",
    }),
  ).toBeVisible();
  await expect(player.getByText("고름 A, C")).toBeVisible();
  await snap(page, "dynamic-programming-player", testInfo.project.name);

  // 1차원 배열을 앞으로 돌면 같은 물건을 다시 넣어 24 가 나온다
  await player.getByRole("radio", { name: "1차원 앞으로" }).click();
  await slider.fill("13");
  await expect(
    player.getByRole("img", {
      name: "knapsack W 6 up; done; item -; work 12; values 0 0 8 8 16 16 24; current -; deps 0,6; result 24",
    }),
  ).toBeVisible();

  // 코드 패널이 있던 장면의 정지 그림은 480 을 넘게 커지지 않고 가로 스크롤도 없다
  const stills = page.locator("figure.still");
  await expect(stills).toHaveCount(3);
  await stills.nth(1).scrollIntoViewIfNeeded();
  await snap(page, "dynamic-programming-still", testInfo.project.name);
  for (const still of await stills.all()) {
    const size = await still.locator(".anim__scene").evaluate((el) => ({
      over: el.scrollWidth - el.clientWidth,
      width: el.clientWidth,
    }));
    expect(size.over).toBeLessThanOrEqual(0);
    expect(size.width).toBeLessThanOrEqual(480);
  }

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 7" });
  await q1.getByRole("radio", { name: /^79\.\s2n\s-\s1\s번$/ }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Dynamic programming lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/dynamic-programming/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Dynamic programming: memos and filling tables" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Dynamic programming: / });
  await player.getByRole("slider", { name: "Position" }).fill("12");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText(["memo hit"]);
});

test("데이터베이스 레슨: 복제와 WAL 보내기 재생기의 비동기, 동기 커밋 단계, 멈춘 대기 서버, 승격, 퀴즈 (CASE-170, CASE-171, CASE-172, CASE-173)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/replication/");
  await expect(page.getByRole("heading", { level: 1, name: "복제와 WAL 보내기" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "복제와 WAL 보내기: 비동기, 동기 커밋 단계, 멈춘 대기 서버와 슬롯, 승격과 타임라인 (PostgreSQL 19, 실험의 LSN)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chip = (label: string) =>
    player.locator(".stage-iso-chip-label:visible", { hasText: new RegExp(`^${label}$`) });
  // 비동기: 두 서버가 같은 위치에서 시작한다
  await expect(
    player.getByRole("img", {
      name: "primary primary tl1 insert 0/0304E970 flush 0/0304E970 rows 1=100; standby1 standby tl1 write 0/0304E970 flush 0/0304E970 replay 0/0304E970 rows 1=100; repl streaming async sent 0/0304E970 write 0/0304E970 flush 0/0304E970 replay 0/0304E970; slot active restart 0/0304E970 retained 0 bytes",
    }),
  ).toBeVisible();
  await snap(page, "replication-player", testInfo.project.name);

  // 동기 커밋 단계: remote_apply 커밋이 SyncRep 을 기다린다
  await player.getByRole("radio", { name: "동기 커밋 단계" }).click();
  await slider.fill("1");
  await expect(chip("기다림")).toHaveCount(1);

  // 동기 대기 서버가 멈추면: 기다리던 커밋을 취소하면 WARNING
  await player.getByRole("radio", { name: "동기 대기 서버가 멈추면" }).click();
  await slider.fill("3");
  await expect(chip("WARNING")).toHaveCount(1);

  // 승격과 타임라인: 옛 주 서버는 새 타임라인을 따라가지 못한다
  await player.getByRole("radio", { name: "승격과 타임라인" }).click();
  await slider.fill("8");
  await expect(chip("따라가지 못함")).toHaveCount(1);

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", {
      name: /^100\.\sCOMMIT\s기록을\s받아\s내렸지만\s아직\s다시\s하지\s않아\s질의에\s보이지\s않는다$/,
    })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Replication lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/replication/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Replication and WAL shipping" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^Replication and WAL shipping: / });
  await player.getByRole("radio", { name: "Promotion and timelines" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("8");
  await expect(
    player.locator(".stage-iso-chip-label:visible", { hasText: /^cannot follow$/ }),
  ).toHaveCount(1);
});

test("네트워크 레슨: TCP 흐름 제어와 혼잡 제어 재생기의 창 0, 빠른 재전송, 타임아웃, 퀴즈 (CASE-201, CASE-206, CASE-210)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/network/tcp-flow-control/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TCP 흐름 제어와 혼잡 제어" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "TCP 흐름 제어와 혼잡 제어: 받는 창, 느린 시작, 빠른 회복, 타임아웃에서 cwnd, ssthresh, rwnd 가 바뀌는 모습",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const chips = player.locator(".stage-iso-chip-label:visible");
  // 받는 창과 창 0: ACK 6 이 창 0 을 알린다
  await slider.fill("3");
  await expect(
    player.getByRole("img", {
      name: "flow t230 zeroWindow; una 6 nxt 6; cwnd 10 ssthresh 64 rwnd 0 flight 0 dup 0 rto 1000 persist 1000; acks [6w0] sent []; send 1:aaaaa........... recv rhhhh........... buf [2 3 4 5]/4",
    }),
  ).toBeVisible();
  await expect(chips).toHaveText([/^창\s0$/]);
  await snap(page, "tcp-flow-control-player", testInfo.project.name);

  // 중복 ACK 셋: 셋째 중복 ACK 에서 빠른 재전송
  await player.getByRole("radio", { name: "중복 ACK 셋" }).click();
  await expect(slider).toHaveAttribute("max", "13");
  await slider.fill("6");
  await expect(chips).toHaveText([/^중복\sACK$/, /^빠른\s재전송$/]);

  // 타임아웃: 마지막 단계까지 있다
  await player.getByRole("radio", { name: "타임아웃" }).click();
  await expect(slider).toHaveAttribute("max", "6");

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1
    .getByRole("radio", { name: /^105\.\s보낼\s수\s있는\s창은\smin\(cwnd,\srwnd\)\s=\s6\s이다$/ })
    .check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("TCP flow control lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/tcp-flow-control/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TCP flow control and congestion control" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: /^TCP flow and congestion control: / });
  await player.getByRole("radio", { name: "Three duplicate ACKs" }).click();
  await player.getByRole("slider", { name: "Position" }).fill("6");
  await expect(player.locator(".stage-iso-chip-label:visible")).toHaveText([
    /^duplicate\sACK$/,
    /^fast\sretransmit$/,
  ]);
});

test("Linux processes and signals lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/linux-signals/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Linux processes and signals" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Linux processes and signals: create, reap, terminate (example PIDs)",
  });
  await player.getByRole("radio", { name: "Orphan", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("4");
  await expect(
    player.getByRole("img", { name: "exit | 1/0:S 100/1:S 401/1:Z | SIGCHLD 401>1 | exit 401=0" }),
  ).toBeVisible();
  await expect(player.locator(".anim__caption")).toContainText("PID 1");
});

test("넓은 화면의 레슨 오른쪽 쪽 목차: 왼쪽 목차 | 본문 | 쪽 목차 세 영역, 트리, 한 줄 줄임과 한 줄 말풍선, 지금 절, 보통 폭에서는 숨김 (CASE-045)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "넓은 화면 전용");
  await page.goto("/learn/dsa/dfs/");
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
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto("/learn/os/systemd-units/");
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

test("운영체제 레슨: 서술자 표 재생기의 리다이렉션 순서와 파이프, 퀴즈 (CASE-041, CASE-042, CASE-043)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/linux-fd-pipes/");
  await expect(
    page.getByRole("heading", { level: 1, name: "리눅스 파일 서술자와 파이프" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "리다이렉션과 파이프: 셸이 서술자 표를 고치는 순서",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // > out.txt 2>&1: dup2(1, 2) 때 1 은 이미 out.txt
  await slider.fill("5");
  await expect(player.getByRole("img", { name: "dup2 sh:TTT-- sh:TOO--" })).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText("dup2(1, 2);");
  await snap(page, "fd-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "done sh:TTT-- | tty - | out OUT,ERR" }),
  ).toBeVisible();
  // 2>&1 > out.txt: 2 는 그때의 1(터미널)을 복사한다
  await player.getByRole("radio", { name: "2>&1 > out.txt", exact: true }).click();
  await slider.fill("2");
  await expect(player.getByRole("img", { name: "dup2 sh:TTT-- sh:TTT--" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "done sh:TTT-- | tty ERR | out OUT" }),
  ).toBeVisible();
  // ls | wc -l: 셸까지 닫아야 쓰는 쪽이 ls 하나
  await player.getByRole("radio", { name: "ls | wc -l", exact: true }).click();
  await slider.fill("10");
  await expect(player.getByRole("img", { name: "close sh:TTT-- ls:TWT-- wc:RTT--" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "done sh:TTT-- | tty 3 | pipe 0" })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "터미널", exact: true }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("fd lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/linux-fd-pipes/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Linux file descriptors and pipes",
    }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Redirection and pipes: how the shell edits descriptor tables",
  });
  await player.getByRole("radio", { name: "2>&1 > out.txt", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "done sh:TTT-- | tty ERR | out OUT" }),
  ).toBeVisible();
});

test("데이터베이스 레슨: GROUP BY 재생기의 해시로 묶기, WHERE 와 HAVING, 정렬해서 묶기, 퀴즈 (CASE-047, CASE-048, CASE-049)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/sql-group-by/");
  await expect(page.getByRole("heading", { level: 1, name: "SQL GROUP BY 와 집계" })).toBeVisible();
  const player = page.getByRole("figure", {
    name: "GROUP BY: 직원 행을 부서 무리로 묶기 (예시 테이블)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 해시로 묶기: Park 은 이미 있는 10 무리에 더해진다
  await slider.fill("3");
  await expect(player.getByRole("img", { name: "add Park | 10:2/700 20:1/200" })).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText(
    "acc.sum += e.salary();",
  );
  await snap(page, "group-by-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "end | 10:2/700 20:1/200 NULL:1/250" }),
  ).toBeVisible();
  // WHERE 와 HAVING: Lee 는 묶기 전에 빠지고, NULL 무리는 HAVING 에서 지워진다
  await player.getByRole("radio", { name: "WHERE 와 HAVING", exact: true }).click();
  await slider.fill("2");
  await expect(player.getByRole("img", { name: "skip Lee | 10:1/300" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "end | 10:2/700" })).toBeVisible();
  // 정렬해서 묶기: 키가 바뀌는 Kim 단계에서 NULL 무리가 처음 결과에 나온다
  await player.getByRole("radio", { name: "정렬해서 묶기", exact: true }).click();
  await slider.fill("3");
  await expect(
    player.getByRole("img", { name: "emit Kim | 10:1/300 | result NULL:1/250" }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "3행. NULL 도 한 무리가 된다" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("GROUP BY lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/sql-group-by/");
  await expect(
    page.getByRole("heading", { level: 1, name: "SQL GROUP BY and aggregates" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "GROUP BY gathers employee rows into department groups (example tables)",
  });
  await player.getByRole("radio", { name: "Sort, then group", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "end | NULL:1/250 10:2/700 20:1/200" }),
  ).toBeVisible();
});

test("BFS lesson in English", async ({ page }) => {
  await page.goto("/en/learn/dsa/bfs/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Breadth-first search (BFS)" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "BFS: the queue hands out vertices in order of distance",
  });
  await player.getByRole("radio", { name: "Grid maze" }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "done 7" })).toBeVisible();
});

test("윈도우 레슨: 같은 폴더에서 cmd, PowerShell, CreateProcess 가 서로 다른 tool 을 고르는 재생기, 퀴즈 (CASE-037)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/windows-env-path/");
  await expect(
    page.getByRole("heading", { level: 1, name: "윈도우 환경 변수와 PATH" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: "tool 하나를 찾는 세 가지 순서 (예시 폴더)" });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // 명령 프롬프트: 현재 디렉터리에서 .BAT 까지 붙여 보고 멈춘다
  await slider.fill("1");
  await expect(player.getByRole("img", { name: "cmd: C:\\lab\\cur hit" })).toBeVisible();
  await snap(page, "winpath-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "run C:\\lab\\cur\\tool.bat" })).toBeVisible();
  // 빈 폴더에서: 폴더를 먼저 고르므로 p3 의 tool.com 이 아니라 p2 의 tool.bat
  await player.getByRole("radio", { name: "cmd, 빈 폴더에서", exact: true }).click();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "run C:\\lab\\p2\\tool.bat" })).toBeVisible();
  // PowerShell: 현재 디렉터리는 건너뛴다
  await player.getByRole("radio", { name: "PowerShell", exact: true }).click();
  await slider.fill("2");
  await expect(player.getByRole("img", { name: "ps: C:\\lab\\cur skip" })).toBeVisible();
  await expect(player.getByText(".\\tool")).toBeVisible();
  // CreateProcess: .exe 하나만 붙여 p3 의 tool.exe
  await player.getByRole("radio", { name: "CreateProcess", exact: true }).click();
  await slider.fill("2");
  await expect(player.getByText("tool.bat 파일이 있지만")).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "run C:\\lab\\p3\\tool.exe" })).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "현재 디렉터리의 tool.bat" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("Windows PATH lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/windows-env-path/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Windows environment variables and PATH" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "Three search orders for one name, tool (example folders)",
  });
  await player.getByRole("radio", { name: "CreateProcess", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(player.getByRole("img", { name: "run C:\\lab\\p3\\tool.exe" })).toBeVisible();
});

test("데이터베이스 레슨: 중첩 루프 INNER, LEFT, 해시 조인 재생기와 NULL 비교, 퀴즈 (CASE-034, CASE-035, CASE-036)", async ({
  page,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/db/sql-join/");
  await expect(
    page.getByRole("heading", { level: 1, name: "SQL 조인: 행이 짝지어지는 방법" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "조인: 직원과 부서의 행을 짝짓기 (예시 테이블)",
  });
  await player.scrollIntoViewIfNeeded();
  const slider = player.getByRole("slider", { name: "진행 위치" });
  // Choi 의 dept_id 는 NULL: 비교는 알 수 없음이고 결과에 넣지 않는다
  await slider.fill("10");
  await expect(player.getByRole("img", { name: "Choi Dev unknown" })).toBeVisible();
  await expect(player.getByText("NULL = 10, 알 수 없음")).toBeVisible();
  await expect(player.locator(".anim__code [aria-current=step]")).toContainText(
    "e.deptId() != null",
  );
  await snap(page, "join-player", testInfo.project.name);
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "result Kim Dev, Lee Sales, Park Dev" }),
  ).toBeVisible();
  // LEFT JOIN: Choi 의 안쪽 훑기가 끝나면 NULL 로 채운 행
  await player.getByRole("radio", { name: "LEFT JOIN", exact: true }).click();
  await slider.fill("13");
  await expect(player.getByRole("img", { name: "Choi NULL fill" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "result Kim Dev, Lee Sales, Park Dev, Choi NULL" }),
  ).toBeVisible();
  // 해시 조인: 키가 NULL 이면 찾지 않는다, 결과는 INNER 와 같다
  await player.getByRole("radio", { name: "해시 조인", exact: true }).click();
  await slider.fill("7");
  await expect(player.getByRole("img", { name: "skip Choi" })).toBeVisible();
  await slider.fill(String(await slider.getAttribute("max")));
  await expect(
    player.getByRole("img", { name: "result Kim Dev, Lee Sales, Park Dev" }),
  ).toBeVisible();

  const quiz = page.getByRole("region", { name: "확인 퀴즈" });
  const q1 = quiz.getByRole("group", { name: "문제 1 / 6" });
  await q1.getByRole("radio", { name: "3행" }).check();
  await expect(q1.getByRole("status")).toContainText("맞았습니다.");
  expect(errors).toEqual([]);
});

test("SQL join lesson in English", async ({ page }) => {
  await page.goto("/en/learn/db/sql-join/");
  await expect(
    page.getByRole("heading", { level: 1, name: "SQL joins: how rows are paired" }),
  ).toBeVisible();
  const player = page.getByRole("figure", {
    name: "A join pairs employee and department rows (example tables)",
  });
  await player.getByRole("radio", { name: "Hash join", exact: true }).click();
  const slider = player.getByRole("slider", { name: "Position" });
  await slider.fill("4");
  await expect(player.getByRole("img", { name: "get 10 Dev" })).toBeVisible();
});

test("Linux lesson in English", async ({ page }) => {
  await page.goto("/en/learn/os/linux-directories/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Linux directories and mounts" }),
  ).toBeVisible();
  const resolve = page.getByRole("figure", { name: "Following path resolution (example system)" });
  // 무거운 전체 실행에서 React 가 붙기 전에 막대를 옮기면 값만 바뀌고 장면은 그대로다(2026-12-15 한 번 실패). 붙을 때까지 다시
  await expect(async () => {
    await resolve.getByRole("slider", { name: "Position" }).fill("4");
    await expect(resolve.getByRole("img", { name: "/mnt/usb/photos/cat.jpg (vfat)" })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
});

test("Network lesson in English", async ({ page }) => {
  await page.goto("/en/learn/network/osi-layers/");
  await expect(
    page.getByRole("heading", { level: 1, name: "OSI 7 layers and encapsulation" }),
  ).toBeVisible();
  const player = page.getByRole("figure", { name: "OSI 7-layer encapsulation and decapsulation" });
  // 리눅스 영어 테스트와 같은 까닭(React 가 붙기 전에 막대를 옮기면 장면이 그대로, 2026-12-15 전체 실행에서 한 번)으로 다시
  await expect(async () => {
    await player.getByRole("slider", { name: "Position" }).fill("14");
    await expect(player.getByRole("img", { name: /^Receiver layer 7: / })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
});

test("장면은 줄어들지 않는다 (두 배치는 보이는 쪽, 688 장면의 넓은 배치는 넓은 화면 1.2배 이상)", async ({
  page,
  isMobile,
}) => {
  // 쪽 수가 34개를 넘어 기본 30초를 넘겼다(v0.45.0). 쪽마다 1초 남짓
  test.setTimeout(120_000);
  // 두 배치 장면(ADR-0008): 보이는 쪽만 잰다. 휴대폰은 좁은 배치(400)가 0.95배 이상, 가로 스크롤 없음
  for (const path of [
    "/learn/os/process-states/",
    "/learn/network/ethernet-arp/",
    "/learn/os/linux-signals/",
    "/learn/os/windows-registry/",
    "/learn/network/tcp-handshake/",
    "/learn/db/isolation-levels/",
    "/learn/network/subnet-routing/",
    "/learn/network/ip-header/",
    "/learn/network/dns-resolution/",
    "/learn/os/windows-services/",
    "/learn/network/tcp-udp/",
    "/learn/db/mvcc-snapshots/",
    "/learn/os/windows-paths/",
    "/learn/os/windows-env-path/",
    "/learn/network/nat-private/",
    "/learn/network/http-messages/",
    "/learn/os/systemd-units/",
    "/learn/os/linux-directories/",
    "/learn/os/linux-permissions/",
    "/learn/os/race-mutex/",
    "/learn/network/osi-layers/",
    "/learn/network/icmp-ping/",
    "/learn/db/locks-deadlock/",
    "/learn/network/https-tls/",
    "/learn/os/cron-timers/",
    "/learn/os/deadlock-lock-order/",
    "/learn/os/semaphore-producer-consumer/",
    "/learn/network/ip-fragmentation-mtu/",
    "/learn/db/wal-crash-recovery/",
    "/learn/os/paging-address-translation/",
    "/learn/network/ports-sockets/",
    "/learn/dsa/hash-table/",
    "/learn/os/page-replacement/",
    "/learn/os/mmap/",
    "/learn/os/cpu-scheduling/",
    "/learn/os/fork-exec-wait/",
    "/learn/os/linux-inode-links/",
    "/learn/network/dhcp-lease/",
    "/learn/db/normalization/",
    "/learn/dsa/array-linked-list/",
    "/learn/db/replication/",
    "/learn/network/tcp-flow-control/",
  ]) {
    await page.goto(path);
    // 재생기와 정지 장면을 모두 잰다. 첫 장면만 재면 정지 장면이 앞에 와서 재생기를 놓친다(v1.4.0)
    await expect(page.locator("figure.anim .anim__scene").first()).toBeVisible();
    const scenes = await page.locator(".anim__body--single .anim__scene").evaluateAll((els) =>
      els.map((el) => {
        const svg = [...el.querySelectorAll<SVGSVGElement>("svg.stage-svg")].find(
          (s) => s.getBoundingClientRect().width > 0,
        )!;
        return {
          narrow: svg.classList.contains("stage-only-narrow"),
          scale: svg.getBoundingClientRect().width / svg.viewBox.baseVal.width,
          scrolls: el.scrollWidth > el.clientWidth,
        };
      }),
    );
    expect(scenes.length, path).toBeGreaterThan(0);
    for (const m of scenes) {
      expect(m.narrow, path).toBe(isMobile);
      expect(m.scale, path).toBeGreaterThanOrEqual(isMobile ? 0.95 : 1);
      expect(m.scrolls, path).toBe(false);
    }
  }
  // 688 장면(OSI)의 넓은 배치는 넓은 화면에서 1.2배 이상 (DESIGN.md 17.4)
  if (!isMobile) {
    await page.goto("/learn/network/osi-layers/");
    const svg = page.locator("figure.anim .anim__body--single svg.stage-only-wide").first();
    await svg.scrollIntoViewIfNeeded();
    const scale = await svg.evaluate(
      (el) => el.getBoundingClientRect().width / (el as SVGSVGElement).viewBox.baseVal.width,
    );
    expect(scale, "/learn/network/osi-layers/").toBeGreaterThanOrEqual(1.2);
  }
  // 코드 패널 옆 장면도 1배 아래로 줄지 않는다 (BFS 가 240px 상한에 걸려 0.8배였던 일)
  await page.goto("/learn/dsa/bfs/");
  const svg = page.locator("figure.anim svg.stage-svg").first();
  await svg.scrollIntoViewIfNeeded();
  const scale = await svg.evaluate(
    (el) => el.getBoundingClientRect().width / (el as SVGSVGElement).viewBox.baseVal.width,
  );
  // 휴대폰은 폭에 맞춰 조금 줄 수 있다(400 단위 장면, 칸 386px)
  expect(scale, "/learn/dsa/bfs/").toBeGreaterThanOrEqual(isMobile ? 0.9 : 0.99);
});

test("단계 주소: 시나리오와 단계를 주소로 열고, 복사 단추가 지금 단계 주소를 만든다 (ADR-0010)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  // 시나리오 하나: cron 의 둘째 시나리오(날짜 두 칸) 3단계
  await page.goto("/learn/os/cron-timers/?s=1&step=3#anim-1");
  const cron = page.locator("figure.anim#anim-1");
  await expect(cron.getByRole("radio", { checked: true })).toHaveText("날짜 두 칸");
  await expect(cron.getByTestId("step-counter")).toHaveText(/^단계 3 \/ /);
  await expect(cron).toBeInViewport();
  await expect(cron).toBeFocused();
  // 시나리오를 바꿔 재생기가 다시 마운트되어도 주소를 또 적용하지 않는다
  await cron.getByRole("radio").first().click();
  await expect(cron.getByTestId("step-counter")).toHaveText(/^단계 0 \/ /);

  // 옵션 묶음 둘: 격리 수준 장면
  await page.goto("/learn/db/isolation-levels/?s=1-1&step=2#anim-1");
  const iso = page.locator("figure.anim#anim-1");
  const groups = iso.getByRole("radiogroup");
  await expect(groups.nth(0).getByRole("radio").nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(groups.nth(1).getByRole("radio").nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(iso.getByTestId("step-counter")).toHaveText(/^단계 2 \/ /);

  // 한 쪽에 재생기가 둘: 둘째 재생기만 옮긴다
  await page.goto("/learn/os/linux-directories/?step=2#anim-2");
  await expect(page.locator("figure.anim#anim-2").getByTestId("step-counter")).toHaveText(
    /^단계 2 \/ /,
  );
  await expect(page.locator("figure.anim#anim-1").getByTestId("step-counter")).toHaveText(
    /^단계 0 \/ /,
  );

  // 복사 단추: 주소 표시줄에 지금 시나리오와 단계가 들어간다
  await page.goto("/learn/os/deadlock-lock-order/");
  const dl = page.getByRole("figure", { name: /교착 상태: 두 잠금을/ });
  await dl.getByRole("radio", { name: "tryLock 물러서기" }).click();
  await dl.getByRole("button", { name: "다음 단계" }).click();
  await dl.getByRole("button", { name: "다음 단계" }).click();
  await dl.getByRole("button", { name: "이 단계 주소 복사" }).click();
  await expect(page).toHaveURL(/\/learn\/os\/deadlock-lock-order\/\?s=2&step=2#anim-1$/);
  await expect(dl.locator(".sh-statusbar")).toContainText(/주소 복사함|주소 표시줄에 넣음/);
  await dl.getByRole("button", { name: "다음 단계" }).click();
  await expect(dl.locator(".sh-statusbar")).not.toContainText(/주소 복사함|주소 표시줄에 넣음/);
  // 새로 열면 같은 자리
  await page.reload();
  await expect(dl.getByRole("radio", { checked: true })).toHaveText("tryLock 물러서기");
  await expect(dl.getByTestId("step-counter")).toHaveText("단계 2 / 16");
  expect(errors).toEqual([]);
});

test("재생기 전체 화면: 단추와 F 키로 들어가고 나오며, 장면이 화면 높이를 채우고 키가 그대로 듣는다", async ({
  page,
}) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/deadlock-lock-order/");
  const player = page.getByRole("figure", {
    name: "교착 상태: 두 잠금을 반대 순서로, 같은 순서로, tryLock 으로 (예시 시각)",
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

test("레슨 글의 바로 가기 링크는 같은 쪽 재생기를 그 단계로 옮기고 뒤로 가기로 앞 단계에 돌아간다 (ADR-0010)", async ({
  page,
}) => {
  const errors = trackErrors(page);
  const lost5 =
    "t 2ms; frag1@B len 572 id 33661 off 0 MF, frag2@lost len 572 id 33661 off 69 MF, frag3@B len 396 id 33661 off 138; reasm id 33661 have 0-551,1104-1479 of 1480 until 30002ms; A pmtu 1500";
  const pmtud6 =
    "t 2ms; seg1@A len 576 id 25351 off 0 DF, seg2@A len 576 id 25352 off 0 DF, seg3@A len 428 id 25353 off 0 DF; reasm -; A pmtu 576 mss 536";
  await page.goto("/learn/network/ip-fragmentation-mtu/");
  const player = page.getByRole("figure", {
    name: "IP 조각화: MTU 576 링크를 지나는 1500바이트, 잃은 조각, DF 와 경로 MTU (예시 시각)",
  });
  const slider = player.getByRole("slider", { name: "진행 위치" });
  const toLost5 = page.locator('a[data-step-link][href="?s=1&step=5#anim-1"]');
  await expect(toLost5).toHaveText("5단계");
  await expect(async () => {
    await toLost5.click();
    await expect(player.getByRole("img", { name: lost5 })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page).toHaveURL(/\/learn\/network\/ip-fragmentation-mtu\/\?s=1&step=5#anim-1$/);
  await expect(player.getByRole("radio", { name: "조각 잃음" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(player).toBeInViewport();
  // 단계를 옮긴 뒤 같은 링크를 다시 누르면 그 단계로 돌아간다
  await slider.fill("0");
  await toLost5.click();
  await expect(slider).toHaveValue("5");
  // 다른 시나리오를 가리키는 링크
  await page.locator('a[data-step-link][href="?s=2&step=6#anim-1"]').click();
  await expect(player.getByRole("img", { name: pmtud6 })).toBeVisible();
  await expect(page).toHaveURL(/\?s=2&step=6#anim-1$/);
  // 뒤로 가기: 앞의 주소로 돌아가 그 시나리오와 단계를 다시 맞춘다
  await page.goBack();
  await expect(page).toHaveURL(/\?s=1&step=5#anim-1$/);
  await expect(player.getByRole("img", { name: lost5 })).toBeVisible();
  expect(errors).toEqual([]);
});

test("레슨 글의 단계 링크는 있는 재생기, 시나리오, 단계를 가리킨다 (ADR-0010: s 는 0부터, step 은 진행 막대 값)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "주소와 재생기 범위만 보므로 한 프로젝트면 된다");
  // 레슨 쪽마다 몇 초. 고정 300초를 레슨 46개(v0.49.0)에서 넘어 레슨 수에 맞춰 늘린다
  test.setTimeout(60_000 + publishedLessons().length * 2 * 4_000);
  const bad: string[] = [];
  let checked = 0;
  for (const { topic, lesson } of publishedLessons()) {
    for (const locale of ["ko", "en"] as const) {
      const path = lessonHref(locale, topic.id, lesson.slug);
      await page.goto(path);
      const hrefs = await page
        .locator("a[data-step-link]")
        .evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
      // 같은 재생기, 같은 시나리오를 가리키는 링크는 한 번만 눌러 마지막 단계를 읽는다.
      // 링크마다 누르면 링크 수만큼 다시 그려 느렸다. 값이 글자면 그 까닭(재생기 없음, 칸 없음)
      const lastStep = new Map<string, number | string>();
      const readLast = async (k: number, s: string | null): Promise<number | string> => {
        const fig = page.locator("figure.anim").nth(k - 1);
        if (k < 1 || (await fig.count()) === 0) return "재생기 없음";
        if (s !== null) {
          for (const [g, c] of s.split("-").map(Number).entries()) {
            const radios = fig.getByRole("radiogroup").nth(g).getByRole("radio");
            const n = await radios.count();
            if (c >= n) return `묶음 ${g} 의 칸 ${c} 없음(${n}칸)`;
            await radios.nth(c).click();
          }
        }
        return Number(await fig.getByRole("slider").getAttribute("max"));
      };
      for (const href of hrefs) {
        checked++;
        const at = href.indexOf("#");
        const k = Number(/^#anim-(\d+)$/.exec(href.slice(at))?.[1] ?? 0);
        const params = new URLSearchParams(href.slice(0, at));
        const s = params.get("s");
        const key = `${k}|${s ?? ""}`;
        if (!lastStep.has(key)) lastStep.set(key, await readLast(k, s));
        const last = lastStep.get(key)!;
        if (typeof last === "string") {
          bad.push(`${path} ${href}: ${last}`);
          continue;
        }
        const step = params.get("step");
        if (step !== null && Number(step) > last)
          bad.push(`${path} ${href}: 단계 ${step}, 마지막 ${last}`);
      }
    }
  }
  expect(bad).toEqual([]);
  expect(checked).toBeGreaterThan(600);
});
test("재생기에 초점이 있는 동안만 상태 줄에 키 안내가 보이고, 터치 화면에서는 보이지 않는다", async ({
  page,
  isMobile,
}) => {
  await page.goto("/learn/network/osi-layers/");
  const player = page.getByRole("figure", { name: "OSI 7계층 캡슐화와 역캡슐화" });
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
  await page.goto("/learn/network/osi-layers/");
  const main = page.locator("#main");
  const player = page.getByRole("figure", { name: "OSI 7계층 캡슐화와 역캡슐화" });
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

// 두 언어 모두: 영어 문구가 더 길어 넘치는 일이 있었다. 경로마다 테스트 하나(레슨이 늘어 한 테스트로는 90초를 넘었다, v0.9.0)
const SCENE_PAGES = [
  "/learn/os/process-states/",
  "/learn/network/osi-layers/",
  "/learn/os/linux-directories/",
  "/en/learn/os/process-states/",
  "/en/learn/network/osi-layers/",
  "/en/learn/os/linux-directories/",
  "/learn/os/windows-paths/",
  "/en/learn/os/windows-paths/",
  "/learn/network/tcp-udp/",
  "/en/learn/network/tcp-udp/",
  "/learn/network/ip-header/",
  "/en/learn/network/ip-header/",
  "/learn/os/linux-permissions/",
  "/en/learn/os/linux-permissions/",
  "/learn/dsa/bfs/",
  "/en/learn/dsa/bfs/",
  "/learn/os/windows-env-path/",
  "/en/learn/os/windows-env-path/",
  "/learn/db/sql-join/",
  "/en/learn/db/sql-join/",
  "/learn/dsa/dfs/",
  "/en/learn/dsa/dfs/",
  "/learn/os/linux-fd-pipes/",
  "/en/learn/os/linux-fd-pipes/",
  "/learn/db/sql-group-by/",
  "/en/learn/db/sql-group-by/",
  "/learn/dsa/dijkstra/",
  "/en/learn/dsa/dijkstra/",
  "/learn/dsa/heap/",
  "/en/learn/dsa/heap/",
  "/learn/db/isolation-levels/",
  "/en/learn/db/isolation-levels/",
  "/learn/network/subnet-routing/",
  "/en/learn/network/subnet-routing/",
  "/learn/network/dns-resolution/",
  "/en/learn/network/dns-resolution/",
  "/learn/db/btree-index/",
  "/en/learn/db/btree-index/",
  "/learn/network/ethernet-arp/",
  "/en/learn/network/ethernet-arp/",
  "/learn/os/linux-signals/",
  "/en/learn/os/linux-signals/",
  "/learn/os/systemd-units/",
  "/en/learn/os/systemd-units/",
  "/learn/os/race-mutex/",
  "/en/learn/os/race-mutex/",
  "/learn/network/icmp-ping/",
  "/en/learn/network/icmp-ping/",
  "/learn/db/locks-deadlock/",
  "/en/learn/db/locks-deadlock/",
  "/learn/os/windows-registry/",
  "/en/learn/os/windows-registry/",
  "/learn/os/windows-services/",
  "/en/learn/os/windows-services/",
  "/learn/dsa/merge-quick-sort/",
  "/en/learn/dsa/merge-quick-sort/",
  "/learn/db/mvcc-snapshots/",
  "/en/learn/db/mvcc-snapshots/",
  "/learn/network/tcp-handshake/",
  "/en/learn/network/tcp-handshake/",
  "/learn/network/nat-private/",
  "/en/learn/network/nat-private/",
  "/learn/network/http-messages/",
  "/en/learn/network/http-messages/",
  "/learn/network/https-tls/",
  "/en/learn/network/https-tls/",
  "/learn/os/cron-timers/",
  "/en/learn/os/cron-timers/",
  "/learn/os/deadlock-lock-order/",
  "/en/learn/os/deadlock-lock-order/",
  "/learn/os/semaphore-producer-consumer/",
  "/en/learn/os/semaphore-producer-consumer/",
  "/learn/network/ip-fragmentation-mtu/",
  "/en/learn/network/ip-fragmentation-mtu/",
  "/learn/db/wal-crash-recovery/",
  "/en/learn/db/wal-crash-recovery/",
  "/learn/os/paging-address-translation/",
  "/en/learn/os/paging-address-translation/",
  "/learn/network/ports-sockets/",
  "/en/learn/network/ports-sockets/",
  "/learn/dsa/hash-table/",
  "/en/learn/dsa/hash-table/",
  "/learn/os/page-replacement/",
  "/en/learn/os/page-replacement/",
  "/learn/os/mmap/",
  "/en/learn/os/mmap/",
  "/learn/os/cpu-scheduling/",
  "/en/learn/os/cpu-scheduling/",
  "/learn/dsa/binary-search/",
  "/en/learn/dsa/binary-search/",
  "/learn/dsa/dynamic-programming/",
  "/en/learn/dsa/dynamic-programming/",
  "/learn/dsa/binary-search-tree/",
  "/en/learn/dsa/binary-search-tree/",
  "/learn/os/fork-exec-wait/",
  "/en/learn/os/fork-exec-wait/",
  "/learn/os/linux-inode-links/",
  "/en/learn/os/linux-inode-links/",
  "/learn/network/dhcp-lease/",
  "/en/learn/network/dhcp-lease/",
  "/learn/db/normalization/",
  "/en/learn/db/normalization/",
  "/learn/dsa/array-linked-list/",
  "/en/learn/dsa/array-linked-list/",
  "/learn/db/replication/",
  "/en/learn/db/replication/",
  "/learn/network/tcp-flow-control/",
  "/en/learn/network/tcp-flow-control/",
];

for (const path of SCENE_PAGES) {
  test(`재생기 장면의 글자는 어느 단계에서도 서로 겹치거나 그림 밖으로 나가지 않는다 ${path}`, async ({
    page,
  }) => {
    test.slow();
    // 움직임 줄이기: Motion 이 바로 끝 위치로 그려서 단계마다 기다릴 필요가 없다
    await page.emulateMedia({ reducedMotion: "reduce" });
    {
      await page.goto(path);
      const players = page.locator("figure.anim");
      for (let p = 0; p < (await players.count()); p++) {
        const player = players.nth(p);
        // 재생기 제목이 잘리지 않는다(좁은 화면에서는 줄을 바꾼다)
        const caption = await player
          .locator("figcaption")
          .evaluate((c) => ({ scroll: c.scrollWidth, client: c.clientWidth }));
        expect(caption.scroll, `${path} 재생기 ${p} 제목`).toBeLessThanOrEqual(caption.client + 1);
        // 옵션 줄(시나리오 단추)이 재생기 폭을 넘지 않는다
        const fig = (await player.boundingBox())!;
        for (const seg of await player.locator(".anim__options .sh-segment button").all()) {
          const b = (await seg.boundingBox())!;
          expect(b.x + b.width, `${path} 재생기 ${p} 시나리오 단추`).toBeLessThanOrEqual(
            fig.x + fig.width + 0.5,
          );
        }
        // 선택 줄이 둘이면(시나리오와 격리 수준) 모든 짝을 돈다. 둘째 줄의 단추 수는 첫째 줄의 선택에 따라 바뀔 수 있다(MVCC)
        const groups = player.locator(".anim__options [role=radiogroup]");
        const groupCount = await groups.count();
        const outer = groups.nth(0).getByRole("radio");
        const outerCount = groupCount > 0 ? await outer.count() : 1;
        for (let s = 0; s < outerCount; s++) {
          if (groupCount > 0) await outer.nth(s).click();
          const inner = groups.nth(1).getByRole("radio");
          const innerCount = groupCount > 1 ? await inner.count() : 1;
          for (let v = 0; v < innerCount; v++) {
            if (groupCount > 1) await inner.nth(v).click();
            const slider = player.getByRole("slider");
            const last = Number(await slider.getAttribute("max"));
            for (let i = 0; i <= last; i++) {
              await slider.fill(String(i));
              // 넓은 배치와 좁은 배치를 함께 그리는 장면은 보이는 쪽만 잰다
              const problems = await player
                .locator("svg.stage-svg:visible")
                .first()
                .evaluate(async (svg) => {
                  // Motion 은 움직임 줄이기에서도 새 위치를 다음 그림 틀에 놓는다. 두 틀을 기다린 뒤 잰다(휴대폰에서 옛 위치를 잰 일)
                  await new Promise((done) =>
                    requestAnimationFrame(() => requestAnimationFrame(done)),
                  );
                  const box = svg.getBoundingClientRect();
                  const texts = [...svg.querySelectorAll("text")]
                    .map((t) => ({ text: t.textContent ?? "", r: t.getBoundingClientRect() }))
                    .filter((t) => t.text.trim() !== "" && t.r.width > 0);
                  const out: string[] = [];
                  for (const t of texts) {
                    if (
                      t.r.left < box.left - 1 ||
                      t.r.right > box.right + 1 ||
                      t.r.top < box.top - 1 ||
                      t.r.bottom > box.bottom + 1
                    )
                      out.push(`밖: ${t.text}`);
                  }
                  // 상자 안 글자(PDU 조각, 프로세스 표, 말풍선, 글자 -> 바이트 표)는 바로 앞 형제 rect 안에 들어가야 한다
                  for (const t of svg.querySelectorAll(
                    ".stage-pdu-label, .stage-token-label, .stage-callout-label, .stage-strip-label, .stage-chip-label, .stage-command-label, .stage-pkt-label, .stage-byte-label, .stage-field-name, .stage-field-value, .stage-chip-pkt-label, .stage-node-label, .stage-perm-step-label, .stage-perm-char, .stage-bit-label, .stage-bfs-qlabel, .stage-bfs-tvalue, .stage-path-chip-label, .stage-join-value, .stage-join-head-label, .stage-fd-label, .stage-dj-weight, .stage-bt-key, .stage-arp-chip-label, .stage-arp-port-label, .stage-sig-chip-label, .stage-sig-badge-label, .stage-reg-bits-label, .stage-heap-chip-label, .stage-iso-chip-label, .stage-route-chip-label, .stage-dns-cache-text, .stage-svc-chip-label, .stage-sort-value, .stage-mvcc-chip-label, .stage-nat-chip-label, .stage-nat-field-label, .stage-http-chip-label, .stage-http-eol-label, .stage-http-cell-text, .stage-http-phase-label, .stage-sd-cell-text, .stage-sd-state-label, .stage-sd-proc-label, .stage-race-status-label, .stage-race-slot-label, .stage-race-value, .stage-icmp-drop-label, .stage-locks-time-label, .stage-https-key-label, .stage-https-pending-label, .stage-https-chip-label, .stage-cron-expr-text, .stage-cron-day, .stage-cron-weekday, .stage-dl-code, .stage-sem-value, .stage-ipf-cell, .stage-pg-cell, .stage-ht-key, .stage-pr-bit, .stage-bs-value",
                  )) {
                    const rect = t.previousElementSibling;
                    if (!(rect instanceof SVGRectElement)) continue;
                    const tr = t.getBoundingClientRect();
                    const rr = rect.getBoundingClientRect();
                    if (tr.left < rr.left - 0.5 || tr.right > rr.right + 0.5)
                      out.push(`상자 넘침: ${t.textContent}`);
                  }
                  for (let a = 0; a < texts.length; a++)
                    for (let b = a + 1; b < texts.length; b++) {
                      const x =
                        Math.min(texts[a].r.right, texts[b].r.right) -
                        Math.max(texts[a].r.left, texts[b].r.left);
                      const y =
                        Math.min(texts[a].r.bottom, texts[b].r.bottom) -
                        Math.max(texts[a].r.top, texts[b].r.top);
                      if (x > 2 && y > 2) out.push(`겹침: ${texts[a].text} / ${texts[b].text}`);
                    }
                  return out;
                });
              expect(problems, `${path} 재생기 ${p} 시나리오 ${s}-${v} 단계 ${i}`).toEqual([]);
            }
          }
        }
      }
    }
  });
}

test("목차 트리: 주제만 펼쳐 두고 지금 페이지까지 가는 길을 펼치며, 묶음마다 여러 단계로 접고 펼친다 (ADR-0012)", async ({
  page,
  isMobile,
}) => {
  const openNav = async () => {
    if (isMobile) await page.getByRole("button", { name: "목차" }).click();
  };
  const tree = page.getByRole("list", { name: "레슨 목차" });
  // 레슨 주소로 바로 열면 그 레슨까지 가는 길(운영체제 > 리눅스 > 파일 시스템)만 펼쳐진다
  await page.goto("/learn/os/linux-directories/");
  await openNav();
  await expect(tree.getByRole("link", { name: "리눅스 디렉터리 구조와 마운트" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(tree.getByRole("button", { name: "윈도우 펼치기" })).toBeVisible();
  await expect(tree.getByText("프로세스 상태 전이")).toBeHidden();

  // 홈: 주제 아래 묶음 이름까지만 보인다
  await page.goto("/");
  await openNav();
  await expect(tree.getByRole("link", { name: "리눅스", exact: true })).toBeVisible();
  await expect(tree.getByText("리눅스 디렉터리 구조와 마운트")).toBeHidden();
  // 가운데 단계(리눅스)를 펼치면 그 아래 묶음이 보이고, 맨 안쪽(파일 시스템)을 펼쳐야 레슨이 보인다
  await tree.getByRole("button", { name: "리눅스 펼치기" }).click();
  await tree.getByRole("button", { name: "파일 시스템 펼치기" }).click();
  await expect(tree.getByText("리눅스 디렉터리 구조와 마운트")).toBeVisible();
  // 가운데 단계를 접으면 그 아래 묶음과 레슨이 함께 숨는다
  await tree.getByRole("button", { name: "리눅스 접기" }).click();
  await expect(tree.getByText("리눅스 디렉터리 구조와 마운트")).toBeHidden();

  // 길 밖에서 펼친 묶음(전송 계층)은 다른 레슨으로 가도 펼쳐져 있고, 새 레슨의 길(인터넷 계층)도 펼쳐진다
  await tree.getByRole("button", { name: "전송 계층 펼치기" }).click();
  await tree.getByRole("button", { name: "인터넷 계층 펼치기" }).click();
  await tree.getByRole("link", { name: "IP 조각화와 MTU" }).click();
  await expect(page).toHaveURL(/\/learn\/network\/ip-fragmentation-mtu\/$/);
  await openNav();
  await expect(tree.getByRole("link", { name: "IP 조각화와 MTU" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(tree.getByText("TCP 와 UDP: 세그먼트와 데이터그램")).toBeVisible();
  await expect(tree.getByRole("button", { name: "리눅스 펼치기" })).toBeVisible();
});

test("레슨 출처의 바깥 링크는 글자 링크 + 사이트 이름 + 새 탭", async ({ page }, testInfo) => {
  await page.goto("/learn/os/process-states/");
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
  ]);
});

test("갈피와 목차의 주제, 단원 이름을 눌러 그 아래 레슨 표로 들어간다 (CASE-024)", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/learn/os/linux-directories/");
  const crumbs = page.getByRole("navigation", { name: "현재 위치" });
  // 갈피는 본문 칸 왼쪽 위 (가운데 본문 열이 아니라)
  const main = (await page.locator("main").boundingBox())!;
  const crumbBox = (await crumbs.boundingBox())!;
  expect(crumbBox.x - main.x).toBeLessThanOrEqual(16);
  await expect(crumbs.getByRole("listitem").last()).toHaveAttribute("aria-current", "page");

  await crumbs.getByRole("link", { name: "리눅스" }).click();
  await expect(page).toHaveURL(/\/learn\/os\/linux\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "리눅스" })).toBeVisible();
  // 묶음 페이지도 주제 페이지처럼 제목 아래 요약 한 줄
  await expect(page.locator(".page__lead")).toHaveText(
    "리눅스의 파일 시스템, 입출력, 프로세스, 서비스와 예약 작업",
  );
  await expect(
    page.getByText(`레슨 ${lessonCount("os", ["linux"])}개`, { exact: true }),
  ).toBeVisible();
  const table = page.locator(".home-table");
  await expect(table.getByRole("link", { name: "리눅스 디렉터리 구조와 마운트" })).toBeVisible();
  await snap(page, "section", testInfo.project.name);
  if (!isMobile) {
    // 표의 단원 칸도 링크: 파일 시스템 페이지로
    await table.getByRole("link", { name: "파일 시스템" }).click();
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

test("목차 폭은 분할 막대로 조절하고 본문 열 폭은 그대로다", async ({
  page,
  isMobile,
}, testInfo) => {
  const splitter = page.getByRole("separator", { name: "목차 너비 조절" });
  await page.goto("/learn/os/process-states/");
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

test("쪽 목차의 글자와 앵커는 모든 레슨에서 본문 절 제목과 같다 (CASE-331)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "화면 크기와 무관");
  await page.goto("/");
  const lessons = ALL_PAGES.filter((path) => /\/learn\/[^/]+\/[^/]+\/$/.test(path));
  expect(lessons.length).toBeGreaterThanOrEqual(publishedLessons().length * 2);
  // 그리지 않고 HTML 만 읽어 견준다
  const { wrong, seen } = await page.evaluate(async (paths) => {
    const wrong: string[] = [];
    let seen = 0;
    for (const path of paths) {
      const doc = new DOMParser().parseFromString(await (await fetch(path)).text(), "text/html");
      const read = (selector: string, id: (el: Element) => string) =>
        [...doc.querySelectorAll(selector)].map(
          (el) => `${id(el)} ${el.textContent!.replace(/\s+/g, " ").trim()}`,
        );
      const body = read(".lesson__body h2, .lesson__body h3", (el) => `#${el.id}`);
      const toc = read(".lesson-toc__link", (el) => decodeURI(el.getAttribute("href")!));
      if (!doc.querySelector(".lesson__body")) continue; // 묶음 쪽
      seen++;
      if (body.length === 0 || body.length !== toc.length) wrong.push(`${path} 수가 다름`);
      body.forEach((text, i) => {
        if (text !== toc[i]) wrong.push(`${path} ${text} | ${toc[i]}`);
      });
    }
    return { wrong, seen };
  }, lessons);
  expect(wrong).toEqual([]);
  expect(seen).toBe(publishedLessons().length * 2);
});

test("단어와 경로는 줄 사이에서 갈라지지 않는다: SMTP, NetBIOS, TCP/IP, 6계층(표현) (CASE-025)", async ({
  page,
  isMobile,
}) => {
  // 넓은 화면 프로젝트는 창 폭을 줄여 가며 본다(목차가 서랍이 되는 경계 근처 포함). 휴대폰은 360 폭도 본다(긴 코드 뒤 조사, v1.4.0)
  const widths = isMobile ? [0, 360] : [1440, 1024, 820];
  // 모든 페이지를 폭마다 열므로 제한도 쪽 수와 폭 수를 따라 늘린다. 고정 5분은 레슨이 늘자 넘겼다(v1.4.0)
  test.setTimeout(ALL_PAGES_TIMEOUT * widths.length);
  for (const width of widths) {
    if (width) await page.setViewportSize({ width, height: 900 });
    for (const path of ALL_PAGES) {
      await page.goto(path);
      expect(
        await page.evaluate(findBrokenWords, undefined),
        `${width || "mobile"} ${path}`,
      ).toEqual([]);
    }
  }
});

test("재생기의 모든 시나리오, 모든 단계 설명과 퀴즈 해설에서도 단어가 줄 사이에서 갈라지지 않는다 (CASE-025)", async ({
  page,
  isMobile,
}) => {
  // 첫 단계 설명과 답하기 전 퀴즈만 보던 검사를 넓힌다. 단계 설명은 단계마다 글이 바뀌고, 해설은 답한 뒤에야 보인다
  test.setTimeout(900_000);
  const widths = isMobile ? [0] : [1440, 820];
  const lessons = publishedLessons().flatMap(({ topic, lesson }) => [
    lessonHref("ko", topic.id, lesson.slug),
    lessonHref("en", topic.id, lesson.slug),
  ]);
  for (const width of widths) {
    if (width) await page.setViewportSize({ width, height: 900 });
    for (const path of lessons) {
      await page.goto(path);
      const where = `${width || "mobile"} ${path}`;
      const players = page.locator("figure.anim");
      for (let k = 0; k < (await players.count()); k++) {
        const player = players.nth(k);
        const slider = player.locator("input.anim__seek");
        const caption = player.locator(".anim__caption");
        const radios = player.locator(".sh-segment [role=radio]");
        // 옵션 줄 단추는 다시 센다: 시나리오에 따라 다른 묶음의 단추가 생기거나 사라진다(MVCC 장면)
        for (let r = 0; r === 0 || r < (await radios.count()); r++) {
          if (await radios.count()) await radios.nth(r).click();
          const max = Number(await slider.getAttribute("max"));
          // 수화(hydration) 전에 고른 값은 상태에 닿지 않으니 첫 이동은 글이 바뀔 때까지 다시 한다
          const first = await caption.textContent();
          if (max > 0)
            await expect(async () => {
              await slider.fill("1");
              expect(await caption.textContent()).not.toBe(first);
            }).toPass();
          expect(
            await page.evaluate(findBrokenWords, { player: k }),
            `${where} 재생기 ${k} 시나리오 ${r}`,
          ).toEqual([]);
        }
      }
      // 퀴즈: 문항마다 첫 보기를 골라 해설을 연다
      const items = page.locator("fieldset.quiz__item");
      const count = await items.count();
      if (count) {
        await expect(async () => {
          await items.nth(0).locator("input[type=radio]").first().check();
          await expect(items.nth(0).locator(".quiz__explain")).toBeVisible({ timeout: 1000 });
        }).toPass();
        for (let q = 1; q < count; q++)
          await items.nth(q).locator("input[type=radio]").first().check();
        await expect(page.locator(".quiz__explain")).toHaveCount(count);
        expect(
          await page.evaluate(findBrokenWords, { root: ".quiz__body" }),
          `${where} 퀴즈`,
        ).toEqual([]);
      }
    }
  }
});

test("영문, 숫자, 코드 뒤 띄어 쓴 조사는 앞 낱말과 같은 줄에 남는다: ACK 3 을, `HELLO` 를 (CASE-028)", async ({
  page,
}) => {
  test.setTimeout(ALL_PAGES_TIMEOUT);
  // 줄바꿈 없는 공백(U+00A0)이 아니라 보통 공백이 남은 곳을 찾는다. 요소 경계(인라인 코드 + " 를")도 이어 붙여 본다
  const pattern = `${GLUE_AFTER.source.slice(0, -1)}[ \\t]+(?:${PARTICLES.join("|")})(?=[\\s.,:;!?)\\]"']|$)`;
  for (const path of ALL_PAGES) {
    await page.goto(path);
    const found = await page.evaluate((source) => {
      const skip = (el: Element | null) =>
        el?.closest("pre, svg, script, style, .sr-only, textarea");
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let text = "";
      for (let n = walker.nextNode(); n; n = walker.nextNode())
        if (!skip(n.parentElement)) text += n.nodeValue;
      const re = new RegExp(source, "g");
      const unglued = [...text.matchAll(re)].map((m) =>
        text.slice(Math.max(0, m.index - 12), m.index + 16),
      );
      // 제목 띠(flex, space-between)에 노드가 여럿이면 낱말 사이가 벌어진다 (v0.5.1 회귀)
      const spread = [...document.querySelectorAll(".sh-panel__title")]
        .filter((el) => el.childNodes.length > 1)
        .map((el) => `제목 띠: ${el.textContent}`);
      return [...unglued, ...spread];
    }, pattern);
    expect(found, path).toEqual([]);
  }
});

test("표의 A -> B 열은 화살표가 세로 한 줄에 선다 (CASE-026)", async ({ page }) => {
  await page.goto("/learn/os/process-states/");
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
