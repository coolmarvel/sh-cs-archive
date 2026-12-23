// 리눅스 파일 서술자 표, 열린 파일 설명(OFD), dup2/dup3, pipe, fork, execve(FD_CLOEXEC) 공용 시뮬레이션 모형.
// open(2), dup(2), pipe(2), pipe(7), fork(2), execve(2), close(2) 규칙을 따른다.

export type TargetKind = "tty" | "file" | "pipe-r" | "pipe-w";

export interface OpenFileDesc {
  id: number;
  kind: TargetKind;
  name: string;
  offset: number;
  append: boolean;
  /** pipe 공유 버퍼 식별자 (pipe-r / pipe-w 짝) */
  pipeId?: number;
}

export interface FdSlot {
  ofdId: number;
  cloexec: boolean;
}

export interface PipeState {
  id: number;
  buffer: string;
  capacity: number;
}

export interface ProcessFdState {
  name: string;
  /** fd 번호 -> 슬롯 */
  table: Map<number, FdSlot>;
  rlimitNofile: number;
}

export class FdKernel {
  private nextOfdId = 1;
  private nextPipeId = 1;
  ofds = new Map<number, OpenFileDesc>();
  files = new Map<string, string>();
  pipes = new Map<number, PipeState>();
  procs = new Map<string, ProcessFdState>();
  ttyOut: string[] = [];

  constructor() {
    const ttyOfd = this.createOfd("tty", "tty", false);
    const sh: ProcessFdState = {
      name: "sh",
      table: new Map([
        [0, { ofdId: ttyOfd.id, cloexec: false }],
        [1, { ofdId: ttyOfd.id, cloexec: false }],
        [2, { ofdId: ttyOfd.id, cloexec: false }],
      ]),
      rlimitNofile: 10240,
    };
    this.procs.set("sh", sh);
  }

  private createOfd(
    kind: TargetKind,
    name: string,
    append: boolean,
    pipeId?: number,
  ): OpenFileDesc {
    const ofd: OpenFileDesc = {
      id: this.nextOfdId++,
      kind,
      name,
      offset: 0,
      append,
      pipeId,
    };
    this.ofds.set(ofd.id, ofd);
    return ofd;
  }

  private lowestFreeFd(proc: ProcessFdState): number | null {
    for (let fd = 0; fd < proc.rlimitNofile; fd++) {
      if (!proc.table.has(fd)) return fd;
    }
    return null;
  }

  open(
    procName: string,
    fileName: string,
    opts: { trunc?: boolean; append?: boolean; cloexec?: boolean } = {},
  ): { ok: true; fd: number; ofdId: number } | { ok: false; error: "EMFILE" } {
    const proc = this.procs.get(procName)!;
    const fd = this.lowestFreeFd(proc);
    if (fd === null) return { ok: false, error: "EMFILE" };
    if (opts.trunc || !this.files.has(fileName)) {
      this.files.set(fileName, "");
    }
    const ofd = this.createOfd("file", fileName, Boolean(opts.append));
    proc.table.set(fd, { ofdId: ofd.id, cloexec: Boolean(opts.cloexec) });
    return { ok: true, fd, ofdId: ofd.id };
  }

  dup(
    procName: string,
    oldfd: number,
  ): { ok: true; fd: number } | { ok: false; error: "EBADF" | "EMFILE" } {
    const proc = this.procs.get(procName)!;
    const slot = proc.table.get(oldfd);
    if (!slot) return { ok: false, error: "EBADF" };
    const newfd = this.lowestFreeFd(proc);
    if (newfd === null) return { ok: false, error: "EMFILE" };
    // dup(2): 복제된 fd 의 FD_CLOEXEC 은 꺼진다
    proc.table.set(newfd, { ofdId: slot.ofdId, cloexec: false });
    return { ok: true, fd: newfd };
  }

  dup2(
    procName: string,
    oldfd: number,
    newfd: number,
  ): { ok: true; fd: number } | { ok: false; error: "EBADF" } {
    const proc = this.procs.get(procName)!;
    const slot = proc.table.get(oldfd);
    if (!slot || newfd < 0 || newfd >= proc.rlimitNofile) return { ok: false, error: "EBADF" };
    if (oldfd === newfd) return { ok: true, fd: newfd };
    // dup2(2): newfd 가 열려 있으면 먼저 닫고, 복제본의 FD_CLOEXEC 은 끈다
    proc.table.set(newfd, { ofdId: slot.ofdId, cloexec: false });
    return { ok: true, fd: newfd };
  }

  dup3(
    procName: string,
    oldfd: number,
    newfd: number,
    cloexec: boolean,
  ): { ok: true; fd: number } | { ok: false; error: "EBADF" | "EINVAL" } {
    if (oldfd === newfd) return { ok: false, error: "EINVAL" };
    const proc = this.procs.get(procName)!;
    const slot = proc.table.get(oldfd);
    if (!slot || newfd < 0 || newfd >= proc.rlimitNofile) return { ok: false, error: "EBADF" };
    proc.table.set(newfd, { ofdId: slot.ofdId, cloexec });
    return { ok: true, fd: newfd };
  }

