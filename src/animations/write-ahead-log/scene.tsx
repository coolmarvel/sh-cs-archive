"use client";

// 위가 메모리, 아래가 디스크다. 넓은 화면에서는 왼쪽이 페이지, 오른쪽이 로그이고 좁은 화면에서는 위와 아래다.
// 주황은 메모리에만 있어 꺼지면 사라질 것, 초록은 디스크에 내려간 새 것, 회색은 바뀌지 않은 것이다 (DB-007).
import { Block, Pill, Say, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type LogState } from "./frames";
import { drawFloors, drawPage, floors } from "./log-actors";

function draw(s: LogState, v: StageView, ko: boolean) {
  const L = floors(v, s.logged, s.pages.length);
  const mono = s.pages[0].name === "A";
  const top = v.pick(52, 26);
  const txs = [
    ...s.committed.map((t) => ({
      t,
      tone: "done" as Tone,
      text: ko ? `${t} 확정` : `${t} committed`,
    })),
    ...s.running.map((t) => ({
      t,
      tone: "active" as Tone,
      text: ko ? `${t} 하는 중` : `${t} running`,
    })),
  ];
  const gap = {
    y1: L.memory + L.zone.h / 2 - v.pick(2, 1),
    y2: L.disk - L.zone.h / 2 + v.pick(4, 2),
  };
  const newest = s.log.length ? L.recordX(s.log.length - 1) : 0;
  return [
    drawFloors(v, L, ko, { alive: s.alive, logged: s.logged, pages: s.pages.length }),
    s.pages.map((p, i) =>
      p.memory === null
        ? null
        : drawPage(
            v,
            `memory-${p.name}`,
            { x: L.pageX(i), y: L.pageY.memory },
            L.page,
            { name: p.name, value: p.memory },
            { tone: p.dirty ? "focus" : "idle", lift: p.dirty && s.look !== "disk-pages", mono },
          ),
    ),
    s.pages.map((p, i) => {
      const isNew = p.disk !== (mono ? "100" : ko ? "비었음" : "empty");
      const odd = s.look === "mismatch";
      return drawPage(
        v,
        `disk-${p.name}`,
        { x: L.pageX(i), y: L.pageY.disk },
        L.page,
        { name: p.name, value: p.disk },
        {
          tone: odd ? "danger" : isNew ? "done" : "idle",
          lift: s.wrote.includes(p.name) || odd || s.look === "disk-pages",
          mono,
        },
      );
    }),
    s.log.map((r, i) => (
      <Block
        key={`log-${r.id}`}
        x={L.recordX(i)}
        y={r.onDisk ? L.recordY.disk : L.recordY.memory}
        {...L.record}
        depth={v.pick(9, 6)}
        size={v.pick(19, 13)}
        mono={r.kind === "change" && mono}
        tone={r.onDisk ? "done" : "focus"}
        lift={s.look === "disk-pages"}
        // 한 단계에 붙이고 바로 내린 기록도 메모리의 로그에서 내려온다
        from={r.onDisk ? { x: L.recordX(i), y: L.recordY.memory } : undefined}
        label={
          r.kind === "commit" ? (ko ? "확정" : "commit") : mono ? `${r.page}=${r.value}` : r.page
        }
        sub={r.kind === "commit" || mono ? r.tx : r.value}
      />
    )),
    v.narrow
      ? null
      : s.wrote.map((name) => {
          const x = L.pageX(s.pages.findIndex((p) => p.name === name));
          return (
            <Wire
              key={`down-${name}`}
              from={{ x, y: gap.y1 }}
              to={{ x, y: gap.y2 }}
              tone="active"
              active
              arrow
            />
          );
        }),
    !v.narrow && s.flushed ? (
      <Wire
        key="down-log"
        from={{ x: newest, y: gap.y1 }}
        to={{ x: newest, y: gap.y2 }}
        tone="active"
        active
        arrow
      />
    ) : null,
    txs.map((t, i) => (
      <Pill
        key={t.t}
        x={v.pick(140, 62) + i * v.pick(190, 118)}
        y={top}
        size={v.pick(19, 13)}
        text={t.text}
        tone={t.tone}
      />
    )),
    <Say
      key="writes"
      x={v.pick(910, 386)}
      y={top}
      anchor="end"
      size={v.pick(20, 13)}
      text={ko ? `디스크에 쓴 횟수 ${s.writes}` : `disk writes: ${s.writes}`}
    />,
  ];
}

export function WriteAheadLogScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "확정할 때 무엇을 내리나" : "What a commit has to flush"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
