// GROUP BY 장면의 표 칸과 머리글. 옛 조인 장면에 있던 것을 그 장면을 빼면서 옮겼다(v1.61.0). 색은 globals.css 의 stage-join-*.
import { HEAD_H } from "./layout";

const show = (v: number | string | null) => (v === null ? "NULL" : String(v));

/** 표 한 칸: 칸 사각형 바로 뒤에 글자 (e2e 상자 검사가 앞 형제 사각형을 본다) */
export function Cell({
  x,
  y,
  w,
  h,
  value,
  cls = "",
  valueCls = "",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  value: number | string | null;
  cls?: string;
  /** 글자 class 덧붙임 (예: 걸러진 행은 흐리게) */
  valueCls?: string;
}) {
  return (
    <>
      <rect className={`stage-join-cell${cls}`} x={x} y={y} width={w} height={h} />
      <text
        className={`stage-join-value${value === null ? " stage-join-value--null" : valueCls}`}
        x={x + w / 2}
        y={y + h / 2 + 4}
      >
        {show(value)}
      </text>
    </>
  );
}

export function Head({
  x,
  y,
  cols,
  labels,
}: {
  x: number;
  y: number;
  cols: readonly number[];
  labels: string[];
}) {
  // 열마다 왼쪽 x: 앞 열 폭의 합
  const lefts = cols.map((_, k) => x + cols.slice(0, k).reduce((a, b) => a + b, 0));
  return (
    <>
      {cols.map((w, k) => (
        <g key={k}>
          <rect className="stage-join-head" x={lefts[k]} y={y} width={w} height={HEAD_H} />
          <text className="stage-join-head-label" x={lefts[k] + w / 2} y={y + 14}>
            {labels[k]}
          </text>
        </g>
      ))}
    </>
  );
}
