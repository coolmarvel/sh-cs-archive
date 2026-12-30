"use client";

// 첫 방문의 왕복 (NET-018): 위에 DNS, 브라우저, 웹 서버가 서고 시간은 아래로 흐른다. 비스듬한 선이 오가는 말이다.
// 둘째 장면은 같은 방문을 막대로 눕혀, 왕복의 길이만 다른 길들을 견준다.
import { Block, Board, Ladder, Say, scene } from "@/components/stage";
import { LAB, ROADS, describe, scenarios } from "./frames";
import { talk } from "./talk";
import { total, trips, visit } from "./visit";

const LONGEST = Math.max(...ROADS.map((road) => total(road)));

export default scene(
  { ko: "페이지가 오기까지의 왕복", en: "Round trips before the page" },
  { scenarios, describe },
  (s, v, ko) => {
    if (s.roads.length) {
      const name = v.pick(18, 12.5);
      // 막대 하나가 방문 하나: 이름 묻기, 왕복 네 번, 앱. 폭이 시간이다
      const x0 = v.pick(210, 20);
      const px = v.pick(620, 326) / LONGEST;
      const row = (i: number) => v.pick(150 + i * 96, 96 + i * 88);
      const h = v.pick(50, 32);
      const legend = [
        { key: "name", text: ko ? `이름 묻기 ${LAB.dns}` : `name ${LAB.dns}`, tone: "teal" },
        { key: "trips", text: ko ? "왕복 네 번" : "four round trips", tone: "violet" },
        { key: "app", text: ko ? `앱 ${LAB.app}` : `app ${LAB.app}`, tone: "focus" },
      ] as const;
      return (
        <>
          {legend.map(({ key, text, tone }, i) => (
            <Block
              key={`legend-${key}`}
              x={v.cx + (i - 1) * v.pick(190, 124)}
              y={v.pick(76, 34)}
              w={v.pick(170, 116)}
              h={v.pick(38, 26)}
              size={v.pick(17, 12.5)}
              label={text}
              mono={false}
              tone={tone}
            />
          ))}
          {s.roads.map((road, i) => {
            const trip = visit(road).length - 1;
            const parts = [
              { key: "name", ms: road.dns, tone: "teal" },
              { key: "trips", ms: road.rtt * trip, tone: "violet" },
              { key: "app", ms: road.app, tone: "focus" },
            ] as const;
            const id = `${road.rtt}-${road.app}`;
            const title = road.app
              ? ko
                ? `왕복 ${road.rtt} ms`
                : `${road.rtt} ms trips`
              : ko
                ? `왕복 ${road.rtt}, 앱 0`
                : `${road.rtt} trips, app 0`;
            const starts = parts.map((_, k) =>
              parts.slice(0, k).reduce((sum, { ms }) => sum + ms, 0),
            );
            return [
              <Say
                key={`road-${id}`}
                x={v.pick(x0 - 16, x0)}
                y={row(i) - v.pick(0, 27)}
                text={title}
                size={name}
                anchor={v.pick("end", "start")}
              />,
              ...parts.flatMap(({ key, ms, tone }, k) =>
                ms ? (
                  <Block
                    key={`${id}-${key}`}
                    x={x0 + (starts[k] + ms / 2) * px}
                    y={row(i)}
                    w={ms * px - 3}
                    h={h}
                    size={v.pick(17, 12)}
                    label={ms * px > v.pick(48, 34) ? String(ms) : undefined}
                    tone={tone}
                    lift={i === s.roads.length - 1 && key === "trips"}
                  />
                ) : (
                  []
                ),
              ),
              <Say
                key={`total-${id}`}
                x={x0 + total(road) * px + v.pick(12, 7)}
                y={row(i)}
                text={`${total(road)}`}
                size={name}
                anchor="start"
                mono
              />,
            ];
          })}
        </>
      );
    }

    // 오가는 그림: 가로는 자리, 세로는 시간
    const x = v.pick({ dns: 130, me: 380, web: 830 }, { dns: 40, me: 144, web: 356 });
    const spans = visit(s.road).slice(0, s.legs.length);
    return (
      <>
        <Ladder
          me="me"
          posts={[
            { id: "dns", kind: "server", label: "DNS", x: x.dns, until: s.road.dns },
            { id: "me", kind: "pc", label: ko ? "브라우저" : "browser", x: x.me },
            { id: "web", kind: "server", label: ko ? "웹 서버" : "web server", x: x.web },
          ]}
          trips={talk(spans, { road: s.road, ko, now: s.weigh ? undefined : s.legs.at(-1) })}
          top={v.pick(146, 94)}
          scale={v.pick(0.5, 0.47)}
          end={total(s.road)}
          review={s.weigh}
        />
        <Board
          key="sum"
          x={v.cx}
          y={v.pick(468, 410)}
          size={v.pick(20, 13)}
          mono={false}
          cols={[
            { label: ko ? "지난 시간" : "Time so far", w: v.pick(200, 116) },
            { label: ko ? "웹 서버와 왕복" : "Trips to server", w: v.pick(220, 124) },
            { label: ko ? "앱이 일한 시간" : "App worked", w: v.pick(200, 116) },
          ]}
          rows={[
            {
              key: "now",
              cells: [
                `${spans.at(-1)?.until ?? 0} ms`,
                ko ? `${trips(spans)}번` : String(trips(spans)),
                `${s.legs.includes("ask") ? LAB.app : 0} ms`,
              ],
              tone: s.weigh ? "focus" : "dark",
            },
          ]}
        />
      </>
    );
  },
);
