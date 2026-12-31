// 단계 주소 (ADR-0010): 한 쪽의 재생기 하나를 시나리오와 단계까지 가리키는 주소.
//   /learn/os/cron-day-fields/?s=1&step=3#anim-1
//   /learn/dsa/insertion-sort/?s=3&step=2&v=5+3+4+1#anim-1
//   /gallery/dsa/?scene=insertion-sort&s=1&step=3#anim-1
// #anim-<k> 는 쪽 안 재생기 차례(1부터, 문서 순서), s 는 고른 시나리오의 칸 번호(0부터), step 은 진행 막대 값(상태 줄의
// "단계 n" 과 같은 수), v 는 직접 입력한 글(입력칸마다 하나, ADR-0024), scene 은 애니메이션 모음에서 고른 장면(ADR-0025).
// 해석과 조립만 하는 순수 함수라 자바의 값 객체 + 정적 팩터리 역할이다.

export interface StepLink {
  /** 쪽 안 재생기 차례, 1부터 */
  figure: number;
  /** 시나리오의 칸 번호. 없으면 null (시나리오를 건드리지 않는다) */
  scenario: number | null;
  /** 진행 막대 값. 없으면 null (재생기로 스크롤만) */
  step: number | null;
  /** 직접 입력한 글, 입력칸마다 하나. 주소에 없으면 이것도 없다 */
  texts?: readonly string[];
  /** 애니메이션 모음에서 고른 장면의 이름. 레슨 쪽의 주소에는 없다 */
  scene?: string;
}

/** 애니메이션 모음의 주소가 고른 장면 (ADR-0025) */
export const sceneIn = (search: string): string | null => new URLSearchParams(search).get("scene");
/** 애니메이션 모음에서 장면 하나를 고른 주소의 뒷부분 */
export const sceneSearch = (scene: string): string => `?scene=${encodeURIComponent(scene)}`;

const HASH = /^#anim-([1-9]\d{0,2})$/;
const SCENARIO = /^\d{1,2}$/;
const STEP = /^\d{1,4}$/;
/** 입력칸은 셋까지, 글은 이 길이까지만 받는다 */
const TEXTS = { fields: 3, length: 80 } as const;

/** location.search 와 location.hash 를 읽는다. 재생기를 가리키지 않으면 null */
export function parseStepLink(search: string, hash: string): StepLink | null {
  const m = HASH.exec(hash);
  if (!m) return null;
  const params = new URLSearchParams(search);
  const s = params.get("s");
  const step = params.get("step");
  const texts = params.getAll("v");
  const fits = texts.length <= TEXTS.fields && texts.every((text) => text.length <= TEXTS.length);
  const scene = sceneIn(search);
  return {
    figure: Number(m[1]),
    scenario: s !== null && SCENARIO.test(s) ? Number(s) : null,
    step: step !== null && STEP.test(step) ? Number(step) : null,
    ...(texts.length > 0 && fits ? { texts } : {}),
    ...(scene ? { scene } : {}),
  };
}

/** 주소의 경로 뒤에 붙일 부분: ?s=..&step=..#anim-k (search 의 다른 값은 지운다) */
export function formatStepLink(link: StepLink): string {
  const params: string[] = [];
  if (link.scene) params.push(sceneSearch(link.scene).slice(1));
  if (link.scenario !== null) params.push(`s=${link.scenario}`);
  if (link.step !== null) params.push(`step=${link.step}`);
  for (const text of link.texts ?? [])
    params.push(`v=${encodeURIComponent(text).replace(/%20/g, "+")}`);
  return `${params.length > 0 ? `?${params.join("&")}` : ""}#anim-${link.figure}`;
}

/** 레슨 글의 링크 주소가 같은 쪽의 재생기를 가리키는 단계 주소인가: ?s=..&step=..#anim-k 또는 #anim-k (경로 없음) */
export function isStepHref(href: string): boolean {
  const at = href.indexOf("#");
  if (at < 0 || (at > 0 && !href.startsWith("?"))) return false;
  return parseStepLink(href.slice(0, at), href.slice(at)) !== null;
}

/** 재생기 figure 의 id */
export function figureId(figure: number): string {
  return `anim-${figure}`;
}
