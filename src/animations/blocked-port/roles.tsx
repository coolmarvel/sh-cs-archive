"use client";

// 포트의 역할을 적은 칸. 선이 스위치에 닿는 자리에 하나씩 붙는다. "막을 포트 고르기" 부터 "RSTP" 까지 함께 쓴다.
import { Block, pillSize, type Point, type StageView, type Tone } from "@/components/stage";
import type { Role } from "../root-bridge/tree";
import { ringPlaces } from "../switch-loop/ring-art";
import type { Port, SwitchId } from "../switch-loop/ring";

/** 포트 칸의 자리. S1 에서는 양옆, S2 와 S3 에서는 위와 안쪽 옆이다. w 는 칸의 폭 */
export function portPlace(v: StageView, port: Port, w: number): Point {
  const at = ringPlaces(v);
  const [me, to] = [...port].map(Number) as [SwitchId, SwitchId];
  const { x, y } = at.sw[me];
  const aside = v.pick(61, 35) + w / 2;
  if (me === 1) return { x: x + (to === 2 ? -1 : 1) * aside, y };
  if (to === 1) return { x, y: y - v.pick(64, 40) };
  return { x: x + (me === 2 ? 1 : -1) * aside, y };
}

const TONE: Record<Role, Tone> = { root: "active", designated: "done", blocked: "danger" };

/** 포트 칸의 폭. 옆에 다른 것을 세울 때도 쓴다 */
export const roleWidth = (v: StageView, label: string) =>
  pillSize(label, v.pick(17, 12), false).w + v.pick(4, 0);
/** 역할의 이름 */
export const roleName = (ko: boolean): Record<Role, string> =>
  ko
    ? { root: "루트 포트", designated: "지정", blocked: "막힘" }
    : { root: "root port", designated: "desig.", blocked: "blocked" };

export type PortTag = { label: string; tone: Tone };

/** 포트마다 이름표 하나 */
export function PortTags({
  v,
  tags,
  fresh = [],
}: {
  v: StageView;
  tags: Partial<Record<Port, PortTag>>;
  /** 이번에 바뀐 포트: 흰 테 */
  fresh?: readonly Port[];
}) {
  return (
    <>
      {(Object.entries(tags) as [Port, PortTag][]).map(([port, { label, tone }]) => {
        const w = roleWidth(v, label);
        return (
          <Block
            key={`port-${port}`}
            {...portPlace(v, port, w)}
            w={w}
            h={v.pick(36, 24)}
            size={v.pick(17, 12)}
            label={label}
            mono={false}
            tone={tone}
            lift={fresh.includes(port)}
          />
        );
      })}
    </>
  );
}

/** 역할을 이름표로 */
export const roleTags = (ko: boolean, roles: Partial<Record<Port, Role>>) =>
  Object.fromEntries(
    Object.entries(roles).map(([port, role]) => [
      port,
      { label: roleName(ko)[role], tone: TONE[role] },
    ]),
  ) as Partial<Record<Port, PortTag>>;
