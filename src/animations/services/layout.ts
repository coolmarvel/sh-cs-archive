// 윈도우 서비스 장면의 배치 두 가지 (ADR-0008). 맨 위에 이번 단계의 명령이나 사건 한 줄, 가운데 서비스 표,
// 표 바로 아래에 시나리오별 덩어리(시작하기: SCM 결과, 서비스 잠금, Services 키 값. 의존 서비스와 멈춤: SCM 결과.
// 실패와 복구: 실패 횟수와 동작 표). 넓은 배치(640)는 표를 여섯 칸 한 줄로, 좁은 배치(400)는 서비스마다 두 줄
// (이름, 상태, 받는 코드 / 그 아래 검사점, 대기 힌트, 프로세스나 의존 대상)로 쓴다. 시나리오 안에서는 서비스 수가
// 그대로라 덩어리 자리가 움직이지 않고, 그림 높이는 가장 긴 시나리오에 맞춰 시나리오를 바꿔도 같다.
import type { SvcScenario } from "./frames";

export interface SvcLayout {
  w: number;
  h: number;
  topY: number;
  table: {
    x: number;
    y: number;
    cols: readonly number[];
    headH: number;
    rowH: number;
    /** 검사점, 대기 힌트, 마지막 칸을 줄 아래 작은 글자로 내리나 */
    sub: boolean;
  };
  /** 아래 덩어리 줄 간격, 키 이름 칸 폭, 동작 표의 때 칸 폭 */
  lineH: number;
  keyW: number;
  actionW: number;
}

export const MARGIN = 12;
/** 표 아래 끝에서 덩어리 첫 줄 기준선까지 */
export const PANEL_GAP = 26;
/** 시나리오마다 표의 서비스 수와 덩어리의 마지막 줄 번호(첫 줄 0) */
export const SCENARIO_ROWS: Record<SvcScenario, number> = { start: 1, dependents: 3, recovery: 1 };
export const SCENARIO_LAST_LINE: Record<SvcScenario, number> = {
  start: 5,
  dependents: 0,
  recovery: 4,
};

/** 서비스 rows 개인 표 아래 덩어리 첫 줄 기준선 */
export const panelTop = (l: Pick<SvcLayout, "table">, rows: number) =>
  l.table.y + l.table.headH + rows * l.table.rowH + PANEL_GAP;

const build = (
  w: number,
  cols: readonly number[],
  sub: boolean,
  rowH: number,
  keyW: number,
  actionW: number,
): SvcLayout => {
  const table = { x: MARGIN, y: 32, cols, headH: 20, rowH, sub };
  const lineH = 24;
  const bottom = Math.max(
    ...(Object.keys(SCENARIO_ROWS) as SvcScenario[]).map(
      (sc) => panelTop({ table }, SCENARIO_ROWS[sc]) + SCENARIO_LAST_LINE[sc] * lineH,
    ),
  );
  return { w, h: bottom + 14, topY: 20, table, lineH, keyW, actionW };
};

export const WIDE = build(640, [140, 120, 64, 72, 76, 144], false, 24, 128, 120);
export const NARROW = build(400, [150, 130, 96], true, 42, 118, 112);
