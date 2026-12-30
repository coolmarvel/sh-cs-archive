"use client";

// 조각으로 자른 URL 한 줄. 넓은 화면은 한 줄, 좁은 화면은 두 줄로 놓는다. 조각의 이름은 위(또는 아래)에 적는다.
import { Block, Say, lay, type Point, type StageView, type Tone } from "@/components/stage";
import { textUnits } from "@/components/stage/view";
import { PARTS, type Part, type Pieces } from "./parts";

export const partName = (ko: boolean): Record<Part, string> =>
  ko
    ? {
        scheme: "스킴",
        host: "호스트",
        port: "포트",
        path: "경로",
        query: "쿼리",
        fragment: "프래그먼트",
      }
    : {
        scheme: "scheme",
        host: "host",
        port: "port",
        path: "path",
        query: "query",
        fragment: "fragment",
      };

/** 하는 일이 같은 조각은 같은 색: 어디로 갈지, 무엇을 달라고 할지, 받은 뒤 어디를 볼지 */
export const PART_TONE: Record<Part, Tone> = {
  scheme: "teal",
  host: "teal",
  port: "teal",
  path: "violet",
  query: "violet",
  fragment: "focus",
};

interface RowProps {
  v: StageView;
  ko: boolean;
  /** 폭을 잡을 글자. 조각이 채워지며 자리가 밀리지 않게 다 채운 URL 을 넘긴다 */
  room: Pieces;
  /** 첫 줄의 가운데 높이 */
  top: number;
  /** 글자가 큰 줄 */
  large?: boolean;
}

/** 조각마다의 자리와 폭. 비어 있는 조각도 이름만큼 자리를 잡는다 */
export function urlPlaces({ v, ko, room, top, large = false }: RowProps) {
  const size = large ? v.pick(27, 16) : v.pick(20, 13);
  const name = large ? v.pick(19, 13) : v.pick(16, 12);
  const h = size * 1.5 + v.pick(16, 8);
  const gap = v.pick(8, 5);
  const names = partName(ko);
  const width = (part: Part) =>
    Math.max(
      textUnits(room[part], true) * size + v.pick(20, 13),
      textUnits(names[part]) * name + v.pick(6, 4),
    );
  const rows = v.pick([[...PARTS]], [PARTS.slice(0, 3), PARTS.slice(3)]) as Part[][];
  const at = {} as Record<Part, Point & { w: number }>;
  rows.forEach((row, r) => {
    lay(v.cx, row.map(width), gap).forEach((spot, i) => {
      at[row[i]] = { ...spot, y: top + r * (large ? 76 : 64) };
    });
  });
  return { at, h, size, name, names, off: h / 2 + name * 0.62 + v.pick(8, 4) };
}

export function UrlRow({
  pieces,
  told = [],
  lit = [],
  tones = {},
  under = false,
  ...row
}: RowProps & {
  pieces: Pieces;
  /** 뜻을 이미 말한 조각: 제 색을 켠다 */
  told?: readonly Part[];
  lit?: readonly Part[];
  /** 색을 따로 정할 조각 */
  tones?: Partial<Record<Part, Tone>>;
  /** 이름을 조각 아래에 적는다 */
  under?: boolean;
}) {
  const { at, h, size, name, names, off } = urlPlaces(row);
  const toneOf = (part: Part): Tone =>
    !pieces[part]
      ? "ghost"
      : (tones[part] ??
        (told.includes(part) ? PART_TONE[part] : lit.includes(part) ? "active" : "idle"));
  return (
    <>
      {PARTS.map((part) => (
        <Say
          key={`name-${part}`}
          x={at[part].x}
          y={at[part].y + (under ? off : -off)}
          text={names[part]}
          size={name}
        />
      ))}
      {PARTS.map((part) => (
        <Block
          key={`part-${part}`}
          {...at[part]}
          h={h}
          size={size}
          label={pieces[part] || undefined}
          tone={toneOf(part)}
          lift={lit.includes(part)}
        />
      ))}
    </>
  );
}
