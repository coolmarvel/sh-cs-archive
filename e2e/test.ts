// 모든 시나리오가 함께 쓰는 test 와 재생기 조작 함수.
import { test as base } from "@playwright/test";

/**
 * 쪽을 연 뒤 React 가 조작 요소에 붙을 때까지(hydration) 기다린다. 정적 HTML 은 먼저 보이므로, 그 사이에 막대나 단추를
 * 움직이면 입력이 사라지고 처음 값으로 돌아간다(v1.6.0 cron 영어 시험, 기계가 바쁠 때만 실패). React 는 붙인 요소에
 * __reactProps$ 로 시작하는 속성을 단다. 조작 요소가 없는 404 쪽은 바로 지나간다.
 */
export const test = base.extend({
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
