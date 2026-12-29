"use client";

// 왼쪽이 앱, 오른쪽 위와 아래가 서버다. 서버 칸의 왼쪽이 A 의 값, 오른쪽이 로그의 위치다.
// 앱 위의 보라 상자는 들고 있는 위치, 앱 아래의 상자는 마지막으로 읽은 값이다. 빨강은 옛 값을 읽은 것 (DB-008).
import { Block, Pill, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { appServers, drawApp } from "@/animations/streaming-replication/app-servers";
import { describe, scenarios, type ReadState } from "./frames";

function draw(s: ReadState, v: StageView, ko: boolean) {
  const L = appServers(v);
  const x = v.pick([474, 750], [180, 286]);
  const side = { w: v.pick(156, 80), h: v.pick(78, 54), depth: v.pick(11, 6) };
  const target = s.servers.map((b) => b.at);
  return [
    drawApp(
      v,
      L,
      [s.servers[0].name, s.servers[1].name],
      [s.lines[0], s.lines[1]],
      ko ? "앱" : "app",
    ),
    s.holds === null ? null : (
      <Block
        key="holds"
        x={L.app.x}
        y={v.pick(84, 62)}
        {...side}
        size={v.pick(26, 16)}
        tone="violet"
        from={{ x: L.app.x, y: L.app.y }}
        label={String(s.holds)}
        sub={ko ? v.pick("들고 있는 위치", "들고 있음") : v.pick("position held", "held")}
      />
    ),
    s.saw ? (
      <Block
        key="saw"
        x={L.app.x}
        y={v.pick(456, 398)}
        {...side}
        size={v.pick(28, 18)}
        tone={s.saw.ok ? "done" : "danger"}
        from={{ x: L.app.x, y: L.app.y }}
        label={String(s.saw.value)}
        sub={ko ? "읽은 값" : "value read"}
      />
    ) : null,
    s.servers.flatMap((b, i) => [
      <Block
        key={`page-${i}`}
        x={x[0]}
        y={L.inside(i)}
        w={v.pick(190, 92)}
        h={v.pick(88, 62)}
        size={v.pick(30, 18)}
        tone={b.value === Math.min(...s.servers.map((o) => o.value)) ? "done" : "focus"}
        lift={i === 1 && s.shipping}
        label={`A=${b.value}`}
      />,
      <Block
        key={`at-${i}`}
        x={x[1]}
        y={L.inside(i)}
        w={v.pick(190, 92)}
        h={v.pick(88, 62)}
        size={v.pick(28, 17)}
        tone={b.at === Math.max(...target) ? "done" : "focus"}
        label={String(b.at)}
        sub={
          b.role === "end" ? (ko ? "로그의 끝" : "end of log") : ko ? "다시 한 곳" : "replayed to"
        }
      />,
      b.note ? (
        <Pill
          key={`note-${i}`}
          x={v.pick(842, 338)}
          y={L.y[i] - v.pick(72, 76)}
          size={v.pick(17, 12)}
          {...b.note}
        />
      ) : null,
    ]),
    s.shipping ? (
      <Wire
        key="ship"
        from={{ x: x[1], y: L.y[0] + v.pick(76, 60) }}
        to={{ x: x[1], y: L.y[1] - v.pick(54, 40) }}
        tone="active"
        active
        arrow
      />
    ) : null,
    s.shipping ? (
      <Pill
        key="ship-name"
        x={x[1] + v.pick(52, 34)}
        y={v.cy}
        size={v.pick(18, 12)}
        text={ko ? "로그" : "log"}
        tone="active"
      />
    ) : null,
  ];
}

export function ReadYourWritesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "방금 쓴 값을 대기 서버에서 읽기" : "Reading your own write from a standby"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
