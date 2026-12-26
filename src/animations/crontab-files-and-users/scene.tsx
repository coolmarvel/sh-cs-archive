"use client";

// crontab 이 사는 세 곳 (OS-012). 첫 시나리오: 왼쪽 표 셋을 cron 이 읽고, 오른쪽에 명령이 누구로 도는지 보인다.
// 둘째 시나리오: 디스크의 표와 cron 이 메모리에 쥔 표가 언제 같아지나.
import {
  Block,
  Card,
  Cross,
  Device,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { accept, describe, scenarios, type PlacesState, type ReloadState } from "./frames";

function Places({ s, v, ko }: { s: PlacesState; v: StageView; ko: boolean }) {
  const y = (i: number) => v.pick(112 + i * 152, 74 + i * 134);
  const table = { x: v.pick(230, 200), w: v.pick(356, 352) };
  const gear = v.pick({ x: 516, y: y(1) }, { x: 0, y: 0 });
  const run = v.pick({ x: 784, w: 224, h: 84 }, { x: 236, w: 200, h: 40 });
  return (
    <>
      {v.narrow ? null : <Device key="cron" kind="gear" {...gear} size={92} label="cron" mono />}
      {s.tables.map((t, i) => {
        const verdict = accept(t);
        const on = s.look === t.id;
        const shown = s.shown.includes(t.id);
        /** 셋 다 읽힌 마지막 단계 */
        const all = s.look === null && shown;
        const parts = t.line.split(" ");
        const time = parts.slice(0, 5).join(" ");
        const wrong = shown && verdict.kind !== "ok";
        const tone: Tone = !shown ? "ghost" : wrong ? "danger" : on || all ? "done" : "idle";
        const runY = v.pick(y(i), y(i) + 62);
        const userless = verdict.kind === "ok" && t.id === "own";
        return [
          <Card
            key={`table-${t.id}`}
            x={table.x}
            y={y(i)}
            w={table.w}
            size={v.pick(17, 13)}
            title={t.id === "own" ? (ko ? "app 의 개인 표" : "app's own table") : t.place}
            tone={on ? "violet" : "dark"}
            lift={on}
            rows={[
              {
                value: `${time}  ${parts.slice(5).join("  ")}`,
              },
            ]}
          />,
          v.narrow ? null : (
            <Wire
              key={`in-${t.id}`}
              from={{ x: table.x + table.w / 2 + 14, y: y(i) }}
              to={{ x: gear.x - 58, y: gear.y + (i - 1) * 16 }}
              arrow
              active={on}
              tone={wrong ? "danger" : "active"}
              broken={shown && verdict.kind === "skipped"}
            />
          ),
          v.narrow || !shown || wrong ? null : (
            <Wire
              key={`out-${t.id}`}
              from={{ x: gear.x + 54, y: gear.y + (i - 1) * 16 }}
              to={{ x: run.x - run.w / 2 - 14, y: runY }}
              arrow
              active={on || all}
              tone="done"
            />
          ),
          <Block
            key={`run-${t.id}`}
            x={run.x}
            y={runY}
            w={run.w}
            h={run.h}
            size={v.pick(20, 14)}
            mono={shown && !wrong}
            label={
              !shown
                ? v.narrow
                  ? ko
                    ? "누구로 돌까?"
                    : "run as whom?"
                  : "?"
                : verdict.kind === "ok"
                  ? v.narrow
                    ? `${verdict.command} (${verdict.user})`
                    : verdict.command
                  : verdict.kind === "skipped"
                    ? ko
                      ? "읽지 않음"
                      : "not read"
                    : ko
                      ? "파일째 무시"
                      : "file ignored"
            }
            sub={
              v.narrow
                ? undefined
                : !shown
                  ? ko
                    ? "누구로 돌까"
                    : "run as whom?"
                  : verdict.kind === "ok"
                    ? ko
                      ? `${verdict.user} 로 돈다${userless ? " (주인)" : ""}`
                      : `runs as ${verdict.user}${userless ? " (owner)" : ""}`
                    : verdict.kind === "skipped"
                      ? ko
                        ? "기록 없음"
                        : "nothing logged"
                      : "bad username"
            }
            tone={tone}
            lift={on && shown && !wrong}
          />,
          wrong ? (
            <Cross
              key={`no-${t.id}`}
              x={run.x + run.w / 2 - v.pick(6, 4)}
              y={runY - run.h / 2 - v.pick(4, 2)}
              r={v.pick(13, 9)}
            />
          ) : null,
        ];
      })}
    </>
  );
}

function Reload({ s, v, ko }: { s: ReloadState; v: StageView; ko: boolean }) {
  const [h, m, sec] = s.clock.split(":").map(Number);
  const disk = v.pick({ x: 230, y: 290 }, { x: 200, y: 160 });
  const memory = v.pick({ x: 730, y: 290 }, { x: 200, y: 312 });
  const same = s.disk === s.memory;
  const act = ko
    ? { sleep: "자는 중", reread: "표를 다시 읽는다", compare: "시각을 견준다" }
    : { sleep: "asleep", reread: "reads the table again", compare: "compares the time" };
  const w = v.pick(320, 330);
  return (
    <>
      <Device
        key="clock"
        kind="clock"
        x={v.pick(230, 58)}
        y={v.pick(120, 66)}
        size={v.pick(96, 60)}
        minutes={(h - 4) * 60 + m + sec / 60}
        tone="idle"
      />
      <Block
        key="time"
        x={v.pick(480, 226)}
        y={v.pick(120, 66)}
        w={v.pick(340, 240)}
        h={v.pick(76, 52)}
        size={v.pick(24, 16)}
        label={s.clock}
        sub={`cron: ${act[s.act]}`}
        tone={s.act === "sleep" ? "dark" : "focus"}
        lift={s.act !== "sleep"}
      />
      <Card
        key="disk"
        {...disk}
        w={w}
        size={v.pick(18, 14)}
        title={ko ? "디스크의 표" : "the table on disk"}
        tone="violet"
        rows={[
          { value: s.disk, tone: same ? undefined : "focus" },
          {
            name: ko ? "바뀐 때" : "changed at",
            value: s.changed,
          },
        ]}
      />
      <Wire
        key="read"
        from={v.pick({ x: disk.x + w / 2 + 14, y: 290 }, { x: 200, y: disk.y + 54 })}
        to={v.pick({ x: memory.x - w / 2 - 10, y: 290 }, { x: 200, y: memory.y - 56 })}
        arrow
        active={s.act === "reread"}
        tone="active"
      />
      <Card
        key="memory"
        {...memory}
        w={w}
        size={v.pick(18, 14)}
        title={ko ? "cron 이 쥔 표" : "the table cron holds"}
        tone="dark"
        lift={s.act === "reread"}
        rows={[
          { value: s.memory, tone: s.act === "reread" ? "active" : undefined },
          {
            name: ko ? "디스크와" : "same as disk",
            value: same ? (ko ? "같다" : "yes") : ko ? "다르다" : "no",
            mono: false,
          },
        ]}
      />
      <Block
        key="job"
        x={v.cx}
        y={v.pick(434, 416)}
        w={v.pick(320, 240)}
        h={v.pick(58, 40)}
        size={v.pick(20, 14)}
        label="backup.sh"
        sub={
          v.narrow
            ? undefined
            : s.runs
              ? ko
                ? "지금 돈다"
                : "runs now"
              : ko
                ? "돌지 않는다"
                : "does not run"
        }
        tone={s.runs ? "done" : "ghost"}
        lift={s.runs}
      />
    </>
  );
}

export function CrontabFilesAndUsersScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "crontab 이 사는 세 곳" : "Three places for a crontab"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "places" ? Places({ s, v, ko }) : Reload({ s, v, ko }))}
    </ScenePlayer>
  );
}
