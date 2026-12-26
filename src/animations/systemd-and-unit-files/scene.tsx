"use client";

// 유닛 파일의 세 칸 (OS-010): 왼쪽이 파일, 가운데가 systemd, 오른쪽이 도는 프로세스와 부팅 때 띄울 목록.
import { Block, Card, Device, Pill, ScenePlayer, Wire, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SECTIONS, UNIT_TEXT, describe, parseUnit, scenarios } from "./frames";

const FILE = parseUnit(UNIT_TEXT);

export function SystemdAndUnitFilesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "유닛 파일: 칸마다 읽는 때가 다르다"
          : "Unit file: each section is read at its own time"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const gear = v.pick({ x: 492, y: 285 }, { x: 200, y: 236 });
        const part = {
          Unit: v.pick({ x: 190, y: 166 }, { x: 74, y: 88 }),
          Service: v.pick({ x: 190, y: 276 }, { x: 200, y: 88 }),
          Install: v.pick({ x: 190, y: 386 }, { x: 326, y: 88 }),
        };
        const run = v.pick({ x: 785, y: 165 }, { x: 103, y: 388 });
        const boot = v.pick({ x: 785, y: 385 }, { x: 297, y: 388 });
        const small = v.pick(17, 13);
        return (
          <>
            <Zone
              x={v.pick(190, 200)}
              y={v.pick(268, 72)}
              w={v.pick(310, 380)}
              h={v.pick(372, 108)}
              label="app.service"
              size={v.pick(20, 15)}
            />
            <Wire
              from={v.pick({ x: 347, y: 285 }, { x: 200, y: 128 })}
              to={v.pick({ x: 430, y: 285 }, { x: 200, y: 200 })}
              active={s.reading !== null}
            />
            <Wire
              from={v.pick({ x: 552, y: 262 }, { x: 166, y: 256 })}
              to={v.pick({ x: 638, y: 190 }, { x: 118, y: 328 })}
              active={s.reading === "Service"}
            />
            <Wire
              from={v.pick({ x: 552, y: 308 }, { x: 234, y: 256 })}
              to={v.pick({ x: 638, y: 370 }, { x: 282, y: 328 })}
              active={s.reading === "Install"}
            />
            {SECTIONS.map((name) => {
              const on = s.reading === name || (name === "Install" && s.look === "install");
              const tone = s.reading === name ? "active" : on ? "focus" : "dark";
              return v.narrow ? (
                <Block
                  key={name}
                  {...part[name]}
                  w={110}
                  h={46}
                  size={15}
                  label={`[${name}]`}
                  tone={tone}
                  lift={on}
                />
              ) : (
                <Card
                  key={name}
                  {...part[name]}
                  w={280}
                  size={16}
                  title={`[${name}]`}
                  tone={tone}
                  lift={on}
                  rows={Object.entries(FILE[name]).map(([k, value]) => ({
                    value: `${k}=${value}`,
                    tone: s.line === `${k}=${value}` ? "focus" : undefined,
                  }))}
                />
              );
            })}
            <Device
              kind="gear"
              {...gear}
              size={v.pick(112, 62)}
              label="systemd"
              labelSize={v.pick(20, 14)}
              tone={s.reading ? "active" : "idle"}
              lift={s.reading !== null}
            />
            {s.command ? (
              <Pill
                key="command"
                x={gear.x}
                y={v.pick(400, 306)}
                text={`systemctl ${s.command} app`}
                size={v.pick(17, 13)}
                mono
              />
            ) : null}
            {s.line ? (
              <Block
                key={s.line}
                x={gear.x}
                y={v.pick(148, 164)}
                from={part[s.reading!]}
                w={v.pick(260, 252)}
                h={v.pick(48, 34)}
                size={v.pick(16, 14)}
                label={s.line}
                tone="focus"
              />
            ) : null}
            <Zone
              {...run}
              w={v.pick(290, 182)}
              h={v.pick(190, 116)}
              label={ko ? "도는 프로세스" : "Running process"}
              size={small}
              on={s.reading === "Service"}
              tone="done"
            />
            {s.process ? (
              <Block
                key={s.process.pid}
                x={run.x}
                y={run.y + v.pick(18, 14)}
                from={gear}
                w={v.pick(196, 128)}
                h={v.pick(84, 54)}
                size={v.pick(24, 16)}
                label="server"
                sub={`PID ${s.process.pid}`}
                tone={s.process.alive ? "done" : "danger"}
                dim={!s.process.alive}
                after={s.reading === "Service" ? 1 : 0}
              />
            ) : (
              <Block
                key="none"
                x={run.x}
                y={run.y + v.pick(18, 14)}
                w={v.pick(196, 128)}
                h={v.pick(84, 54)}
                size={v.pick(18, 13)}
                label={ko ? "아직 없음" : "none yet"}
                mono={false}
                tone="ghost"
              />
            )}
            <Zone
              {...boot}
              w={v.pick(290, 182)}
              h={v.pick(190, 116)}
              label={ko ? "부팅 때 띄울 목록" : "Started at boot"}
              size={small}
              on={s.reading === "Install" || s.look === "list"}
              tone="violet"
            />
            <Block
              key={s.linked ? "link" : "nolink"}
              x={boot.x}
              y={boot.y + v.pick(18, 14)}
              from={s.linked ? gear : undefined}
              w={v.pick(196, 128)}
              h={v.pick(84, 54)}
              size={v.pick(s.linked ? 22 : 18, s.linked ? 15 : 13)}
              label={s.linked ? "app.service" : ko ? "비어 있음" : "empty"}
              sub={s.linked ? (ko ? "링크" : "link") : undefined}
              mono={s.linked}
              tone={s.linked ? "violet" : "ghost"}
              lift={s.look === "list"}
              after={s.reading === "Install" ? 1 : 0}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
