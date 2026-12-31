"use client";

// 장면의 바탕 (ADR-0015, 0022). 모든 레슨이 같은 크기의 캔버스 둘(넓은 960x540, 좁은 400x460) 가운데 하나에 그린다.
//   <Stage step={state} label="...">{(v) => <Block key="a" x={v.cx} y={v.cy} w={80} h={80} label="A" />}</Stage>
//
// 무대는 물건을 그리기 전에 한 번 훑는다. 장면이 적은 것은 "무엇을 어디에" 뿐이고, 아래는 무대가 셈한다:
//   1. flatten  조각과 장면 안에서 만든 부품을 풀어 물건을 한 줄로 편다
//   2. arrange  선은 물건에 닿게 자르거나 잇고, 비스듬한 선은 굽히고, 같은 줄의 장비는 이름의 높이를 맞춘다
//   3. useCast  앞 단계와 견주어 나타나는 것과 사라지는 것을 표시한다
import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import {
  Block,
  Cross,
  Gauge,
  Pill,
  Pointer,
  Say,
  Shelf,
  Wire,
  Zone,
  blockBody,
  names,
  pillBody,
  sayBox,
  shelfBody,
  type Body,
  type SayProps,
} from "./actors";
import { Card, cardBody } from "./boards";
import { CanvasContext, useCast, useSwaps, type Actor } from "./canvas";
import { Device, deviceBody, deviceFoot, type DeviceProps } from "./devices";
import {
  around,
  crosses,
  follow,
  gapOf,
  inside,
  snap,
  straight,
  sway,
  trackOf,
  trim,
  type Ground,
  type Rect,
  type Solid,
} from "./geometry";
import type { Tone } from "./tone";
import { NARROW_VIEW, WIDE_VIEW, type Point, type StageView } from "./view";

/** 무대에 서는 물건과, 저마다 차지하는 자리. 여기 없는 부품은 그 자리에서 불러 푼다 */
const BODIES = new Map<unknown, ((props: never, view: StageView) => Body[]) | null>([
  [Block, blockBody],
  [Card, cardBody],
  [Shelf, shelfBody],
  [Device, deviceBody],
  [Pill, pillBody],
  [Pointer, null],
  [Wire, null],
  [Zone, null],
  [Say, null],
  [Cross, null],
  [Gauge, null],
]);

/**
 * 물건을 한 줄로 편다. key 는 조각과 부품 안의 자리로 이어 붙여 단계가 바뀌어도 같다. name 은 그 가운데 장면이 붙인 것만
 * 모은 이름이라, 물건이 다른 목록으로 옮겨 가도 같다.
 * 장면 안에서 만든 부품은 함수로 부르므로 훅을 쓸 수 없다(scene-keys.test.tsx 가 지킨다).
 */
export function flatten(node: ReactNode, view: StageView, prefix = "", path = ""): Actor[] {
  return Children.toArray(node).flatMap((child): Actor[] => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    // React 가 붙인 key: 몇 번째 자리인지 다음에, 장면이 붙인 key 가 $ 뒤에 온다
    const own = String(child.key);
    const key = prefix + own;
    const given = own.includes("$") ? own.slice(own.indexOf("$")) : "";
    const name = path + given;
    const { type, props } = child;
    if (BODIES.has(type)) return [given ? { key, el: child, name } : { key, el: child }];
    if (type === Fragment) return flatten(props.children, view, key, name);
    if (typeof type === "function") {
      const part = type as (props: unknown, view: StageView) => ReactNode;
      return flatten(part(props, view), view, key, name);
    }
    throw new Error(`장면은 장면 도구의 물건만 놓는다: <${String(type)}>`);
  });
}

export const solidsOf = (actors: readonly Actor[], view: StageView): Solid[] =>
  actors.flatMap(({ el }, order) => {
    const body = BODIES.get(el.type) as
      ((props: unknown, view: StageView) => Body[]) | null | undefined;
    return (body?.(el.props, view) ?? []).map((b) => ({ ...b, order }));
  });

/** 같은 높이에 선 장비들의 가장 낮은 발. 이름을 여기에 맞추면 한 줄로 선다 */
function footings(actors: readonly Actor[]) {
  const rows = new Map<number, number>();
  for (const { el } of actors) {
    if (el.type !== Device) continue;
    const props = el.props as DeviceProps;
    if (props.label || props.sub)
      rows.set(props.y, Math.max(rows.get(props.y) ?? 0, deviceFoot(props)));
  }
  return rows;
}

