// 색인이 지는 때 (DB-003). 흩어진 줄을 많이 고르면 색인을 따라 표의 같은 페이지를 거듭 읽는다.
// 자리를 먼저 모아 페이지 차례로 읽으면 페이지마다 한 번이고, 거의 다 고르면 처음부터 다 읽는 편이 빠르다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { indexOf } from "../index-as-a-lookup/frames";
import { josa } from "@/animations/scheduling-metrics/model";
import { byId, placeOf } from "../pages-and-full-scan/orders";

export const COUNT = 12;
export const TABLE_PAGES = 4;
export const RANGE = { from: 12, to: 36 } as const;
export const ENTRIES = indexOf(COUNT);
/** 묻는 손님의 항목. 손님 번호 차례 */
export const PICKED = ENTRIES.filter((id) => {
  const { customer } = byId(id);
  return customer >= RANGE.from && customer <= RANGE.to;
});
/** 같은 항목을 표의 자리 차례로 놓은 것 */
export const BY_PLACE = PICKED.toSorted((a, b) => a - b);
/** 자리를 따라 표로 가면 읽게 되는 페이지들 */
export const JUMPS = PICKED.map((id) => placeOf(id).page);

/** 100만 줄에서 고른 양마다 세 방법으로 합을 구한 시간(ms). 표와 색인이 모두 메모리에 있을 때 아홉 번 잰 가운데 값 */
export const MEASURED = [
  { percent: 1, rows: 10_000, index: 5.8, gather: 8.3, scan: 47.6 },
  { percent: 10, rows: 100_000, index: 54.0, gather: 31.9, scan: 52.2 },
  { percent: 50, rows: 500_000, index: 265.6, gather: 88.8, scan: 70.4 },
] as const;

export interface ScanState {
  view: "scan";
  /** 항목을 하나씩 따라가나, 자리를 모아서 가나 */
  way: "each" | "gather";
  /** 모은 자리를 페이지 차례로 다시 놓았나 */
  ordered: boolean;
  /** 고른 항목을 짚었나 */
  marked: boolean;
  /** 얻은 줄. 얻은 차례대로 */
  got: readonly number[];
  /** 지금 읽는 페이지 */
  reading: number | null;
  /** 표의 페이지를 읽은 횟수 */
  reads: number;
  done: boolean;
}
export interface ChartState {
  view: "chart";
  /** 보여 주는 잰 값의 번호 */
  shown: number | null;
}
export type LoseState = ScanState | ChartState;

export const fastest = (m: (typeof MEASURED)[number]) => {
  const best = Math.min(m.index, m.gather, m.scan);
  return best === m.index ? "index" : best === m.gather ? "gather" : "scan";
};

