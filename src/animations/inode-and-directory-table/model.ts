// 디렉터리 표, inode 표, 데이터 블록을 실제 규칙대로 돌리는 작은 파일 시스템 모형 (OS-020).
// unlink(2), link(2), symlink(2), rename(2), path_resolution(7) 규칙을 따른다.
// 자바로 치면 names 는 Map<String, Long>, inodes 는 Map<Long, Inode>, links + opens 는 참조 카운트다.

export const BLOCK_SIZE = 4096;
export const FIRST_INO = 13;
export const FIRST_BLOCK = 500;
/** 리눅스가 경로 하나를 해석할 때 따라가는 심볼릭 링크 최대 횟수 (path_resolution(7)) */
export const MAX_SYMLINKS = 40;
/** ext4 빠른 심볼릭 링크(i_block 인라인 저장) 길이 상한: 60바이트 미만 (ext4 ifork) */
export const EXT4_INLINE_SYMLINK_LIMIT = 60;

export type InodeKind = "file" | "dir" | "symlink";

export interface Inode {
  ino: number;
  kind: InodeKind;
  /** 이 inode 를 가리키는 디렉터리 항목(하드 링크) 수 */
  links: number;
  /** 이 inode 를 열어 둔 서술자/매핑 수 */
  opens: number;
  /** 바이트 크기. 심볼릭 링크는 적힌 경로 바이트 길이 */
  size: number;
  blocks: number[];
  /** 심볼릭 링크에 적힌 경로 문자열 */
  target: string | null;
}

export interface DataBlock {
  no: number;
  text: string;
  bytes: number;
}

export interface DirEntry {
  name: string;
  ino: number;
}

export interface FsSnapshot {
  names: (DirEntry | null)[];
  inodes: (Inode | null)[];
  blocks: (DataBlock | null)[];
}

export type FsErrno = "ENOENT" | "ELOOP" | "EEXIST" | "EPERM" | "EXDEV" | "ENOSPC" | "ENOTDIR";

export class FsError extends Error {
  constructor(readonly errno: FsErrno) {
    super(errno);
  }
}

export interface MiniFsOptions {
  maxInodes?: number;
  maxBlocks?: number;
}

export class MiniFs {
  readonly maxInodes: number;
  readonly maxBlocks: number;
  private names: (DirEntry | null)[] = [];
  private inodes: (Inode | null)[] = [];
  private blocks: (DataBlock | null)[] = [];

  constructor(opts: MiniFsOptions = {}) {
    this.maxInodes = opts.maxInodes ?? Number.POSITIVE_INFINITY;
    this.maxBlocks = opts.maxBlocks ?? Number.POSITIVE_INFINITY;
  }

  snapshot(): FsSnapshot {
    return structuredClone({ names: this.names, inodes: this.inodes, blocks: this.blocks });
  }

  private slot(name: string): number {
    return this.names.findIndex((n) => n?.name === name);
  }

  private static firstFree(list: unknown[]): number {
    const i = list.findIndex((x) => x === null);
    return i < 0 ? list.length : i;
  }

  inode(ino: number): Inode {
    const node = this.inodes[ino - FIRST_INO];
    if (!node) throw new Error(`빈 inode ${ino}`);
    return node;
  }

  usedInodes(): number {
    return this.inodes.filter((n) => n !== null).length;
  }

  usedBlocks(): number {
    return this.blocks.filter((b) => b !== null).length;
  }

  /** du: 이름표를 따라가 만난 inode 의 블록 수(같은 inode 는 한 번만 셈) */
  namedBlocks(): number {
    const seen = new Set(this.names.flatMap((n) => (n ? [n.ino] : [])));
    return this.inodes.reduce((sum, n) => sum + (n && seen.has(n.ino) ? n.blocks.length : 0), 0);
  }

  private enter(name: string, ino: number): void {
    this.names[MiniFs.firstFree(this.names)] = { name, ino };
    this.inode(ino).links++;
  }

  private allocate(kind: InodeKind, target: string | null): number {
    if (this.usedInodes() >= this.maxInodes) throw new FsError("ENOSPC");
    const i = MiniFs.firstFree(this.inodes);
    const size = target === null ? 0 : new TextEncoder().encode(target).length;
    this.inodes[i] = {
      ino: FIRST_INO + i,
      kind,
      links: 0,
      opens: 0,
      size,
      blocks: [],
      target,
    };
    return FIRST_INO + i;
  }

  /** 이름(links)도 없고 열린 서술자(opens)도 없을 때만 inode 와 블록을 해제한다 */
  private release(ino: number): void {
    const node = this.inode(ino);
    if (node.links > 0 || node.opens > 0) return;
    for (const no of node.blocks) this.blocks[no - FIRST_BLOCK] = null;
    this.inodes[ino - FIRST_INO] = null;
  }

  /** lstat: 마지막 심볼릭 링크를 따라가지 않고 이름표의 inode 번호를 돌려준다 */
  lookup(name: string): number {
    const i = this.slot(name);
    if (i < 0) throw new FsError("ENOENT");
    return this.names[i]!.ino;
  }

  /** stat / open: 심볼릭 링크를 최대 MAX_SYMLINKS(40)번까지 따라간다 */
  resolve(name: string): { ino: number | null; name: string; trail: string[] } {
    const trail: string[] = [];
    let at = name;
    for (let followed = 0; ; followed++) {
      if (followed > MAX_SYMLINKS) throw new FsError("ELOOP");
      const i = this.slot(at);
      if (i < 0) return { ino: null, name: at, trail };
      trail.push(at);
      const node = this.inode(this.names[i]!.ino);
      if (node.target === null) return { ino: node.ino, name: at, trail };
      at = node.target;
    }
  }

