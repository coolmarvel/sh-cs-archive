"use client";

// 계획 나무: 할 일마다 상자 하나를 놓고, 줄을 건네받는 일로 선을 잇는다. "실행 계획 읽기" 묶음의 장면들이 함께 쓴다 (DB-011).
import { Block, Wire, type Point, type Tone } from "@/components/stage";

export interface PlanNode extends Point {
  id: string;
  /** 줄을 건네받는 일. 뿌리에는 없다 */
  to?: string;
  label: string;
  sub?: string;
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
  /** 위로 올라가는 줄의 색. 없으면 쉬는 선이다 */
  flow?: Tone;
  /** 처음 나타날 때 떠나는 자리 */
  from?: Point;
}

export function PlanTree({
  nodes,
  ...box
}: {
  nodes: readonly PlanNode[];
  w: number;
  h: number;
  size: number;
}) {
  const at = new Map(nodes.map((node) => [node.id, node]));
  return (
    <>
      {nodes.map(({ id, x, y, to, flow }) => {
        const up = to === undefined ? undefined : at.get(to);
        return up ? (
          <Wire
            key={`up-${id}`}
            from={{ x, y }}
            to={{ x: up.x, y: up.y }}
            tone={flow}
            active={flow !== undefined}
            arrow={flow !== undefined}
          />
        ) : null;
      })}
      {nodes.map(({ id, x, y, label, sub, tone, lift, dim, from }) => (
        <Block
          key={`node-${id}`}
          {...box}
          x={x}
          y={y}
          label={label}
          sub={sub}
          tone={tone}
          lift={lift}
          dim={dim}
          from={from}
          mono={false}
        />
      ))}
    </>
  );
}
