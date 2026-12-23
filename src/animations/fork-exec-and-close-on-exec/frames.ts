// fork, exec 와 close-on-exec: fd 가 살아남을 때와 닫힐 때 (레슨 fork-exec-and-close-on-exec).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FdKernel } from "../file-descriptors-and-open-table/model";

export interface ForkCloexecState {
  mode: "fork-share" | "cloexec-dup2";
  step: number;
  // fork-share fields
  cmdLabel: string;
  p1State: string;
  p2State: string;
  fileData: string;
  // cloexec-dup2 fields
  phaseLabel: string;
  fd3Open: boolean;
  fd4Open: boolean;
  fd5Open: boolean;
  fd5Sub: string;
  fd6Open: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildForkShare(ko: boolean): Frame<ForkCloexecState>[] {
  const k = new FdKernel();
  const f = k.open("sh", "f", { trunc: true });
  if (!f.ok) throw new Error();
  k.dup2("sh", f.fd, 1);
  k.close("sh", f.fd);
  k.fork("sh", "echo1");
  k.write("echo1", 1, "one\n");
  k.fork("sh", "echo2");
  k.write("echo2", 1, "two\n");
  const joined = k.files.get("f")!.replace(/\n/g, " ");

  const emptyClo = {
    phaseLabel: "",
    fd3Open: true,
    fd4Open: true,
    fd5Open: true,
    fd5Sub: "",
    fd6Open: true,
  };

  return [
    {
      state: {
        mode: "fork-share",
        step: 0,
        cmdLabel: "{ /bin/echo one; /bin/echo two; } > f",
        p1State: "1 -> OFD#1 (off=0)",
        p2State: ko ? "대기 (같은 OFD)" : "waits (same OFD)",
        fileData: '""',
        ...emptyClo,
        verdict: ko
          ? "묶음 > f: 두 명령이 같은 1번(OFD #1)을 물려받음"
          : "Group > f: both commands inherit one OFD #1",
        verdictTone: "active",
      },
      caption: ko
        ? "묶음에 > f 를 걸면 두 자식이 셸의 같은 1번(열린 파일 설명)을 물려받는다."
        : "With > f on a command group, both children inherit the same open file description.",
    },
    {
      state: {
        mode: "fork-share",
        step: 1,
        cmdLabel: "echo one (writes 4 B)",
        p1State: "OFD #1 off=4",
        p2State: "OFD #1 off=4",
        fileData: '"one\\n"',
        ...emptyClo,
        verdict: ko
          ? "첫 echo 가 4바이트 쓰면 공유 오프셋이 4 로 이동"
          : "First echo writes 4 B -> shared off=4",
        verdictTone: "focus",
      },
      caption: ko
        ? "첫 echo 가 one 을 쓰고 끝나면 공유 오프셋이 4 로 옮겨져 있다."
        : "The first echo writes one\\n and advances the shared offset to 4.",
    },
    {
      state: {
        mode: "fork-share",
        step: 2,
        cmdLabel: "echo two (continues at 4)",
        p1State: ko ? "종료" : "exited",
        p2State: "OFD #1 off=8",
        fileData: `"${joined.trim()}"`,
        ...emptyClo,
        verdict: ko
          ? "둘째 echo 가 4 뒤로 이어 써 one, two 보존"
          : "Second echo continues at 4 -> one & two",
        verdictTone: "done",
      },
      caption: ko
        ? "둘째 echo 가 4 뒤로 이어 쓰므로 one 과 two 가 모두 파일에 남는다."
        : "The second echo continues at offset 4, preserving both one and two.",
    },
    {
      state: {
        mode: "fork-share",
        step: 3,
        cmdLabel: "echo one > f; echo two > f",
        p1State: "open(O_TRUNC) #1",
        p2State: "open(O_TRUNC) #2",
        fileData: '"two"',
        ...emptyClo,
        verdict: ko
          ? "따로 > f 쓰면 매번 O_TRUNC 로 비워 two 만 남음"
          : "Separate > f truncates -> only two left",
        verdictTone: "danger",
      },
      caption: ko
        ? "반면 > f 를 따로 쓰면 매번 새로 열어 비우므로 two 한 줄만 남는다."
        : "By contrast, separate > f redirections truncate the file anew, leaving only two.",
    },
  ];
}

function buildCloexecDup2(ko: boolean): Frame<ForkCloexecState>[] {
  const k = new FdKernel();
  const c3 = k.open("sh", "key", { cloexec: true });
  const c4 = k.open("sh", "log", { cloexec: false });
  if (!c3.ok || !c4.ok) throw new Error();
  k.dup2("sh", 3, 5); // clears FD_CLOEXEC!
  k.dup3("sh", 3, 6, true); // dup3(..., O_CLOEXEC) sets FD_CLOEXEC
  const closed = k.execve("sh");

  const emptyFork = { cmdLabel: "", p1State: "", p2State: "", fileData: "" };

  return [
    {
      state: {
        mode: "cloexec-dup2",
        step: 0,
        ...emptyFork,
        phaseLabel: ko ? "execve 전: open 2개" : "Before execve: 2 opens",
        fd3Open: true,
        fd4Open: true,
        fd5Open: false,
        fd5Sub: "-",
        fd6Open: false,
        verdict: ko
          ? "fd 3(O_CLOEXEC=1) 과 fd 4(기본 0) 가 열려 있음"
          : "fd 3 (O_CLOEXEC=1) and fd 4 (default 0) open",
        verdictTone: "idle",
      },
      caption: ko
        ? "fd 3 은 O_CLOEXEC 표시를 켰고, fd 4 는 기본값(표시 없음)으로 열었다."
        : "fd 3 was opened with O_CLOEXEC set; fd 4 was opened with default flags (unset).",
    },
    {
      state: {
        mode: "cloexec-dup2",
        step: 1,
        ...emptyFork,
        phaseLabel: "dup2(3, 5) vs dup3(3, 6, O_CLOEXEC)",
        fd3Open: true,
        fd4Open: true,
        fd5Open: true,
        fd5Sub: "cloexec=0!",
        fd6Open: true,
        verdict: ko
          ? "dup2(3, 5) 는 5번 FD_CLOEXEC 끔! dup3 는 켬"
          : "dup2(3, 5) CLEARS cloexec on 5! dup3 sets it",
        verdictTone: "focus",
      },
      caption: ko
        ? "dup2(3, 5) 는 원본에 표시가 있어도 5번의 FD_CLOEXEC 을 끈다(dup3 는 켬)."
        : "dup2(3, 5) clears FD_CLOEXEC on fd 5 even though fd 3 had it; dup3 sets it atomically.",
    },
    {
      state: {
        mode: "cloexec-dup2",
        step: 2,
        ...emptyFork,
        phaseLabel: `execve() -> closed [${closed.join(", ")}]`,
        fd3Open: k.procs.get("sh")!.table.has(3),
        fd4Open: k.procs.get("sh")!.table.has(4),
        fd5Open: k.procs.get("sh")!.table.has(5),
        fd5Sub: ko ? "살아남음!" : "survived!",
        fd6Open: k.procs.get("sh")!.table.has(6),
        verdict: ko
          ? "execve 뒤: 3, 6 닫힘(EBADF), 4, 5 살아남음!"
          : "execve: 3 & 6 closed (EBADF), 4 & 5 open!",
        verdictTone: "violet",
      },
      caption: ko
        ? "execve 가 지나면 표시가 켜진 3, 6 만 닫히고 4, 5 는 새 프로그램에 남는다."
        : "Across execve, marked fds 3 and 6 close automatically while unmarked 4 and 5 stay open.",
    },
    {
      state: {
        mode: "cloexec-dup2",
        step: 3,
        ...emptyFork,
        phaseLabel: ko ? "비밀 파일과 소켓 누출 방지" : "Preventing secret & socket leaks",
        fd3Open: false,
        fd4Open: true,
        fd5Open: true,
        fd5Sub: ko ? "의도된 상속" : "inherited",
        fd6Open: false,
        verdict: ko
          ? "리다이렉션은 기본 유지, 비밀 fd 는 O_CLOEXEC 필수"
          : "Redir needs default; secrets need O_CLOEXEC",
        verdictTone: "done",
      },
      caption: ko
        ? "표준 입출력 리다이렉션은 기본 유지 덕분이고, 비밀 파일은 O_CLOEXEC 으로 막는다."
        : "Default persistence powers redirection; O_CLOEXEC and dup3 stop private fds from leaking.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<ForkCloexecState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "fork 오프셋 공유" : "fork offset sharing", frames: buildForkShare(ko) },
    { label: ko ? "O_CLOEXEC 과 dup2" : "O_CLOEXEC & dup2", frames: buildCloexecDup2(ko) },
  ];
}

export function describe(s: ForkCloexecState): string {
  if (s.mode === "fork-share") {
    return `fork-share step=${s.step} file=${s.fileData}`;
  }
  return `cloexec step=${s.step} 3=${s.fd3Open} 4=${s.fd4Open} 5=${s.fd5Open} 6=${s.fd6Open}`;
}
