// 파이프: 셸의 연결, EOF, SIGPIPE, 버퍼 막힘 (레슨 unix-pipes-eof-and-sigpipe).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FdKernel } from "../file-descriptors-and-open-table/model";

export interface UnixPipesState {
  mode: "wire-eof" | "leak-sigpipe";
  step: number;
  // wire-eof fields
  shLabel: string;
  lsLabel: string;
  wcLabel: string;
  pipeBuf: string;
  writersCount: number;
  readersCount: number;
  // leak-sigpipe fields
  leftActor: string;
  leftSub: string;
  rightActor: string;
  rightSub: string;
  pipeStateMain: string;
  pipeStateSub: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildWireEof(ko: boolean): Frame<UnixPipesState>[] {
  const k = new FdKernel();
  const p = k.pipe("sh");
  if (!p.ok) throw new Error();
  const emptyLeak = {
    leftActor: "",
    leftSub: "",
    rightActor: "",
    rightSub: "",
    pipeStateMain: "",
    pipeStateSub: "",
  };

  const r0 = k.countPipeRefs(p.pipeId);
  const frames: Frame<UnixPipesState>[] = [
    {
      state: {
        mode: "wire-eof",
        step: 0,
        shLabel: "3:R, 4:W",
        lsLabel: "-",
        wcLabel: "-",
        pipeBuf: ko ? "커널 버퍼 64 KiB" : "kernel buf 64 KiB",
        writersCount: r0.writers,
        readersCount: r0.readers,
        ...emptyLeak,
        verdict: ko
          ? "pipe(): 셸에 읽는 끝 3(R), 쓰는 끝 4(W) 생성"
          : "pipe(): shell gets 3 (R) and 4 (W)",
        verdictTone: "active",
      },
      caption: ko
        ? "셸이 pipe() 를 부르면 가장 작은 빈 번호 3(읽기), 4(쓰기)를 받는다."
        : "The shell calls pipe() and receives lowest free descriptors 3 (read) and 4 (write).",
    },
  ];

  k.fork("sh", "ls");
  k.fork("sh", "wc");
  k.dup2("ls", 4, 1);
  k.close("ls", 3);
  k.close("ls", 4);
  k.dup2("wc", 3, 0);
  k.close("wc", 3);
  k.close("wc", 4);
  const r1 = k.countPipeRefs(p.pipeId);
  frames.push({
    state: {
      mode: "wire-eof",
      step: 1,
      shLabel: "3:R, 4:W",
      lsLabel: "1 -> W",
      wcLabel: "0 -> R",
      pipeBuf: ko ? "쓰는 끝 아직 2개!" : "still 2 writers!",
      writersCount: r1.writers,
      readersCount: r1.readers,
      ...emptyLeak,
      verdict: ko
        ? "fork + dup2: ls 1->W, wc 0->R (셸도 아직 4 보유)"
        : "fork + dup2: ls 1->W, wc 0->R (shell keeps 4)",
      verdictTone: "focus",
    },
    caption: ko
      ? "두 자식이 dup2 뒤 3, 4 를 닫아도 부모 셸이 4 를 쥐어 쓰는 끝이 2개다."
      : "Even after both children wire dup2 and close 3, 4, the parent shell still holds fd 4.",
  });

  k.close("sh", 3);
  k.close("sh", 4);
  const r2 = k.countPipeRefs(p.pipeId);
  frames.push({
    state: {
      mode: "wire-eof",
      step: 2,
      shLabel: ko ? "3, 4 닫음" : "3, 4 closed",
      lsLabel: "1 -> W",
      wcLabel: "0 -> R",
      pipeBuf: "a.txt, b.txt, c.txt",
      writersCount: r2.writers,
      readersCount: r2.readers,
      ...emptyLeak,
      verdict: ko
        ? "셸도 3, 4 닫음 -> 쓰는 끝은 ls 하나뿐 (W=1)"
        : "Shell closes 3, 4 -> only ls holds W (W=1)",
      verdictTone: "violet",
    },
    caption: ko
      ? "셸까지 3, 4 를 닫아 쓰는 끝을 쥔 프로세스가 ls 하나만 남는다."
      : "Once the shell closes 3 and 4 too, ls is the sole process holding the write end.",
  });

  k.write("ls", 1, "a\nb\nc\n");
  k.readPipe("wc", 0);
  k.close("ls", 1);
  const eof = k.readPipe("wc", 0);
  const r3 = k.countPipeRefs(p.pipeId);
  frames.push({
    state: {
      mode: "wire-eof",
      step: 3,
      shLabel: "0,1,2=tty",
      lsLabel: ko ? "종료 (W 닫힘)" : "exited (W=0)",
      wcLabel: `${eof.status} -> 3`,
      pipeBuf: ko ? "쓰는 끝 0 -> EOF!" : "writers=0 -> EOF!",
      writersCount: r3.writers,
      readersCount: r3.readers,
      ...emptyLeak,
      verdict: ko
        ? "ls 종료로 쓰는 끝 0개 -> wc 가 EOF 받고 3 출력!"
        : "ls exits (W=0) -> wc gets EOF, prints 3!",
      verdictTone: "done",
    },
    caption: ko
      ? "ls 가 끝나 쓰는 끝이 0개가 되면 wc 가 EOF(0) 를 받고 3 을 찍는다."
      : "When ls exits, write-end count drops to 0, so wc reads EOF (0) and prints 3.",
  });

  return frames;
}

function buildLeakSigpipe(ko: boolean): Frame<UnixPipesState>[] {
  const k = new FdKernel();
  const p = k.pipe("sh");
  if (!p.ok) throw new Error();
  k.fork("sh", "reader");
  k.close("sh", p.readFd);
  k.close("sh", p.writeFd);
  const leaked = k.readPipe("reader", p.readFd);
  const leakedRefs = k.countPipeRefs(p.pipeId);
  k.close("reader", p.writeFd);
  const eof = k.readPipe("reader", p.readFd);
  const cleanRefs = k.countPipeRefs(p.pipeId);

  const k2 = new FdKernel();
  const p2 = k2.pipe("sh");
  if (!p2.ok) throw new Error();
  k2.close("sh", p2.readFd);
  const sig = k2.write("sh", p2.writeFd, "y\n");
  if (sig.ok) throw new Error();

  const emptyWire = {
    shLabel: "",
    lsLabel: "",
    wcLabel: "",
    pipeBuf: "",
    writersCount: 0,
    readersCount: 0,
  };
  return [
    {
      state: {
        mode: "leak-sigpipe",
        step: 0,
        ...emptyWire,
        leftActor: ko ? "부모 (쓰기 완료)" : "Parent (done)",
        leftSub: ko ? "W 닫음" : "closed W",
        rightActor: ko ? "자식 (읽는 쪽)" : "Child (reader)",
        rightSub: ko ? "4:W 안 닫음!" : "leaked 4:W!",
        pipeStateMain: `W=${leakedRefs.writers} -> ${leaked.status}`,
        pipeStateSub: ko ? "EOF 영원히 안 옴" : "EOF never arrives",
        verdict: ko
          ? "읽는 자식이 자기 4(W) 를 안 닫으면 EOF 안 와 멈춤!"
          : "Leaked write end in reader -> hangs forever!",
        verdictTone: "danger",
      },
      caption: ko
        ? "자식이 물려받은 쓰는 끝을 닫지 않으면 부모가 닫아도 W=1 이라 영원히 기다린다."
        : "If the reader forgets to close its inherited write end, W stays 1 and read() blocks forever.",
    },
    {
      state: {
        mode: "leak-sigpipe",
        step: 1,
        ...emptyWire,
        leftActor: ko ? "부모 (쓰기 완료)" : "Parent (done)",
        leftSub: ko ? "W 닫음" : "closed W",
        rightActor: ko ? "자식 (읽는 쪽)" : "Child (reader)",
        rightSub: ko ? "close(4) 완료" : "closed 4:W",
        pipeStateMain: `W=${cleanRefs.writers} -> ${eof.status} (0)`,
        pipeStateSub: ko ? "정상 종료" : "clean exit",
        verdict: ko
          ? "안 쓰는 끝을 바로 닫아 W=0 이 되어야 EOF 수신"
          : "Closing unused write end makes W=0 -> EOF",
        verdictTone: "done",
      },
      caption: ko
        ? "자식도 안 쓰는 4번을 닫아 모든 쓰는 끝이 닫히면 즉시 EOF(0) 가 온다."
        : "Once the child closes fd 4 too, W reaches 0 and read() immediately returns 0 (EOF).",
    },
    {
      state: {
        mode: "leak-sigpipe",
        step: 2,
        ...emptyWire,
        leftActor: "yes (writer)",
        leftSub: ko ? "계속 write()" : "keeps writing",
        rightActor: "head -n 1",
        rightSub: ko ? "1줄 읽고 종료(R=0)" : "exits (R=0)",
        pipeStateMain: `${sig.error} (13)`,
        pipeStateSub: "PIPESTATUS: 141 0",
        verdict: ko
          ? "읽는 끝 0개인 파이프에 쓰기 -> SIGPIPE(13), 141!"
          : "Writing with R=0 -> SIGPIPE (13), status 141!",
        verdictTone: "focus",
      },
      caption: ko
        ? "head 가 끝나 읽는 끝이 0개가 되면 yes 는 SIGPIPE(13, 상태 141) 로 끝난다."
        : "After head exits (R=0), yes writes and terminates with SIGPIPE (13, bash status 141).",
    },
    {
      state: {
        mode: "leak-sigpipe",
        step: 3,
        ...emptyWire,
        leftActor: ko ? "SIGPIPE 무시 앱" : "SIGPIPE ignored",
        leftSub: "write(w, ...)",
        rightActor: ko ? "읽는 쪽 없음" : "no reader",
        rightSub: "R = 0",
        pipeStateMain: "EPIPE (32)",
        pipeStateSub: ko ? "가득 차면 막힘(64K)" : "full -> blocks (64K)",
        verdict: ko
          ? "SIGPIPE 무시 시 EPIPE(32); 버퍼(64 KiB) 차면 막힘"
          : "No SIGPIPE -> EPIPE (32); 64K full blocks",
        verdictTone: "violet",
      },
      caption: ko
        ? "SIGPIPE 를 무시하면 write 가 EPIPE(32) 를 돌려주며, 버퍼 64 KiB 가 차면 막힌다."
        : "Ignoring SIGPIPE makes write return EPIPE (32); a full 64 KiB pipe blocks until read.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<UnixPipesState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "ls | wc -l 과 EOF" : "ls | wc -l & EOF", frames: buildWireEof(ko) },
    { label: ko ? "누수 막힘과 SIGPIPE" : "Leak & SIGPIPE", frames: buildLeakSigpipe(ko) },
  ];
}

export function describe(s: UnixPipesState): string {
  if (s.mode === "wire-eof") {
    return `wire-eof step=${s.step} W=${s.writersCount} R=${s.readersCount} wc=${s.wcLabel}`;
  }
  return `leak-sigpipe step=${s.step} pipe=${s.pipeStateMain}`;
}
