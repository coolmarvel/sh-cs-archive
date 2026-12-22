// 조건 변수는 왜 if 가 아니라 while 인가 (레슨 mesa-semantics-and-while). 두 시나리오:
//   use-if     OSTEP 그림 30.9. C1 이 깨어나 m 을 다시 얻기 전에 C2 가 끼어들어 A 를 가져간다.
//              if 로 기다린 C1 은 조건을 다시 보지 않고 빈 버퍼에서 꺼내 언더플로가 난다.
//   use-while  같은 실행 차례지만 while 로 다시 확인한 C1 은 빈 버퍼를 보고 도로 cv 에서 잠든다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "P" | "C1" | "C2";
export const WHOS: readonly Who[] = ["P", "C1", "C2"];
export type Spot = "out" | "lockWait" | "room" | "cv";

export interface MesaState {
  mode: "use-if" | "use-while";
  spot: Record<Who, Spot>;
  done: Record<Who, boolean>;
  owner: Who | null;
  item: string | null;
  itemTouch: "write" | "read" | "err" | null;
  active: readonly Who[];
  underflow: boolean;
  rechecked: boolean;
  summary: boolean;
}

const clone = (s: MesaState): MesaState => structuredClone(s);

function init(mode: MesaState["mode"]): MesaState {
  return {
    mode,
    spot: { P: "out", C1: "out", C2: "out" },
    done: { P: false, C1: false, C2: false },
    owner: null,
    item: null,
    itemTouch: null,
    active: [],
    underflow: false,
    rechecked: false,
    summary: false,
  };
}

function commonPrefix(mode: MesaState["mode"]): MesaState[] {
  const out: MesaState[] = [init(mode)];
  const step = (fn: (s: MesaState) => void) => {
    const next = clone(out[out.length - 1]);
    next.itemTouch = null;
    fn(next);
    out.push(next);
  };

  // 1: C1 이 m 을 얻고 빈 버퍼를 본 뒤 wait(cv, m) 으로 cv 에서 잠듦
  step((s) => {
    s.spot.C1 = "cv";
    s.active = ["C1"];
  });
  // 2: P 가 m 을 얻어 A 를 버퍼에 넣음
  step((s) => {
    s.owner = "P";
    s.spot.P = "room";
    s.item = "A";
    s.itemTouch = "write";
    s.active = ["P"];
  });
  // 3: P 가 signal(cv) -> C1 이 cv 에서 나와 m 을 기다림 (Mesa: 힌트일 뿐)
  step((s) => {
    s.spot.C1 = "lockWait";
    s.active = ["P", "C1"];
  });
  // 4: P 가 unlock(m) 하고 끝남. C1 과 C2 가 m 을 두고 겨룸
  step((s) => {
    s.owner = null;
    s.spot.P = "out";
    s.done.P = true;
    s.spot.C2 = "lockWait";
    s.active = ["P", "C2"];
  });
  // 5: C2 가 C1 보다 먼저 m 을 얻음!
  step((s) => {
    s.owner = "C2";
    s.spot.C2 = "room";
    s.active = ["C2"];
  });
  // 6: C2 가 A 를 꺼내고 unlock(m) 뒤 끝남 -> 버퍼가 다시 빔!
  step((s) => {
    s.item = null;
    s.itemTouch = "read";
    s.owner = null;
    s.spot.C2 = "out";
    s.done.C2 = true;
    s.active = ["C2"];
  });
  // 7: 이제야 C1 이 m 을 다시 얻어 wait(cv, m) 에서 돌아옴
  step((s) => {
    s.owner = "C1";
    s.spot.C1 = "room";
    s.active = ["C1"];
  });
  return out;
}

export function runIf(): MesaState[] {
  const out = commonPrefix("use-if");
  const last = () => out[out.length - 1];

  // 8: if 라서 다시 확인하지 않고 빈 버퍼에서 꺼냄 -> 언더플로 오류!
  const err = clone(last());
  err.itemTouch = "err";
  err.underflow = true;
  err.active = ["C1"];
  out.push(err);

  // 9: 정리
  const sum = clone(err);
  sum.active = [];
  sum.summary = true;
  out.push(sum);
  return out;
}