  /** touch / open(O_CREAT) 빈 파일 생성 */
  touch(name: string): number {
    const ino = this.open(name, true);
    this.close(ino);
    return ino;
  }

  /** 디렉터리 생성: 부모 항목과 자기 안의 "." 를 합쳐 링크 수 2 로 시작한다 */
  mkdir(name: string): number {
    if (this.slot(name) >= 0) throw new FsError("EEXIST");
    const ino = this.allocate("dir", null);
    this.enter(name, ino);
    // 디렉터리 안의 "." 항목이 자기 자신을 가리켜 링크 수가 2 가 된다
    this.inode(ino).links++;
    return ino;
  }

  /** 하위 디렉터리 추가: 하위의 ".." 가 부모 디렉터리를 가리켜 부모 링크 수가 1 증가 */
  mkdirChild(parentName: string, childPath: string): number {
    const parentIno = this.lookup(parentName);
    const parent = this.inode(parentIno);
    if (parent.kind !== "dir") throw new FsError("ENOTDIR");
    const childIno = this.mkdir(childPath);
    parent.links++;
    return childIno;
  }

  /** open(2): create=true(O_CREAT) 이면 매달린 링크 끝의 이름으로 새 파일을 만든다 */
  open(name: string, create = false): number {
    const r = this.resolve(name);
    let ino = r.ino;
    if (ino === null) {
      if (!create) throw new FsError("ENOENT");
      ino = this.allocate("file", null);
      this.enter(r.name, ino);
    }
    this.inode(ino).opens++;
    return ino;
  }

  close(ino: number): void {
    const node = this.inode(ino);
    if (node.opens === 0) throw new Error(`열려 있지 않은 inode ${ino}`);
    node.opens--;
    this.release(ino);
  }

  append(ino: number, text: string, bytes = text.length + 1): void {
    const node = this.inode(ino);
    const last = node.blocks.at(-1);
    const tail = last === undefined ? null : this.blocks[last - FIRST_BLOCK]!;
    if (tail && tail.bytes + bytes <= BLOCK_SIZE) {
      tail.text = `${tail.text} ${text}`;
      tail.bytes += bytes;
    } else {
      if (this.usedBlocks() >= this.maxBlocks) throw new FsError("ENOSPC");
      const i = MiniFs.firstFree(this.blocks);
      this.blocks[i] = { no: FIRST_BLOCK + i, text, bytes };
      node.blocks.push(FIRST_BLOCK + i);
    }
    node.size += bytes;
  }

  /** truncate(0): 열린 파일의 데이터 블록을 즉시 회수하고 크기를 0 으로 만든다 (: > /proc/PID/fd/N) */
  truncate(ino: number): void {
    const node = this.inode(ino);
    for (const no of node.blocks) this.blocks[no - FIRST_BLOCK] = null;
    node.blocks = [];
    node.size = 0;
  }

  read(ino: number): string {
    return this.inode(ino)
      .blocks.map((no) => this.blocks[no - FIRST_BLOCK]!.text)
      .join(" ");
  }

  echo(text: string, name: string, bytes?: number): number {
    const ino = this.open(name, true);
    this.append(ino, text, bytes);
    this.close(ino);
    return ino;
  }

  /** link(2): 디렉터리 하드 링크는 EPERM, 이미 있는 이름은 EEXIST */
  link(from: string, to: string, crossMount = false): void {
    if (crossMount) throw new FsError("EXDEV");
    const ino = this.lookup(from);
    if (this.inode(ino).kind === "dir") throw new FsError("EPERM");
    if (this.slot(to) >= 0) throw new FsError("EEXIST");
    this.enter(to, ino);
  }

  /** symlink(2): 대상 존재 여부를 확인하지 않는다 */
  symlink(target: string, name: string): number {
    if (this.slot(name) >= 0) throw new FsError("EEXIST");
    const ino = this.allocate("symlink", target);
    this.enter(name, ino);
    return ino;
  }

  /** unlink(2): 이름표에서 지우고 링크 수 -1. links===0 && opens===0 이면 회수 */
  unlink(name: string): void {
    const i = this.slot(name);
    if (i < 0) throw new FsError("ENOENT");
    const { ino } = this.names[i]!;
    this.names[i] = null;
    this.inode(ino).links--;
    this.release(ino);
  }

  /** rename(2): 같은 inode 의 두 이름이면 무동작, 기존 이름이 있으면 원자적으로 교체 */
  rename(from: string, to: string, crossMount = false): void {
    if (crossMount) throw new FsError("EXDEV");
    const i = this.slot(from);
    if (i < 0) throw new FsError("ENOENT");
    const { ino } = this.names[i]!;
    const j = this.slot(to);
    if (j >= 0) {
      if (this.names[j]!.ino === ino) return;
      const old = this.names[j]!.ino;
      this.names[j] = { name: to, ino };
      this.names[i] = null;
      this.inode(old).links--;
      this.release(old);
    } else {
      this.names[i] = { name: to, ino };
    }
  }
}

/** 상대 심볼릭 링크 해석: 명령을 친 곳이 아니라 링크가 놓인 디렉터리(linkDir)에서 센다 */
export function resolveRelativeSymlink(linkDir: string, target: string): string {
  if (target.startsWith("/")) return target;
  const base = linkDir.endsWith("/") ? linkDir.slice(0, -1) : linkDir;
  return `${base}/${target}`;
}
