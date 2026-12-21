"use client";

// 다음 버스트 짐작하기 (OS-018). 칸 여덟 개에 실제 버스트 막대(청록)와 그때의 예측 알약(보라)을 함께 세운다.
// 막대 높이와 알약 높이는 같은 눈금이라, 알약이 막대 꼭대기에서 멀수록 예측이 빗나간 것이다. 맨 위 알약은 이번 단계의 식.
import { Block, Pill, Say, ScenePlayer, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { BURSTS, describe, scenarios, type PredictState } from "./frames";

function actors(s: PredictState, v: StageView, ko: boolean) {
  const slots = BURSTS.length + 1;
  const slotW = v.pick(90, 46);
  const x0 = v.cx - (slots * slotW) / 2;
  const sx = (i: number) => x0 + (i + 0.5) * slotW;
  const base = v.pick(415, 360);
  const k = v.pick(21, 19);
  const bar = v.pick(44, 28);
  const pill = v.pick(15, 12);
  const top = base - 14 * k;
  const newest = s.formula ? s.actual.length - 1 : -1;
  const head = s.formula
    ? `${ko ? "다음" : "next"} = ${s.formula.a} * ${s.formula.t} + ${s.formula.rest} * ${s.formula.prev} = ${s.formula.next}`
    : s.error
      ? ko
        ? `평균 차이 ${s.error}`
        : `Mean gap ${s.error}`
      : ko
        ? `첫 예측 = ${s.predicted[0]}`
        : `first guess = ${s.predicted[0]}`;
  return (
    <>
      <Pill
        key="head"
        x={v.cx}
        y={v.pick(58, 40)}
        text={head}
        tone={s.error ? "done" : "active"}
        size={v.pick(17, 12)}
        mono
      />
      <Zone
        key="chart"
        x={v.cx}
        y={(top + base) / 2}
        w={slots * slotW + v.pick(20, 10)}
        h={base - top}
        tone="ghost"
      />
      {s.actual.map((t, i) => (
        <Block
          key={`t${i}`}
          x={sx(i)}
          y={base - (t * k) / 2}
          w={bar}
          h={t * k}
          depth={v.pick(7, 4)}
          tone="teal"
          lift={i === newest}
        />
      ))}
      {s.actual.map((t, i) => (
        <Say
          key={`v${i}`}
          x={sx(i)}
          y={base + v.pick(22, 17)}
          text={String(t)}
          size={pill}
          tone="teal"
        />
      ))}
      {s.predicted.map((p, i) => (
        <Pill
          key={`p${i}`}
          x={sx(i)}
          y={base - Number(p) * k}
          text={p}
          tone={i === s.predicted.length - 1 && !s.error ? "focus" : "violet"}
          size={pill}
        />
      ))}
      <Pill
        key="leg-p"
        x={v.cx - v.pick(90, 70)}
        y={v.pick(478, 420)}
        text={ko ? "예측" : "Guess"}
        tone="violet"
        size={pill}
      />
      <Pill
        key="leg-t"
        x={v.cx + v.pick(70, 50)}
        y={v.pick(478, 420)}
        text={ko ? "실제 버스트" : "Actual burst"}
        tone="teal"
        size={pill}
      />
    </>
  );
}

export function BurstPredictionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "지수 평균으로 다음 버스트 짐작하기"
          : "Guessing the next burst with an exponential average"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: PredictState, v) => actors(s, v, ko)}
    </ScenePlayer>
  );
}