export function runWhile(): MesaState[] {
  const out = commonPrefix("use-while");
  const last = () => out[out.length - 1];

  // 8: while 로 count == 0 을 다시 확인 -> 비었으므로 m 을 놓고 도로 cv 에서 잠듦!
  const back = clone(last());
  back.owner = null;
  back.spot.C1 = "cv";
  back.itemTouch = "read";
  back.rechecked = true;
  back.active = ["C1"];
  out.push(back);

  // 9: 정리
  const sum = clone(back);
  sum.itemTouch = null;
  sum.active = [];
  sum.summary = true;
  out.push(sum);
  return out;
}

export const describe = (s: MesaState): string =>
  `mode ${s.mode} | owner ${s.owner ?? "-"} | item ${s.item ?? "-"} | P:${s.spot.P} C1:${s.spot.C1} C2:${s.spot.C2}${s.underflow ? " | underflow" : ""}${s.rechecked ? " | rechecked" : ""}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<MesaState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const commonCaptions = (isIf: boolean) => [
    say(
      isIf
        ? "버퍼는 비어 있습니다. 소비자는 if 로 빈지 확인하고 wait 를 부릅니다."
        : "버퍼는 비어 있습니다. 이번에는 소비자가 while 로 조건을 다시 봅니다.",
      isIf
        ? "The buffer is empty. Consumers check once with if before calling wait."
        : "The buffer is empty. This time consumers check the condition in a while loop.",
    ),
    say(
      "C1 이 빈 버퍼를 보고 wait(cv, m) 으로 잠금을 놓으며 cv 에서 잠듭니다.",
      "C1 sees the empty buffer, releases m via wait(cv, m), and sleeps in cv.",
    ),
    say(
      "생산자 P 가 m 을 잠그고 버퍼에 A 를 넣습니다.",
      "Producer P locks m and puts A into the buffer.",
    ),
    say(
      "P 가 signal(cv) 를 부릅니다. 깨어난 C1 은 m 이 풀리기를 기다립니다.",
      "P calls signal(cv). C1 wakes from cv and waits to re-acquire m.",
    ),
    say(
      "P 가 m 을 놓고 끝납니다. 이때 새 소비자 C2 도 m 을 얻으려 줄 섭니다.",
      "P unlocks m and finishes. Now another consumer, C2, also wants m.",
    ),
    say(
      "스케줄러가 깨어난 C1 보다 C2 를 먼저 골라 C2 가 m 을 얻습니다.",
      "The scheduler lets C2 get m ahead of the woken C1.",
    ),
    say(
      "C2 가 A 를 꺼내고 m 을 놓으며 끝납니다. 버퍼가 다시 비었습니다.",
      "C2 takes A, unlocks m and finishes. The buffer is empty again.",
    ),
    say(
      "이제야 C1 이 m 을 다시 얻어 wait(cv, m) 다음 줄로 돌아옵니다.",
      "Only now does C1 re-acquire m and return from wait(cv, m).",
    ),
  ];

  const ifFrames: Frame<MesaState>[] = runIf().map((state, i) => ({
    state,
    caption: [
      ...commonCaptions(true),
      say(
        "if 는 다시 확인하지 않습니다. C1 이 빈 버퍼에서 꺼내려다 언더플로가 납니다.",
        "if does not re-check. C1 tries to take from the empty buffer and hits underflow.",
      ),
      say(
        "Mesa 의미론에서 신호는 힌트일 뿐입니다. if 로 기다리면 끼어들기에 무너집니다.",
        "Under Mesa semantics a signal is only a hint. Waiting with if breaks on preemption.",
      ),
    ][i],
  }));

  const whileFrames: Frame<MesaState>[] = runWhile().map((state, i) => ({
    state,
    caption: [
      ...commonCaptions(false),
      say(
        "while 로 count == 0 을 다시 확인합니다. 비었으므로 안전하게 다시 cv 에서 잠듭니다.",
        "while re-checks count == 0, sees it is empty, and safely sleeps in cv again.",
      ),
      say(
        "while 반복은 끼어들기와 가짜 깨어남을 모두 막습니다. 조건 변수는 늘 while 입니다.",
        "A while loop guards against both stolen items and spurious wakeups.",
      ),
    ][i],
  }));

  return [
    { label: say("if 로 기다림", "Wait with if"), frames: ifFrames },
    { label: say("while 로 확인", "Loop with while"), frames: whileFrames },
  ];
}
