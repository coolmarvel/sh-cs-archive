// 다음 버스트 짐작하기: 지수 평균 (OS-018). 다음 예측 = a * 이번 실제 + (1 - a) * 이번 예측.
// 첫 예측 10, 실제 버스트 6, 4, 6, 4, 13, 13, 13 을 a 셋으로 따라간다:
//   half    a = 1/2: 10, 8, 6, 6, 5, 9, 11, 12 (오래된 버스트일수록 무게가 반씩 준다)
//   last    a = 1: 바로 전 버스트만 믿는다. 10, 6, 4, 6, 4, 13, 13, 13
//   eighth  a = 1/8 (TCP 의 SRTT 와 같은 무게): 천천히 따라간다. 10, 9.5, 8.8, 8.5, 7.9, 8.5, 9.1, 9.6
// 자바로 치면 predict() 는 double 하나를 들고 다니는 누적기이고, 단계마다 불변 스냅숏을 남긴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { ro } from "@/lib/josa";
import type { Frame } from "@/lib/player/player";
import { fmt } from "../scheduling-metrics/model";

export const FIRST_GUESS = 10;
export const BURSTS = [6, 4, 6, 4, 13, 13, 13] as const;
/** text 는 a, rest 는 1 - a 를 분수로 (그림의 식에 반올림한 소수가 보이지 않게) */
export const ALPHAS = [
  { key: "half", a: 0.5, text: "1/2", rest: "1/2" },
  { key: "last", a: 1, text: "1", rest: "0" },
  { key: "eighth", a: 0.125, text: "1/8", rest: "7/8" },
] as const;

/** 예측 열: 첫 예측과 버스트마다 새 예측 (길이 = 버스트 수 + 1) */
export function predict(
  a: number,
  first = FIRST_GUESS,
  bursts: readonly number[] = BURSTS,
): number[] {
  const out = [first];
  for (const t of bursts) out.push(a * t + (1 - a) * out[out.length - 1]);
  return out;
}

/** 소수 첫째 자리로 보인다 (그림과 설명이 같은 값을 쓴다) */
export const show = (n: number) => String(Math.round(n * 10) / 10);

export interface PredictState {
  /** a 를 글로 (1/2, 1, 1/8) */
  alpha: string;
  /** 지금까지 드러난 실제 버스트 */
  actual: number[];
  /** 지금까지 낸 예측 (보이는 값, 소수 첫째 자리) */
  predicted: string[];
  /** 이번 단계의 식(a 와 1 - a 는 분수 글자). 첫 단계와 끝 단계는 null */
  formula: { a: string; rest: string; t: number; prev: string; next: string } | null;
  /** 끝 단계: 예측과 실제의 평균 차이 */
  error: string | null;
}

export const describe = (s: PredictState) =>
  `a ${s.alpha} | actual ${s.actual.join(",") || "-"} | predicted ${s.predicted.join(",")}${
    s.formula
      ? ` | next = ${s.formula.a}*${s.formula.t} + ${s.formula.rest}*${s.formula.prev} = ${s.formula.next}`
      : ""
  }${s.error ? ` | mean error ${s.error}` : ""}`;

/** 버스트마다 |실제 - 그때의 예측| 의 평균 */
export function meanError(a: number): number {
  const p = predict(a);
  return BURSTS.reduce((sum, t, i) => sum + Math.abs(t - p[i]), 0) / BURSTS.length;
}

