"use client";

// 지난 시간으로 재는 timer (OS-012). 가로가 부팅한 뒤로 지난 분이다. 막대 하나가 서비스의 실행 한 번이고,
// 막대 위의 주황 화살표가 재는 구간이다. 왼쪽 끝이 재기 시작한 곳, 오른쪽 끝이 다음에 울릴 때다.
import { Block, Card, Pointer, Say, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  LENGTH,
  describe,
  history,
  runningIn,
  scenarios,
  type MonotonicState,
  type Setting,
} from "./frames";

const TICKS = [0, 30, 60, 90];

function Monotonic({ s, v, ko }: { s: MonotonicState; v: StageView; ko: boolean }) {
  const px = v.pick(7.4, 3.15);
  const x = (min: number) => v.pick(88, 34) + min * px;
  const lane = v.pick(318, 254);
  const line = v.pick(250, 200);
  const axis = v.pick(394, 316);
  const { runs, next } = history(s);
  const now = runningIn(s);
  /** 도는 동안에는 그 실행을 부른 구간을 남겨 둔다 */
  const measure = next ?? (now >= 0 ? runs[now].why : null);
  const min = (n: number) => (ko ? `${n}분` : `${n} min`);
  return (
    <>
      <Card
        key="timer"
        x={v.pick(290, 126)}
        y={v.pick(116, 82)}
        w={v.pick(404, 208)}
        size={v.pick(20, 13)}
        title="report.timer"
        tone="violet"
        rows={(Object.entries(s.rule) as [Setting, number][]).map(([name, value]) => ({
          value: `${name}=${value}min`,
          tone: measure?.by === name ? "focus" : undefined,
        }))}
      />
      <Block
        key="next"
        x={v.pick(712, 318)}
        y={v.pick(116, 82)}
        w={v.pick(364, 118)}
        h={v.pick(84, 64)}
        size={v.pick(24, 15)}
        mono={false}
        label={
          next
            ? min(next.to)
            : now >= 0
              ? ko
                ? v.narrow
                  ? "끝나면 정함"
                  : "일이 끝나면 정한다"
                : v.narrow
                  ? "after the job"
                  : "set when the job ends"
              : ko
                ? "없음"
                : "none"
        }
        sub={ko ? "다음에 울릴 때" : "next time"}
        tone={next ? "focus" : now >= 0 ? "ghost" : "danger"}
      />
      {measure ? (
        <Wire
          key={`measure${measure.by}${measure.from}`}
          from={{ x: x(measure.from), y: line }}
          to={{ x: x(measure.to) - v.pick(4, 2), y: line }}
          arrow
          active={next !== null}
          tone="focus"
        />
      ) : null}
      {measure ? (
        <Say
          key={`length${measure.by}${measure.from}`}
          x={x((measure.from + measure.to) / 2)}
          y={line - v.pick(24, 17)}
          text={min(measure.to - measure.from)}
          size={v.pick(20, 14)}
          tone="focus"
        />
      ) : null}
      {runs.map((run, i) => {
        const to = Math.min(s.now, run.from + LENGTH);
        const w = Math.max((to - run.from) * px, v.pick(30, 18));
        return (
          <Block
            key={`run${i}`}
            x={x(run.from) + w / 2}
            y={lane}
            from={{ x: x(run.from), y: lane }}
            w={w}
            h={v.pick(58, 46)}
            depth={v.pick(8, 5)}
            size={v.pick(20, 14)}
            mono={false}
            label={`${i + 1}`}
            tone={i === now ? "done" : run.why ? "idle" : "teal"}
            lift={i === now}
          />
        );
      })}
      <Wire
        key="axis"
        from={{ x: x(0) - v.pick(20, 12), y: axis }}
        to={{ x: x(107) + v.pick(20, 6), y: axis }}
        arrow
      />
      {TICKS.map((t) => (
        <Say
          key={`tick${t}`}
          x={x(t)}
          y={axis + v.pick(26, 18)}
          text={t ? min(t) : ko ? "부팅" : "boot"}
          size={v.pick(17, 12.5)}
          dim
        />
      ))}
      <Pointer
        key="now"
        x={x(s.now)}
        y={axis + v.pick(42, 30)}
        label={v.narrow && !ko ? `${s.now}` : min(s.now)}
        size={v.pick(17, 12.5)}
        mono={false}
      />
    </>
  );
}

export function MonotonicTimersScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "무엇에서부터 몇 분을 재나" : "Measuring minutes: from where?"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Monotonic({ s, v, ko })}
    </ScenePlayer>
  );
}
