"use client";

// 초록이 확정된 값과 끝난 쪽, 주황이 줄을 붙든 쪽, 빨강이 기다리는 쪽과 고리와 되돌려진 쪽, 점선이 빈 자리다 (DB-006).
import { Block, Pill, ScenePlayer, Wire, type Point, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawLanes, type Lane } from "../row-locks/lanes";
import { describe, scenarios, type DeadlockState, type Who } from "./frames";

const signed = (n: number) => (n < 0 ? `-${-n}` : `+${n}`);
/** 이름 뒤의 조사. 1 과 3 은 받침이 있고 2 는 없다 */
const named = (w: Who, closed: string, open: string) => `${w} ${w === "T2" ? open : closed}`;

function lanes(s: DeadlockState, v: StageView, ko: boolean) {
  const first = s.keys[0];
  const list = s.keys.map((key): Lane => {
    const h = s.held[key];
    const w = s.line[key][0];
    const note = (): Lane["note"] => {
      if (s.victim && key === first)
        return {
          text: ko ? `${named(s.victim, "을", "를")} 되돌림` : `${s.victim} rolled back`,
          tone: "danger",
          at: "held",
        };
      if (s.found && h && w)
        return {
          text: ko
            ? `${named(w.who, "이", "가")} ${named(h.who, "을", "를")} 기다림`
            : `${w.who} waits for ${h.who}`,
          tone: "danger",
          at: "held",
        };
    };
    return {
      key,
      item: {
        label: `${key} ${s.rows[key]}`,
        tone: "done",
        lift: s.done.length > 0 && !h && s.now.length > 0,
      },
      holders: h
        ? [
            {
              id: `${h.who}-${key}`,
              label: h.who,
              sub: ko ? `쓴 값 ${h.draft}` : `wrote ${h.draft}`,
              tone: "focus",
              lift: s.found || s.now.includes(h.who) || (s.victim !== null && key === first),
            },
          ]
        : [],
      waiters: s.line[key].map((x) => ({
        id: `${x.who}-${key}`,
        label: x.who,
        sub: signed(x.by),
        tone: "danger",
        lift: s.found || s.now.includes(x.who),
      })),
      note: note(),
    };
  });
  return drawLanes(v, list, { seats: 1, line: 2, lineNameLeft: true }, ko);
}

const TRIO: readonly Who[] = ["T1", "T2", "T3"];

function ring(s: DeadlockState, v: StageView, ko: boolean) {
  const w = v.pick(250, 142);
  const h = v.pick(104, 78);
  const at: Readonly<Record<Who, Point>> = {
    T1: { x: v.cx, y: v.pick(110, 86) },
    T2: { x: v.cx + v.pick(270, 104), y: v.pick(420, 366) },
    T3: { x: v.cx - v.pick(270, 104), y: v.pick(420, 366) },
  };
  const gone = !s.held.A || s.held.A.who !== "T1";
  const waits = s.keys.flatMap((k) =>
    s.line[k].flatMap(({ who }) => (s.held[k] ? [{ from: who, to: s.held[k].who, key: k }] : [])),
  );
  const state = (who: Who): { sub: string; tone: "idle" | "focus" | "danger" | "done" } => {
    if (s.done.includes(who)) return { sub: ko ? "끝남" : "done", tone: "done" };
    if (who === "T1" && gone)
      return { sub: ko ? "되돌려짐" : "rolled back", tone: s.victim ? "danger" : "idle" };
    const mine = s.keys.filter((k) => s.held[k]?.who === who);
    return {
      sub: ko ? `${mine.join(", ")} 를 붙듦` : `holds ${mine.join(", ")}`,
      tone: waits.some((x) => x.from === who) ? "danger" : "focus",
    };
  };
  /** 상자의 가장자리에서 가장자리로. 셋을 시계 방향으로 돈다 */
  const over = v.pick(30, 24); // 떠오른 상자의 윗면까지 비켜 선다
  const ends = (from: Who, to: Who): { from: Point; to: Point } => {
    const [a, b] = [at[from], at[to]];
    if (from === "T1")
      return {
        from: { x: a.x + w * 0.3, y: a.y + h / 2 + 8 },
        to: { x: b.x, y: b.y - h / 2 - over },
      };
    if (from === "T2")
      return { from: { x: a.x - w / 2 - 8, y: a.y }, to: { x: b.x + w / 2 + 14, y: b.y } };
    return {
      from: { x: a.x, y: a.y - h / 2 - over },
      to: { x: b.x - w * 0.3, y: b.y + h / 2 + 8 },
    };
  };
  return [
    waits.map((x) => {
      const e = ends(x.from, x.to);
      return (
        <Wire
          key={`wait-${x.from}-${x.to}`}
          from={e.from}
          to={e.to}
          tone="danger"
          active={s.found || s.now.includes(x.from)}
          arrow
        />
      );
    }),
    TRIO.map((who) => {
      const now = state(who);
      return (
        <Block
          key={`tx-${who}`}
          x={at[who].x}
          y={at[who].y}
          w={w}
          h={h}
          mono={false}
          size={v.pick(30, 20)}
          tone={now.tone}
          label={who}
          sub={now.sub}
          lift={s.found || s.now.includes(who)}
        />
      );
    }),
    <Pill
      key="ring-note"
      x={v.cx}
      y={v.pick(276, 240)}
      size={v.pick(18, 13)}
      tone={s.found ? "danger" : s.ring.length ? "danger" : "idle"}
      text={
        s.ring.length
          ? s.found
            ? ko
              ? "고리를 찾음"
              : "cycle found"
            : ko
              ? "한 바퀴 돌았다"
              : "full circle"
          : ko
            ? "고리 없음"
            : "no cycle"
      }
    />,
  ];
}

export function DatabaseDeadlockScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "서로를 기다리는 트랜잭션" : "Transactions waiting for each other"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "ring" ? ring(s, v, ko) : lanes(s, v, ko))}
    </ScenePlayer>
  );
}
