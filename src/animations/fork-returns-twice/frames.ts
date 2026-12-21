// fork: 한 번 부르고 두 번 돌아온다 (OS-019). 작은 커널 모형이 프로세스 표를 들고 fork 를 실제로 돌린다.
// 자바로 치면 Kernel 은 Map<Integer, Proc> 하나를 가진 클래스이고, fork 는 값 하나를 복사해 새 열쇠(PID)로 넣는다.
// 열린 파일은 복사하지 않고 두 프로세스가 같은 객체를 가리킨다: 메모리는 따로, 파일 위치는 함께.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Proc {
  pid: number;
  ppid: number;
  x: number;
  /** fork() 가 이 프로세스에 돌려준 값. 아직 돌아오지 않았으면 null */
  ret: number | null;
}

/** 커널 안의 열린 파일 하나: 이름, 지금까지 쓴 글, 다음에 쓸 위치 */
export interface OpenFile {
  name: string;
  text: string;
  offset: number;
}

export interface ForkState {
  procs: readonly Proc[];
  /** 둘째 시나리오의 열린 파일. 두 프로세스의 3번이 모두 이것을 가리킨다 */
  file: OpenFile | null;
  /** 이 단계에서 보는 프로세스 */
  focus: readonly number[];
  /** 이 단계에서 바뀐 칸 */
  changed: "copy" | "ret" | "ids" | "x" | "write" | "all" | null;
}

/** 프로세스 표. PID 는 읽기 쉽게 100 단위로 준다(실제 번호는 돌릴 때마다 다르다) */
export class Kernel {
  private readonly table = new Map<number, Proc>();
  file: OpenFile | null = null;
  private next: number;

  constructor(first: Proc) {
    this.table.set(first.pid, first);
    this.next = first.pid + 100;
  }

  get(pid: number): Proc {
    const p = this.table.get(pid);
    if (!p) throw new Error(`no process ${pid}`);
    return p;
  }

  /** 부른 프로세스를 복사해 새 PID 로 넣는다. 반환값은 아직 어느 쪽에도 돌려주지 않는다 */
  fork(pid: number): number {
    const parent = this.get(pid);
    const child: Proc = { ...parent, pid: this.next, ppid: parent.pid, ret: null };
    this.next += 100;
    this.table.set(child.pid, child);
    return child.pid;
  }

  /** 커널이 한 프로세스로 돌아가며 값을 돌려준다 */
  returnTo(pid: number, value: number) {
    this.table.set(pid, { ...this.get(pid), ret: value });
  }

  setX(pid: number, x: number) {
    this.table.set(pid, { ...this.get(pid), x });
  }

  /** 3번에 쓴다. 위치는 열린 파일에 있으므로 누가 쓰든 같은 위치가 움직인다 */
  write(text: string) {
    if (!this.file) throw new Error("no open file");
    this.file = {
      ...this.file,
      text: this.file.text + text,
      offset: this.file.offset + text.length,
    };
  }

  list(): readonly Proc[] {
    return [...this.table.values()];
  }
}

export function describe(s: ForkState): string {
  const procs = s.procs
    .map((p) => `${p.pid}[ppid ${p.ppid} x ${p.x} ret ${p.ret ?? "-"}]`)
    .join(" ");
  const file = s.file ? ` | ${s.file.name} "${s.file.text}" offset ${s.file.offset}` : "";
  return `${procs}${file}`;
}

