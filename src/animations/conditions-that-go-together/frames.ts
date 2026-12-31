// 함께 다니는 조건 (DB-011): 두 조건의 몫을 곱하면 줄 수를 너무 적게 본다. 두 열을 함께 본 통계로 고치고, 그것이 듣지 않는 물음을 본다.
// 곱한 값은 여기서 셈하고, 나머지 수는 PostgreSQL 19.0 의 계획과 센 결과다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ROWS = 1_000_000;
export const CITIES = 100;
/** 도시마다 구가 스무 곳이고, 구의 번호는 온 나라에서 하나뿐이다 */
export const PER_CITY = 20;
export const cityOf = (district: number) => Math.floor((district - 1) / PER_CITY) + 1;
export const CITY = { id: 7, guess: 10_167, real: 10_012 } as const;
export const DISTRICT = { id: 127, guess: 497, real: 487 } as const;
/** 두 조건이 서로 상관없다고 보고 몫을 곱한다 */
export const product = (CITY.guess / ROWS) * (DISTRICT.guess / ROWS) * ROWS;
export const LINKED = 498;
/** 뽑은 줄에서 본 구와 도시 */
export const SEEN = [126, 127, 128, 141].map((district) => ({ district, city: cityOf(district) }));

export const CASES = [
  { id: "match", guess: LINKED, real: DISTRICT.real },
  { id: "mismatch", guess: LINKED, real: 0 },
  { id: "range", guess: 4_423, real: 63_756 },
  { id: "kinds", guess: 100_000, real: 2_000 },
] as const;
export const KINDS_FIXED = 2_000;

export interface ProductState {
  kind: "product";
  at: "table" | "apart" | "both" | "real";
}
export interface LinkState {
  kind: "link";
  at: "made" | "seen" | "drop" | "guess";
}
export interface LimitState {
  kind: "limits";
  /** 보여 준 물음의 수 */
  shown: number;
  /** 가짓수의 통계까지 만들었나 */
  fixed: boolean;
}
export type TogetherState = ProductState | LinkState | LimitState;

export function describe(s: TogetherState): string {
  if (s.kind === "product")
    return {
      table: `${CITIES} cities`,
      apart: `city ${CITY.id} about ${CITY.guess}, district ${DISTRICT.id} about ${DISTRICT.guess}`,
      both: `both about ${Math.round(product)}`,
      real: `both about ${Math.round(product)}, really ${DISTRICT.real}`,
    }[s.at];
  if (s.kind === "link")
    return {
      made: "statistics made, still empty",
      seen: SEEN.map((x) => `${x.district} in ${x.city}`).join(", "),
      drop: "district decides city",
      guess: `both about ${LINKED}, really ${DISTRICT.real}`,
    }[s.at];
  return CASES.slice(0, s.shown)
    .map((c) => `${c.id} ${s.fixed && c.id === "kinds" ? KINDS_FIXED : c.guess} / ${c.real}`)
    .join(", ");
}

export function scenarios(locale: Locale): Scenario<TogetherState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const apart = (at: ProductState["at"], caption: string): Frame<TogetherState> => ({
    state: { kind: "product", at },
    caption,
  });
  const products = [
    apart(
      "table",
      say(
        "배달 100만 줄에 도시와 구가 적혀 있습니다. 작은 네모 하나가 도시 한 곳입니다.",
        "One million deliveries, each with a city and a district. Every small square is one city.",
      ),
    ),
    apart(
      "apart",
      say(
        "7번 도시는 10,167줄, 127번 구는 497줄로 어림합니다. 따로 물으면 둘 다 잘 맞습니다.",
        "City 7 is guessed at 10,167 rows and district 127 at 497. Asked apart, both are close.",
      ),
    ),
    apart(
      "both",
      say(
        "함께 물으면 몫을 곱합니다. 127번 구가 온 도시에 고루 흩어져 있다고 보는 셈입니다.",
        "Asked together, the shares are multiplied, as if district 127 were spread over every city.",
      ),
    ),
    apart(
      "real",
      say(
        "실제로는 127번 구가 모두 7번 도시에 있습니다. 5줄이 아니라 487줄입니다.",
        "In truth, all of district 127 lies in city 7. There are 487 rows, not 5.",
      ),
    ),
  ];

  const link = (at: LinkState["at"], caption: string): Frame<TogetherState> => ({
    state: { kind: "link", at },
    caption,
  });
  const links = [
    link(
      "made",
      say(
        "두 열을 함께 보라고 통계를 하나 더 만듭니다. 만들기만 하면 아직 비어 있습니다.",
        "We create one more statistic, on both columns together. Just created, it is still empty.",
      ),
    ),
    link(
      "seen",
      say(
        "ANALYZE 가 뽑은 줄에서 구마다 어느 도시인지 봅니다. 늘 한 곳뿐입니다.",
        "ANALYZE looks at which city goes with each district in the drawn rows. It is always just one.",
      ),
    ),
    link(
      "drop",
      say(
        "구를 알면 도시는 정해집니다. 도시 조건은 줄을 더 줄이지 않으니 셈에서 뺍니다.",
        "The district decides the city. The city condition removes nothing more, so it is left out.",
      ),
    ),
    link(
      "guess",
      say(
        "127번 구의 몫만 남아 498줄로 어림합니다. 실제는 487줄입니다.",
        "Only the share of district 127 is left: a guess of 498 rows. The real count is 487.",
      ),
    ),
  ];

  const limit = (shown: number, caption: string, fixed = false): Frame<TogetherState> => ({
    state: { kind: "limits", shown, fixed },
    caption,
  });
  const limits = [
    limit(
      1,
      say(
        "새 통계가 있으면 맞는 짝은 잘 어림합니다. 다른 물음에서도 그런지 봅니다.",
        "With the new statistic, a matching pair is guessed well. Let us try other questions.",
      ),
    ),
    limit(
      2,
      say(
        "8번 도시의 127번 구는 없는 짝입니다. 그래도 도시를 빼고 셈하니 498줄입니다.",
        "District 127 is not in city 8. The city is still left out, so the guess is 498.",
      ),
    ),
    limit(
      3,
      say(
        "범위를 물으면 이 통계를 쓰지 않습니다. 다시 곱해서 14분의 1로 어림합니다.",
        "For ranges this statistic is not used. It multiplies again and guesses 14 times too low.",
      ),
    ),
    limit(
      4,
      say(
        "두 열로 묶어 셀 때의 가짓수도 100,000 으로 봅니다. 실제는 2,000가지입니다.",
        "Grouping by both columns, it expects 100,000 groups. There are really 2,000.",
      ),
    ),
    limit(
      4,
      say(
        "가짓수를 세는 통계를 따로 만들면 맞습니다. 통계마다 듣는 물음이 다릅니다.",
        "A separate statistic that counts the pairs fixes that. Each kind helps with its own question.",
      ),
      true,
    ),
  ];

  return [
    { label: say("따로 보고 곱하면", "Multiplying the two"), frames: products },
    { label: say("함께 본 통계", "Looking at both together"), frames: links },
    { label: say("듣지 않는 물음", "Where it does not help"), frames: limits },
  ];
}
