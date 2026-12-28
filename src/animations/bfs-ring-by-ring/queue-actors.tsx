// 너비 우선 탐색 장면들이 함께 쓰는 줄(큐) 그리기 (DSA-001). 왼쪽이 줄의 맨 앞이고, 새로 서는 것은 오른쪽 끝이다.
import { Block, Say, Shelf, type Point, type StageView, type Tone } from "@/components/stage";
import type { Id } from "../graph-dots-and-lines/graph";

export interface QueueItem {
  /** 같은 물건은 같은 key. 같은 점이 두 번 설 수 있는 장면에서는 key 가 다르다 */
  key: string;
  id: Id;
  sub?: string;
  tone: Tone;
  lift?: boolean;
  /** 처음 나타날 때 날아오는 자리 (그래프의 그 점) */
  from?: Point;
}

export interface QueueLook {
  /** 줄 전체의 가운데와 높이 */
  x: number;
  y: number;
  /** 자리의 수. 빈 자리는 점선으로 남긴다 */
  slots: number;
  step: number;
  w: number;
  h: number;
  /** 줄 왼쪽에 적는 말 */
  title: string;
}

export const slotAt = (q: QueueLook, i: number) => q.x + (i - (q.slots - 1) / 2) * q.step;

export function queueActors(v: StageView, q: QueueLook, items: readonly QueueItem[]) {
  return [
    <Shelf
      key="queueShelf"
      x={q.x}
      y={q.y + q.h / 2 + v.pick(11, 9)}
      w={q.slots * q.step + v.pick(18, 8)}
    />,
    <Say
      key="queueTitle"
      x={q.x}
      y={q.y - q.h / 2 - v.pick(28, 21)}
      size={v.pick(18, 13)}
      text={q.title}
      dim
    />,
    ...Array.from({ length: Math.max(0, q.slots - items.length) }, (_, k) => {
      const i = items.length + k;
      return (
        <Block
          key={`queueSlot${i}`}
          x={slotAt(q, i)}
          y={q.y}
          w={q.w}
          h={q.h}
          depth={0}
          tone="ghost"
        />
      );
    }),
    ...items.map((item, i) => (
      <Block
        key={item.key}
        x={slotAt(q, i)}
        y={q.y}
        w={q.w}
        h={q.h}
        depth={v.pick(8, 5)}
        size={v.pick(24, 17)}
        label={item.id}
        sub={item.sub}
        tone={item.tone}
        lift={item.lift ?? false}
        from={item.from}
      />
    )),
  ];
}
