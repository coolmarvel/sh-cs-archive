"use client";

// 연결 리스트: 다음 자리를 적어 둔 노드 (DSA-010). 노드 위의 수는 그 노드의 주소, 안의 작은 글자는 적힌 다음 주소다.
// 흩어 놓은 것은 실제로도 붙어 있지 않을 수 있다는 뜻이다. 선은 적힌 주소가 가리키는 곳이다.
import { Block, Pill, Say, ScenePlayer, Wire, spread, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  BOTH,
  HEAD,
  NODES,
  describe,
  scenarios,
  type LinkedState,
  type OneWayState,
  type TwoWayState,
} from "./frames";

function drawOne(s: OneWayState, v: StageView, ko: boolean) {
  const box = { w: v.pick(172, 138), h: v.pick(92, 64) };
  const spots = v.pick(
    [
      { x: 214, y: 268 },
      { x: 404, y: 414 },
      { x: 594, y: 268 },
      { x: 784, y: 414 },
    ],
    [
      { x: 110, y: 160 },
      { x: 280, y: 232 },
      { x: 110, y: 312 },
      { x: 280, y: 388 },
    ],
  );
  const head = { x: v.pick(214, 110), y: v.pick(96, 52), w: v.pick(230, 176), h: v.pick(64, 48) };
  const steps = (n: number) => (ko ? `${n}걸음` : `${n} ${n === 1 ? "step" : "steps"}`);
  return (
    <>
      <Block
        key="head"
        {...head}
        size={v.pick(22, 16)}
        mono={false}
        label={ko ? `맨 앞 ${HEAD}` : `first ${HEAD}`}
        tone={s.head ? "focus" : "dark"}
        lift={s.head}
      />
      <Wire
        key="start"
        from={{ x: head.x, y: head.y + head.h / 2 + 8 }}
        to={{ x: spots[0].x, y: spots[0].y - box.h / 2 - v.pick(48, 32) }}
        tone={s.head || s.hops === 0 ? "active" : "idle"}
        active={s.head || s.hops === 0}
        arrow
      />
      {NODES.slice(0, -1).map((n, i) => {
        const a = spots[i];
        const b = spots[i + 1];
        const down = b.y > a.y;
        const right = b.x > a.x;
        return (
          <Wire
            key={`next${n.at}`}
            from={v.pick(
              { x: a.x + box.w / 2 - 24, y: a.y + (down ? box.h / 2 + 8 : -box.h / 2 - 28) },
              { x: a.x + (right ? 1 : -1) * 30, y: a.y + box.h / 2 + 6 },
            )}
            to={v.pick(
              {
                x: b.x - box.w / 2 + (down ? 46 : 40),
                y: b.y + (down ? -box.h / 2 - 46 : box.h / 2 + 10),
              },
              { x: b.x + (right ? -1 : 1) * (box.w / 2 + 12), y: b.y - 8 },
            )}
            tone={s.hops === i + 1 ? "active" : "idle"}
            active={s.hops === i + 1}
            arrow
          />
        );
      })}
      {NODES.map((n, i) => {
        const here = s.hops === i;
        const passed = s.hops !== null && i < s.hops;
        return (
          <Block
            key={n.at}
            {...spots[i]}
            {...box}
            size={v.pick(30, 20)}
            label={String(n.value)}
            sub={
              n.next === null
                ? ko
                  ? "다음 없음"
                  : "next: none"
                : ko
                  ? `다음 ${n.next}`
                  : `next ${n.next}`
            }
            tone={here ? "active" : passed ? "done" : "idle"}
            lift={here}
          />
        );
      })}
      {NODES.map((n, i) => (
        <Say
          key={`at${n.at}`}
          x={spots[i].x}
          y={spots[i].y - box.h / 2 - v.pick(28, 19)}
          size={v.pick(18, 13)}
          mono
          text={String(n.at)}
          dim
        />
      ))}
      <Pill
        key="hops"
        x={v.pick(784, 302)}
        y={v.pick(96, 52)}
        text={s.hops === null ? (ko ? "출발 전" : "not started") : steps(s.hops)}
        size={v.pick(22, 15)}
        tone={s.hops === null ? "idle" : "focus"}
      />
    </>
  );
}

