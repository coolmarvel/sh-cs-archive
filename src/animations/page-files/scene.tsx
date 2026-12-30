"use client";

// 페이지에 딸린 파일 (NET-019): 줄 하나가 파일 하나(셋째 장면은 연결 하나)이고, 막대가 청한 때부터 온 때까지다.
import { Pill, Waterfall, scene, waterfallHeight, type Run, type Tone } from "@/components/stage";
import { ASSETS, LIMIT, PICTURES, describe, received, scenarios } from "./frames";
import { RTT, load, oneAtATime } from "./load";

/** 파일을 부르는 줄 가운데 가장 긴 것까지 자리를 잡아 둔다 */
const LINES = Object.values(ASSETS)
  .flat()
  .map(({ line }) => ({ name: line, mono: true }));

export default scene(
  { ko: "페이지에 딸린 파일", en: "The files behind a page" },
  { scenarios, describe },
  (s, v, ko) => {
    /** 지금 시각까지의 막대. 다 오면 초록이다 */
    const bar = (
      id: string,
      from: number,
      until: number,
      label: string,
      tone: Tone = "active",
    ) => ({
      id,
      from,
      until: Math.min(until, s.clock),
      label,
      tone: until <= s.clock ? ("done" as const) : tone,
    });
    let rows: Run[];
    let end: number;
    if (s.page === "pictures") {
      end = 400;
      rows = [
        ...oneAtATime(PICTURES, LIMIT).map((jobs, i) => ({
          id: `one-${i}`,
          name: ko ? `HTTP/1.1 연결 ${i + 1}` : `HTTP/1.1 no. ${i + 1}`,
          bars: jobs
            .filter(({ from }) => from < s.clock || (from === 0 && s.clock === 0))
            .map(({ file, from, until }) =>
              file === null
                ? {
                    ...bar("open", from, until, ko ? "여는 중" : "opening"),
                    tone: "violet" as const,
                  }
                : bar(`get-${file}`, from, until, String(file)),
            ),
        })),
        {
          id: "two",
          name: ko ? "HTTP/2 연결 1" : "HTTP/2 no. 1",
          bars: [bar("all", 0, RTT, v.pick(ko ? "1 ~ 12" : "1 to 12", "1~12"))],
        },
      ];
    } else {
      end = 300;
      const files = load(ASSETS[s.page]);
      rows = [
        {
          id: "html",
          name: "index.html",
          mono: true,
          bars: [bar("get", 0, RTT, ko ? "나머지" : "the rest")],
        },
        ...files.map(({ name, line, from, until }, i) => ({
          id: name,
          name: i < s.found ? line : "?",
          mono: true,
          dim: i >= s.found,
          bars: i < s.found ? [bar("get", from, until, name)] : [],
        })),
      ];
    }
    const status =
      s.page === "pictures"
        ? ko
          ? `받은 그림: HTTP/1.1 ${received(s.clock)}, HTTP/2 ${s.clock ? PICTURES : 0}`
          : `pictures here: HTTP/1.1 ${received(s.clock)}, HTTP/2 ${s.clock ? PICTURES : 0}`
        : ko
          ? `보낸 요청 ${s.found + 1}`
          : `requests sent: ${s.found + 1}`;
    const deep = waterfallHeight(v, rows.length);
    const head = v.pick(44, 28);
    const top = v.cy - (deep + head + v.pick(34, 22)) / 2;
    return (
      <>
        <Pill
          key="status"
          x={v.cx}
          y={top + head / 2}
          text={status}
          size={v.pick(19, 13.5)}
          mono={false}
          tone="dark"
        />
        <Waterfall
          top={top + head + v.pick(34, 22)}
          rows={rows}
          end={end}
          ticks={Array.from({ length: end / RTT + 1 }, (_, i) => i * RTT)}
          now={s.clock}
          widest={s.page === "pictures" ? [] : LINES}
        />
      </>
    );
  },
);
