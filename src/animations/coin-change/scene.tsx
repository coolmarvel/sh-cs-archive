"use client";

// 무엇을 칸으로 삼을까 (DSA-008). 주황이 방금 적은 칸과 고른 것, 파랑이 견주려고 본 칸, 초록이 채워 둔 칸, 빨강이 만들 수 없는 금액, 보라가 집은 동전이다.
import { Block, Pill, Say, ScenePlayer, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { hop } from "../bottom-up-table/scene";
import { COINS, PRICE, fewest, looksAt } from "./coins";
import { describe, scenarios, type CoinState } from "./frames";

type Of<V extends CoinState["view"]> = Extract<CoinState, { view: V }>;

/** 길이가 금액인 막대. 동전을 왼쪽부터 붙여 놓고 남은 금액은 점선으로 둔다 */
function bar(
  v: StageView,
  key: string,
  y: number,
  coins: readonly number[],
  tone: Tone,
  ko: boolean,
) {
  const unit = v.pick(86, 43);
  const h = v.pick(76, 58);
  const left = v.cx - (PRICE * unit) / 2;
  const used = coins.reduce((a, c) => a + c, 0);
  const starts = coins.map((_, i) => coins.slice(0, i).reduce((a, c) => a + c, 0));
  const won = (n: number) => (ko ? `${n}원` : String(n));
  return [
    ...(used < PRICE
      ? [
          <Block
            key={`${key}-left`}
            x={left + ((used + PRICE) / 2) * unit}
            y={y}
            w={(PRICE - used) * unit - v.pick(8, 5)}
            h={h}
            size={v.pick(22, 15)}
            mono={false}
            label={
              used
                ? ko
                  ? `남은 ${PRICE - used}원`
                  : `${PRICE - used} to go`
                : ko
                  ? `낼 돈 ${PRICE}원`
                  : `${PRICE} to pay`
            }
            tone="ghost"
          />,
        ]
      : []),
    ...coins.map((c, i) => (
      <Block
        key={`${key}-${i}`}
        x={left + (starts[i] + c / 2) * unit}
        y={y}
        w={c * unit - v.pick(12, 7)}
        h={h}
        depth={v.pick(8, 5)}
        size={v.pick(24, 16)}
        mono={false}
        label={won(c)}
        tone={tone}
        from={{ x: left + (starts[i] + c / 2) * unit, y: y - v.pick(60, 44) }}
      />
    )),
  ];
}

function pick(s: Of<"pick">, v: StageView, ko: boolean) {
  const gap = v.pick(172, 138);
  const y = v.cy - v.pick(30, 22);
  const top = y - gap / 2;
  const low = y + gap / 2;
  const nameUp = v.pick(66, 50);
  const count = (n: number) => (ko ? `${n}개` : `${n} coins`);
  const full = s.picked.reduce((a, c) => a + c, 0) === PRICE;
  return (
    <>
      <Say
        key="n1"
        x={v.cx}
        y={top - nameUp}
        size={v.pick(20, 14)}
        text={ko ? "큰 것부터 집기" : "taking the largest first"}
        dim
      />
      {bar(v, "g", top, s.picked, "violet", ko)}
      <Say
        key="n2"
        x={v.cx}
        y={low - nameUp + v.pick(4, 2)}
        size={v.pick(20, 14)}
        text={ko ? "가장 적게 쓰기" : "using the fewest"}
        dim
      />
      {bar(v, "b", low, s.best, "focus", ko)}
      <Pill
        key="say"
        x={v.cx}
        y={low + v.pick(92, 72)}
        size={v.pick(20, 14)}
        text={
          s.best.length
            ? `${count(s.picked.length)} > ${count(s.best.length)}`
            : full
              ? count(s.picked.length)
              : ko
                ? `쓸 수 있는 동전: ${COINS.join(", ")}원`
                : `coins: ${COINS.join(", ")}`
        }
        tone={s.best.length ? "focus" : full ? "violet" : "idle"}
      />
    </>
  );
}

function table(s: Of<"table">, v: StageView, ko: boolean) {
  const { count } = fewest(s.coins, PRICE);
  const n = PRICE + 1;
  const step = v.pick(98, 42);
  const w = v.pick(82, 36);
  const h = v.pick(82, 60);
  const looks = s.ask ? looksAt(s.coins, s.ask) : [];
  const seen = looks.map((k) => count[k.from]);
  const least = Math.min(...seen.map((c) => c ?? Infinity));
  // 가장 적은 것 가운데 먼저 본 하나를 고른다
  const chosen = looks.findIndex((k) => count[k.from] === least);
  const cardGap = v.pick(112, 86);
  const cardH = v.pick(70, 56);
  const y = v.cy - v.pick(30, 24);
  const x = (price: number) => spread(v.cx, n, step, price);
  const amount = (price: number) => (ko ? `${price}원` : `for ${price}`);
  const tone = (price: number): Tone =>
    price > s.upTo
      ? "ghost"
      : looks.some((k) => k.from === price)
        ? count[price] === null
          ? "danger"
          : "active"
        : count[price] === null
          ? "danger"
          : s.wrote.includes(price)
            ? "focus"
            : "done";
  return (
    <>
      {Array.from({ length: n }, (_, price) => (
        <Block
          key={`c${price}`}
          x={x(price)}
          y={y}
          w={w}
          h={h}
          depth={v.pick(7, 4)}
          size={v.pick(28, 19)}
          label={price > s.upTo ? "?" : String(count[price] ?? "X")}
          sub={ko || !v.narrow ? amount(price) : String(price)}
          tone={tone(price)}
          lift={s.ask > 0 && price === s.ask}
        />
      ))}
      {/* 활 셋이 한 줄기로 모여 새 칸으로 내려간다 */}
      {looks.map((k, i) =>
        hop(
          v,
          `h${s.ask}-${k.from}`,
          { x: x(k.from), y: y - h / 2 - v.pick(7, 5) },
          { x: x(s.ask), y: y - h / 2 - v.pick(18, 11) },
          v.pick(16, 12) + i * v.pick(20, 14),
        ),
      )}
      {looks.length ? (
        looks.map((k, i) => (
          <Block
            key={`k${i}`}
            x={spread(v.cx, looks.length, v.pick(250, 126), i)}
            y={y + h / 2 + cardGap}
            w={v.pick(224, 116)}
            h={cardH}
            depth={v.pick(7, 4)}
            size={v.pick(21, 14)}
            mono={false}
            label={
              count[k.from] === null
                ? ko
                  ? `${k.from}원은 X`
                  : `${k.from} is X`
                : i === chosen
                  ? `${count[k.from]} + 1 = ${count[k.from]! + 1}`
                  : ko
                    ? `${k.from}원의 답 ${count[k.from]}`
                    : `for ${k.from}: ${count[k.from]}`
            }
            sub={ko ? `마지막에 ${k.coin}원` : `last coin ${k.coin}`}
            tone={count[k.from] === null ? "danger" : i === chosen ? "focus" : "active"}
          />
        ))
      ) : (
        <Pill
          key="say"
          x={v.cx}
          y={y + h / 2 + cardGap - v.pick(26, 20)}
          size={v.pick(20, 14)}
          text={ko ? `쓸 수 있는 동전: ${s.coins.join(", ")}원` : `coins: ${s.coins.join(", ")}`}
          tone="idle"
        />
      )}
    </>
  );
}

export function CoinChangeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가장 적은 동전으로 8원 내기" : "Paying 8 with the fewest coins"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "pick" ? pick(s, v, ko) : table(s, v, ko))}
    </ScenePlayer>
  );
}
