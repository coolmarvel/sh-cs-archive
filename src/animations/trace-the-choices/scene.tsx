"use client";

// 표에서 고른 것 되짚기 (DSA-008). 주황이 지금 보는 칸, 파랑이 견주는 바로 위 칸, 보라가 지나온 칸, 초록이 답에 드는 것이다.
import { Block, ScenePlayer, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { fewest } from "../coin-change/coins";
import { ITEMS } from "../knapsack-01/bag";
import { VALUES, bagActors, bagPlace } from "../knapsack-01/bag-actors";
import { hop } from "../bottom-up-table/scene";
import { describe, lastCoins, scenarios, type TraceState } from "./frames";

type Of<V extends TraceState["view"]> = Extract<TraceState, { view: V }>;

function bag(s: Of<"bag">, v: StageView, ko: boolean) {
  const y = v.cy - v.pick(16, 12);
  const at = bagPlace(v, y);
  const [row, col] = s.at;
  const same = (p: readonly [number, number], r: number, c: number) => p[0] === r && p[1] === c;
  const tone = (r: number, c: number): Tone =>
    same(s.at, r, c)
      ? "focus"
      : s.compare && r === row - 1 && c === col
        ? "active"
        : s.been.some((p) => same(p, r, c))
          ? "violet"
          : "idle";
  return (
    <>
      {bagActors(
        v,
        y,
        ko,
        (r, c) => ({ text: String(VALUES[r][c]), tone: tone(r, c), dim: tone(r, c) === "idle" }),
        (kind, i) => ((kind === "row" ? i === row : i === col) ? "focus" : undefined),
      )}
      {ITEMS.map((x, i) => {
        const taken = s.taken[i];
        return (
          <Block
            key={`t${x.name}`}
            x={spread(v.cx, ITEMS.length, v.pick(210, 124), i)}
            y={at(ITEMS.length, 0).y + v.pick(82, 66)}
            w={v.pick(190, 114)}
            h={v.pick(50, 40)}
            depth={v.pick(6, 4)}
            size={v.pick(20, 14)}
            mono={false}
            label={
              taken === null
                ? `${x.name}: ?`
                : taken
                  ? ko
                    ? `${x.name}: 담음`
                    : `${x.name}: in`
                  : ko
                    ? `${x.name}: 안 담음`
                    : `${x.name}: left out`
            }
            tone={taken === null ? "ghost" : taken ? "done" : "idle"}
          />
        );
      })}
    </>
  );
}

function coins(s: Of<"coins">, v: StageView, ko: boolean) {
  const { count, last } = fewest(s.coins, s.price < 8 && s.coins[1] === 4 ? 8 : s.price);
  const every = lastCoins(s.coins, s.price);
  const n = count.length;
  const step = n > 7 ? v.pick(98, 42) : v.pick(116, 53);
  const w = n > 7 ? v.pick(82, 36) : v.pick(98, 47);
  const h = v.pick(74, 56);
  const lowH = v.pick(56, 46);
  const x = (price: number) => spread(v.cx, n, step, price);
  const y = v.cy - v.pick(46, 40);
  const low = y + h / 2 + v.pick(18, 14) + lowH / 2;
  const now = s.path[s.path.length - 1];
  const tone = (price: number): Tone =>
    price === now ? "focus" : s.path.includes(price) ? "violet" : "idle";
  return (
    <>
      {count.map((c, price) => (
        <Block
          key={`c${price}`}
          x={x(price)}
          y={y}
          w={w}
          h={h}
          depth={v.pick(7, 4)}
          size={v.pick(26, 18)}
          label={String(c)}
          sub={ko ? `${price}원` : v.narrow ? String(price) : `for ${price}`}
          tone={tone(price)}
          dim={tone(price) === "idle"}
        />
      ))}
      {last.map((c, price) =>
        c === null ? null : (
          <Block
            key={`l${price}`}
            x={x(price)}
            y={low}
            w={w}
            h={lowH}
            depth={v.pick(5, 3)}
            size={v.pick(19, 13)}
            mono={false}
            label={
              s.all && every[price].length > 1
                ? every[price].join(v.narrow ? "," : ", ")
                : ko
                  ? `${c}원`
                  : String(c)
            }
            tone={s.all && every[price].length > 1 ? "focus" : tone(price)}
            dim={tone(price) === "idle" && !(s.all && every[price].length > 1)}
          />
        ),
      )}
      {s.path
        .slice(1)
        .map((price, i) =>
          hop(
            v,
            `h${s.path[i]}-${price}`,
            { x: x(s.path[i]) - v.pick(10, 5), y: y - h / 2 - v.pick(8, 5) },
            { x: x(price) + v.pick(10, 5), y: y - h / 2 - v.pick(8, 5) },
            v.pick(34, 26),
            i,
          ),
        )}
      {[...(s.answers.length ? s.answers : [null]), ...s.missed].map((a, i, list) => (
        <Block
          key={`a${i}`}
          x={spread(v.cx, list.length, v.pick(330, 186), i)}
          y={low + lowH / 2 + v.pick(66, 54)}
          w={v.pick(300, 172)}
          h={v.pick(56, 44)}
          depth={v.pick(7, 4)}
          size={v.pick(22, 15)}
          mono={false}
          label={
            a === null
              ? ko
                ? `${s.price}원에 쓴 동전?`
                : `coins used for ${s.price}?`
              : ko
                ? `${s.price} = ${a.join(" + ")}`
                : `${s.price} = ${a.join(" + ")}`
          }
          tone={a === null || s.missed.includes(a) ? "ghost" : "done"}
        />
      ))}
    </>
  );
}

export function TraceTheChoicesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "표를 거꾸로 읽어 고른 것 찾기" : "Reading the table backwards"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "bag" ? bag(s, v, ko) : coins(s, v, ko))}
    </ScenePlayer>
  );
}
