// 직접 입력 (ADR-0024). 보는 사람이 적은 글을 값으로 읽고, 읽지 못하면 까닭을 알린다.
// 장면의 frames.ts 는 받을 칸과 "값을 단계로 바꾸는 법" 만 적는다. 입력칸, 오류 글, 단계 주소는 재생기가 맡는다:
//   export const input = sceneInput({
//     fields: [numbers({ label: { ko: "카드", en: "Cards" }, start: "5 3 4 1", count: [2, 8], range: [0, 99] })],
//     samples: [["2 1"], ["99 98 97 96 95 94 93 92"]],
//     frames: (locale, keys) => [...],
//   });
// 자바로 치면 Field<T> 는 Parser<T>, sceneInput 은 칸의 형과 frames 의 인자를 이어 주는 정적 팩터리다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "./player";

export type Words = Readonly<Record<Locale, string>>;
export type Read<T> = { value: T } | { why: Words };
/** 0 부터 n - 1 까지 아무 수나 하나. 단추는 Math.random 으로, 시험은 씨앗이 있는 셈으로 만든다 */
export type Below = (n: number) => number;

export interface Field<T> {
  label: Words;
  /** 받을 수 있는 값. 칸 옆에 적는다 */
  hint: Words;
  /** 처음에 들어 있는 글 */
  start: string;
  /** 휴대폰에서 띄울 자판. decimal 에는 수를 나눌 점이나 쉼표가 있다 */
  keys: "text" | "numeric" | "decimal";
  read: (text: string) => Read<T>;
  /** 아무 값이나 적은 글 */
  any: (below: Below) => string;
}

export interface Input<S> {
  fields: readonly Field<unknown>[];
  /** 시험과 그림 검사가 넣어 보는 글: 가장 짧은 것, 가장 긴 것, 같은 것뿐인 것 */
  samples: readonly (readonly string[])[];
  /** [무작위] 단추가 채울 글. 적지 않으면 칸마다 따로 고른다 */
  any: (below: Below) => readonly string[];
  frames: (locale: Locale, values: readonly unknown[]) => readonly Frame<S>[];
}

/** 칸마다 읽은 값의 형. numbers 와 number 를 적으면 [readonly number[], number] */
type Values<F> = { -readonly [K in keyof F]: F[K] extends Field<infer T> ? T : never };

/** 칸에서 읽은 값이 차례대로 frames 의 인자가 된다 */
export function sceneInput<S, const F extends readonly Field<unknown>[]>(spec: {
  fields: F;
  samples: Input<S>["samples"];
  any?: Input<S>["any"];
  frames: (locale: Locale, ...values: Values<F>) => readonly Frame<S>[];
}): Input<S> {
  const { fields, samples, frames } = spec;
  return {
    fields,
    samples,
    any: spec.any ?? ((below) => fields.map((field) => field.any(below))),
    frames: (locale, values) => frames(locale, ...(values as Values<F>)),
  };
}

export const startOf = (input: Input<unknown>) => input.fields.map((field) => field.start);

/** 모든 칸을 읽는다. 하나라도 읽지 못하면 values 는 null 이고, 까닭은 칸마다 적힌다 */
export function readInput(fields: readonly Field<unknown>[], texts: readonly string[]) {
  const reads = fields.map((field, i) => field.read(texts[i] ?? ""));
  const whys = reads.map((read) => ("why" in read ? read.why : null));
  return {
    values: whys.every((why) => why === null)
      ? reads.map((read) => ("value" in read ? read.value : null))
      : null,
    whys,
  };
}

/** 보기로 정한 글들을 시나리오처럼 늘어놓는다. 시험과 시험대(scripts/scenes)만 쓴다 */
export function sampleScenarios<S>(input: Input<S> | undefined, locale: Locale): Scenario<S>[] {
  return (input?.samples ?? []).map((texts) => {
    const { values, whys } = readInput(input!.fields, texts);
    if (!values) throw new Error(`보기를 읽지 못함: ${texts.join(" / ")} ${JSON.stringify(whys)}`);
    return { label: `직접 ${texts.join(" / ")}`, frames: input!.frames(locale, values) };
  });
}

/** 오류 글에 그대로 옮길 조각. 길면 자른다 */
const short = (text: string) => (text.length > 12 ? `${text.slice(0, 12)}...` : text);
type Range = readonly [number, number];
const outside = (part: string, [low, high]: Range): { why: Words } => ({
  why: {
    ko: `${low}부터 ${high}까지의 정수만 넣을 수 있습니다: ${short(part)}`,
    en: `Only whole numbers from ${low} to ${high} will do: ${short(part)}`,
  },
});
/** 0 부터 9 까지만으로 적지 않은 조각. 부호나 소수점이 붙은 것은 수이니, 어떤 수를 받는지 알린다 */
const odd = (part: string, range: Range): { why: Words } =>
  /^[-+]?(\d+\.?\d*|\.\d+)$/.test(part)
    ? outside(part, range)
    : {
        why: { ko: `수가 아닌 것이 있습니다: ${short(part)}`, en: `Not a number: ${short(part)}` },
      };

/** 수 여러 개. 빈칸, 쉼표, 점으로 나눈다 */
export function numbers({
  label,
  start,
  count,
  range,
}: {
  label: Words;
  start: string;
  count: Range;
  range: Range;
}): Field<readonly number[]> {
  const [least, most] = count;
  const [low, high] = range;
  return {
    label,
    start,
    keys: "decimal",
    hint: {
      ko: `${low}부터 ${high}까지의 수 ${least}개에서 ${most}개. 빈칸이나 쉼표, 점으로 나눕니다.`,
      en: `${least} to ${most} numbers from ${low} to ${high}, separated by spaces, commas or periods.`,
    },
    read(text) {
      const parts = text.split(/[\s,.]+/).filter(Boolean);
      const other = parts.find((part) => !/^\d+$/.test(part));
      if (other !== undefined) return odd(other, range);
      const values = parts.map(Number);
      const far = values.findIndex((n) => n < low || n > high);
      if (far >= 0) return outside(parts[far], range);
      if (values.length < least || values.length > most)
        return {
          why: {
            ko: `${least}개에서 ${most}개까지 넣을 수 있습니다. 지금은 ${values.length}개입니다.`,
            en: `It takes ${least} to ${most} numbers. There ${values.length === 1 ? "is" : "are"} ${values.length} now.`,
          },
        };
      return { value: values };
    },
    any(below) {
      // 두어 개로는 볼 것이 없으니 절반은 넘게 채운다
      const half = Math.ceil((least + most) / 2);
      const n = half + below(most - half + 1);
      return Array.from({ length: n }, () => low + below(high - low + 1)).join(" ");
    },
  };
}

/** 수 하나 */
export function number({
  label,
  start,
  range,
}: {
  label: Words;
  start: string;
  range: Range;
}): Field<number> {
  const [low, high] = range;
  return {
    label,
    start,
    keys: "numeric",
    hint: { ko: `${low}부터 ${high}까지의 수 하나.`, en: `One number from ${low} to ${high}.` },
    read(text) {
      const part = text.trim();
      if (!part) return { why: { ko: "수를 하나 적어 주세요.", en: "Type a number." } };
      if (/^\d+([\s,]+\d+)+$/.test(part))
        return { why: { ko: "수를 하나만 적어 주세요.", en: "Type just one number." } };
      if (!/^\d+$/.test(part)) return odd(part, range);
      const value = Number(part);
      return value < low || value > high ? outside(part, range) : { value };
    },
    any: (below) => String(low + below(high - low + 1)),
  };
}
