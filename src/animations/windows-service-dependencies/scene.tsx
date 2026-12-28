"use client";

// 서비스의 의존 관계 (OS-009). 탑의 아래에 놓인 것이 먼저 떠야 하는 것이다. 회색 화살표는 "이것이 있어야 한다" 는 뜻이다.
// 옆(좁은 화면은 위)의 상자는 지금 받은 요청이고, 알약의 숫자는 띄우거나 멈춘 차례다.
import { Block, Pill, Say, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { NAMES, NEEDS, describe, scenarios, type Ask, type Cell, type DependState } from "./frames";

const CELL_TONE: Record<Cell, Tone> = {
  STOPPED: "ghost",
  RUNNING: "done",
  failed: "danger",
  closing: "active",
};

function draw(s: DependState, v: StageView, ko: boolean) {
  const cell: Record<Cell, string> = ko
    ? { STOPPED: "STOPPED", RUNNING: "RUNNING", failed: "시작 실패", closing: "정리하는 중" }
    : { STOPPED: "STOPPED", RUNNING: "RUNNING", failed: "failed to start", closing: "cleaning up" };
  const verb: Record<Ask, string> = ko
    ? { start: "시작하라", stop: "멈춰라", shutdown: "컴퓨터를 끈다" }
    : { start: "start", stop: "stop", shutdown: "shut down" };
  const box = { w: v.pick(300, 208), h: v.pick(92, 66) };
  // 컴퓨터를 끌 때는 차례 알약이 없어 그만큼 가운데로 옮긴다
  const off = s.ask === "shutdown";
  const x = v.pick(620, 176) + (off ? v.pick(44, 18) : 0);
  const y = (i: number) => v.pick(118, 158) + i * v.pick(152, 116);
  const ask = {
    x: v.pick(222, 200) + (off ? v.pick(44, -6) : 0),
    y: v.pick(270, 54),
    w: v.pick(270, 250),
    h: v.pick(120, 62),
  };
  const at = s.target ? NAMES.indexOf(s.target) : -1;
  const tone: Tone = s.code ? "danger" : s.ask ? "focus" : "dark";
  // 요청은 부탁받은 서비스로 간다. 컴퓨터를 끌 때는 받는 서비스가 정해져 있지 않아 선을 긋지 않는다
  const reach = at >= 0 && !v.narrow;
  return (
    <>
      <Block
        key="ask"
        {...ask}
        size={v.pick(26, 18)}
        mono={false}
        label={
          s.ask
            ? s.target
              ? ko
                ? `${s.target} 를 ${verb[s.ask]}`
                : `${verb[s.ask]} ${s.target}`
              : verb[s.ask]
            : ko
              ? "요청 없음"
              : "no request"
        }
        sub={s.code ? (ko ? `오류 ${s.code}` : `error ${s.code}`) : undefined}
        tone={tone}
        lift={s.ask !== null && s.now.length === 0}
        dim={!s.ask}
      />
      {reach ? (
        <Wire
          key={`ask${s.target}`}
          from={{ x: ask.x + ask.w / 2 + 24, y: ask.y + (at - 1) * 24 }}
          to={{ x: x - box.w / 2 - 14, y: y(at) }}
          tone={tone}
          active={s.order.length === 0}
          broken={s.code !== null}
          dim={s.order.length > 0}
          arrow
        />
      ) : null}
      {NAMES.map((name, i) =>
        NEEDS[name] ? (
          <Say
            key={`word${name}`}
            x={x + v.pick(18, 14)}
            y={(y(i) + y(i + 1)) / 2 + v.pick(-3, -3)}
            anchor="start"
            size={v.pick(17, 13)}
            text={ko ? "있어야 한다" : "needs"}
            dim
          />
        ) : null,
      )}
      {NAMES.map((name, i) =>
        NEEDS[name] ? (
          <Wire
            key={`needs${name}`}
            from={{ x, y: y(i) + box.h / 2 + v.pick(12, 9) }}
            to={{ x, y: y(i + 1) - box.h / 2 - v.pick(18, 15) }}
            tone="idle"
            arrow
          />
        ) : null,
      )}
      {NAMES.map((name, i) => {
        const now = s.now.includes(name);
        return (
          <Block
            key={name}
            x={x}
            y={y(i)}
            {...box}
            size={v.pick(28, 20)}
            label={name}
            sub={cell[s.cells[name]]}
            tone={s.code && now ? "danger" : CELL_TONE[s.cells[name]]}
            lift={now && s.cells[name] !== "STOPPED"}
          />
        );
      })}
      {s.order.map((name, i) => (
        <Pill
          key={`order${name}`}
          x={x + box.w / 2 + v.pick(76, 58)}
          y={y(NAMES.indexOf(name))}
          text={ko ? `${i + 1}번째` : ["1st", "2nd", "3rd"][i]}
          size={v.pick(20, 14)}
          tone={i === s.order.length - 1 ? "focus" : "idle"}
        />
      ))}
    </>
  );
}

export function WindowsServiceDependenciesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "먼저 떠야 하는 서비스" : "Services that must run first"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
