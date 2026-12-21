"use client";

// 스레드가 여럿일 때 fork 는 위험하다 (OS-019). 왼쪽(좁은 화면은 위) 구역이 부모, 오른쪽(아래) 구역이 자식이다.
//   lock: 스레드 둘과 잠금 m. 자식 쪽에는 T2 자리가 점선(복사되지 않음)으로 남고, m 은 "T2 가 쥠" 그대로 복사된다.
//   cloexec: 스레드 둘과 3번 서술자. 표시(close-on-exec)가 언제 붙느냐에 따라 exec 뒤 3번이 남거나 닫힌다.
import {
  Block,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  scenarios,
  type FdSide,
  type LockSide,
  type ThreadState,
  type Tid,
} from "./frames";

type Lock = Extract<ThreadState, { mode: "lock" }>;
type Cloexec = Extract<ThreadState, { mode: "cloexec" }>;

/** 두 구역과 그 안의 자리. 넓으면 좌우, 좁으면 위아래 */
function layout(v: StageView) {
  const zoneW = v.pick(400, 384);
  const zoneH = v.pick(320, 196);
  const parent = v.pick({ x: 250, y: 265 }, { x: 200, y: 112 });
  const child = v.pick({ x: 710, y: 265 }, { x: 200, y: 336 });
  const slots = (z: Point) => ({
    t1: { x: z.x - v.pick(95, 95), y: z.y - v.pick(60, 14) },
    t2: { x: z.x + v.pick(95, 95), y: z.y - v.pick(60, 14) },
    item: { x: z.x, y: z.y + v.pick(70, 54) },
  });
  return { zoneW, zoneH, parent, child, p: slots(parent), c: slots(child) };
}

function lockActors(s: Lock, v: StageView, ko: boolean) {
  const L = layout(v);
  const bw = v.pick(160, 150);
  const bh = v.pick(76, 52);
  const size = v.pick(21, 14);
  const ownerText = (side: LockSide) =>
    side.owner === null
      ? ko
        ? "풀림"
        : "free"
      : ko
        ? `${side.owner} ${side.owner === "T1" ? "이" : "가"} 쥠`
        : `held by ${side.owner}`;
  const t1Text = (side: LockSide) =>
    ({
      run: ko ? "실행 중" : "running",
      fork: ko ? "fork 부름" : "calls fork",
      wait: ko ? "m 을 기다림" : "waiting for m",
      got: ko ? "m 을 얻음" : "got m",
      timeout: ko ? "시간 초과" : "timed out",
    })[side.t1];
  const t1Tone = (side: LockSide) =>
    side.t1 === "timeout"
      ? "danger"
      : side.t1 === "got"
        ? "done"
        : side.t1 === "wait"
          ? "focus"
          : "active";
  const t2Busy = s.parent.owner === "T2";
  return (
    <>
      <Zone
        key="zp"
        {...L.parent}
        w={L.zoneW}
        h={L.zoneH}
        label={ko ? "부모 PID 100" : "Parent PID 100"}
        size={v.pick(18, 12.5)}
        on={s.focus === "parent"}
      />
      <Block
        key="pt1"
        {...L.p.t1}
        w={bw}
        h={bh}
        tone={t1Tone(s.parent)}
        lift={s.focus === "parent" && s.parent.t1 !== "run"}
        label="T1"
        sub={t1Text(s.parent)}
        mono={false}
        size={size}
      />
      <Block
        key="pt2"
        {...L.p.t2}
        w={bw}
        h={bh}
        tone={t2Busy ? "violet" : "idle"}
        lift={s.focus === "parent" && !t2Busy && s.parent.t1 === "run"}
        label="T2"
        sub={t2Busy ? (ko ? "m 을 쥐고 일함" : "working, holds m") : ko ? "일을 마침" : "done"}
        mono={false}
        size={size}
      />
      <Block
        key="pm"
        {...L.p.item}
        w={v.pick(240, 200)}
        h={bh}
        tone={s.parent.owner === null ? "done" : "focus"}
        label={ko ? "잠금 m" : "lock m"}
        sub={ownerText(s.parent)}
        mono={false}
        size={size}
      />
      {s.child ? (
        <>
          {!v.narrow ? (
            <Wire
              key="fork"
              from={{ x: L.parent.x + L.zoneW / 2 + 6, y: L.parent.y }}
              to={{ x: L.child.x - L.zoneW / 2 - 8, y: L.child.y }}
              arrow
              active={s.focus === "child" && s.child.t1 === "run"}
            />
          ) : null}
          <Zone
            key="zc"
            {...L.child}
            w={L.zoneW}
            h={L.zoneH}
            label={ko ? "자식 PID 200" : "Child PID 200"}
            size={v.pick(18, 12.5)}
            on={s.focus === "child"}
          />
          <Block
            key="ct1"
            {...L.c.t1}
            w={bw}
            h={bh}
            tone={t1Tone(s.child)}
            lift={s.focus === "child"}
            from={L.p.t1}
            label="T1"
            sub={t1Text(s.child)}
            mono={false}
            size={size}
          />
          <Block
            key="ct2"
            {...L.c.t2}
            w={bw}
            h={bh}
            tone="ghost"
            label="T2"
            sub={ko ? "복사되지 않음" : "not copied"}
            mono={false}
            size={size}
          />
          <Block
            key="cm"
            {...L.c.item}
            w={v.pick(240, 200)}
            h={bh}
            tone={s.child.owner === null ? "done" : "focus"}
            from={L.p.item}
            label={ko ? "잠금 m (복사본)" : "lock m (copy)"}
            sub={ownerText(s.child)}
            mono={false}
            size={size}
          />
        </>
      ) : null}
      {s.child?.t1 === "timeout" && !v.narrow ? (
        <Pill
          key="etimedout"
          x={L.child.x}
          y={L.child.y + L.zoneH / 2 + 34}
          text="pthread_mutex_timedlock = ETIMEDOUT"
          mono
          tone="danger"
          size={17}
        />
      ) : null}
    </>
  );
}