function drawTwo(s: TwoWayState, v: StageView, ko: boolean) {
  const n = BOTH.length;
  const box = { w: v.pick(108, 148), h: v.pick(92, 42) };
  const spot = (i: number) =>
    v.pick({ x: spread(480, n, 172, i), y: 290 }, { x: 158, y: spread(238, n, 78, i) });
  const end = (label: string, i: number) => {
    const p = spot(i);
    return (
      <Block
        key={label}
        x={v.pick(p.x, 330)}
        y={v.pick(124, p.y)}
        w={v.pick(132, 92)}
        h={v.pick(58, 40)}
        size={v.pick(20, 15)}
        mono={false}
        label={label}
        tone={s.at === i && s.hops === 0 && s.want !== null ? "focus" : "dark"}
      />
    );
  };
  const near = v.pick(14, 9);
  return (
    <>
      {end(ko ? "맨 앞" : "first", 0)}
      {end(ko ? "맨 뒤" : "last", n - 1)}
      {[0, n - 1].map((i) => {
        const p = spot(i);
        return (
          <Wire
            key={`end${i}`}
            from={v.pick({ x: p.x, y: 160 }, { x: 278, y: p.y })}
            to={v.pick({ x: p.x, y: p.y - box.h / 2 - 18 }, { x: p.x + box.w / 2 + 14, y: p.y })}
            tone={s.at === i && s.hops === 0 && s.want !== null ? "active" : "idle"}
            arrow
          />
        );
      })}
      {BOTH.slice(0, -1).flatMap((_, i) => {
        const a = spot(i);
        const b = spot(i + 1);
        // 위(좁은 화면은 왼쪽) 선이 다음, 아래(오른쪽) 선이 앞
        const walked = s.at !== null && i >= s.at && i < n - 1 && s.hops > 0 && i >= n - 1 - s.hops;
        return [
          <Wire
            key={`n${i}`}
            from={v.pick(
              { x: a.x + box.w / 2 + 12, y: a.y - near },
              { x: a.x - 26, y: a.y + box.h / 2 + 5 },
            )}
            to={v.pick(
              { x: b.x - box.w / 2 - 6, y: b.y - near },
              { x: b.x - 26, y: b.y - box.h / 2 - 9 },
            )}
            tone="idle"
            arrow
          />,
          <Wire
            key={`p${i}`}
            from={v.pick(
              { x: b.x - box.w / 2 - 6, y: b.y + near },
              { x: b.x + 26, y: b.y - box.h / 2 - 9 },
            )}
            to={v.pick(
              { x: a.x + box.w / 2 + 12, y: a.y + near },
              { x: a.x + 26, y: a.y + box.h / 2 + 5 },
            )}
            tone={walked ? "active" : "idle"}
            active={walked}
            arrow
          />,
        ];
      })}
      {BOTH.map((value, i) => {
        const here = s.at === i;
        const passed = s.at !== null && i > s.at;
        return (
          <Block
            key={`node${i}`}
            {...spot(i)}
            {...box}
            size={v.pick(28, 18)}
            label={String(value)}
            tone={here ? "active" : passed ? "done" : "idle"}
            lift={here}
          />
        );
      })}
      {BOTH.map((_, i) => {
        const p = spot(i);
        return (
          <Say
            key={`no${i}`}
            x={v.pick(p.x, 54)}
            y={v.pick(p.y + 76, p.y)}
            size={v.pick(20, 15)}
            text={ko ? `${i}번` : `no. ${i}`}
            tone={s.want === i ? "focus" : undefined}
            dim={s.want !== i}
          />
        );
      })}
      <Pill
        key="hops"
        x={v.pick(480, 330)}
        y={v.pick(438, 238)}
        text={
          s.want === null
            ? ko
              ? "출발 전"
              : "not started"
            : ko
              ? `${s.hops}걸음`
              : `${s.hops} ${s.hops === 1 ? "step" : "steps"}`
        }
        size={v.pick(22, 15)}
        tone={s.want === null ? "idle" : "focus"}
      />
    </>
  );
}

const draw = (s: LinkedState, v: StageView, ko: boolean) =>
  s.kind === "one" ? drawOne(s, v, ko) : drawTwo(s, v, ko);

export function LinkedListNodesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "주소를 따라가는 연결 리스트" : "A linked list, followed by address"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
