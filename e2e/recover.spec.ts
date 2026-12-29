import { expect, test, type Page } from "@playwright/test";
import { getMessages } from "../src/lib/i18n/messages";

// 화면 파일을 못 받았을 때 저절로 다시 여는 것과 오류 화면 (ADR-0020).
// e2e/test.ts 의 goto 는 단추가 들을 때까지 기다리므로, 화면이 멈춘 모습을 보는 여기서는 원래 test 를 쓴다.

const LESSON = "/learn/start/how-to-read/";
const CHUNKS = "**/_next/static/chunks/*.js";
const MISSING = { status: 404, contentType: "text/html", body: "" };

/** React 가 조작 요소에 붙어 단추가 듣는가 */
const alive = (page: Page) =>
  page.waitForFunction(() => {
    const button = document.querySelector("figure.anim button");
    return button && Object.keys(button).some((key) => key.startsWith("__reactProps$"));
  });

const countOpens = (page: Page) => {
  const opens = { count: 0 };
  page.on("load", () => opens.count++);
  return opens;
};

test("화면 파일이 잠깐 없어도 저절로 다시 열린다", async ({ page }) => {
  const opens = countOpens(page);
  let until = 0;
  await page.route(CHUNKS, (route) => {
    until ||= Date.now() + 1000;
    return Date.now() < until ? route.fulfill(MISSING) : route.continue();
  });
  await page.goto(LESSON);
  await alive(page);
  expect(opens.count).toBe(2);
});

test("화면 파일이 계속 없으면 한 번만 다시 열고, 글은 그대로 읽힌다", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "화면 크기와 상관없는 동작이라 한 번만 본다");
  const opens = countOpens(page);
  await page.route(CHUNKS, (route) => route.fulfill(MISSING));
  await page.goto(LESSON);
  await expect.poll(() => opens.count, { timeout: 10_000 }).toBe(2);
  // 다시 연 쪽도 파일을 찾다가(4.5초) 그만둔다. 되풀이해 열지 않는다
  await page.waitForTimeout(6000);
  expect(opens.count).toBe(2);
  await expect(page.locator("h1")).toBeVisible();
});

test("화면 스크립트가 멈추면 두 언어 안내와 새로고침 단추가 나온다", async ({ page }, info) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("mended")) return;
    window.ResizeObserver = class {
      constructor() {
        throw new Error("시험으로 낸 오류");
      }
    } as unknown as typeof ResizeObserver;
  });
  await page.goto(LESSON);
  const [ko, en] = [getMessages("ko").broken, getMessages("en").broken];
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ko.title);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(en.title);
  await expect(page.getByRole("link", { name: en.home })).toHaveAttribute("href", "/en/");
  await page.screenshot({ path: `test-results/screens/${info.project.name}-broken.png` });
  await page.evaluate(() => sessionStorage.setItem("mended", "1"));
  await page.getByRole("button", { name: ko.reload }).click();
  await alive(page);
});
