"use client";

// 병합 조인 (DB-010). 파랑이 지금 가리키는 두 줄, 초록이 짝이 된 줄과 빠른 쪽, 회색이 아직 짝이 없는 줄과 늦은 쪽, 보라가 되돌아갈 자리와 정렬에 든 시간, 빨강이 번호가 없는 주문이다.
import { Block, Pill, Pointer, Say, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CUSTOMERS, nameOf } from "../join-pairs-rows/shop";
import {
  COUPONS,
  CUSTOMER_ITEMS,
  SORTED_ORDERS,
  SORTING,
  TIMES,
  describe,
  scenarios,
  type Item,
  type MergeState,
} from "./frames";

type Of<V extends MergeState["view"]> = Extract<MergeState, { view: V }>;

function walk(s: Of<"walk">, v: StageView, ko: boolean) {
  const coupons = s.other === "coupons";
  const right = coupons ? COUPONS : CUSTOMER_ITEMS;
  const w = v.pick(150, 82);
  const h = v.pick(76, 54);
  const step = w + v.pick(30, 11);
  const apart = v.pick(130, 108);
  const middle = v.cy - v.pick(26, 24);
  const upY = middle - apart / 2 - h / 2;
  const downY = middle + apart / 2 + h / 2;
  const upX = (i: number) => spread(v.cx, SORTED_ORDERS.length, step, i);
  const downX = (i: number) => spread(v.cx, right.length, step, i);
  const name = (item: Item) =>
    coupons
      ? ko
        ? `쿠폰 ${item.id}`
        : `coupon ${item.id}`
      : nameOf(CUSTOMERS[Number(item.id) - 1], ko);
  const no = (key: number | null) => (key === null ? "NULL" : ko ? `${key}번` : `no. ${key}`);
  const pairedL = new Set(s.rows.map((r) => r[0]));
  const pairedR = new Set(s.rows.map((r) => r[1]));
  const waiting = s.mark !== null && s.mark !== s.right ? s.mark : null;
  const words = s.rows.map(
    ([l, r]) => `${SORTED_ORDERS[l].id} ${coupons ? right[r].id : name(right[r])}`,
  );
  return (
    <>
      {s.rows.map(([l, r]) => (
        <Wire
          key={`w${l}-${r}`}
          from={{ x: upX(l), y: upY + h / 2 + v.pick(6, 5) }}
          to={{ x: downX(r), y: downY - h / 2 - v.pick(12, 9) }}
          tone="done"
          active
        />
      ))}
      {SORTED_ORDERS.map((o, i) => {
        const now = i === s.left && !s.over;
        const tone: Tone =
          s.over && o.key === null ? "danger" : now ? "active" : pairedL.has(i) ? "done" : "idle";
        return (
          <Block
            key={`o${o.id}`}
            x={upX(i)}
            y={upY}
            w={w}
            h={h}
            depth={v.pick(9, 5)}
            size={v.pick(23, 15)}
            mono={false}
            label={ko ? `주문 ${o.id}` : `order ${o.id}`}
            sub={no(o.key)}
            tone={tone}
            lift={now}
          />
        );
      })}
      {right.map((c, i) => {
        const now = i === s.right && !s.over;
        return (
          <Block
            key={`${s.other}${c.id}`}
            x={downX(i)}
            y={downY}
            w={w}
            h={h}
            depth={v.pick(9, 5)}
            size={v.pick(23, 15)}
            mono={false}
            label={name(c)}
            sub={no(c.key)}
            tone={now ? "active" : pairedR.has(i) ? "done" : "idle"}
            lift={now}
          />
        );
      })}
      <Pointer
        key="left"
        x={upX(s.left)}
        y={upY - h / 2 - v.pick(14, 9)}
        side="above"
        size={v.pick(18, 13)}
        mono={false}
        label={ko ? "지금" : "now"}
        tone="active"
      />
      <Pointer
        key="right"
        x={downX(s.right)}
        y={downY + h / 2 + v.pick(10, 7)}
        side="below"
        size={v.pick(18, 13)}
        mono={false}
        label={ko ? "지금" : "now"}
        tone="active"
      />
      {waiting === null ? null : (
        <Pointer
          key="mark"
          x={downX(waiting)}
          y={downY + h / 2 + v.pick(10, 7)}
          side="below"
          size={v.pick(18, 13)}
          mono={false}
          label={ko ? "기억" : "mark"}
          tone="violet"
        />
      )}
      <Pill
        key="rows"
        x={v.cx}
        y={downY + h / 2 + v.pick(92, 66)}
        size={v.pick(20, 13)}
        text={
          words.length
            ? `${ko ? "나온 줄" : "rows"}: ${words.join(", ")}`
            : ko
              ? "나온 줄 없음"
              : "no rows yet"
        }
        tone={words.length ? "done" : "idle"}
      />
    </>
  );
}