export function scenarios(locale: Locale): Scenario<LoseState>[] {
  const ko = locale === "ko";
  const base: ScanState = {
    view: "scan",
    way: "each",
    ordered: false,
    marked: true,
    got: [],
    reading: null,
    reads: 0,
    done: false,
  };
  const scan = (part: Partial<ScanState>, caption: string): Frame<LoseState> => ({
    state: { ...base, ...part },
    caption,
  });
  const chart = (shown: number | null, caption: string): Frame<LoseState> => ({
    state: { view: "chart", shown },
    caption,
  });
  const page = (id: number) => placeOf(id).page;
  const each = PICKED.map((id, i) => {
    const again = JUMPS.slice(0, i).includes(page(id));
    const name = byId(id).customer;
    return scan(
      { got: PICKED.slice(0, i + 1), reading: page(id), reads: i + 1 },
      again
        ? ko
          ? `${name}번은 ${page(id)}페이지입니다. 앞에서 읽은 페이지를 또 읽습니다.`
          : `Customer ${name} is on page ${page(id)}. We read that page once more.`
        : ko
          ? `${name}번의 자리는 ${page(id)}페이지입니다. 읽고 #${josa(id, "을", "를")} 얻습니다.`
          : `Customer ${name} is on page ${page(id)}. We read it and get #${id}.`,
    );
  });
  const pages = Array.from({ length: TABLE_PAGES }, (_, i) => i + 1);
  const gather = pages.map((n) => {
    const here = BY_PLACE.filter((id) => page(id) === n);
    const list = here.map((id) => `#${id}`).join(", ");
    // 마지막 번호를 읽는 소리에 맞춘 조사만 남긴다
    const eul = josa(here[here.length - 1], "을", "를").split(" ")[1];
    return scan(
      {
        way: "gather",
        ordered: true,
        got: BY_PLACE.filter((id) => page(id) <= n),
        reading: n,
        reads: n,
      },
      ko
        ? `${n}페이지를 한 번 읽어 ${list} ${here.length > 1 ? `${eul} 한꺼번에` : eul} 얻습니다.`
        : `Page ${n} is read once, and it gives ${list}${here.length > 1 ? " together" : ""}.`,
    );
  });
  return [
    {
      label: ko ? "하나씩 찾아가면" : "One by one",
      frames: [
        scan(
          {},
          ko
            ? "12번부터 36번까지의 주문을 찾습니다. 색인에서는 이어진 여덟 항목입니다."
            : "We want the orders of customers 12 to 36: eight entries in a row in the index.",
        ),
        ...each,
        scan(
          { got: PICKED, reads: PICKED.length, done: true },
          ko
            ? "여덟 줄을 얻느라 여덟 번 읽었습니다. 표는 모두 네 페이지뿐입니다."
            : "Eight rows took eight reads. The whole table has only four pages.",
        ),
      ],
    },
    {
      label: ko ? "모아서 찾아가면" : "Collect first",
      frames: [
        scan(
          { way: "gather" },
          ko
            ? "이번에는 표로 바로 가지 않고, 여덟 항목의 자리부터 모읍니다."
            : "This time we do not go to the table yet. We collect the eight places first.",
        ),
        scan(
          { way: "gather", ordered: true },
          ko
            ? "그 여덟 자리만 남겨 페이지의 차례로 놓습니다."
            : "Only those eight places are kept, and they are put in page order.",
        ),
        ...gather,
        scan(
          { way: "gather", ordered: true, got: BY_PLACE, reads: TABLE_PAGES, done: true },
          ko
            ? "같은 여덟 줄을 네 번 만에 얻었습니다. 손님 번호의 차례는 사라졌습니다."
            : "The same eight rows took four reads. The order by customer is gone, though.",
        ),
      ],
    },
    {
      label: ko ? "100만 줄이면" : "A million rows",
      frames: [
        chart(
          null,
          ko
            ? "100만 줄의 표에서 손님 번호로 고르는 양을 바꿔 가며 세 방법의 시간을 쟀습니다."
            : "On a table of a million rows, we picked more and more customers and timed the three ways.",
        ),
        chart(
          0,
          ko
            ? "1% 를 고르면 색인을 하나씩 따라가는 것이 가장 빠릅니다."
            : "For 1% of the rows, following the index one by one is the fastest.",
        ),
        chart(
          1,
          ko
            ? "10% 면 하나씩은 벌써 전체 스캔만큼 걸립니다. 모아서 가는 것이 가장 빠릅니다."
            : "At 10%, one by one already takes as long as a full scan. Collecting first wins.",
        ),
        chart(
          2,
          ko
            ? "절반을 고르면 색인을 쓰지 않고 표를 모두 읽는 것이 가장 빠릅니다."
            : "For half of the rows, reading the whole table without the index is the fastest.",
        ),
      ],
    },
  ];
}

export function describe(s: LoseState): string {
  if (s.view === "chart") {
    if (s.shown === null) return "아직 잰 값 없음";
    const m = MEASURED[s.shown];
    return `고른 양 ${m.percent}%. 하나씩 ${m.index}ms, 모아서 ${m.gather}ms, 전체 스캔 ${m.scan}ms`;
  }
  return `${s.way === "each" ? "하나씩" : s.ordered ? "모은 자리(페이지 차례)" : "모으기 전"}. 지금 읽는 페이지 ${s.reading ?? "없음"}, 읽은 횟수 ${s.reads}, 얻은 줄 ${s.got.map((id) => `#${id}`).join(" ") || "없음"}${s.done ? ", 끝" : ""}`;
}
