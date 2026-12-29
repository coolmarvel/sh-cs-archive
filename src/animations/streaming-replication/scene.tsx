"use client";

// 위가 주 서버, 아래가 대기 서버다. 왼쪽이 페이지, 오른쪽이 로그다. 셋째 그림은 왼쪽의 앱이 두 서버에 붙어 있다.
// 기록의 색: 주황은 주 서버에만 있는 것, 파랑은 대기 서버가 받은 것, 초록은 대기 서버가 다시 한 것 (DB-008).
import { Block, Pill, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { appServers, drawApp, type LineLook } from "./app-servers";
import { describe, scenarios, type AskState, type LogState, type StreamingState } from "./frames";
import { drawServers, drawTapes, serverName, twoServers } from "./two-servers";

function drawLog(s: LogState, v: StageView, ko: boolean) {
  const L = twoServers(v, s.primary.cells.some((c) => c.name === "reads") ? 4 : 5);
  const from = s.copying;
  return [
    drawServers(v, L, ko, { primary: s.primary, standby: s.standby }),
    drawTapes(v, L, s.records, { crossing: s.crossing, lift: s.redoing }),
    from === null ? null : (
      <Wire
        key="copy"
        from={{ x: L.cell.x, y: L.y.primary + L.zone.h / 2 - v.pick(12, 10) }}
        to={{ x: L.cell.x, y: L.y.standby - L.zone.h / 2 + v.pick(36, 32) }}
        tone="active"
        active
        arrow
      />
    ),
  ];
}

function drawAsk(s: AskState, v: StageView, ko: boolean) {
  const L = appServers(v);
  const look = (to: "primary" | "standby"): LineLook | null => {
    const ask = s.asks.find((a) => a.to === to);
    if (!ask) return null;
    if (ask.result === "read") return { text: ask.answer ?? "", tone: "active", back: true };
    if (ask.result === "refused") return { text: ask.text, tone: "danger", refused: true };
    return { text: ask.text, tone: "done" };
  };
  const refused = s.asks.some((a) => a.result === "refused");
  const sides = [
    { key: "primary", value: s.primary, duty: ko ? "읽기와 쓰기" : "reads and writes" },
    { key: "standby", value: s.standby, duty: ko ? "읽기만" : "reads only" },
  ] as const;
  const x = v.pick([500, 756], [162, 302]);
  return [
    drawApp(
      v,
      L,
      [serverName("primary", ko), serverName("standby", ko)],
      [look("primary"), look("standby")],
      ko ? "앱" : "app",
    ),
    sides.flatMap((side, i) => [
      <Block
        key={`page-${side.key}`}
        x={x[0]}
        y={L.inside(i)}
        w={v.pick(200, 96)}
        h={v.pick(92, 64)}
        size={v.pick(30, 18)}
        tone="done"
        lift={i === 1 ? s.shipping : s.asks.some((a) => a.result === "write")}
        label={`A=${side.value}`}
        sub={ko ? "페이지" : "page"}
      />,
      <Pill
        key={`duty-${side.key}`}
        x={x[1]}
        y={L.inside(i)}
        size={v.pick(20, 12)}
        text={side.duty}
        tone={i === 1 && refused ? "danger" : "idle"}
      />,
    ]),
    s.shipping ? (
      <Wire
        key="ship"
        from={{ x: x[0], y: L.y[0] + v.pick(78, 60) }}
        to={{ x: x[0], y: L.y[1] - v.pick(54, 40) }}
        tone="active"
        active
        arrow
      />
    ) : null,
    s.shipping ? (
      <Pill
        key="ship-name"
        x={x[0] + v.pick(52, 34)}
        y={v.cy}
        size={v.pick(18, 12)}
        text={ko ? "로그" : "log"}
        tone="active"
      />
    ) : null,
  ];
}

export function StreamingReplicationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "로그를 보내 다른 서버에서 다시 하기" : "Sending the log and redoing it elsewhere"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: StreamingState, v) => (s.kind === "log" ? drawLog(s, v, ko) : drawAsk(s, v, ko))}
    </ScenePlayer>
  );
}
