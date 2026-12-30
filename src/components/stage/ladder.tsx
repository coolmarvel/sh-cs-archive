"use client";

// 사다리 그림: 나란히 선 이들이 주고받는 말을 시간 순서로 내려 그린다. 아래로 갈수록 나중이다.
// 가는 말과 오는 답이 비스듬한 선 둘이고, 떠난 때와 답이 온 때는 me 의 줄에 적는다.
//   <Ladder me="me" top={140} scale={0.5} end={540}
//     posts={[{ id: "dns", kind: "server", label: "DNS", x: 130 }, { id: "me", kind: "pc", label: "브라우저", x: 380 }, ...]}
//     trips={[{ id: "ask", to: "web", from: 280, until: 440, work: { ms: 60, label: "앱 60 ms" }, label: "요청", tone: "active", now: true }]} />
import type { ReactNode } from "react";
import { Block, Say, Wire } from "./actors";
import { Device, type DeviceKind } from "./devices";
import type { Tone } from "./tone";
import { WIDE_VIEW, type StageView } from "./view";

export interface Post {
  id: string;
  kind: DeviceKind;
  label: string;
  x: number;
  /** 줄을 여기까지만 내린다. 없으면 end 까지 */
  until?: number;
}

/** 묻고 답을 받기까지의 왕복 한 번 */
export interface Trip {
  /** 단계가 바뀌어도 같은 이름 */
  id: string;
  /** 묻는 상대 */
  to: string;
  /** 떠난 때와 답이 온 때 (ms) */
  from: number;
  until: number;
  /** 상대가 답을 만드는 시간. 가는 말과 오는 답 사이에 놓인다 */
  work?: { ms: number; label: string };
  label: string;
  tone: Tone;
  /** 지금 오가는 말. 색이 켜지고, 답은 말이 닿은 다음에 떠난다 */
  now?: boolean;
}

export function Ladder(
  {
    me,
    posts,
    trips,
    top,
    scale,
    start = 0,
    end,
    review = false,
  }: {
    /** 묻는 쪽 */
    me: string;
    posts: readonly Post[];
    trips: readonly Trip[];
    /** 줄이 시작하는 높이와 1 ms 의 길이 */
    top: number;
    scale: number;
    /** 줄의 처음과 끝의 시각 */
    start?: number;
    end: number;
    /** 다 끝난 뒤에 되짚어 본다: 이름을 흐리지 않고, 상대가 일한 시간에 흰 테를 두른다 */
    review?: boolean;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const text = v.pick(17, 12);
  const size = v.pick(56, 36);
  const xOf = (id: string) => posts.find((post) => post.id === id)!.x;
  const y = (ms: number) => top + (ms - start) * scale;
  const home = xOf(me);

  return (
    <>
      {posts.map(({ id, x, until = end }) => (
        <Wire key={`post-${id}`} from={{ x, y: top }} to={{ x, y: y(until) }} free dim />
      ))}
      {start ? (
        <Say
          key="start"
          x={home - v.pick(12, 7)}
          y={top}
          text={`${start} ms`}
          size={text}
          anchor="end"
          mono
        />
      ) : null}
      {trips.map(({ id, to, from, until, work, label, tone, now }) => {
        const far = xOf(to);
        const side = Math.sign(far - home);
        const busy = work?.ms ?? 0;
        const there = from + (until - from - busy) / 2;
        const line = { tone, active: now, arrow: true, free: true } as const;
        return [
          <Wire
            key={`${id}-go`}
            from={{ x: home, y: y(from) }}
            to={{ x: far, y: y(there) }}
            {...line}
          />,
          <Wire
            key={`${id}-back`}
            from={{ x: far, y: y(there + busy) }}
            to={{ x: home, y: y(until) }}
            after={now ? (busy ? 2 : 1) : 0}
            {...line}
          />,
          <Say
            key={`${id}-label`}
            x={home + side * v.pick(30, 9)}
            y={y((from + until) / 2)}
            text={label}
            size={text}
            anchor={side > 0 ? "start" : "end"}
            dim={!now && !review}
          />,
          // 왼쪽으로 가는 선과 겹치지 않게, 그쪽의 시각은 한 줄 내려 적는다
          <Say
            key={`${id}-until`}
            x={home - v.pick(12, 7)}
            y={y(until) + (side < 0 ? v.pick(13, 10) : 0)}
            text={`${until} ms`}
            size={text}
            anchor="end"
            tone={now ? "focus" : undefined}
            mono
          />,
          work ? (
            <Block
              key={`${id}-work`}
              x={far}
              y={y(there + busy / 2)}
              w={v.pick(16, 12)}
              h={busy * scale}
              tone="focus"
              lift={review}
              after={now ? 1 : 0}
            />
          ) : null,
          work ? (
            <Say
              key={`${id}-work-label`}
              x={far - side * v.pick(18, 12)}
              y={y(there + busy / 2)}
              text={work.label}
              size={text}
              anchor={side > 0 ? "end" : "start"}
              tone="focus"
              after={now ? 1 : 0}
            />
          ) : null,
        ];
      })}
      {posts.map(({ id, kind, label, x }) => (
        <Device
          key={id}
          kind={kind}
          x={x}
          y={top - v.pick(84, 60)}
          size={size}
          label={label}
          labelSize={v.pick(18, 12.5)}
        />
      ))}
    </>
  );
}
