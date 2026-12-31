"use client";

// 단계 주소를 화면에 적용한다 (ADR-0010). 시나리오는 옵션 줄의 role="radio" 단추를 눌러 맞추고, 직접 입력한 글과 단계는
// 재생기가 등록한 fill, seek 로 넣고 옮긴다. 적용하는 때는 셋이다: 재생기가 마운트될 때(새로 연 주소, 다시 불러오기, 다른 쪽에서 온 이동),
// 레슨 글 안의 단계 링크를 누를 때(followStepLink: pushState 로 주소만 바꿔 쪽을 다시 불러오지 않는다),
// 같은 쪽 안에서 뒤로, 앞으로 가거나 해시를 고칠 때(popstate).
import { figureId, parseStepLink, sceneIn } from "@/lib/player/step-link";

const figures = () => Array.from(document.querySelectorAll<HTMLElement>("figure.anim"));
const radiosOf = (fig: HTMLElement) =>
  Array.from(fig.querySelectorAll<HTMLElement>(".anim__options [role=radio]"));
const isChosen = (radio: HTMLElement) => radio.getAttribute("aria-checked") === "true";
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export interface PlayerHandle {
  seek: (index: number) => void;
  /** 직접 입력의 입력칸을 채우고, 그 값의 단계들을 그린 다음 돌아온다. 직접 입력이 없는 재생기는 하지 않는다 */
  fill: (texts: readonly string[]) => void;
}
/** figure -> 그 재생기의 손잡이. figure 가 사라지면 함께 사라진다 */
const handles = new WeakMap<HTMLElement, PlayerHandle>();

/** 쪽의 경로와, 애니메이션 모음이면 고른 장면 */
const place = () => `${window.location.pathname} ${sceneIn(window.location.search) ?? ""}`;
/** 재생기가 떠 있는 자리. 다른 자리로 가는 popstate 는 그 자리의 재생기가 마운트될 때 적용하므로 건너뛴다 */
let shown = "";
let listening = false;

function listenHistory() {
  if (listening) return;
  listening = true;
  window.addEventListener("popstate", () => {
    if (place() === shown) void applyStepLink();
  });
}

export function registerPlayer(fig: HTMLElement, handle: PlayerHandle): void {
  handles.set(fig, handle);
  shown = place();
  listenHistory();
  fig.id = figureId(figureNumber(fig));
}

/** 쪽 안 재생기 차례, 1부터 (문서 순서) */
export const figureNumber = (fig: HTMLElement): number => figures().indexOf(fig) + 1;

/** 지금 고른 시나리오의 칸 번호. 시나리오가 하나뿐이라 단추가 없으면 null */
export function currentScenario(fig: HTMLElement): number | null {
  const radios = radiosOf(fig);
  return radios.length === 0 ? null : Math.max(0, radios.findIndex(isChosen));
}

/** 레슨 글 안의 단계 링크(?s=..&step=..#anim-k)를 눌렀을 때. 주소를 기록에 쌓고 그 단계로 옮긴다 */
export function followStepLink(href: string): void {
  const url = new URL(href, window.location.href);
  // #anim-k 만 있는 링크는 지금 주소의 s, step 을 물려받지 않는다
  if (href.startsWith("#")) url.search = "";
  window.history.pushState(null, "", url.pathname + url.search + url.hash);
  void applyStepLink();
}

/** 주소가 가리키는 재생기의 시나리오, 단계, 스크롤을 맞춘다. 마운트되는 재생기는 저를 넘겨, 저를 가리킬 때만 한다 */
export async function applyStepLink(mounted?: HTMLElement): Promise<void> {
  const link = parseStepLink(window.location.search, window.location.hash);
  if (!link) return;
  const fig = figures()[link.figure - 1];
  if (!fig || (mounted && mounted !== fig)) return;
  const radio = link.scenario === null ? undefined : radiosOf(fig)[link.scenario];
  if (radio && !isChosen(radio)) {
    radio.click();
    // 재생기가 새 시나리오의 단계 수를 안 다음에 옮긴다
    for (let i = 0; i < 10 && !isChosen(radio); i++) await nextFrame();
  }
  const handle = handles.get(fig);
  if (link.texts) {
    await nextFrame(); // 마운트되는 동안(effect 안)에는 바로 그릴 수 없다
    handle?.fill(link.texts);
  }
  if (link.step !== null) handle?.seek(link.step);
  fig.scrollIntoView({ block: "start" });
  fig.focus({ preventScroll: true });
}
