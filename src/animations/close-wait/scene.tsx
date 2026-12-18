"use client";

// CLOSE-WAIT 가 쌓일 때 (NET-001): 왼쪽 더미는 시계가 한 바퀴 돌면 사라지고, 오른쪽 더미는 앱이 닫을 때까지 높아진다.
import { Block, Device, Pill, ScenePlayer, Shelf } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function CloseWaitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "하나는 저절로, 하나는 앱이" : "One clears itself, one needs the app"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const x = { mine: v.pick(230, 102), theirs: v.pick(730, 298) };
        const shelf = v.pick(436, 384);
        const block = v.pick({ w: 230, h: 42, pitch: 46 }, { w: 148, h: 32, pitch: 35 });
        const keeper = v.pick(102, 72);
        const sides = [
          {
            id: "mine" as const,
            list: s.mine,
            state: "TIME-WAIT",
            tone: "focus" as const,
            foot: ko ? "내가 먼저 닫음" : "I closed first",
          },
          {
            id: "theirs" as const,
            list: s.theirs,
            state: "CLOSE-WAIT",
            tone: "danger" as const,
            foot: ko ? "상대가 먼저 닫음" : "The peer closed first",
          },
        ];
        return (
          <>
            <Device
              key="system"
              kind="gear"
              x={x.mine}
              y={keeper}
              size={v.pick(88, 54)}
              label={ko ? "운영체제가 치움" : "Cleared by the OS"}
              labelSize={v.pick(19, 13)}
              tone={s.clock !== null && s.clock >= 60 && s.mine.length === 0 ? "done" : "idle"}
            />
            <Device
              key="app"
              kind="terminal"
              x={x.theirs}
              y={keeper}
              size={v.pick(88, 54)}
              label={s.closed ? "close()" : ko ? "앱이 닫아야 함" : "The app must close"}
              labelSize={v.pick(19, 13)}
              tone={s.closed ? "done" : s.why ? "focus" : "idle"}
              lift={s.closed || s.why}
            />
            {s.clock === null ? null : (
              <Block
                key="clock"
                x={v.cx}
                y={v.pick(250, 70)}
                w={v.pick(136, 76)}
                h={v.pick(84, 52)}
                depth={v.pick(13, 7)}
                tone="dark"
                label={ko ? `${s.clock}초` : `${s.clock} s`}
                sub={ko ? "지난 시간" : "passed"}
                size={v.pick(30, 18)}
              />
            )}
            {sides.map((side) => (
              <Shelf key={`shelf-${side.id}`} x={x[side.id]} y={shelf} w={v.pick(290, 170)} />
            ))}
            {sides.map((side) => (
              <Pill
                key={`foot-${side.id}`}
                x={x[side.id]}
                y={shelf + v.pick(42, 34)}
                text={side.foot}
                tone="idle"
                size={v.pick(18, 13)}
              />
            ))}
            {sides.map((side) =>
              side.list.map((id, i) => (
                <Block
                  key={id}
                  x={x[side.id]}
                  y={shelf - 5 - block.h / 2 - i * block.pitch}
                  w={block.w}
                  h={block.h}
                  depth={v.pick(12, 8)}
                  tone={s.clock === null ? "done" : side.tone}
                  label={s.clock === null ? "ESTABLISHED" : side.state}
                  size={v.pick(21, 15)}
                  from={{ x: x[side.id], y: shelf - 5 - block.h / 2 - i * block.pitch - 30 }}
                  after={s.clock === null ? 0 : i * 0.25}
                />
              )),
            )}
          </>
        );
      }}
    </ScenePlayer>
  );
}
