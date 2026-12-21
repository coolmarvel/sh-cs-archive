// 스레드가 여럿일 때 fork 는 위험하다 (OS-019). 두 시나리오:
//   lock     T2 가 잠금을 쥔 채로 T1 이 fork 하면, 자식에는 T1 하나와 "T2 가 쥔" 잠금만 복사된다. 자식은 영원히 못 얻는다
//   cloexec  T1 이 열고 나중에 FD_CLOEXEC 를 다는 틈에 T2 가 fork 와 exec 를 하면 서술자가 새 프로그램으로 샌다
// fork(2): 자식은 부른 스레드 하나, 주소 공간은 잠금 상태까지 통째로. open(2): O_CLOEXEC 가 이 경합을 막는다.
// 자바로 치면 synchronized 블록 안에 있던 스레드만 빼고 JVM 을 복사한 꼴이라, 그 모니터는 아무도 놓아 줄 수 없다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Tid = "T1" | "T2";

export interface LockSide {
  threads: readonly Tid[];
  /** 잠금 m 을 쥔 스레드. 없으면 null */
  owner: Tid | null;
  /** T1 이 하는 일 */
  t1: "run" | "fork" | "wait" | "got" | "timeout";
}

export interface FdSide {
  /** 3번이 열려 있나, close-on-exec 표시가 있나 */
  fd3: { open: boolean; cloexec: boolean } | null;
  program: string;
}

export type ThreadState =
  | {
      mode: "lock";
      parent: LockSide;
      child: LockSide | null;
      focus: "parent" | "child" | null;
      done: boolean;
    }
  | {
      mode: "cloexec";
      /** O_CLOEXEC 로 열어 고친 길인가 */
      fixed: boolean;
      parent: FdSide;
      child: FdSide | null;
      /** 지금 일하는 스레드 */
      busy: Tid | null;
      done: boolean;
    };

/** 잠금 하나와 스레드 둘을 가진 프로세스. fork 는 부른 스레드 하나와 메모리(잠금 상태 포함)를 복사한다 */
export class LockProc {
  threads: Tid[] = ["T1", "T2"];
  owner: Tid | null = null;

  lock(t: Tid): boolean {
    if (!this.threads.includes(t)) throw new Error(`no thread ${t}`);
    if (this.owner !== null) return false;
    this.owner = t;
    return true;
  }

  unlock(t: Tid) {
    if (this.owner !== t) throw new Error("not the owner");
    this.owner = null;
  }

  fork(caller: Tid): LockProc {
    const c = new LockProc();
    c.threads = [caller];
    c.owner = this.owner;
    return c;
  }

  /** 쥔 스레드가 이 프로세스에 없으면 아무도 풀지 않으므로 시간 초과 (pthread_mutex_timedlock 의 ETIMEDOUT) */
  timedlock(t: Tid): "got" | "timeout" {
    if (this.owner === null) {
      this.owner = t;
      return "got";
    }
    if (!this.threads.includes(this.owner)) return "timeout";
    throw new Error(`would wait for ${this.owner}`);
  }
}

export function describe(s: ThreadState): string {
  if (s.mode === "lock") {
    const side = (x: LockSide | null) =>
      x ? `[${x.threads.join(",")}] m:${x.owner ?? "-"} T1:${x.t1}` : "none";
    return `lock parent ${side(s.parent)} child ${side(s.child)}`;
  }
  const side = (x: FdSide | null) =>
    x
      ? `${x.program} fd3:${x.fd3 ? `${x.fd3.open ? "open" : "closed"}${x.fd3.cloexec ? "+cloexec" : ""}` : "-"}`
      : "none";
  return `cloexec ${s.fixed ? "fixed" : "race"} parent ${side(s.parent)} child ${side(s.child)} busy ${s.busy ?? "-"}`;
}

