"use client";

// 이중 fork 와 프로세스 나무 (OS-019). 카드마다 PPID, PGID, SID, 터미널 네 줄을 적고,
// 같은 세션의 카드를 구역(Zone)으로 묶는다. setsid 가 성공하면 그 카드가 새 구역으로 옮겨 간다.
import { Block, Card, Pill, ScenePlayer, Wire, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type SProc, type TreeState } from "./frames";

export function DoubleForkAndProcessTreeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "이중 fork: 터미널과 끊긴 데몬 만들기"
          : "Double fork: making a daemon cut off from the terminal"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: TreeState, v) => {
        const eperm = s.mode === "eperm";
        const at: Record<number, Point> = {
          // setsid 실패 시나리오는 카드가 둘뿐이라 가운데로 모은다
          400: eperm
            ? v.pick({ x: 330, y: 270 }, { x: 105, y: 215 })
            : v.pick({ x: 190, y: 330 }, { x: 105, y: 150 }),
          401: eperm
            ? v.pick({ x: 630, y: 270 }, { x: 295, y: 215 })
            : v.pick({ x: 480, y: 330 }, { x: 295, y: 150 }),
          402: v.pick({ x: 770, y: 330 }, { x: 295, y: 338 }),
        };
        const init = v.pick({ x: 770, y: 112 }, { x: 105, y: 338 });
        const w = v.pick(250, 172);
        const size = v.pick(19, 13);
        const rowsN = 4;
        const cardH = rowsN * size * 1.55 + size * 0.9 + size * 1.5;
        const get = (pid: number) => s.procs.find((p) => p.pid === pid);
        // 세션마다 구역 하나. 구역은 그 세션 카드들을 감싼다
        const sessions = [...new Set(s.procs.map((p) => p.sid))];
        const pad = v.pick(16, 8);
        // 구역 이름이 들린 카드에 가리지 않게 넉넉히 둔다
        const labelH = v.pick(46, 34);
        const zoneOf = (sid: number) => {
          const ms = s.procs.filter((p) => p.sid === sid).map((p) => at[p.pid]);
          const x0 = Math.min(...ms.map((m) => m.x)) - w / 2 - pad;
          const x1 = Math.max(...ms.map((m) => m.x)) + w / 2 + pad;
          const y0 = Math.min(...ms.map((m) => m.y)) - cardH / 2 - pad - labelH;
          const y1 = Math.max(...ms.map((m) => m.y)) + cardH / 2 + pad;
          return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
        };
        const ttyText = (p: SProc) => p.tty ?? (ko ? "없음" : "none");
        const sessionLabel = (sid: number) => {
          const tty = s.procs.find((p) => p.sid === sid)?.tty;
          return ko
            ? `세션 ${sid}, ${tty ? `터미널 ${tty}` : "터미널 없음"}`
            : `session ${sid}, ${tty ? `terminal ${tty}` : "no terminal"}`;
        };
        const kid = get(402);
        return (
          <>
            {sessions.map((sid) => (
              <Zone
                key={`sess${sid === 300 ? 300 : "new"}`}
                {...zoneOf(sid)}
                label={sessionLabel(sid)}
                size={v.pick(17, 12)}
                on={s.focus !== null && get(s.focus)?.sid === sid && s.result?.ok === true}
              />
            ))}
            {s.mode === "double" ? (
              <Block
                key="init"
                {...init}
                w={v.pick(190, 150)}
                h={v.pick(70, 58)}
                tone={kid?.ppid === 1 ? "done" : "dark"}
                lift={kid?.ppid === 1 && s.focus === 402 && !s.done}
                label="PID 1"
                sub="init"
                mono={false}
                size={v.pick(20, 14)}
              />
            ) : null}
            {get(401) ? (
              <Wire
                key="w401"
                from={v.pick(
                  { x: at[400].x + w / 2 + 4, y: at[400].y },
                  { x: at[400].x + w / 2 + 2, y: at[400].y },
                )}
                to={v.pick(
                  { x: at[401].x - w / 2 - 6, y: at[401].y },
                  { x: at[401].x - w / 2 - 4, y: at[401].y },
                )}
                arrow
                dim={get(401)?.state === "zombie"}
              />
            ) : null}
            {kid && kid.ppid === 401 ? (
              <Wire
                key="w402"
                from={v.pick(
                  { x: at[401].x + w / 2 + 4, y: at[401].y },
                  { x: at[401].x, y: at[401].y + cardH / 2 + 2 },
                )}
                to={v.pick(
                  { x: at[402].x - w / 2 - 6, y: at[402].y },
                  { x: at[402].x, y: at[402].y - cardH / 2 - 4 },
                )}
                arrow
              />
            ) : null}
            {kid && kid.ppid === 1 ? (
              <Wire
                key="adopt"
                from={v.pick({ x: init.x, y: init.y + 35 }, { x: init.x + 75, y: init.y })}
                to={v.pick(
                  // 넓은 캔버스: 구역 이름을 가로지르지 않게 구역 윗변에서 멈춘다
                  { x: at[402].x, y: at[402].y - cardH / 2 - pad - labelH - 4 },
                  { x: at[402].x - w / 2 - 4, y: at[402].y },
                )}
                arrow
                active={s.focus === 402 && !s.done}
              />
            ) : null}
            {s.procs.map((p) => (
              <Card
                key={`p${p.pid}`}
                {...at[p.pid]}
                w={w}
                size={size}
                tone={
                  p.state === "zombie"
                    ? "ghost"
                    : p.pid === 400
                      ? "active"
                      : p.pid === 401
                        ? "teal"
                        : "violet"
                }
                dim={p.state === "zombie"}
                lift={s.focus === p.pid}
                from={p.pid === 400 ? undefined : (at[p.ppid] ?? at[401])}
                title={
                  p.state === "zombie"
                    ? ko
                      ? `PID ${p.pid} (좀비)`
                      : `PID ${p.pid} (zombie)`
                    : `PID ${p.pid}`
                }
                rows={[
                  { name: "PPID", value: String(p.ppid), tone: p.ppid === 1 ? "done" : undefined },
                  {
                    name: "PGID",
                    value: String(p.pgid),
                    tone: p.pgid === p.pid ? "focus" : undefined,
                  },
                  {
                    name: "SID",
                    value: String(p.sid),
                    tone: p.sid === p.pid ? "focus" : undefined,
                  },
                  { name: ko ? "터미널" : "Terminal", value: ttyText(p), mono: p.tty !== null },
                ]}
              />
            ))}
            {s.result ? (
              <Pill
                key="result"
                x={at[s.result.pid].x}
                y={eperm ? v.pick(410, 305) : v.pick(468, 236)}
                text={s.result.text}
                mono
                tone={s.result.ok ? "done" : "danger"}
                size={v.pick(18, 12.5)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
