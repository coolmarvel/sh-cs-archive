import { expect, test, type Page } from "@playwright/test";

// 데스크톱(1440x900)과 모바일(Pixel 7) 두 프로젝트에서 같은 시나리오를 돈다 (playwright.config.ts).
// 화면 사진은 test-results/screens/<프로젝트>-<이름>.png 로 남겨 사람이 눈으로도 확인한다.

const LESSON = "/learn/start/how-to-read/";

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

async function snap(page: Page, name: string, projectName: string) {
  await page.screenshot({
    path: `test-results/screens/${projectName}-${name}.png`,
    fullPage: true,
  });
}

test("홈은 주제 표와 공개 레슨 링크를 보여 준다", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "CS 학습 아카이브" })).toBeVisible();
  for (const topic of ["운영체제", "네트워크", "자료구조와 알고리즘", "데이터베이스"]) {
    await expect(page.getByRole("cell", { name: topic })).toBeVisible();
  }
  await snap(page, "home", testInfo.project.name);
  await page.getByRole("main").getByRole("link", { name: "이 아카이브 읽는 법" }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(page.getByRole("heading", { level: 1, name: "이 아카이브 읽는 법" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("기본 글꼴은 맑은 고딕이고 굵게가 없다", async ({ page }) => {
  await page.goto(LESSON);
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family.startsWith('"Malgun Gothic"')).toBe(true);
  const heavy = await page.evaluate(() =>
    Array.from(document.querySelectorAll("body *"))
      .filter((el) => Number(getComputedStyle(el).fontWeight) > 400)
      .map((el) => el.tagName.toLowerCase() + "." + el.className),
  );
  expect(heavy).toEqual([]);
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

test("준비 중인 레슨 주소는 404 화면", async ({ page }) => {
  const response = await page.goto("/learn/os/process-states/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "페이지를 찾을 수 없습니다" })).toBeVisible();
});

test("가로 스크롤이 생기지 않는다", async ({ page }) => {
  for (const path of ["/", LESSON]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
