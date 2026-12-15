"use client";

// 단계 주소를 화면에 적용한다 (ADR-0010). 장면 부품은 고치지 않는다: 시나리오는 옵션 줄의 role="radio" 단추를 눌러 맞추고
// (장면이 key 로 재생기를 다시 마운트해도 이어 가도록 매번 figure 를 다시 찾는다), 단계는 재생기가 등록한 seek 함수로 옮긴다.
import { figureId, parseStepLink } from "@/lib/player/step-link";

const FIGURES = "figure.anim";
const GROUPS = ".anim__options [role=radiogroup]";

/** figure -> 그 재생기의 seek. 재생기가 마운트될 때 등록하고 내려갈 때 지운다 */
const seekers = new Map<HTMLElement, (index: number) => void>();

/** 레슨 글(article) 마다 이미 적용한 주소. 시나리오를 바꿔 재생기가 다시 마운트되어도 같은 주소를 또 적용하지 않고, 다른 레슨으로 갔다 돌아오면 article 이 새로 생겨 다시 적용한다 */
const applied = new WeakMap<Element, string>();

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const here = () => window.location.pathname + window.location.search + window.location.hash;
const rootOf = (el: Element) => el.closest("article") ?? document.body;

export function registerSeeker(fig: HTMLElement, seek: (index: number) => void): () => void {
  seekers.set(fig, seek);
  fig.id = figureId(figureNumber(fig));
  return () => {
    if (seekers.get(fig) === seek) seekers.delete(fig);
  };
}

/** 쪽 안 재생기 차례, 1부터 (문서 순서) */
export function figureNumber(fig: HTMLElement): number {
  return Array.from(document.querySelectorAll(FIGURES)).indexOf(fig) + 1;
}

/** 옵션 줄의 radiogroup 마다 지금 고른 칸 번호 */
export function currentChoices(fig: HTMLElement): number[] {
  return Array.from(fig.querySelectorAll(GROUPS)).map((group) => {
    const radios = Array.from(group.querySelectorAll("[role=radio]"));
    return Math.max(
      0,
      radios.findIndex((r) => r.getAttribute("aria-checked") === "true"),
    );
  });
}

/** 복사 단추가 주소를 바꾼 뒤 부른다. 바뀐 주소를 다시 적용하지 않게 */
export function markApplied(fig: HTMLElement): void {
  applied.set(rootOf(fig), here());
}

/** 재생기가 마운트될 때 부른다. 주소가 이 쪽의 재생기를 가리키고 아직 적용하지 않았으면 시나리오, 단계, 스크롤을 맞춘다 */
export async function applyStepLink(from: HTMLElement): Promise<void> {
  const root = rootOf(from);
  const href = here();
  if (applied.get(root) === href) return;
  const link = parseStepLink(window.location.search, window.location.hash);
  if (!link) return;
  applied.set(root, href);
  const find = () =>
    root.querySelectorAll<HTMLElement>(FIGURES)[link.figure - 1] as HTMLElement | undefined;
  // 한 쪽의 재생기들이 모두 마운트될 때까지 잠깐 기다린다
  for (let i = 0; i < 10 && !find(); i++) await nextFrame();
  for (let g = 0; g < link.choices.length; g++) {
    for (let tries = 0; tries < 4; tries++) {
      const radio = find()
        ?.querySelectorAll(GROUPS)
        [g]?.querySelectorAll<HTMLElement>("[role=radio]")[link.choices[g]];
      if (!radio || radio.getAttribute("aria-checked") === "true") break;
      radio.click();
      await nextFrame();
      await nextFrame();
    }
  }
  let fig = find();
  if (!fig) return;
  if (link.step !== null) {
    for (let i = 0; i < 10 && !seekers.has(fig); i++) {
      await nextFrame();
      fig = find() ?? fig;
    }
    seekers.get(fig)?.(link.step);
  }
  fig.scrollIntoView({ block: "start" });
  fig.focus({ preventScroll: true });
}