function time(s: Of<"time">, v: StageView, ko: boolean) {
  const longest = TIMES.mixed.merge;
  const nameW = v.pick(150, 92);
  const room = v.pick(560, 200);
  const h = v.pick(50, 40);
  const step = h + v.pick(18, 14);
  const left = v.cx - (nameW + v.pick(20, 12) + room + v.pick(90, 62)) / 2;
  const barX = left + nameW + v.pick(20, 12);
  const groupGap = v.pick(50, 40);
  const groups = [
    { key: "inOrder", title: ko ? "차례대로 읽힐 때" : "read in order", on: s.inOrder, open: true },
    { key: "mixed", title: ko ? "뒤섞여 있을 때" : "mixed up", on: s.timed, open: s.mixed },
  ] as const;
  const total = groups.length * (v.pick(34, 26) + 2 * step) + groupGap - v.pick(18, 14);
  let y = v.cy - total / 2;
  return (
    <>
      {groups.map((g) => {
        const titleY = y + v.pick(12, 9);
        const rowY = (i: number) => y + v.pick(34, 26) + h / 2 + i * step;
        const t = TIMES[g.key];
        const best = Math.min(t.merge, t.hash);
        const out = [
          <Say
            key={`${g.key}-title`}
            x={left}
            y={titleY}
            size={v.pick(20, 14)}
            anchor="start"
            text={g.title}
            tone={g.open ? "active" : "idle"}
          />,
          ...(["merge", "hash"] as const).flatMap((m, i) => {
            const w = Math.max(v.pick(40, 24), (t[m] / longest) * room);
            // 뒤섞인 표를 병합 조인할 때는 앞의 몫이 정렬이다
            const sorted =
              g.on && g.key === "mixed" && m === "merge" ? (SORTING / longest) * room : 0;
            return [
              <Block
                key={`${g.key}-${m}-name`}
                x={left + nameW / 2}
                y={rowY(i)}
                w={nameW}
                h={h}
                depth={v.pick(7, 4)}
                size={v.pick(20, 13)}
                mono={false}
                label={
                  m === "merge" ? (ko ? "병합 조인" : "merge join") : ko ? "해시 조인" : "hash join"
                }
                tone={g.open ? "dark" : "idle"}
                dim={!g.open}
              />,
              sorted ? (
                <Block
                  key={`${g.key}-${m}-sort`}
                  x={barX + sorted / 2}
                  y={rowY(i)}
                  w={sorted}
                  h={h}
                  depth={v.pick(7, 4)}
                  size={v.pick(20, 13)}
                  mono={false}
                  label={ko ? "두 표 정렬" : "sorting both"}
                  tone="violet"
                />
              ) : null,
              <Block
                key={`${g.key}-${m}-bar`}
                x={g.on ? barX + sorted + (w - sorted) / 2 : barX + room / 2}
                y={rowY(i)}
                w={g.on ? w - sorted : room}
                h={h}
                depth={v.pick(7, 4)}
                size={v.pick(20, 13)}
                mono={false}
                label={g.on ? undefined : "?"}
                tone={g.on ? (t[m] === best ? "done" : "idle") : "ghost"}
              />,
              g.on ? (
                <Say
                  key={`${g.key}-${m}-time`}
                  x={barX + w + v.pick(24, 13)}
                  y={rowY(i)}
                  size={v.pick(20, 14)}
                  anchor="start"
                  text={ko ? `${(t[m] / 1000).toFixed(2)}초` : `${(t[m] / 1000).toFixed(2)} s`}
                  tone={t[m] === best ? "done" : "idle"}
                />
              ) : null,
            ];
          }),
        ];
        y += v.pick(34, 26) + 2 * step + groupGap;
        return out;
      })}
    </>
  );
}

export function MergeJoinScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "차례로 놓은 두 표를 나란히 훑기" : "Walking down two ordered tables side by side"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "walk" ? walk(s, v, ko) : time(s, v, ko))}
    </ScenePlayer>
  );
}
