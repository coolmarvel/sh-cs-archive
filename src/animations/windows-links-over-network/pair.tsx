// 구역 둘을 나란히 놓고 그 안에 상자를 둘씩 둔다: 위에 명령, 가운데 두 구역, 아래에 결과.
// 네트워크 너머와 지우기가 함께 쓰고, 베끼기는 명령 막대와 결과만 가져다 쓴다.
import { Block, Pill, Zone, type StageView, type Tone } from "@/components/stage";

/** 선과 상자 사이의 틈 */
const AIR = 5;

export function pair(v: StageView) {
  const box = v.pick({ w: 308, h: 84 }, { w: 150, h: 64 });
  const zone = v.pick({ y: 286, w: 364, h: 300 }, { y: 216, w: 180, h: 286 });
  const left = v.pick(222, 102);
  const right = v.pick(738, 298);
  const top = v.pick(228, 148);
  const low = v.pick(368, 300);
  return {
    zone,
    left,
    right,
    /** 왼쪽 위, 왼쪽 아래, 오른쪽 위, 오른쪽 아래의 상자 */
    a: { x: left, y: top, ...box },
    b: { x: left, y: low, ...box },
    c: { x: right, y: top, ...box },
    d: { x: right, y: low, ...box },
    /** 두 구역 사이를 건너는 선의 끝: 왼쪽 상자의 오른쪽, 오른쪽 구역의 테, 오른쪽 상자의 왼쪽 */
    out: left + box.w / 2 + AIR,
    edge: right - zone.w / 2 - AIR,
    in: right - box.w / 2 - AIR,
    /** 위아래 상자를 잇는 선의 끝 */
    under: top + box.h / 2 + AIR,
    over: low - box.h / 2 - AIR,
    size: v.pick(20, 13),
  };
}

/** 맨 위의 명령 한 줄. 명령이 아니라 사람이 하는 일이면(plain) 보통 글자로 적는다 */
export const pairBar = (label: string, v: StageView, plain = false) => (
  <Block
    key="bar"
    x={v.cx}
    y={v.pick(76, 36)}
    w={v.pick(640, 376)}
    h={v.pick(52, 38)}
    size={v.pick(20, 13.5)}
    mono={!plain}
    label={label}
    tone="dark"
  />
);

export function pairFrame(s: { bar: string; left: string; right: string }, v: StageView) {
  const p = pair(v);
  const size = v.pick(18, 12.5);
  return (
    <>
      {pairBar(s.bar, v)}
      <Zone key="left" x={p.left} {...p.zone} size={size} label={s.left} />
      <Zone key="right" x={p.right} {...p.zone} size={size} label={s.right} />
    </>
  );
}

/** 맨 아래의 결과 한 줄 */
export const pairNote = (
  note: { text: string; tone: Tone } | null,
  v: StageView,
  y = v.pick(482, 404),
) =>
  note ? (
    <Pill
      key={note.text}
      x={v.cx}
      y={y}
      size={v.pick(19, 13)}
      mono={false}
      text={note.text}
      tone={note.tone}
    />
  ) : null;