export function scenarios(locale: Locale): Scenario<ForkState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const twice = (): Frame<ForkState>[] => {
    const k = new Kernel({ pid: 100, ppid: 50, x: 1, ret: null });
    const frames: Frame<ForkState>[] = [];
    const push = (focus: number[], changed: ForkState["changed"], ko: string, en: string) =>
      frames.push({
        state: { procs: k.list(), file: null, focus, changed },
        caption: say(ko, en),
      });

    push(
      [100],
      null,
      "셸(PID 50)이 띄운 PID 100 이 x = 1 을 들고 fork() 를 부릅니다.",
      "PID 100, started by the shell (PID 50), holds x = 1 and calls fork().",
    );
    const child = k.fork(100);
    push(
      [child],
      "copy",
      `커널이 PID 100 을 복사해 PID ${child} 를 만듭니다. 아직 둘 다 돌아오기 전입니다.`,
      `The kernel copies PID 100 into a new PID ${child}. Neither side has returned yet.`,
    );
    k.returnTo(100, child);
    push(
      [100],
      "ret",
      `부모 쪽 fork() 가 먼저 돌아옵니다. 값은 새 자식의 PID ${child} 입니다.`,
      `fork() returns in the parent. The value is the new child's PID, ${child}.`,
    );
    k.returnTo(child, 0);
    push(
      [child],
      "ret",
      "자식 쪽 fork() 도 돌아옵니다. 값은 0, 한 번 불러 두 번 돌아왔습니다.",
      "fork() returns in the child as well, with 0. One call, two returns.",
    );
    push(
      [child],
      "ids",
      `자식만 다른 칸은 PID ${child} 와 PPID 100 입니다. x 와 코드는 복사본입니다.`,
      `Only the child's PID ${child} and PPID 100 are new. x and the code are copies.`,
    );
    k.setX(child, k.get(child).x + 10);
    push(
      [child],
      "x",
      "자식이 x += 10 을 실행해 11 이 됩니다. 바뀐 것은 자식의 x 뿐입니다.",
      "The child runs x += 10 and gets 11. Only the child's x changes.",
    );
    push(
      [100],
      "x",
      "부모의 x 는 1 그대로입니다. fork 뒤로 두 메모리는 따로 움직입니다.",
      "The parent's x is still 1. After fork the two memories move apart.",
    );
    push(
      [100, child],
      "all",
      "둘 다 fork() 다음 줄을 이어 가고, 반환값을 보고 제 갈 길을 고릅니다.",
      "Both carry on from the line after fork() and pick their path by the value they got.",
    );
    return frames;
  };

  const shared = (): Frame<ForkState>[] => {
    const k = new Kernel({ pid: 100, ppid: 50, x: 0, ret: null });
    k.file = { name: "shared.txt", text: "", offset: 0 };
    const frames: Frame<ForkState>[] = [];
    const push = (focus: number[], changed: ForkState["changed"], ko: string, en: string) =>
      frames.push({
        state: { procs: k.list(), file: k.file, focus, changed },
        caption: say(ko, en),
      });

    push(
      [100],
      null,
      "PID 100 은 x = 0, 3번으로 shared.txt 를 열었습니다. 위치 0 은 커널이 듭니다.",
      "PID 100 has x = 0 and opened shared.txt as descriptor 3. The kernel keeps its offset, 0.",
    );
    const child = k.fork(100);
    k.returnTo(100, child);
    k.returnTo(child, 0);
    push(
      [100, child],
      "copy",
      "fork 뒤 자식도 3번을 갖습니다. 두 3번은 같은 열린 파일을 가리킵니다.",
      "After fork the child has a descriptor 3 too. Both point to the same open file.",
    );
    k.setX(child, 9);
    push(
      [child],
      "x",
      "자식이 x 를 9 로 바꿉니다. 부모의 x 는 0 그대로입니다.",
      "The child sets x to 9. The parent's x stays 0.",
    );
    k.write("child ");
    push(
      [child],
      "write",
      "자식이 3번에 child 와 빈칸, 6바이트를 씁니다. 위치가 6 으로 갑니다.",
      "The child writes 'child ' (6 bytes) to descriptor 3. The offset moves to 6.",
    );
    k.write("parent");
    push(
      [100],
      "write",
      "부모가 parent 를 쓰면 6 에서 이어 씁니다. 위치를 함께 쓰기 때문입니다.",
      "The parent writes 'parent' from offset 6 on, because the offset is shared.",
    );
    push(
      [100, child],
      "all",
      "메모리는 따로, 열린 파일의 위치는 함께. 파일에는 child parent 가 남습니다.",
      "Memory is separate, the open file's offset is shared. The file reads 'child parent'.",
    );
    return frames;
  };

  return [
    { label: say("두 번 돌아온다", "Returns twice"), frames: twice() },
    { label: say("파일 위치", "File offset"), frames: shared() },
  ];
}
