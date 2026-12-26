"use client";

// 지금과 부팅 때 (OS-010): 왼쪽 칸이 디스크(링크), 오른쪽 칸이 메모리(프로세스), 가운데 톱니바퀴가 systemd 다.
import { Block, Cross, Device, ScenePlayer, Wire, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function SystemdEnableAndStartScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "start 는 지금, enable 은 부팅 때" : "start is for now, enable is for the boot"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const disk = v.pick({ x: 208, y: 320 }, { x: 104, y: 328 });
        const memory = v.pick({ x: 752, y: 320 }, { x: 296, y: 328 });
        const gear = v.pick({ x: 480, y: 300 }, { x: 200, y: 148 });
        const zone = { w: v.pick(320, 184), h: v.pick(290, 188) };
        const inner = { w: v.pick(236, 150), h: v.pick(82, 62) };
        const top = v.pick(-42, -26);
        const bottom = v.pick(72, 52);
        const command = s.command === "power off" || s.command === "boot" ? null : s.command;
        const label = command
          ? `systemctl ${command} app`
          : s.command === "power off"
            ? ko
              ? "전원 끄기"
              : "power off"
            : s.command === "boot"
              ? ko
                ? "다시 켜기"
                : "boot"
              : ko
                ? "명령 없음"
                : "no command";
        const booting = s.command === "boot";
        return (
          <>
            <Zone
              key="disk"
              {...disk}
              {...zone}
              label={ko ? "디스크" : "Disk"}
              size={v.pick(20, 14)}
              tone="violet"
              on={s.touched === "disk"}
            />
            <Zone
              key="memory"
              {...memory}
              {...zone}
              label={ko ? "메모리" : "Memory"}
              size={v.pick(20, 14)}
              tone="done"
              on={s.touched === "memory" && s.running}
            />
            <Wire
              key="todisk"
              from={v.pick(
                booting ? { x: 372, y: 300 } : { x: 420, y: 300 },
                booting ? { x: 128, y: 230 } : { x: 172, y: 184 },
              )}
              to={v.pick(
                booting ? { x: 420, y: 300 } : { x: 372, y: 300 },
                booting ? { x: 172, y: 184 } : { x: 128, y: 230 },
              )}
              active={s.touched === "disk" || (booting && s.linked)}
              tone="violet"
              arrow
            />
            <Wire
              key="tomemory"
              from={v.pick({ x: 540, y: 300 }, { x: 228, y: 184 })}
              to={v.pick({ x: 588, y: 300 }, { x: 272, y: 230 })}
              active={s.touched === "memory" && !s.off}
              tone={s.running ? "done" : "focus"}
              arrow
            />
            <Block
              key="command"
              x={v.cx}
              y={v.pick(88, 58)}
              w={v.pick(400, 290)}
              h={v.pick(56, 42)}
              size={v.pick(22, 16)}
              label={label}
              mono={command !== null}
              tone={s.refused ? "danger" : s.command ? "active" : "dark"}
              lift={s.command !== null}
            />
            {s.refused ? (
              <Cross x={v.pick(690, 346)} y={v.pick(60, 40)} r={v.pick(18, 13)} />
            ) : null}
            <Block
              key={s.masked ? "devnull" : "unitfile"}
              x={disk.x}
              y={disk.y + top}
              {...inner}
              size={v.pick(20, 14)}
              label={s.masked ? "/dev/null" : "app.service"}
              sub={
                s.masked
                  ? ko
                    ? "유닛 이름이 가는 곳"
                    : "where the name leads"
                  : ko
                    ? "유닛 파일"
                    : "unit file"
              }
              tone={s.masked ? "danger" : "dark"}
              lift={s.masked && s.touched === "disk"}
            />
            <Block
              key={s.linked ? "link" : "nolink"}
              x={disk.x}
              y={disk.y + bottom}
              {...inner}
              from={s.linked ? gear : undefined}
              size={v.pick(s.linked ? 20 : 18, s.linked ? 14 : 12.5)}
              label={
                s.linked
                  ? ko
                    ? "부팅 목록의 링크"
                    : "link for the boot"
                  : ko
                    ? "링크 없음"
                    : "no link"
              }
              sub={s.linked ? (ko ? "app.service 로 감" : "to app.service") : undefined}
              mono={false}
              tone={s.linked ? "violet" : "ghost"}
              lift={s.linked && (s.touched === "disk" || booting)}
            />
            <Device
              kind="gear"
              {...gear}
              size={v.pick(104, 58)}
              label="systemd"
              labelSize={v.pick(20, 13.5)}
              tone={s.off ? "dark" : s.command ? "active" : "idle"}
              dim={s.off}
            />
            <Block
              key={s.running ? "process" : "noprocess"}
              x={memory.x}
              y={memory.y + v.pick(14, 10)}
              {...inner}
              from={s.running ? gear : undefined}
              size={v.pick(s.running ? 22 : 18, s.running ? 15 : 12.5)}
              label={
                s.running
                  ? "server"
                  : s.off
                    ? ko
                      ? "꺼짐"
                      : "off"
                    : ko
                      ? "도는 것 없음"
                      : "nothing running"
              }
              sub={s.running ? (ko ? "app 의 프로세스" : "app's process") : undefined}
              mono={s.running}
              tone={s.running ? "done" : "ghost"}
              lift={s.running && s.touched === "memory"}
              after={booting ? 1 : 0}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
