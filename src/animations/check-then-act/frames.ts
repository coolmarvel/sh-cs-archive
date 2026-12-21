// 확인하고 행동하기: 두 걸음 사이의 틈 (OS-011). 두 프로세스가 같은 자물쇠 파일 app.lock 을 만들려 한다.
//   check  access 로 없는지 확인한 뒤 open(O_CREAT) 로 만든다. 둘 다 "없음" 을 본 뒤 둘 다 만들었다고 믿는다
//   excl   open(O_CREAT|O_EXCL) 한 번으로 확인과 만들기를 함께. 둘째는 EEXIST 로 실패하고, 주인이 지운 뒤에야 만든다
// 작은 파일 시스템(Fs)이 호출의 규칙(O_CREAT, O_EXCL, O_TRUNC, 가장 낮은 빈 fd)대로 실제로 답하며 단계마다 모습을 찍는다.
// pid 101, 102 는 예로 든 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type P = "P1" | "P2";
export const PROCS: readonly P[] = ["P1", "P2"];
export const PID: Record<P, number> = { P1: 101, P2: 102 };
export const PATH = "app.lock";

/** 장면 아래의 호출 목록 */
export const LISTING: Record<"check" | "excl", readonly string[]> = {
  check: [`access(${PATH}, F_OK)`, `open(${PATH}, O_CREAT|O_WRONLY|O_TRUNC)`],
  excl: [`open(${PATH}, O_CREAT|O_EXCL|O_WRONLY)`, `unlink(${PATH})`],
};

/** 프로세스가 자물쇠를 두고 지금 믿는 것 */
export type View = "absent" | "mine" | "taken" | "released";

export interface Proc {
  call: "access" | "open" | "unlink" | null;
  /** 0, fd 3, ENOENT, EEXIST 같은 결과 */
  result: string | null;
  view: View | null;
}

export interface CtaState {
  mode: "check" | "excl";
  /** 파일이 있으면 그 안의 글(쓴 pid), 없으면 null */
  file: string | null;
  p: Record<P, Proc>;
  /** 이번 단계에 호출한 프로세스와 목록의 줄 */
  actor: P | null;
  row: number | null;
  summary: boolean;
}

/** 자물쇠를 쥐었다고 믿는 프로세스 수 */
export const believers = (s: CtaState) => PROCS.filter((p) => s.p[p].view === "mine").length;

class Fs {
  s: CtaState;
  out: CtaState[] = [];
  /** 프로세스마다 열린 fd. 0, 1, 2 는 표준 입력, 출력, 오류 */
  private fds: Record<P, Set<number>> = { P1: new Set([0, 1, 2]), P2: new Set([0, 1, 2]) };
  constructor(mode: CtaState["mode"]) {
    const idle = (): Proc => ({ call: null, result: null, view: null });
    this.s = {
      mode,
      file: null,
      p: { P1: idle(), P2: idle() },
      actor: null,
      row: null,
      summary: false,
    };
  }
  private snap(actor: P | null, row: number | null) {
    this.s.actor = actor;
    this.s.row = row;
    this.out.push(structuredClone(this.s));
  }
  start() {
    this.snap(null, null);
  }
  /** 가장 낮은 빈 fd */
  private lowest(p: P) {
    let fd = 0;
    while (this.fds[p].has(fd)) fd++;
    this.fds[p].add(fd);
    return fd;
  }
  access(p: P, row: number) {
    const ok = this.s.file !== null;
    this.s.p[p] = { call: "access", result: ok ? "0" : "ENOENT", view: ok ? "taken" : "absent" };
    this.snap(p, row);
  }
  /** open 에 O_CREAT 는 늘 붙인다. 성공하면 바로 자기 pid 를 쓴다 */
  open(p: P, flags: { excl?: boolean; trunc?: boolean }, row: number) {
    const exists = this.s.file !== null;
    if (exists && flags.excl) {
      this.s.p[p] = { call: "open", result: "EEXIST", view: "taken" };
    } else {
      const fd = this.lowest(p);
      // 없으면 만들고, 있으면 O_TRUNC 로 비운 뒤 쓴다
      this.s.file = String(PID[p]);
      this.s.p[p] = { call: "open", result: `fd ${fd}`, view: "mine" };
    }
    this.snap(p, row);
  }
  /** unlink 는 이름만 지운다. 열어 둔 fd 는 닫지 않는다 */
  unlink(p: P, row: number) {
    this.s.file = null;
    this.s.p[p] = { call: "unlink", result: "0", view: "released" };
    this.snap(p, row);
  }
  finish() {
    this.s.summary = true;
    this.snap(null, null);
  }
}

