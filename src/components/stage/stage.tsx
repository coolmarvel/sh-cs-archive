"use client";

// 장면의 바탕 (ADR-0015). 모든 레슨이 같은 크기의 캔버스 둘(넓은 960x540, 좁은 400x460)에 그린다.
// 쓰는 법:
//   <Stage label="...">{(v) => <Block key="a" x={v.cx} y={v.cy} w={80} h={80} label="A" />}</Stage>
// 재생기 폭이 600px 미만이면 좁은 쪽만 보인다 (globals.css 의 stage-only-*).
import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useId,
  type ReactElement,
  type ReactNode,
} from "react";
import { AnimatePresence } from "motion/react";
import { NARROW_VIEW, WIDE_VIEW, type StageView } from "./view";

interface Canvas {
  view: StageView;
  /** 이 캔버스의 그러데이션 주소. 쪽에 SVG 가 여럿이라 이름을 캔버스마다 다르게 한다 */
  paint: (name: "gloss" | "shade" | "cone") => string;
}

const CanvasContext = createContext<Canvas | null>(null);

export function useCanvas(): Canvas {
  const canvas = useContext(CanvasContext);
  if (!canvas) throw new Error("장면 부품은 <Stage> 안에서만 쓴다");
  return canvas;
}

/**
 * 조각(<>...</>)을 풀어 물건을 한 줄로 편다. AnimatePresence 는 바로 아래 자식만 지켜보므로, 펴지 않으면
 * 사라지는 물건이 흐려지지 않고 툭 없어진다. key 는 조각 안 자리로 이어 붙여 단계가 바뀌어도 같다.
 */
export function flattenActors(node: ReactNode, prefix = ""): ReactElement[] {
  return Children.toArray(node).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    const key = prefix + String(child.key);
    if (child.type === Fragment) return flattenActors(child.props.children, key);
    return [<Fragment key={key}>{child}</Fragment>];
  });
}

function StageCanvas({
  view,
  label,
  children,
}: {
  view: StageView;
  label: string;
  children: ReactNode;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const paint: Canvas["paint"] = (name) => `url(#${uid}${name})`;
  return (
    <svg
      className={`stage-svg stage-canvas ${view.narrow ? "stage-svg--narrow stage-only-narrow" : "stage-only-wide"}`}
      viewBox={`0 0 ${view.w} ${view.h}`}
      role="img"
      aria-label={label}
    >
      <defs>
        {/* 앞면: 위는 밝고 아래는 어둡다 (빛은 왼쪽 위 하나) */}
        <linearGradient id={`${uid}gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.68" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.26" />
        </linearGradient>
        <radialGradient id={`${uid}shade`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}cone`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <CanvasContext.Provider value={{ view, paint }}>
        <AnimatePresence initial={false}>{flattenActors(children)}</AnimatePresence>
      </CanvasContext.Provider>
    </svg>
  );
}

export function Stage({
  label,
  children,
}: {
  /** 이 단계를 말로 옮긴 글. 읽기 프로그램과 e2e 가 읽는다 */
  label: string;
  /** 캔버스마다 한 번씩 불린다. 물건마다 바뀌지 않는 key 를 준다 */
  children: (view: StageView) => ReactNode;
}) {
  return (
    <>
      <StageCanvas view={WIDE_VIEW} label={label}>
        {children(WIDE_VIEW)}
      </StageCanvas>
      <StageCanvas view={NARROW_VIEW} label={label}>
        {children(NARROW_VIEW)}
      </StageCanvas>
    </>
  );
}