export function scenarios(locale: Locale): Scenario<PredictState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return ALPHAS.map(({ key, a, text, rest }) => {
    const p = predict(a);
    const frames: Frame<PredictState>[] = [];
    const state = (n: number, end = false): PredictState => ({
      alpha: text,
      actual: BURSTS.slice(0, n),
      predicted: p.slice(0, n + 1).map(show),
      formula:
        n === 0 || end
          ? null
          : { a: text, rest, t: BURSTS[n - 1], prev: show(p[n - 1]), next: show(p[n]) },
      error: end ? fmt(meanError(a)) : null,
    });
    frames.push({
      state: state(0),
      caption:
        key === "half"
          ? say(
              "첫 예측을 10 으로 둡니다. 아직 잰 버스트가 없습니다.",
              "The first guess is 10. No burst has been measured yet.",
            )
          : key === "last"
            ? say(
                "이번에는 a 가 1 입니다. 바로 전 버스트만 믿습니다.",
                "This time a is 1: trust only the last burst.",
              )
            : say(
                "a 가 1/8 이면 새 값은 조금만 섞습니다. TCP 가 왕복 시간에 쓰는 무게입니다.",
                "With a at 1/8, each new value is mixed in only a little: the weight TCP uses for round-trip times.",
              ),
    });
    BURSTS.forEach((t, i) => {
      const n = i + 1;
      const next = show(p[n]);
      const before = show(p[i]);
      let ko: string;
      let en: string;
      if (key === "half") {
        const lines: [string, string][] = [
          [
            `실제는 6 이었습니다. 6 과 10 을 반씩 섞어 다음 예측은 ${next} 입니다.`,
            `The actual burst was 6. Mixing 6 and 10 half and half, the next guess is ${next}.`,
          ],
          [
            `실제 4. 다음 예측은 4 와 8 의 가운데인 ${next} 입니다.`,
            `Actual 4. The next guess is ${next}, halfway between 4 and 8.`,
          ],
          [
            `실제 6 이 예측 6 과 맞았습니다. 다음 예측도 ${next} 입니다.`,
            `The actual 6 matched the guess of 6. The next guess stays ${next}.`,
          ],
          [`실제 4. 다음 예측은 ${next} 입니다.`, `Actual 4. The next guess is ${next}.`],
          [
            `갑자기 13 이 걸렸습니다. 예측 5 와 크게 어긋나 다음은 ${ro(p[n])} 오릅니다.`,
            `Suddenly 13. Far off the guess of 5, so the next guess jumps to ${next}.`,
          ],
          [`또 13. 예측이 ${ro(p[n])} 따라붙습니다.`, `13 again. The guess catches up to ${next}.`],
          [
            `또 13. 예측 ${ro(p[n])} 바뀐 모습을 거의 따라잡았습니다.`,
            `13 again. At ${next}, the guess has nearly caught up with the new pattern.`,
          ],
        ];
        [ko, en] = lines[i];
      } else if (key === "last") {
        ko =
          i === 4
            ? `13 이 걸리자 다음 예측도 바로 13 입니다. 앞의 4 는 잊었습니다.`
            : `실제 ${t}. 다음 예측은 그대로 ${next} 입니다.`;
        en =
          i === 4
            ? `After a 13, the next guess is 13 at once; the earlier 4 is forgotten.`
            : `Actual ${t}. The next guess is simply ${next}.`;
        if (i === 6) {
          ko = `실제 13. 모습이 바뀌면 빨리 따라가지만, 한 번 튄 값에도 흔들립니다.`;
          en = `Actual 13. It follows a change quickly, but one odd burst also throws it off.`;
        }
      } else {
        ko =
          i >= 4
            ? `실제 13. 예측은 ${before} 에서 ${ro(Number(next))} 조금씩만 오릅니다.`
            : `실제 ${t}. 예측은 ${before} 에서 ${ro(Number(next))} 조금 움직입니다.`;
        en =
          i >= 4
            ? `Actual 13. The guess creeps up only from ${before} to ${next}.`
            : `Actual ${t}. The guess moves a little, from ${before} to ${next}.`;
      }
      frames.push({ state: state(n), caption: say(ko, en) });
    });
    const err = fmt(meanError(a));
    frames.push({
      state: state(BURSTS.length, true),
      caption:
        key === "half"
          ? say(
              `예측과 실제의 평균 차이는 ${err} 입니다. 오래된 버스트일수록 무게가 반씩 줍니다.`,
              `The mean gap between guess and actual is ${err}. Each older burst counts half as much as the one after it.`,
            )
          : key === "last"
            ? say(
                `평균 차이 ${err}. 이 모양의 버스트에는 a = 1 이 가장 잘 맞았습니다.`,
                `Mean gap ${err}. For bursts shaped like these, a = 1 fit best.`,
              )
            : say(
                `평균 차이 ${err}. 흔들림에는 강하지만 바뀐 모습을 늦게 따라갑니다.`,
                `Mean gap ${err}. It shrugs off noise but is slow to follow a real change.`,
              ),
    });
    return { label: `a = ${text}`, frames };
  });
}
