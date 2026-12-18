// ss -ti 로 병목 찾기 (NET-014). 세 장면의 값은 따로 떼어 둔 네트워크 안(왕복 40 ms)에서 실제로 잰 것이다.
// 용의자 셋(보내는 앱, 길, 받는 앱)을 줄 하나마다 지워 간다. 자바로 치면 조건문 셋을 차례로 통과시키는 진단 메서드다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Suspect = "writer" | "road" | "reader";

export interface SsTcpInfoState {
  rows: readonly { name: string; value: string }[];
  /** 지금 읽는 줄. 처음에는 없다 */
  row: number | null;
  cleared: readonly Suspect[];
  guilty: Suspect | null;
}

export function describe(s: SsTcpInfoState): string {
  return [
    s.rows.map((r) => `${r.name} ${r.value}`).join(", "),
    `reading ${s.row === null ? "-" : s.rows[s.row].name}`,
    `cleared ${s.cleared.join(", ") || "none"}`,
    `bottleneck ${s.guilty ?? "?"}`,
  ].join(" | ");
}

type Clue = readonly [row: number, clears: readonly Suspect[], ko: string, en: string];

export function scenarios(locale: Locale): Scenario<SsTcpInfoState>[] {
  const ko = locale === "ko";

  function inspect(
    rows: SsTcpInfoState["rows"],
    opening: readonly [string, string],
    clues: readonly Clue[],
    guilty: Suspect,
  ): Frame<SsTcpInfoState>[] {
    let cleared: Suspect[] = [];
    return [
      { state: { rows, row: null, cleared, guilty: null }, caption: opening[ko ? 0 : 1] },
      ...clues.map(([row, clears, k, e], i) => {
        cleared = [...cleared, ...clears];
        return {
          state: { rows, row, cleared, guilty: i === clues.length - 1 ? guilty : null },
          caption: ko ? k : e,
        };
      }),
    ];
  }

  const reader = inspect(
    [
      { name: "notsent", value: "2117632" },
      { name: "rwnd_limited", value: "100.0%" },
      { name: "timer", value: "persist" },
      { name: ko ? "상대의 Recv-Q" : "peer Recv-Q", value: "12288" },
    ],
    [
      "보내기가 느린 연결을 ss -ti 로 봤습니다. 막는 것은 셋 가운데 하나입니다.",
      "A slow sender, seen with ss -ti. One of these three is holding it back.",
    ],
    [
      [
        0,
        ["writer"],
        "notsent 는 쓰기는 했지만 못 보낸 바이트입니다. 2 MB 나 밀렸으니 보내는 앱은 아닙니다.",
        "notsent is written but not sent yet. 2 MB are waiting, so the writer is not the cause.",
      ],
      [
        1,
        ["road"],
        "rwnd_limited 100% 는 내내 받는 창에 막혔다는 뜻입니다. 길도 아닙니다.",
        "rwnd_limited 100% means the receive window blocked it all the time. Not the road either.",
      ],
      [
        2,
        [],
        "timer 가 persist 입니다. 창 0 을 받고 탐색을 보낼 때를 기다립니다.",
        "The timer is persist: it has heard window 0 and waits to send the next probe.",
      ],
      [
        3,
        [],
        "받는 기계의 Recv-Q 에 앱이 읽지 않은 12288바이트가 있습니다. 받는 앱이 느립니다.",
        "On the peer, Recv-Q holds 12288 bytes the app has not read. The reading app is slow.",
      ],
    ],
    "reader",
  );
  const road = inspect(
    [
      { name: "notsent", value: "556712" },
      { name: "rwnd_limited", value: "0.7%" },
      { name: "retrans", value: "0/27" },
      { name: "cwnd / ssthresh", value: "20 / 13" },
    ],
    [
      "이번에는 조각을 100개에 하나꼴로 잃는 길입니다. 같은 차례로 봅니다.",
      "This road loses about one segment in a hundred. We read in the same order.",
    ],
    [
      [
        0,
        ["writer"],
        "못 보낸 바이트가 또 쌓여 있습니다. 보내는 앱은 아닙니다.",
        "Unsent bytes are piling up again, so it is not the writing app.",
      ],
      [
        1,
        ["reader"],
        "받는 창에 막힌 시간은 0.7% 뿐입니다. 받는 앱도 아닙니다.",
        "Only 0.7% of the time was blocked by the receive window. Not the reader either.",
      ],
      [
        2,
        [],
        "retrans 는 지금 다시 보낸 수와 지금까지의 합입니다. 6초 동안 27번 다시 보냈습니다.",
        "retrans: resent segments now in flight, and the total so far. 27 resends in 6 seconds.",
      ],
      [
        3,
        [],
        "잃을 때마다 줄어 혼잡 창이 20 에 머뭅니다. 막는 것은 길입니다.",
        "Every loss cuts the congestion window, so it stays near 20. The road is the cause.",
      ],
    ],
    "road",
  );
  const writer = inspect(
    [
      { name: "notsent", value: ko ? "줄이 없음" : "not shown" },
      { name: "unacked / cwnd", value: "1 / 10" },
      { name: "app_limited", value: ko ? "있음" : "shown" },
    ],
    [
      "이 연결은 초당 5000바이트밖에 안 나옵니다. 또 같은 차례입니다.",
      "This connection moves only 5000 bytes per second. The same order again.",
    ],
    [
      [
        0,
        ["reader"],
        "notsent 줄이 아예 없습니다. 밀린 바이트가 없으니 막히지도 않았습니다.",
        "There is no notsent at all. Nothing is waiting, so nobody is blocking.",
      ],
      [
        1,
        ["road"],
        "혼잡 창은 10 인데 길에는 하나뿐입니다. 길에도 자리가 남습니다.",
        "The congestion window is 10 but only one segment is out. The road has room to spare.",
      ],
      [
        2,
        [],
        "app_limited 는 앱이 덜 주어서 못 채웠다는 표시입니다. 보내는 앱이 느립니다.",
        "app_limited says the app gave too little to fill the window. The writing app is slow.",
      ],
    ],
    "writer",
  );
  return [
    { label: ko ? "받는 앱" : "Reader", frames: reader },
    { label: ko ? "길" : "Road", frames: road },
    { label: ko ? "보내는 앱" : "Writer", frames: writer },
  ];
}