export function scenarios(locale: Locale): Scenario<ThreadState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const lock = (): Frame<ThreadState>[] => {
    const p = new LockProc();
    let c: LockProc | null = null;
    let pt1: LockSide["t1"] = "run";
    let ct1: LockSide["t1"] = "run";
    const frames: Frame<ThreadState>[] = [];
    const push = (focus: "parent" | "child" | null, ko: string, en: string, done = false) =>
      frames.push({
        state: {
          mode: "lock",
          parent: { threads: [...p.threads], owner: p.owner, t1: pt1 },
          child: c ? { threads: [...c.threads], owner: c.owner, t1: ct1 } : null,
          focus,
          done,
        },
        caption: say(ko, en),
      });

    p.lock("T2");
    push(
      "parent",
      "부모에 스레드가 둘입니다. T2 가 잠금 m 을 쥐고 일하는 중입니다.",
      "The parent has two threads. T2 is working while holding lock m.",
    );
    pt1 = "fork";
    c = p.fork("T1");
    push(
      "child",
      "그때 T1 이 fork 합니다. 자식에는 T1 하나와, T2 가 쥔 상태의 m 이 복사됩니다.",
      "Then T1 forks. The child gets only T1, plus a copy of m still marked as held by T2.",
    );
    pt1 = "run";
    p.unlock("T2");
    push(
      "parent",
      "부모의 T2 는 일을 마치고 m 을 풉니다. 이 일은 부모 안에서만 일어납니다.",
      "In the parent, T2 finishes and unlocks m. That happens only inside the parent.",
    );
    pt1 = p.timedlock("T1") === "got" ? "got" : "timeout";
    push(
      "parent",
      "부모의 T1 은 m 을 얻습니다. 실험에서도 parent: got the lock 이었습니다.",
      "T1 in the parent gets m. The experiment printed parent: got the lock.",
    );
    ct1 = "wait";
    push(
      "child",
      "자식의 T1 이 m 을 기다립니다. 그런데 풀어 줄 T2 가 자식에는 없습니다.",
      "T1 in the child waits for m, but there is no T2 in the child to unlock it.",
    );
    ct1 = c.timedlock("T1");
    push(
      "child",
      "2초 뒤 시간 초과입니다. 시간 제한이 없었다면 자식은 영원히 멈췄을 것입니다.",
      "After 2 seconds it times out. Without a time limit, the child would hang forever.",
    );
    push(
      null,
      "그래서 여러 스레드 프로그램의 자식은 exec 전까지 안전한 함수만 부릅니다.",
      "So a child of a multithreaded program calls only safe functions until it execs.",
      true,
    );
    return frames;
  };

  const cloexec = (fixed: boolean): Frame<ThreadState>[] => {
    const frames: Frame<ThreadState>[] = [];
    let parent: FdSide = { fd3: null, program: "server" };
    let child: FdSide | null = null;
    const push = (busy: Tid | null, ko: string, en: string, done = false) =>
      frames.push({
        state: {
          mode: "cloexec",
          fixed,
          parent: { ...parent, fd3: parent.fd3 ? { ...parent.fd3 } : null },
          child: child ? { ...child, fd3: child.fd3 ? { ...child.fd3 } : null } : null,
          busy,
          done,
        },
        caption: say(ko, en),
      });

    parent = { ...parent, fd3: { open: true, cloexec: fixed } };
    push(
      "T1",
      fixed
        ? 'T1 이 open("secret", O_CLOEXEC) 로 3번을 얻습니다. 여는 순간 표시가 붙습니다.'
        : 'T1 이 open("secret") 으로 3번을 얻습니다. close-on-exec 표시는 아직 없습니다.',
      fixed
        ? 'T1 gets descriptor 3 with open("secret", O_CLOEXEC). The mark is set as it opens.'
        : 'T1 gets descriptor 3 with open("secret"). It has no close-on-exec mark yet.',
    );
    child = { fd3: parent.fd3 ? { ...parent.fd3 } : null, program: "server" };
    push(
      "T2",
      fixed
        ? "T2 가 같은 틈에 fork 합니다. 자식은 표시가 붙은 3번을 물려받습니다."
        : "그 틈에 T2 가 fork 합니다. 자식은 표시 없는 3번을 물려받습니다.",
      fixed
        ? "T2 forks at the same moment. The child inherits descriptor 3 with its mark."
        : "In that gap T2 forks. The child inherits descriptor 3 without the mark.",
    );
    if (!fixed) {
      parent = { ...parent, fd3: { open: true, cloexec: true } };
      push(
        "T1",
        "T1 이 fcntl 로 FD_CLOEXEC 를 답니다. 하지만 바뀐 것은 부모의 표뿐입니다.",
        "T1 sets FD_CLOEXEC with fcntl, but only the parent's table changes.",
      );
    }
    const kept = child.fd3 && !child.fd3.cloexec;
    child = {
      fd3: kept ? child.fd3 : child.fd3 ? { open: false, cloexec: true } : null,
      program: "helper",
    };
    push(
      null,
      fixed
        ? "자식이 helper 를 exec 하자 3번이 닫힙니다. 언제 fork 했어도 결과가 같습니다."
        : "자식이 helper 를 exec 합니다. 표시가 없던 3번은 secret 을 쥔 채 남습니다.",
      fixed
        ? "When the child execs helper, descriptor 3 is closed, no matter when the fork happened."
        : "The child execs helper. Descriptor 3 had no mark, so helper still holds secret.",
    );
    push(
      null,
      fixed
        ? "여는 순간 표시를 붙이면 틈이 없습니다. 여러 스레드 프로그램은 O_CLOEXEC 로 엽니다."
        : "여는 일과 표시를 다는 일 사이의 틈이 문제입니다. 다음 시나리오가 고친 길입니다.",
      fixed
        ? "Marking at open leaves no gap. Multithreaded programs open with O_CLOEXEC."
        : "The trouble is the gap between opening and marking. The next scenario fixes it.",
      true,
    );
    return frames;
  };

  return [
    { label: say("복사된 잠금", "A copied lock"), frames: lock() },
    { label: say("서술자가 새는 틈", "The leak gap"), frames: cloexec(false) },
    { label: "O_CLOEXEC", frames: cloexec(true) },
  ];
}
