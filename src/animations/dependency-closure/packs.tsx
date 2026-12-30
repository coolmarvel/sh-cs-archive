// 패키지와 그 사이의 의존 선. 따라가며 모으기(dependency-closure)와 지우기(remove-purge-autoremove)가 함께 쓴다.
import { Block, Wire, type StageView, type Tone } from "@/components/stage";
import { NEEDS, type Name } from "./frames";

export interface PackNode {
  name: Name;
  x: number;
  y: number;
  sub?: string;
  tone: Tone;
  lift?: boolean;
  dim?: boolean;
}

/** 이름표에 적힌 선을 먼저 긋고 그 위에 패키지를 놓는다. edge 가 null 이면 그 선은 긋지 않는다 */
export function packs(
  v: StageView,
  nodes: readonly PackNode[],
  edge: (from: Name, to: Name) => { tone?: Tone; active?: boolean; dim?: boolean } | null,
) {
  const at = new Map(nodes.map((node) => [node.name, node]));
  return (
    <>
      {nodes.flatMap(({ name }) =>
        NEEDS[name].map((to) => {
          const end = at.get(to);
          const look = end ? edge(name, to) : null;
          return end && look ? (
            <Wire
              key={`needs-${name}-${to}`}
              from={at.get(name)!}
              to={end}
              straight
              arrow
              {...look}
            />
          ) : null;
        }),
      )}
      {nodes.map(({ name, ...look }) => (
        <Block
          key={`pack-${name}`}
          w={v.pick(160, 116)}
          h={v.pick(72, 50)}
          size={v.pick(22, 14)}
          label={name}
          {...look}
        />
      ))}
    </>
  );
}
