"use client";

// 화면이 뜨는 때 (NET-019): 왼쪽 위는 브라우저가 읽는 줄들, 오른쪽 위는 화면, 아래는 파일이 오는 시간이다.
import {
  Block,
  Board,
  Say,
  Waterfall,
  Zone,
  scene,
  waterfallHeight,
  type Run,
  type Tone,
} from "@/components/stage";
import { LINES, PAGES, describe, painted, scenarios } from "./frames";
import { HTML_END, paintedAt } from "./paint";

export default scene(
  { ko: "화면이 뜨는 때", en: "When the page appears" },
  { scenarios, describe },
  (s, v, ko) => {
    if (s.compare)
      return (
        <Board
          key="compare"
          x={v.cx}
          y={v.cy}
          size={v.pick(22, 13)}
          cols={[
            { label: ko ? "스크립트를 적는 법" : "How the script is written", w: v.pick(420, 236) },
            { label: ko ? "화면이 뜬 때" : "Page appears", w: v.pick(230, 124) },
          ]}
          rows={(["script", "defer"] as const).map((page) => ({
            key: page,
            cells: [LINES[page][1], `${paintedAt(PAGES[page])} ms`],
            tone: page === "defer" ? "done" : "danger",
          }))}
        />
      );

    const page = PAGES[s.page];
    const shown = painted(s);
    const row = v.pick(44, 27);
    const deep = row * 4 + v.pick(20, 12);
    const head = v.pick(24, 15);
    const code = v.pick({ x: 268, w: 400 }, { x: 127, w: 230 });
    const view = v.pick({ x: 720, w: 320 }, { x: 321, w: 134 });
    const bar = (until: number) => [
      {
        id: "get",
        from: 0,
        until: Math.min(until, s.clock),
        tone: until <= s.clock ? ("done" as const) : ("active" as const),
      },
    ];
    const rows: Run[] = [
      { id: "html", name: "index.html", mono: true, bars: bar(HTML_END) },
      { id: "css", name: "site.css", mono: true, bars: bar(page.css) },
      ...(page.script ? [{ id: "js", name: "app.js", mono: true, bars: bar(page.script.at) }] : []),
    ];
    // 줄과 화면이 위, 시간이 아래. 둘을 한 덩어리로 무대의 가운데에 둔다
    const gap = v.pick(24, 40);
    const tall = head + deep + gap + waterfallHeight(v, rows.length, { thin: true });
    const top = v.cy - tall / 2;
    const mid = top + head + deep / 2;
    const line = (i: number) => mid + (i - 1.5) * row;
    const tone = (i: number): Tone => (s.stuck === i ? "danger" : i < s.read ? "done" : "idle");
    return (
      <>
        <Say
          key="name-code"
          x={code.x}
          y={top}
          text={ko ? "브라우저가 읽는 줄" : "what the browser reads"}
          size={v.pick(17, 12.5)}
        />
        <Say
          key="name-view"
          x={view.x}
          y={top}
          text={ko ? "화면" : "screen"}
          size={v.pick(17, 12.5)}
        />
        <Zone key="code" x={code.x} y={mid} w={code.w} h={deep} tone="ghost" />
        <Zone
          key="view"
          x={view.x}
          y={mid}
          w={view.w}
          h={deep}
          tone={shown ? "done" : "ghost"}
          on={shown}
        />
        {LINES[s.page].map((text, i) => (
          <Block
            key={`line-${i}`}
            x={code.x}
            y={line(i)}
            w={code.w - v.pick(20, 12)}
            h={row - v.pick(8, 5)}
            label={text}
            size={v.pick(17, 12)}
            align="left"
            tone={tone(i)}
            lift={s.stuck === i}
          />
        ))}
        {shown ? (
          <>
            <Block
              key="title"
              x={view.x - view.w * 0.14}
              y={line(0)}
              w={view.w * 0.56}
              h={row * 0.62}
              tone="active"
            />
            {[1, 2, 3].map((i) => (
              <Block
                key={`text-${i}`}
                x={view.x - (i === 3 ? view.w * 0.1 : 0)}
                y={line(i)}
                w={view.w * (i === 3 ? 0.64 : 0.84)}
                h={row * 0.34}
                tone="idle"
              />
            ))}
          </>
        ) : (
          <Say
            key="blank"
            x={view.x}
            y={mid}
            text={ko ? "비어 있음" : "blank"}
            size={v.pick(18, 13)}
            dim
          />
        )}
        <Waterfall
          top={mid + deep / 2 + gap}
          thin
          rows={rows}
          end={600}
          ticks={v.pick([0, 100, 200, 300, 400, 500, 600], [0, 200, 400, 600])}
          now={s.clock}
        />
      </>
    );
  },
);
