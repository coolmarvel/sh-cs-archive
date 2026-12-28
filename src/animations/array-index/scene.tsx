"use client";

// 배열: 번호로 계산하는 자리 (DSA-010). 위의 상자는 계산, 가운데는 이어진 칸, 아래의 이름표는 계산으로 얻은 주소다.
// 보라 칸은 배열 바로 뒤에 놓인 남의 값이다. 셋째 시나리오에서는 칸이 주소를 담고, 선이 그 주소의 낱말로 간다.
import {
  Block,
  Cross,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  BASE,
  CELL,
  VALUES,
  WANTED,
  WORDS,
  WORD_BASE,
  WORD_CELL,
  addressOf,
  describe,
  scenarios,
  type ArrayState,
  type CellState,
  type WordState,
} from "./frames";

function drawCells(s: CellState, v: StageView, ko: boolean) {
  const n = VALUES.length + (s.neighbor === null ? 0 : 1);
  const gap = v.pick(n > 8 ? 92 : 100, n > 8 ? 41 : 45);
  const cell = { w: gap - 3, h: v.pick(92, 62), y: v.pick(318, 262) };
  const x = (i: number) => spread(v.cx, n, gap, i);
  const formula = s.refused
    ? `${s.index} < ${VALUES.length}`
    : s.index === null
      ? ko
        ? `시작 + 번호 × ${CELL}`
        : `start + number × ${CELL}`
      : `${BASE} + ${s.index} × ${CELL}${s.computed ? ` = ${addressOf(s.index)}` : ""}`;
  const outside = s.index !== null && s.index >= VALUES.length;
  const bad = outside && (s.read || s.refused);
  const values = [...VALUES, ...(s.neighbor === null ? [] : [s.neighbor])];
  return (
    <>
      <Block
        key="formula"
        x={v.cx}
        y={v.pick(112, 84)}
        w={v.pick(520, 340)}
        h={v.pick(92, 68)}
        size={v.pick(30, 20)}
        mono={s.index !== null}
        label={formula}
        sub={s.refused ? (ko ? "아니다, 거절" : "no, refused") : undefined}
        tone={bad ? "danger" : s.computed ? "active" : s.index === null ? "dark" : "focus"}
      />
      {values.map((value, i) => {
        const own = i < VALUES.length;
        const here = s.index === i;
        return (
          <Say
            key={`no${i}`}
            x={x(i)}
            y={cell.y - cell.h / 2 - v.pick(34, 26)}
            size={v.pick(own ? 20 : 17, own ? 14 : 12)}
            mono={own}
            text={own ? String(i) : ko ? "다른 값" : "neighbor"}
            tone={here && own ? "focus" : undefined}
            dim={!here && own}
          />
        );
      })}
      {values.map((value, i) => {
        const own = i < VALUES.length;
        const here = s.index === i;
        return (
          <Block
            key={`cell${i}`}
            x={x(i)}
            y={cell.y}
            w={cell.w}
            h={cell.h}
            depth={v.pick(10, 6)}
            size={v.pick(28, 18)}
            label={String(value)}
            tone={
              !own ? (s.read ? "danger" : "violet") : here ? (s.read ? "done" : "focus") : "idle"
            }
            lift={here && s.read}
          />
        );
      })}
      {s.index !== null && s.computed ? (
        <Pointer
          key="at"
          x={x(s.index)}
          y={cell.y + cell.h / 2 + v.pick(10, 8)}
          label={String(addressOf(s.index))}
          size={v.pick(20, 14)}
          tone={outside ? "danger" : "active"}
        />
      ) : (
        <Pointer
          key="start"
          x={x(0)}
          y={cell.y + cell.h / 2 + v.pick(10, 8)}
          label={String(BASE)}
          size={v.pick(20, 14)}
          tone="idle"
        />
      )}
      {s.refused ? (
        <Cross
          key="no"
          x={x(VALUES.length)}
          y={cell.y + cell.h / 2 + v.pick(40, 30)}
          r={v.pick(18, 13)}
        />
      ) : null}
    </>
  );
}