/** 물건끼리 닿는 자리를 셈해 장비에는 foot 를, 선에는 route 와 curve 를 붙이고, 선을 따라가는 상자의 길을 굽힌다 */
export function arrange(actors: readonly Actor[], view: StageView): Actor[] {
  const feet = footings(actors);
  const placed = actors.map((actor) =>
    actor.el.type === Device
      ? { ...actor, el: extend(actor.el, { foot: feet.get((actor.el.props as DeviceProps).y) }) }
      : actor,
  );
  const ground: Ground = {
    solids: solidsOf(placed, view),
    frames: actors.filter(({ el }) => el.type === Zone).map(({ el }) => el.props as Rect),
    words: actors.filter(({ el }) => el.type === Say).map(({ el }) => sayBox(el.props as SayProps)),
  };
  const tracks: Point[][] = [];
  const laid: { ends: Point[]; path: readonly Point[] }[] = [];
  /** 먼저 그린 선이나 물건을 넘어가나. 구역 안에서는 띄우지 않는다: 띄운 자리에 무대색이 드러난다 */
  const leaps = (ends: Point[], path: readonly Point[], order: number) => {
    const before = [
      ...laid
        .filter((w) => !w.ends.some((p) => ends.some((q) => gapOf(p, q) < 2)))
        .map((w) => w.path),
      ...ground.solids.filter((s) => s.order < order).map(around),
    ];
    laid.push({ ends, path });
    return (
      before.some((other) => crosses(path, other)) &&
      !ground.frames?.some((f) => path.some((p) => inside(p, { ...f, order })))
    );
  };
  const wired = placed.map((actor, order) => {
    if (actor.el.type !== Wire) return actor;
    const props = actor.el.props as ComponentProps<typeof Wire>;
    const { from, to, bend, arrow } = props;
    const asked = [from, ...(bend ?? []), to];
    if (props.free) {
      const curve = bend?.length ? undefined : straight(from, to);
      return { ...actor, el: extend(actor.el, { curve, over: leaps([from, to], asked, order) }) };
    }
    const route = trim(asked, order, ground, Boolean(arrow));
    const swayed =
      bend?.length || props.straight ? null : sway(from, to, order, ground, Boolean(arrow));
    const track = swayed && trackOf(from, to, swayed);
    if (track) tracks.push(track);
    const curve = bend?.length ? undefined : (swayed ?? straight(route[0], route[1]));
    const over = leaps([from, to], track ? track.slice(1, -1) : route, order);
    return { ...actor, el: extend(actor.el, { route, curve, over }) };
  });
  if (tracks.length === 0) return wired;
  return wired.map((actor) => {
    const { via, x, y } = actor.el.props as { via?: readonly Point[]; x: number; y: number };
    if (via) return { ...actor, el: extend(actor.el, { track: follow(via, tracks) }) };
    // 선 위에 놓은 가위표와 알약은 굽은 선을 따라 옮긴다
    if (actor.el.type !== Cross && actor.el.type !== Pill) return actor;
    return { ...actor, el: extend(actor.el, snap({ x, y }, tracks) ?? {}) };
  });
}

const extend = (el: ReactElement, props: object) => cloneElement(el, props);

interface Spot {
  x: number;
  y: number;
  tone?: Tone;
  after?: number;
  via?: readonly Point[];
}

/** 다른 목록에서 옮겨 온 물건은 앞 단계의 자리와 색에서 떠난다. 지나갈 자리(via)가 적혀 있으면 그 길로 간다 */
function carry(was: ReactElement, now: ReactElement) {
  const old = was.props as Spot;
  const { x, y, tone, after = 0, via } = now.props as Spot;
  const recolor = old.tone && old.tone !== tone && `st-recolor t-${old.tone}`;
  if (via) return { className: names(recolor) };
  return {
    className: names("st-slide", recolor),
    style: {
      "--fx": `${old.x - x}px`,
      "--fy": `${old.y - y}px`,
      "--after": after,
    } as CSSProperties,
  };
}

function StageCanvas({
  view,
  step,
  label,
  children,
  ref,
}: {
  view: StageView;
  step: unknown;
  label: string;
  children: ReactNode;
  ref: Ref<SVGSVGElement>;
}) {
  // useCast 는 그리다가 상태를 고쳐 이 부품을 한 번 더 부른다. 자리 셈은 단계마다 한 번이면 된다
  const actors = useMemo(() => arrange(flatten(children, view), view), [children, view]);
  const cast = useCast(actors, step);
  const turn = useSwaps(step);
  return (
    <svg
      ref={ref}
      className={`stage-svg stage-canvas ${view.narrow ? "stage-svg--narrow stage-only-narrow" : "stage-only-wide"}`}
      viewBox={`0 0 ${view.w} ${view.h}`}
      role="img"
      aria-label={label}
    >
      <CanvasContext.Provider value={{ view, step, turn }}>
        {cast.map(({ key, el, phase, was }) =>
          was ? (
            <g key={key} {...carry(was, el)}>
              {el.type === Block ? extend(el, { was: was.props }) : el}
            </g>
          ) : (
            <g key={key}>{phase ? extend(el, { phase }) : el}</g>
          ),
        )}
      </CanvasContext.Provider>
    </svg>
  );
}

/** 재생기 폭이 이 값까지면 좁은 캔버스 (globals.css 의 컨테이너 쿼리와 같은 값) */
const NARROW_MAX = 599;

export function Stage({
  scenario = 0,
  step,
  label,
  children,
}: {
  /** 이 값이 바뀌면 앞 그림에서 이어 움직이지 않고 새로 그린다 */
  scenario?: number | string;
  /** 지금 단계의 상태. 단계가 바뀌면 다른 객체여야 한다 */
  step: unknown;
  /** 이 단계를 말로 옮긴 글. 읽기 프로그램과 e2e 가 읽는다 */
  label: string;
  /** 물건마다 바뀌지 않는 key 를 준다 */
  children: (view: StageView) => ReactNode;
}) {
  const canvas = useRef<SVGSVGElement>(null);
  // 정적 HTML 에는 화면 폭을 모르니 둘 다 그려 CSS 로 하나를 숨기고, 브라우저에서 폭을 안 다음에는 하나만 그린다
  const [narrow, setNarrow] = useState<boolean | null>(null);
  useEffect(() => {
    const box = canvas.current?.parentElement;
    if (!box) return;
    const watch = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width <= NARROW_MAX));
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  return [WIDE_VIEW, NARROW_VIEW].map((view) =>
    narrow === null || narrow === view.narrow ? (
      <StageCanvas key={`${scenario} ${view.w}`} ref={canvas} view={view} step={step} label={label}>
        {children(view)}
      </StageCanvas>
    ) : null,
  );
}
