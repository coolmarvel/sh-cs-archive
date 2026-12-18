// 소켓과 파일 디스크립터 (NET-013). 프로세스마다 fd 번호표가 있고, 번호는 커널 안의 물건을 가리킨다.
// 새 번호는 비어 있는 가장 작은 수다(socket(2)). 자바로 치면 FdTable 은 프로세스마다 하나씩인 Object[] 이고 fd 는 그 첨자다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 커널 안의 물건. tty 는 터미널, sock1, sock2 는 A 의 소켓, sockB 는 B 의 소켓 */
export type ThingId = "tty" | "sock1" | "file" | "sock2" | "sockB";
/** 보여 주는 칸 수 (실제 표는 훨씬 길다) */
export const SLOTS = 5;

/** 프로세스 하나의 번호표 */
export class FdTable {
  private slots = new Map<number, ThingId>();
  constructor(start: readonly ThingId[] = ["tty", "tty", "tty"]) {
    start.forEach((thing, fd) => this.slots.set(fd, thing));
  }
  /** 비어 있는 가장 작은 번호에 물건을 걸고 그 번호를 돌려준다 */
  open(thing: ThingId): number {
    let fd = 0;
    while (this.slots.has(fd)) fd++;
    this.slots.set(fd, thing);
    return fd;
  }
  close(fd: number) {
    this.slots.delete(fd);
  }
  view(): readonly (ThingId | null)[] {
    return Array.from({ length: SLOTS }, (_, fd) => this.slots.get(fd) ?? null);
  }
}

export interface SocketDescriptorState {
  a: readonly (ThingId | null)[];
  /** 둘째 프로그램. 나오기 전에는 null */
  b: readonly (ThingId | null)[] | null;
  things: readonly ThingId[];
  /** 이 단계에서 보는 번호와 물건 */
  now: { program: "a" | "b" | "both"; fds: readonly number[]; thing: ThingId | null } | null;
  /** 3번을 따라 소켓으로 들어가는 데이터 */
  data: boolean;
}

export function describe(s: SocketDescriptorState): string {
  const table = (name: string, t: readonly (ThingId | null)[]) =>
    `${name}[${t.map((x, fd) => `${fd}:${x ?? "free"}`).join(" ")}]`;
  return [
    table("A", s.a),
    ...(s.b ? [table("B", s.b)] : []),
    `kernel ${s.things.join(",")}`,
    ...(s.data ? ["write(3) goes to sock1"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<SocketDescriptorState>[] {
  const frames: Frame<SocketDescriptorState>[] = [];
  const a = new FdTable();
  const things = new Set<ThingId>(["tty"]);
  let b: FdTable | null = null;
  const push = (
    next: Partial<Pick<SocketDescriptorState, "now" | "data">>,
    ko: string,
    en: string,
  ) =>
    frames.push({
      state: {
        a: a.view(),
        b: b?.view() ?? null,
        things: [...things],
        now: null,
        data: false,
        ...next,
      },
      caption: locale === "ko" ? ko : en,
    });

  push(
    {},
    "프로그램마다 번호표가 있습니다. 번호 하나가 커널 안의 물건 하나를 가리킵니다.",
    "Every program has a table of numbers. Each number points to one thing inside the kernel.",
  );
  push(
    { now: { program: "a", fds: [0, 1, 2], thing: "tty" } },
    "0, 1, 2 는 켜질 때 받은 표준 입력, 출력, 오류입니다. 셋 다 터미널입니다.",
    "0, 1 and 2 come at the start: standard input, output and error. All three are the terminal.",
  );
  things.add("sock1");
  push(
    { now: { program: "a", fds: [], thing: "sock1" } },
    "socket() 을 부르면 커널이 소켓을 만듭니다. 통신할 때 쓰는 끝점입니다.",
    "Calling socket() makes the kernel create a socket, an endpoint for communication.",
  );
  const first = a.open("sock1");
  push(
    { now: { program: "a", fds: [first], thing: "sock1" } },
    "프로그램이 받는 것은 소켓이 아니라 번호입니다. 비어 있던 3번입니다.",
    "The program does not get the socket itself, only a number: 3, which was free.",
  );
  push(
    { now: { program: "a", fds: [first], thing: "sock1" }, data: true },
    "연결한 뒤 write(3) 을 부르면, 커널이 3번을 따라 그 소켓에 데이터를 넣습니다.",
    "Once connected, write(3) makes the kernel follow number 3 and put the data into that socket.",
  );
  things.add("file");
  const second = a.open("file");
  push(
    { now: { program: "a", fds: [second], thing: "file" } },
    "파일을 열면 다음 빈 번호인 4번을 받습니다. 파일도 같은 표를 씁니다.",
    "Opening a file gives the next free number, 4. Files use the same table.",
  );
  a.close(first);
  things.delete("sock1");
  push(
    { now: { program: "a", fds: [first], thing: null } },
    "close(3) 을 부르면 3번이 빕니다. 프로그램은 그 소켓을 더 쓸 수 없습니다.",
    "close(3) frees number 3. The program can no longer use that socket.",
  );
  things.add("sock2");
  const again = a.open("sock2");
  push(
    { now: { program: "a", fds: [again], thing: "sock2" } },
    "새 소켓은 5번이 아니라 3번을 받습니다. 늘 비어 있는 가장 작은 번호입니다.",
    "A new socket gets 3, not 5. It is always the lowest number that is free.",
  );
  b = new FdTable();
  things.add("sockB");
  const other = b.open("sockB");
  push(
    { now: { program: "b", fds: [other], thing: "sockB" } },
    "다른 프로그램의 소켓도 3번입니다. 표가 따로라 두 3번은 아무 상관이 없습니다.",
    "Another program's socket is number 3 too. The tables are separate, so the two are unrelated.",
  );
  push(
    { now: { program: "both", fds: [0, 1, 2, 3, 4], thing: null } },
    "물건은 모두 커널 안에 있고, 프로그램은 저마다의 번호로만 다룹니다.",
    "The things themselves stay in the kernel. Programs handle them only by their own numbers.",
  );
  return [{ label: locale === "ko" ? "번호표" : "Number table", frames }];
}