function drawWords(s: WordState, v: StageView, ko: boolean) {
  if (s.step === "glued") {
    const glued = WORDS.map((w) => w.word).join("");
    return (
      <>
        <Block
          key="glued"
          x={v.cx}
          y={v.pick(250, 210)}
          w={v.pick(700, 368)}
          h={v.pick(100, 70)}
          size={v.pick(40, 24)}
          label={glued}
          tone="idle"
        />
        <Say
          key="ask"
          x={v.cx}
          y={v.pick(360, 290)}
          size={v.pick(24, 16)}
          tone="danger"
          text={
            ko ? "셋째 낱말은 몇 번지에서 시작할까" : "At which address does the third word start?"
          }
        />
      </>
    );
  }
  const gap = v.pick(150, 88);
  const cell = { w: gap - 4, h: v.pick(80, 58), y: v.pick(172, 130) };
  const x = (i: number) => spread(v.cx, WORDS.length, gap, i);
  // 낱말은 주소가 작은 것부터 왼쪽에 놓는다. 칸의 차례와 다르다
  const byAddress = [...WORDS].sort((a, b) => a.at - b.at);
  const spot = (at: number) => {
    const i = byAddress.findIndex((w) => w.at === at);
    return {
      x: v.pick([176, 416, 610, 796], [86, 296, 104, 306])[i],
      y: v.pick([400, 330, 410, 330], [272, 246, 372, 352])[i],
    };
  };
  const read = s.step !== "apart";
  return (
    <>
      {WORDS.map((w, i) => {
        const to = spot(w.at);
        const here = i === WANTED;
        return (
          <Wire
            key={`to${w.at}`}
            from={{ x: x(i), y: cell.y + cell.h / 2 + 8 }}
            to={{ x: to.x, y: to.y - v.pick(58, 42) }}
            tone={here && s.step === "follow" ? "active" : "idle"}
            active={here && s.step === "follow"}
            dim={read && !here}
            arrow
          />
        );
      })}
      {WORDS.map((w, i) => (
        <Say
          key={`no${w.at}`}
          x={x(i)}
          y={cell.y - cell.h / 2 - v.pick(34, 26)}
          size={v.pick(20, 14)}
          mono
          text={String(i)}
          tone={read && i === WANTED ? "focus" : undefined}
          dim={!(read && i === WANTED)}
        />
      ))}
      {WORDS.map((w, i) => (
        <Block
          key={`cell${w.at}`}
          x={x(i)}
          y={cell.y}
          w={cell.w}
          h={cell.h}
          depth={v.pick(10, 6)}
          size={v.pick(26, 18)}
          label={String(w.at)}
          tone={read && i === WANTED ? (s.step === "cell" ? "focus" : "done") : "idle"}
          lift={s.step === "cell" && i === WANTED}
        />
      ))}
      {WORDS.map((w, i) => {
        const at = spot(w.at);
        const here = s.step === "follow" && i === WANTED;
        return (
          <Block
            key={w.word}
            x={at.x}
            y={at.y}
            w={Math.max(v.pick(110, 78), w.word.length * v.pick(19, 12.5))}
            h={v.pick(76, 54)}
            size={v.pick(26, 17)}
            label={w.word}
            sub={String(w.at)}
            tone={here ? "done" : "dark"}
            lift={here}
            dim={read && i !== WANTED}
          />
        );
      })}
      <Say
        key="base"
        x={v.cx}
        y={v.pick(52, 34)}
        size={v.pick(20, 14)}
        text={
          s.step === "apart"
            ? ko
              ? `칸 하나 ${WORD_CELL}바이트, ${WORD_BASE}번지에서 시작`
              : `cells of ${WORD_CELL} bytes from address ${WORD_BASE}`
            : `${WORD_BASE} + ${WANTED} × ${WORD_CELL} = ${addressOf(WANTED, WORD_BASE, WORD_CELL)}`
        }
      />
    </>
  );
}

const draw = (s: ArrayState, v: StageView, ko: boolean) =>
  s.kind === "cells" ? drawCells(s, v, ko) : drawWords(s, v, ko);

export function ArrayIndexScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "번호로 계산하는 배열의 자리" : "A place in an array, computed from its number"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
