"use client";

// 겹쳐 도는 작업과 flock (OS-012). 위가 표에 적은 명령과 자물쇠, 아래가 시간 줄이다. 막대 하나가 실행 한 번이고
// 점선은 자물쇠를 기다린 시간이다. 세로 줄이 지금이다.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { LENGTH, describe, phase, running, runs, scenarios, type OverlapState } from "./frames";

/** 시간 줄에 그리는 끝 (분) */
const END = 20;

function Overlap({ s, v, ko }: { s: OverlapState; v: StageView; ko: boolean }) {
  const px = v.pick(36, 15);
  const at = (t: number) => v.pick(166, 68) + Math.min(t, END) * px;
  const rowY = (i: number) => v.pick(206 + i * 58, 168 + i * 54);
  const axis = v.pick(442, 390);
  const h = v.pick(40, 32);
  const busy = running(s);
  const lock = s.mode !== "plain";
  const command =
    s.mode === "plain"
      ? "report.sh"
      : s.mode === "skip"
        ? "flock -n app.lock report.sh"
        : "flock app.lock report.sh";
  return (
    <>
      <Block
        key="command"
        x={v.pick(330, 156)}
        y={v.pick(94, 66)}
        w={v.pick(490, 266)}
        h={v.pick(76, 56)}
        size={v.pick(22, 14)}
        label={command}
        sub={ko ? "5분마다 띄우고, 한 번에 7분" : "started every 5 min, takes 7"}
        tone="violet"
      />
      {lock ? (
        <Device
          key="lock"
          kind="lock"
          x={v.pick(664, 342)}
          y={v.pick(88, 52)}
          size={v.pick(82, 52)}
          tone={busy.length ? "focus" : "idle"}
          lift={busy.length > 0}
        />
      ) : null}
      {lock ? (
        <Say
          key="holder"
          x={v.pick(718, 342)}
          y={v.pick(94, 92)}
          text={
            busy.length
              ? ko
                ? `${busy[0]}번째가 쥠`
                : `held by no. ${busy[0]}`
              : ko
                ? "풀림"
                : "free"
          }
          size={v.pick(21, 13)}
          anchor={v.narrow ? "middle" : "start"}
        />
      ) : (
        <Block
          key="count"
          x={v.pick(758, 342)}
          y={v.pick(94, 66)}
          w={v.pick(244, 74)}
          h={v.pick(76, 56)}
          size={v.pick(22, 14)}
          label={ko ? `${busy.length}개` : `${busy.length}`}
          sub={
            v.narrow ? (ko ? "함께 돎" : "at once") : ko ? "지금 함께 도는 수" : "running at once"
          }
          tone={busy.length > 1 ? "danger" : "idle"}
          mono={false}
        />
      )}
      {runs(s.mode).map((run, i) => {
        const p = phase(run, s.now);
        const y = rowY(i);
        const from = run.from ?? run.due;
        const to = Math.min(s.now, from + LENGTH);
        const width = Math.max((Math.min(to, END) - from) * px, v.pick(14, 8));
        const waited = (Math.min(s.now, from) - run.due) * px;
        const overlap = p === "running" && busy.length > 1;
        const tone: Tone = p === "done" ? "idle" : overlap ? "danger" : "done";
        return [
          <Say
            key={`name${i}`}
            x={v.pick(140, 56)}
            y={y}
            text={ko ? `${i + 1}번째` : `no. ${i + 1}`}
            size={v.pick(18, 13)}
            anchor="end"
            dim={p === "future"}
          />,
          p !== "future" && p !== "refused" && waited > 0 ? (
            <Block
              key={`wait${i}`}
              x={at(run.due) + waited / 2}
              y={y}
              from={{ x: at(run.due), y }}
              w={waited}
              h={h}
              tone="ghost"
            />
          ) : null,
          p === "running" || p === "done" ? (
            <Block
              key={`bar${i}`}
              x={at(from) + width / 2}
              y={y}
              from={{ x: at(from), y }}
              w={width}
              h={h}
              depth={v.pick(7, 5)}
              tone={tone}
              lift={p === "running"}
            />
          ) : null,
          p === "refused" ? (
            <Cross key={`no${i}`} x={at(run.due)} y={y} r={v.pick(15, 11)} />
          ) : null,
          p === "refused" ? (
            <Say
              key={`why${i}`}
              x={at(run.due) - v.pick(28, 18)}
              y={y}
              text={ko ? "바로 끝남" : "gave up"}
              size={v.pick(18, 13)}
              anchor="end"
            />
          ) : null,
        ];
      })}
      <Wire
        key="axis"
        from={{ x: at(0) - v.pick(16, 8), y: axis }}
        to={{ x: at(END) + v.pick(28, 16), y: axis }}
        arrow
      />
      {[0, 5, 10, 15].map((t) => (
        <Say
          key={`tick${t}`}
          x={at(t)}
          y={axis + v.pick(28, 22)}
          text={ko ? `${t}분` : `${t} min`}
          size={v.pick(17, 12.5)}
          dim={t !== s.now}
        />
      ))}
      <Wire
        key="now"
        from={{ x: at(s.now), y: rowY(0) - h / 2 - v.pick(16, 12) }}
        to={{ x: at(s.now), y: axis }}
        active
        tone="focus"
      />
    </>
  );
}

export function CronOverlapAndFlockScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "5분마다 뜨는 7분짜리 작업" : "A 7-minute job started every 5 minutes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Overlap({ s, v, ko })}
    </ScenePlayer>
  );
}
