"use client";

// 시작을 마친 때 (OS-010): 위의 세 지점을 server 가 차례로 지난다. 아래 화살표가 Type= 이 시작으로 치는 지점이다.
import { Block, Cross, Pointer, Say, ScenePlayer, Wire, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { COUNTS_AT, POINTS, describe, scenarios, type AppState, type TypeState } from "./frames";

const APP_TONE: Record<AppState, Tone> = {
  inactive: "idle",
  activating: "active",
  active: "done",
  failed: "danger",
};

export function SystemdServiceTypeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const name = ko
    ? { fork: "프로세스 생김", exec: "프로그램 실행", ready: "준비 끝" }
    : { fork: "process made", exec: "program runs", ready: "ready" };
  const next: Record<TypeState["next"], { sub: string; tone: Tone }> = {
    waiting: { sub: ko ? "기다림" : "waiting", tone: "idle" },
    started: { sub: ko ? "시작함" : "started", tone: "done" },
    refused: { sub: ko ? "접속 거절" : "refused", tone: "danger" },
    connected: { sub: ko ? "접속 성공" : "connected", tone: "done" },
  };
  return (
    <ScenePlayer
      title={ko ? "Type=: 언제 시작을 마쳤다고 칠까" : "Type=: when does it count as started"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const x = {
          fork: v.pick(190, 70),
          exec: v.pick(480, 200),
          ready: v.pick(770, 330),
        };
        const y = v.pick(232, 178);
        const w = v.pick(210, 112);
        const h = v.pick(60, 44);
        const up = v.pick(82, 58);
        const reached = s.at ? POINTS.indexOf(s.at) : -1;
        const counted = COUNTS_AT[s.type];
        const app = v.pick({ x: 300, y: 430 }, { x: 104, y: 368 });
        const other = v.pick({ x: 700, y: 430 }, { x: 296, y: 368 });
        const token = { x: s.at ? x[s.at] : x.fork, y: y - up };
        return (
          <>
            {POINTS.slice(1).map((p, i) => (
              <Wire
                key={p}
                from={{ x: x[POINTS[i]] + w / 2 + 4, y }}
                to={{ x: x[p] - w / 2 - 4, y }}
                active={reached === i + 1}
                tone={s.broken ? "danger" : "active"}
                arrow
              />
            ))}
            <Wire
              key="after"
              from={{ x: app.x + v.pick(156, 88), y: app.y }}
              to={{ x: other.x - v.pick(136, 84), y: other.y }}
              active={s.next === "started"}
              tone="done"
              arrow
            />
            <Wire
              key="call"
              from={{ x: other.x + v.pick(60, 34), y: other.y - v.pick(48, 40) }}
              to={{ x: x.ready + v.pick(-10, 0), y: y + h / 2 + 6 }}
              active={s.calling}
              tone={s.next === "refused" ? "danger" : "done"}
              broken={!s.calling}
              dim={!s.calling}
              arrow
            />
            {v.narrow ? null : <Say key="aftersay" x={508} y={404} text="After=" size={17} mono />}
            {POINTS.map((p, i) => (
              <Block
                key={p}
                x={x[p]}
                y={y}
                w={w}
                h={h}
                size={v.pick(20, 13.5)}
                mono={false}
                label={name[p]}
                tone={s.broken && s.at === p ? "danger" : i <= reached ? "active" : "dark"}
              />
            ))}
            <Block
              key="type"
              x={v.pick(480, 200)}
              y={v.pick(66, 54)}
              w={v.pick(260, 170)}
              h={v.pick(48, 36)}
              size={v.pick(22, 16)}
              label={`Type=${s.type}`}
              tone="violet"
            />
            {s.at ? (
              <Block
                key="server"
                {...token}
                from={{ x: x.fork, y: y }}
                w={v.pick(170, 104)}
                h={v.pick(56, 42)}
                size={v.pick(20, 14)}
                label="server"
                sub={s.preparing ? (ko ? "설정 읽는 중" : "loading") : undefined}
                tone={s.broken ? "danger" : s.at === "ready" ? "done" : "active"}
                dim={s.broken}
                lift={!s.broken}
              />
            ) : null}
            <Pointer
              key="count"
              x={x[counted]}
              y={y + h / 2 + 6}
              label={
                v.narrow
                  ? ko
                    ? "시작으로 침"
                    : "started"
                  : ko
                    ? "여기서 시작으로 침"
                    : "started here"
              }
              mono={false}
              size={v.pick(18, 12.5)}
              tone="violet"
            />
            <Block
              key="app"
              {...app}
              w={v.pick(300, 170)}
              h={v.pick(84, 64)}
              size={v.pick(22, 14.5)}
              label="app.service"
              sub={s.app}
              tone={APP_TONE[s.app]}
              lift={s.at === counted && !s.broken}
            />
            <Block
              key="next"
              {...other}
              w={v.pick(260, 160)}
              h={v.pick(84, 64)}
              size={v.pick(22, 14.5)}
              label="next.service"
              sub={next[s.next].sub}
              tone={next[s.next].tone}
              lift={s.next !== "waiting"}
            />
            {s.calling && s.next === "refused" ? (
              <Cross x={v.pick(765, 330)} y={v.pick(328, 268)} r={v.pick(18, 13)} />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
