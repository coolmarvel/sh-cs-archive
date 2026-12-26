// 단계 주소 (ADR-0010): 한 쪽의 재생기 하나를 시나리오와 단계까지 가리키는 주소.
//   /learn/os/cron-day-fields/?s=1&step=3#anim-1
// #anim-<k> 는 쪽 안 재생기 차례(1부터, 문서 순서), s 는 옵션 줄의 radiogroup 마다 고른 칸 번호(0부터)를 - 로 이은 것,
// step 은 진행 막대 값(상태 줄의 "단계 n" 과 같은 수). 해석과 조립만 하는 순수 함수라 자바의 값 객체 + 정적 팩터리 역할이다.

export interface StepLink {
  /** 쪽 안 재생기 차례, 1부터 */
  figure: number;
  /** radiogroup 마다 고른 칸 번호. 비면 시나리오를 건드리지 않는다 */
  choices: number[];
  /** 진행 막대 값. 없으면 null (재생기로 스크롤만) */
  step: number | null;
}

const HASH = /^#anim-([1-9]\d{0,2})$/;
const CHOICES = /^\d{1,2}(-\d{1,2}){0,3}$/;
const STEP = /^\d{1,4}$/;

/** location.search 와 location.hash 를 읽는다. 재생기를 가리키지 않으면 null */
export function parseStepLink(search: string, hash: string): StepLink | null {
  const m = HASH.exec(hash);
  if (!m) return null;
  const params = new URLSearchParams(search);
  const s = params.get("s");
  const step = params.get("step");
  return {
    figure: Number(m[1]),
    choices: s !== null && CHOICES.test(s) ? s.split("-").map(Number) : [],
    step: step !== null && STEP.test(step) ? Number(step) : null,
  };
}

/** 주소의 경로 뒤에 붙일 부분: ?s=..&step=..#anim-k (search 의 다른 값은 지운다) */
export function formatStepLink(link: StepLink): string {
  const params: string[] = [];
  if (link.choices.length > 0) params.push(`s=${link.choices.join("-")}`);
  if (link.step !== null) params.push(`step=${link.step}`);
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
