// 여러 줄에서 값 하나 (DB-002). 한 줄씩 더해 가기, 빈칸은 건너뛰기, 한 줄도 없을 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS } from "@/animations/join-pairs-rows/shop";

/** 손님이 매긴 별점. B 는 아직 없다 */
export const RATINGS: Readonly<Record<string, number | null>> = { A: 5, B: null, C: 3, D: 4 };

export interface Running {
  count: number;
  /** 더한 것이 없으면 NULL */
  sum: number | null;
  max: number | null;
}

/** 줄을 하나씩 읽으며 들고 있는 값만 고친다. NULL 은 세지도 더하지도 않는다 */
export function take(values: readonly (number | null)[]): Running {
  const r: Running = { count: 0, sum: null, max: null };
  for (const v of values) {
    if (v === null) continue;
    r.count++;
    r.sum = (r.sum ?? 0) + v;
    r.max = r.max === null ? v : Math.max(r.max, v);
  }
  return r;
}

export const prices = (n = ORDERS.length): number[] => ORDERS.slice(0, n).map((o) => o.price);
export const ratings = (): (number | null)[] => ORDERS.map((o) => RATINGS[o.id]);
/** 이 값을 넘는 주문은 없다 */
export const TOO_HIGH = 10;

export type AggregateState =
  | { view: "run"; read: number; avg: boolean }
  | { view: "blank"; step: "table" | "avg" | "zero" | "counts" }
  | { view: "none"; step: "filter" | "count" | "null" | "zero" };

export function scenarios(locale: Locale): Scenario<AggregateState>[] {
  const ko = locale === "ko";
  const f = (state: AggregateState, caption: string): Frame<AggregateState> => ({ state, caption });
  const r = (read: number, avg = false): AggregateState => ({ view: "run", read, avg });
  return [
    {
      label: ko ? "한 줄씩 더해 가면" : "Row by row",
      frames: [
        f(
          r(0),
          ko
            ? "주문 넷을 값 몇 개로 줄입니다. 칸 셋만 들고 있으면 되고, 읽은 것이 없어 둘은 NULL 입니다."
            : "We boil four orders down to a few values in three cells. Nothing is read yet, so two are NULL.",
        ),
        f(
          r(1),
          ko
            ? "A 를 읽습니다. 한 줄, 합계 5, 가장 큰 값도 5 입니다."
            : "We read A. One row so far, the sum is 5, and the largest is 5 too.",
        ),
        f(
          r(2),
          ko
            ? "B 는 7 입니다. 합계가 12 가 되고, 가장 큰 값도 7 로 바뀝니다. A 는 이제 없어도 됩니다."
            : "B is 7. The sum becomes 12 and the largest 7. We no longer need A.",
        ),
        f(
          r(3),
          ko
            ? "C 는 4 입니다. 합계는 16 이 됩니다. 4 는 7 보다 작아 가장 큰 값은 그대로입니다."
            : "C is 4. The sum becomes 16, and since 4 is less than 7, the largest stays the same.",
        ),
        f(r(4), ko ? "D 까지 더해 네 줄에 22 입니다." : "With D added, it is four rows and 22."),
        f(
          r(4, true),
          ko
            ? "평균은 따로 모을 것이 없습니다. 빈칸이 없으니 합계를 줄 수로 나눠 5.5 입니다."
            : "The average needs nothing new. No price is blank, so divide the sum by the rows: 5.5.",
        ),
      ],
    },
    {
      label: ko ? "빈칸이 있으면" : "With a blank",
      frames: [
        f(
          { view: "blank", step: "table" },
          ko
            ? "이번에는 별점의 평균입니다. 준호는 B 에 아직 별점을 매기지 않았습니다(NULL)."
            : "Now the average rating. Jon has not rated order B yet, so it is NULL.",
        ),
        f(
          { view: "blank", step: "avg" },
          ko
            ? "avg 는 빈칸을 건너뜁니다. 별점 셋의 합 12 를 셋으로 나눠 4 입니다."
            : "avg skips the blank. The three ratings add up to 12, divided by three: 4.",
        ),
        f(
          { view: "blank", step: "zero" },
          ko
            ? "줄 수인 넷으로 나누면 3 입니다. 준호가 0점을 준 셈이 되어 뜻이 달라집니다."
            : "Divide by all four rows and it is 3. That is as if Jon had given it a zero.",
        ),
        f(
          { view: "blank", step: "counts" },
          ko
            ? "세는 것도 갈립니다. count(별점)은 별점이 있는 셋, count(*)는 줄 넷입니다."
            : "Counting differs too. count(rating) is the three with a rating, count(*) the four rows.",
        ),
      ],
    },
    {
      label: ko ? "한 줄도 없으면" : "No rows at all",
      frames: [
        f(
          { view: "none", step: "filter" },
          ko
            ? "값이 10 을 넘는 주문만 셈해 보겠습니다. 그런 주문은 하나도 없습니다."
            : "Let's only look at orders priced above 10. There are none.",
        ),
        f(
          { view: "none", step: "count" },
          ko
            ? "그래도 결과는 한 줄 나옵니다. 줄 수는 0 입니다."
            : "The result still has one row. The number of orders is 0.",
        ),
        f(
          { view: "none", step: "null" },
          ko
            ? "합계는 0 이 아니라 NULL 입니다. 더한 것이 하나도 없습니다. 가장 큰 값도 NULL 입니다."
            : "The sum is not 0 but NULL, since nothing was added. The largest is NULL as well.",
        ),
        f(
          { view: "none", step: "zero" },
          ko
            ? "0 으로 보이고 싶으면 coalesce 로 바꿉니다. NULL 이면 대신 쓸 값을 적는 함수입니다."
            : "To show a 0 instead, use coalesce. It puts another value in place of a NULL.",
        ),
      ],
    },
  ];
}

const show = (n: number | null) => (n === null ? "NULL" : String(n));

export function describe(s: AggregateState): string {
  if (s.view === "run") {
    const t = take(prices(s.read));
    return `count ${t.count} sum ${show(t.sum)} max ${show(t.max)}${s.avg ? ` avg ${t.sum! / t.count}` : ""}`;
  }
  if (s.view === "blank") {
    const t = take(ratings());
    const n = ORDERS.length;
    return `${s.step} | ${s.step === "table" ? ratings().map(show).join(" ") : s.step === "avg" ? `${t.sum}/${t.count}=${t.sum! / t.count}` : s.step === "zero" ? `${t.sum}/${n}=${t.sum! / n}` : `${t.count} of ${n}`}`;
  }
  const t = take(prices().filter((p) => p > TOO_HIGH));
  return `${s.step} | ${s.step === "filter" ? "-" : s.step === "count" ? t.count : `${t.count} ${show(t.sum)} ${show(t.max)}${s.step === "zero" ? ` ${t.sum ?? 0}` : ""}`}`;
}