function cloexecActors(s: Cloexec, v: StageView, ko: boolean) {
  const L = layout(v);
  const bw = v.pick(160, 150);
  const bh = v.pick(76, 52);
  const size = v.pick(21, 14);
  const fdSub = (side: FdSide) => {
    if (!side.fd3) return "-";
    if (!side.fd3.open) return ko ? "닫힘" : "closed";
    return side.fd3.cloexec ? "close-on-exec" : ko ? "표시 없음" : "no mark";
  };
  const fdTone = (side: FdSide) =>
    !side.fd3 ? "idle" : !side.fd3.open ? "ghost" : side.fd3.cloexec ? "teal" : "danger";
  // T1 은 열고 (경합 길에서는 나중에) 표시를 단다. T2 는 fork 한다
  const threadSub = (t: Tid) => {
    if (s.busy === t) {
      if (t === "T2") return "fork()";
      if (s.fixed) return "open(O_CLOEXEC)";
      return s.child ? "fcntl()" : "open()";
    }
    if (s.done || s.child?.program === "helper") return ko ? "일을 마침" : "done";
    if (t === "T1") return s.child ? (ko ? "fcntl 직전" : "about to fcntl") : ko ? "대기" : "idle";
    return s.child ? (ko ? "fork 끝냄" : "forked") : ko ? "대기" : "idle";
  };
  const execd = s.child?.program === "helper";
  const leaked = execd && s.child?.fd3?.open === true;
  return (
    <>
      <Zone
        key="zp"
        {...L.parent}
        w={L.zoneW}
        h={L.zoneH}
        label={ko ? "부모 PID 100 (server)" : "Parent PID 100 (server)"}
        size={v.pick(18, 12.5)}
        on={s.busy !== null}
      />
      {(["T1", "T2"] as const).map((t) => (
        <Block
          key={`p${t}`}
          {...(t === "T1" ? L.p.t1 : L.p.t2)}
          w={bw}
          h={bh}
          tone={s.busy === t ? "focus" : "active"}
          lift={s.busy === t}
          label={t}
          sub={threadSub(t)}
          mono={s.busy === t}
          size={size}
        />
      ))}
      {s.parent.fd3 ? (
        <Block
          key="pfd"
          {...L.p.item}
          w={v.pick(250, 210)}
          h={bh}
          tone={fdTone(s.parent)}
          label={ko ? "3번: secret" : "fd 3: secret"}
          sub={fdSub(s.parent)}
          mono={false}
          size={size}
        />
      ) : null}
      {s.child ? (
        <>
          {!v.narrow ? (
            <Wire
              key="fork"
              from={{ x: L.parent.x + L.zoneW / 2 + 6, y: L.parent.y }}
              to={{ x: L.child.x - L.zoneW / 2 - 8, y: L.child.y }}
              arrow
              active={s.busy === "T2"}
            />
          ) : null}
          <Zone
            key="zc"
            {...L.child}
            w={L.zoneW}
            h={L.zoneH}
            label={ko ? `자식 PID 200 (${s.child.program})` : `Child PID 200 (${s.child.program})`}
            size={v.pick(18, 12.5)}
            on={execd && !s.done}
          />
          <Block
            key="cthread"
            x={L.child.x}
            y={L.c.t1.y}
            w={v.pick(220, 200)}
            h={bh}
            tone={execd ? "violet" : "teal"}
            from={L.p.t2}
            label={execd ? "helper" : ko ? "T2 의 복사본" : "copy of T2"}
            sub={execd ? (ko ? "새 프로그램" : "new program") : ko ? "곧 exec" : "about to exec"}
            mono={false}
            size={size}
          />
          {s.child.fd3 ? (
            <Block
              key="cfd"
              {...L.c.item}
              w={v.pick(250, 210)}
              h={bh}
              tone={fdTone(s.child)}
              from={L.p.item}
              label={ko ? "3번: secret" : "fd 3: secret"}
              sub={fdSub(s.child)}
              mono={false}
              size={size}
            />
          ) : null}
        </>
      ) : null}
      {execd && !v.narrow ? (
        <Pill
          key="result"
          x={L.child.x}
          y={L.child.y + L.zoneH / 2 + 34}
          text={
            leaked
              ? ko
                ? "helper 가 secret 을 쥠"
                : "helper holds secret"
              : ko
                ? "exec 때 닫힘"
                : "closed at exec"
          }
          tone={leaked ? "danger" : "done"}
          size={18}
        />
      ) : null}
    </>
  );
}

export function ForkInThreadedProgramsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "스레드 둘인 프로세스가 fork 하면" : "When a two-thread process forks"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ThreadState, v) => (s.mode === "lock" ? lockActors(s, v, ko) : cloexecActors(s, v, ko))}
    </ScenePlayer>
  );
}
