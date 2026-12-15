// 16px 단색 아이콘 (DESIGN.md 7절: 아이콘이 적은 웹 화면은 currentColor 단색 허용).
// 면은 정수 좌표에 맞춰 흐려지지 않게 그린다.
const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "currentColor",
  shapeRendering: "crispEdges" as const,
  "aria-hidden": true,
};

export function IconFirst() {
  return (
    <svg {...base}>
      <path d="M3 3h2v10H3z" />
      <path d="M13 3v10L6 8z" shapeRendering="geometricPrecision" />
    </svg>
  );
}

export function IconPrev() {
  return (
    <svg {...base}>
      <path d="M11 3v10L5 8z" shapeRendering="geometricPrecision" />
    </svg>
  );
}

export function IconNext() {
  return (
    <svg {...base}>
      <path d="M5 3v10l6-5z" shapeRendering="geometricPrecision" />
    </svg>
  );
}

export function IconPlay() {
  return (
    <svg {...base}>
      <path d="M4 2v12l9-6z" shapeRendering="geometricPrecision" />
    </svg>
  );
}

export function IconPause() {
  return (
    <svg {...base}>
      <path d="M4 3h3v10H4zM9 3h3v10H9z" />
    </svg>
  );
}

export function IconLink() {
  return (
    <svg
      {...base}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      shapeRendering="geometricPrecision"
    >
      <path d="M6.5 9.5l3-3" />
      <path d="M7.5 4.5l1-1a2.83 2.83 0 0 1 4 4l-1 1" />
      <path d="M8.5 11.5l-1 1a2.83 2.83 0 0 1-4-4l1-1" />
    </svg>
  );
}
