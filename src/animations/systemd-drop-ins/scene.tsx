"use client";

// 드롭인과 daemon-reload (OS-010): 위의 두 카드가 디스크의 파일, 아래 카드가 systemd 가 메모리에 쥔 값이다.
import { Block, Card, Device, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DropInState, type Settings } from "./frames";

function lines(s: DropInState, where: "main" | "dropIn" | "memory", settings: Settings): CardRow[] {
  return Object.entries(settings).map(([key, value]) => ({
    value: `${key}=${value}`,
    tone:
      s.changed?.where === where && s.changed.key === key
        ? s.lost
          ? "danger"
          : "focus"
        : undefined,
  }));
}

export function SystemdDropInsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "드롭인: 본 파일은 두고 한 줄만 덮는다"
          : "Drop-in: leave the main file, override one line"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const main = v.pick({ x: 248, y: 158 }, { x: 105, y: 108 });
        const drop = v.pick({ x: 712, y: 158 }, { x: 295, y: 108 });
        const memory = v.pick({ x: 480, y: 408 }, { x: 200, y: 344 });
        const size = v.pick(20, 13.5);
        const w = v.pick(380, 180);
        const top = memory.y - v.pick(64, 44);
        const reloaded = s.reading !== null || (s.changed?.where === "memory" && !s.lost);
        return (
          <>
            <Wire
              from={{ x: main.x, y: main.y + v.pick(66, 44) }}
              to={{ x: memory.x - v.pick(80, 44), y: top }}
              active={s.reading === "main" || (reloaded && s.reading === null)}
              arrow
            />
            <Wire
              from={{ x: drop.x, y: drop.y + v.pick(66, 44) }}
              to={{ x: memory.x + v.pick(80, 44), y: top }}
              active={s.reading === "dropIn" || (reloaded && s.reading === null)}
              broken={!s.dropIn}
              arrow
            />
            <Card
              {...main}
              w={w}
              size={size}
              title={ko ? `/usr/lib 본 파일 ${s.version}판` : `/usr/lib main file v${s.version}`}
              tone={s.reading === "main" ? "active" : "dark"}
              lift={s.reading === "main" || s.changed?.where === "main"}
              rows={lines(s, "main", s.main)}
            />
            {s.dropIn ? (
              <Card
                key="drop"
                {...drop}
                w={w}
                size={size}
                title={ko ? "/etc 드롭인" : "/etc drop-in"}
                tone={s.reading === "dropIn" ? "active" : "violet"}
                lift={s.reading === "dropIn" || s.changed?.where === "dropIn"}
                rows={lines(s, "dropIn", s.dropIn)}
              />
            ) : (
              <Block
                key="nodrop"
                {...drop}
                w={w}
                h={v.pick(110, 76)}
                size={v.pick(20, 13)}
                label={ko ? "/etc 에는 아직 없음" : "nothing in /etc yet"}
                mono={false}
                tone="ghost"
              />
            )}
            <Device
              kind="gear"
              x={v.pick(212, 48)}
              y={v.pick(396, 334)}
              size={v.pick(104, 56)}
              label="systemd"
              labelSize={v.pick(20, 13)}
              tone={reloaded ? "active" : "idle"}
              lift={reloaded}
            />
            <Card
              {...memory}
              w={v.pick(380, 190)}
              size={size}
              title={ko ? "메모리에 쥔 값" : "Values in memory"}
              tone={reloaded ? "done" : "dark"}
              lift={reloaded}
              rows={lines(s, "memory", s.memory)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
