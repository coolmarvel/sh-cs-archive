"use client";

// 네트워크 너머의 링크 (OS-025). 왼쪽이 내 컴퓨터, 오른쪽이 서버다. 보라는 링크, 회색은 대상 폴더, 파랑은 지금 오가는 것,
// 초록은 열리거나 켜진 것, 빨강과 가위표는 꺼져 있어 따라가지 않는 것이다.
import { Block, Cross, Wire, scene, type StageView, type Tone } from "@/components/stage";
import {
  DEFAULTS,
  describe,
  resolve,
  scenarios,
  type NetLinkState,
  type Route,
  type RouteState,
  type VisitState,
} from "./frames";
import { pair, pairFrame, pairNote } from "./pair";

type Words = (ko: string, en: string) => string;

const frame = (s: NetLinkState, v: StageView, say: Words) =>
  pairFrame(
    {
      bar: s.bar,
      left: say("내 컴퓨터", "my computer"),
      right: String.raw`${say("서버", "server")} \\server`,
    },
    v,
  );
const verdict = (note: string | null, bad: boolean, v: StageView) =>
  pairNote(note === null ? null : { text: note, tone: bad ? "danger" : "done" }, v);

function visit(s: VisitState, v: StageView, say: Words) {
  const p = pair(v);
  const goal = resolve(s.kind, s.written);
  const bad = s.phase === "refused";
  const mineGoal = goal.machine === "me";
  const asked = s.phase !== "ready";
  const told = s.kind === "symlink" && s.phase !== "asked";
  const working = s.phase === "worked" || bad;
  const rows = v.pick({ ask: -26, tell: 0, go: 26 }, { ask: -20, tell: 0, go: 20 });
  // 내가 푼 경로: 전체 경로면 아래의 내 폴더로, 상대 경로면 다시 서버의 폴더로
  const go = mineGoal
    ? { from: { x: p.left, y: p.under }, to: { x: p.left, y: p.over } }
    : { from: { x: p.out, y: p.a.y + rows.go }, to: { x: p.in, y: p.d.y } };
  const opened = s.phase === "returned";
  const folder: Tone = opened ? "done" : s.phase === "followed" ? "active" : "idle";
  return (
    <>
      {frame(s, v, say)}
      {asked ? (
        <Wire
          key={`ask-${s.link}`}
          from={{ x: p.out, y: p.a.y + rows.ask }}
          to={{ x: p.in, y: p.a.y + rows.ask }}
          free
          arrow
          active
        />
      ) : null}
      {told ? (
        <Wire
          key={`tell-${s.link}`}
          from={{ x: p.in, y: p.a.y + rows.tell }}
          to={{ x: p.out, y: p.a.y + rows.tell }}
          free
          arrow
          active
          tone="violet"
        />
      ) : null}
      {s.phase === "followed" || opened ? (
        <Wire
          key="follow"
          from={{ x: p.right, y: p.under }}
          to={{ x: p.right, y: p.over }}
          free
          arrow
          active
        />
      ) : null}
      {opened ? (
        <Wire
          key="content"
          from={{ x: p.in, y: p.d.y }}
          to={{ x: p.out, y: p.a.y + rows.go }}
          free
          arrow
          active
          tone="done"
        />
      ) : null}
      {working ? (
        <Wire
          key={`go-${s.link}-${bad}`}
          {...go}
          free
          arrow={!bad}
          broken={bad}
          active
          tone={bad ? "danger" : "active"}
        />
      ) : null}
      <Block
        key="opener"
        {...p.a}
        size={p.size}
        mono={false}
        label={say("내 윈도우", "my Windows")}
        sub={s.mine}
        tone={
          bad ? "danger" : opened ? "done" : asked && s.phase !== "followed" ? "active" : "idle"
        }
      />
      <Block
        key="my-data"
        {...p.b}
        size={p.size}
        label={String.raw`C:\data`}
        sub={say("내 폴더", "my folder")}
        dim={!(mineGoal && working) && s.phase !== "ready"}
      />
      <Block
        key={`link-${s.link}`}
        {...p.c}
        size={p.size}
        label={`share\\${s.link}`}
        sub={s.written}
        tone="violet"
        lift={s.phase === "ready" || s.phase === "told"}
      />
      <Block
        key={`folder-${s.folder}`}
        {...p.d}
        size={p.size}
        label={s.folder}
        sub={say("서버의 폴더", "server's folder")}
        tone={folder}
        lift={opened}
        dim={mineGoal && told}
      />
      {bad ? (
        <Cross
          key="stop"
          x={(go.from.x + go.to.x) / 2}
          y={(go.from.y + go.to.y) / 2}
          r={v.pick(12, 9)}
        />
      ) : null}
      {verdict(s.note, bad, v)}
    </>
  );
}

function routes(s: RouteState, v: StageView, say: Words) {
  const p = pair(v);
  // 링크와 대상을 엇갈려 놓아 네 갈래의 선이 겹치지 않는다: 내 링크는 위, 서버의 링크는 아래
  const lines: Record<Route, { from: { x: number; y: number }; to: { x: number; y: number } }> = {
    L2L: { from: { x: p.left, y: p.under }, to: { x: p.left, y: p.over } },
    L2R: { from: { x: p.out, y: p.a.y }, to: { x: p.in, y: p.a.y } },
    R2R: { from: { x: p.right, y: p.over }, to: { x: p.right, y: p.under } },
    R2L: { from: { x: p.in, y: p.d.y }, to: { x: p.out, y: p.d.y } },
  };
  const shown = (["L2L", "L2R", "R2R", "R2L"] as const).filter(
    (r) => s.route === "all" || s.route === r,
  );
  const from = (side: "L" | "R") => shown.some((r) => r.startsWith(side));
  const to = (side: "L" | "R") => shown.some((r) => r.endsWith(side));
  const link = say("링크", "link");
  const target = say("대상", "target");
  const word = { size: p.size, mono: false };
  return (
    <>
      {frame(s, v, say)}
      {shown.map((r) => (
        <Wire
          key={r}
          {...lines[r]}
          free
          arrow={DEFAULTS[r]}
          broken={!DEFAULTS[r]}
          active
          tone={DEFAULTS[r] ? "done" : "danger"}
        />
      ))}
      <Block key="my-link" {...p.a} {...word} label={link} tone="violet" dim={!from("L")} />
      <Block key="my-target" {...p.b} {...word} label={target} dim={!to("L")} />
      <Block key="far-target" {...p.c} {...word} label={target} dim={!to("R")} />
      <Block key="far-link" {...p.d} {...word} label={link} tone="violet" dim={!from("R")} />
      {shown
        .filter((r) => !DEFAULTS[r])
        .map((r) => (
          <Cross
            key={`stop-${r}`}
            x={(lines[r].from.x + lines[r].to.x) / 2}
            y={(lines[r].from.y + lines[r].to.y) / 2}
            r={v.pick(12, 9)}
          />
        ))}
      {verdict(s.note, s.route !== "all" && !DEFAULTS[s.route], v)}
    </>
  );
}

export default scene(
  { ko: "네트워크 너머의 링크", en: "Links across a network" },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return s.view === "visit" ? visit(s, v, say) : routes(s, v, say);
  },
);
