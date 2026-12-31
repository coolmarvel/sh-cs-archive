// 직접 입력을 시험할 때 넣어 보는 값들: 장면이 적어 둔 보기와, [무작위] 단추처럼 고른 값.
// 씨앗이 있어 언제 돌려도 같은 값이다. 시험만 쓴다.
import type { Locale } from "@/lib/i18n/config";
import { readInput, type Below, type Input } from "./input";

export function seeded(seed: number): Below {
  let x = seed;
  return (n) => (x = (x * 48271) % 2147483647) % n;
}

export function typed<S>(input: Input<S>, locale: Locale = "ko", rounds = 40) {
  const below = seeded(7);
  const texts = [
    ...input.samples,
    // 칸마다 따로 고른 것과, 장면이 함께 고른 것을 번갈아
    ...Array.from({ length: rounds }, (_, i) =>
      i % 2 ? input.any(below) : input.fields.map((field) => field.any(below)),
    ),
  ];
  return texts.map((text) => {
    const { values, whys } = readInput(input.fields, text);
    if (!values) throw new Error(`읽지 못함: ${text.join(" / ")} ${JSON.stringify(whys)}`);
    return { label: `직접 ${text.join(" / ")}`, values, frames: input.frames(locale, values) };
  });
}
