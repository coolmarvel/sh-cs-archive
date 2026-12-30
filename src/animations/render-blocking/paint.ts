// 화면이 언제 뜨나 (ms). 0 은 페이지의 첫 조각이 온 때이고, 그 안에 모든 줄이 들어 있다.

/** 페이지의 나머지가 다 오는 때 */
export const HTML_END = 100;

export interface Page {
  /** CSS 가 오는 때 */
  css: number;
  /** 스크립트가 오는 때. 없으면 null */
  script: { at: number; defer: boolean } | null;
}

/** 브라우저가 스크립트 줄을 지나가는 때. defer 가 없으면 받아서 돌린 뒤이고, 앞의 CSS 도 기다린다 */
export const passes = ({ css, script }: Page) =>
  script && !script.defer ? Math.max(script.at, css) : 0;

/** 그리려면 CSS 가 와 있어야 하고, 그릴 줄을 읽었어야 한다 */
export const paintedAt = (page: Page) => Math.max(page.css, passes(page));

/** 스크립트가 도는 때. defer 는 페이지를 다 읽은 뒤다 */
export const runsAt = (page: Page) =>
  page.script && (page.script.defer ? Math.max(page.script.at, HTML_END) : passes(page));