export const describe = (s: CtaState) =>
  `${s.mode} | file ${s.file ?? "none"} | ${PROCS.map(
    (p) => `${p} ${s.p[p].call ?? "-"} ${s.p[p].result ?? "-"} ${s.p[p].view ?? "-"}`,
  ).join(" | ")}${s.actor ? ` | ${s.actor} row ${s.row}` : ""}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<CtaState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames = (out: CtaState[], lines: [string, string][]): Frame<CtaState>[] => {
    if (out.length !== lines.length)
      throw new Error(`frames ${out.length} vs captions ${lines.length}`);
    return out.map((state, k) => ({ state, caption: say(...lines[k]) }));
  };

  // 1. 확인하고 만들기
  const a = new Fs("check");
  a.start();
  a.access("P1", 0);
  a.access("P2", 0);
  a.open("P1", { trunc: true }, 1);
  a.open("P2", { trunc: true }, 1);
  a.finish();
  const check = frames(a.out, [
    [
      "P1 과 P2 가 같은 때에 자물쇠 파일이 없으면 만들려 합니다.",
      "P1 and P2 both try, at about the same time, to create the lock file if it is missing.",
    ],
    [
      "P1 이 access 로 확인합니다. ENOENT, 파일이 없습니다.",
      "P1 checks with access: ENOENT, there is no file.",
    ],
    [
      "P1 이 만들기 전에 P2 도 확인합니다. 역시 ENOENT 입니다.",
      "Before P1 creates it, P2 checks too: also ENOENT.",
    ],
    [
      "P1 이 open 으로 파일을 만들고 제 pid 101 을 씁니다.",
      "P1 creates the file with open and writes its pid, 101.",
    ],
    [
      "P2 의 open 도 성공합니다. 파일을 비우고 102 를 씁니다.",
      "P2's open succeeds as well. It empties the file and writes 102.",
    ],
    [
      "둘 다 자기가 만들었다고 믿습니다. 확인과 만들기 사이의 틈 때문입니다.",
      "Both believe they created it, because of the gap between the check and the create.",
    ],
  ]);

  // 2. O_EXCL: 확인과 만들기를 한 호출로
  const b = new Fs("excl");
  b.start();
  b.open("P1", { excl: true }, 0);
  b.open("P2", { excl: true }, 0);
  b.unlink("P1", 1);
  b.open("P2", { excl: true }, 0);
  b.finish();
  const excl = frames(b.out, [
    [
      "이번에는 O_CREAT 와 O_EXCL 을 함께 붙인 open 한 번으로 만듭니다.",
      "This time a single open with both O_CREAT and O_EXCL creates the file.",
    ],
    [
      "P1 의 open 이 파일을 만듭니다. fd 3 을 받고 101 을 씁니다.",
      "P1's open creates the file. It gets fd 3 and writes 101.",
    ],
    [
      "P2 의 open 은 EEXIST 로 실패합니다. 이미 주인이 있습니다.",
      "P2's open fails with EEXIST: the lock already has an owner.",
    ],
    [
      "P1 이 일을 마치고 unlink 로 파일을 지워 자물쇠를 내놓습니다.",
      "P1 finishes its work and releases the lock by removing the file with unlink.",
    ],
    [
      "P2 가 다시 open 합니다. 이번에는 만들어지고 102 를 씁니다.",
      "P2 tries open again. This time the file is created and it writes 102.",
    ],
    [
      "어느 때든 주인은 하나. 확인과 만들기가 한 호출 안에서 일어납니다.",
      "There is one owner at any moment: the check and the create happen inside one call.",
    ],
  ]);

  return [
    { label: say("확인하고 만들기", "Check, then create"), frames: check },
    { label: say("O_EXCL", "O_EXCL"), frames: excl },
  ];
}