  close(procName: string, fd: number): boolean {
    const proc = this.procs.get(procName)!;
    return proc.table.delete(fd);
  }

  pipe(
    procName: string,
    capacity = 65536,
    cloexec = false,
  ):
    { ok: true; readFd: number; writeFd: number; pipeId: number } | { ok: false; error: "EMFILE" } {
    const proc = this.procs.get(procName)!;
    const rFd = this.lowestFreeFd(proc);
    if (rFd === null) return { ok: false, error: "EMFILE" };
    const pipeId = this.nextPipeId++;
    this.pipes.set(pipeId, { id: pipeId, buffer: "", capacity });
    const rOfd = this.createOfd("pipe-r", `pipe#${pipeId}:R`, false, pipeId);
    proc.table.set(rFd, { ofdId: rOfd.id, cloexec });
    const wFd = this.lowestFreeFd(proc);
    if (wFd === null) {
      proc.table.delete(rFd);
      return { ok: false, error: "EMFILE" };
    }
    const wOfd = this.createOfd("pipe-w", `pipe#${pipeId}:W`, false, pipeId);
    proc.table.set(wFd, { ofdId: wOfd.id, cloexec });
    return { ok: true, readFd: rFd, writeFd: wFd, pipeId };
  }

  fork(parentName: string, childName: string): void {
    const parent = this.procs.get(parentName)!;
    const childTable = new Map<number, FdSlot>();
    for (const [fd, slot] of parent.table.entries()) {
      // fork(2): fd 표 사본 생성 (같은 OFD 참조, FD_CLOEXEC 상태도 복사)
      childTable.set(fd, { ofdId: slot.ofdId, cloexec: slot.cloexec });
    }
    this.procs.set(childName, {
      name: childName,
      table: childTable,
      rlimitNofile: parent.rlimitNofile,
    });
  }

  execve(procName: string): number[] {
    const proc = this.procs.get(procName)!;
    const closed: number[] = [];
    for (const [fd, slot] of [...proc.table.entries()]) {
      if (slot.cloexec) {
        proc.table.delete(fd);
        closed.push(fd);
      }
    }
    return closed.sort((a, b) => a - b);
  }

  countPipeRefs(pipeId: number): { readers: number; writers: number } {
    let readers = 0;
    let writers = 0;
    for (const proc of this.procs.values()) {
      for (const slot of proc.table.values()) {
        const ofd = this.ofds.get(slot.ofdId);
        if (!ofd || ofd.pipeId !== pipeId) continue;
        if (ofd.kind === "pipe-r") readers++;
        if (ofd.kind === "pipe-w") writers++;
      }
    }
    return { readers, writers };
  }

  write(
    procName: string,
    fd: number,
    data: string,
  ): { ok: true; bytes: number } | { ok: false; error: "EBADF" | "SIGPIPE" | "EAGAIN" } {
    const proc = this.procs.get(procName)!;
    const slot = proc.table.get(fd);
    if (!slot) return { ok: false, error: "EBADF" };
    const ofd = this.ofds.get(slot.ofdId)!;

    if (ofd.kind === "tty") {
      this.ttyOut.push(data);
      return { ok: true, bytes: data.length };
    }
    if (ofd.kind === "file") {
      const cur = this.files.get(ofd.name) ?? "";
      const pos = ofd.append ? cur.length : ofd.offset;
      const padded = pos > cur.length ? cur + "\0".repeat(pos - cur.length) : cur;
      const next = padded.slice(0, pos) + data + padded.slice(pos + data.length);
      this.files.set(ofd.name, next);
      ofd.offset = pos + data.length;
      return { ok: true, bytes: data.length };
    }
    if (ofd.kind === "pipe-w" && ofd.pipeId !== undefined) {
      const refs = this.countPipeRefs(ofd.pipeId);
      if (refs.readers === 0) return { ok: false, error: "SIGPIPE" };
      const pipe = this.pipes.get(ofd.pipeId)!;
      if (pipe.buffer.length + data.length > pipe.capacity) {
        return { ok: false, error: "EAGAIN" };
      }
      pipe.buffer += data;
      return { ok: true, bytes: data.length };
    }
    return { ok: false, error: "EBADF" };
  }

  readPipe(
    procName: string,
    fd: number,
  ):
    | { status: "DATA"; data: string }
    | { status: "EOF" }
    | { status: "BLOCKED" }
    | { status: "EBADF" } {
    const proc = this.procs.get(procName)!;
    const slot = proc.table.get(fd);
    if (!slot) return { status: "EBADF" };
    const ofd = this.ofds.get(slot.ofdId)!;
    const pipe = this.pipes.get(ofd.pipeId!)!;
    if (pipe.buffer.length > 0) {
      const data = pipe.buffer;
      pipe.buffer = "";
      return { status: "DATA", data };
    }
    const refs = this.countPipeRefs(ofd.pipeId!);
    return refs.writers === 0 ? { status: "EOF" } : { status: "BLOCKED" };
  }

  targetName(procName: string, fd: number): string {
    const slot = this.procs.get(procName)?.table.get(fd);
    if (!slot) return "-";
    return this.ofds.get(slot.ofdId)?.name ?? "-";
  }
}
