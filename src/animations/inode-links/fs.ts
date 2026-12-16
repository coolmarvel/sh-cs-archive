// 디렉터리 하나(/work)짜리 작은 파일 시스템 (OS-020). 이름표, inode 표, 데이터 블록 세 가지만 흉내 낸다.
// 규칙은 unlink(2) 그대로다: 이름이 하나도 없고 연 프로세스도 없을 때만 inode 와 블록을 놓아준다.
// 새 inode 와 블록은 빈 것 가운데 가장 앞 번호를 쓴다(실험의 ext4 가 이렇게 번호를 다시 썼다. 다른 파일 시스템은 다를 수 있다).
// 자바로 치면 names 는 Map<String, Long>, inodes 는 Map<Long, Inode> 이고, links + opens 는 참조 수다.
export const BLOCK = 4096;
export const FIRST_INO = 13;
export const FIRST_BLOCK = 500;
/** 리눅스가 경로 하나를 찾는 동안 따라가는 심볼릭 링크 수의 한도 (path_resolution(7)) */
export const MAX_SYMLINKS = 40;

export interface Inode {
  ino: number;
  kind: "file" | "symlink";
  /** 이 inode 를 가리키는 이름의 수 */
  links: number;
  /** 이 inode 를 열어 둔 서술자의 수 */
  opens: number;
  /** 바이트. 심볼릭 링크는 적힌 경로의 길이 */
  size: number;
  blocks: number[];
  /** 심볼릭 링크에 적힌 경로 */
  target: string | null;
}

export interface Block {
  no: number;
  /** 화면에 보일 내용 */
  text: string;
  bytes: number;
}

export interface Name {
  name: string;
  ino: number;
}

export interface Snapshot {
  names: (Name | null)[];
  inodes: (Inode | null)[];
  blocks: (Block | null)[];
}

export type Errno = "ENOENT" | "ELOOP" | "EEXIST" | "EPERM";

export class FsError extends Error {
  constructor(readonly errno: Errno) {
    super(errno);
  }
}

export class MiniFs {
  private names: (Name | null)[] = [];
  private inodes: (Inode | null)[] = [];
  private blocks: (Block | null)[] = [];

  snapshot(): Snapshot {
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

  private enter(name: string, ino: number): void {
    this.names[MiniFs.firstFree(this.names)] = { name, ino };
    this.inode(ino).links++;
  }

  private allocate(kind: Inode["kind"], target: string | null): number {
    const i = MiniFs.firstFree(this.inodes);
    const size = target === null ? 0 : target.length;
    this.inodes[i] = { ino: FIRST_INO + i, kind, links: 0, opens: 0, size, blocks: [], target };
    return FIRST_INO + i;
  }

  /** 이름도 없고 연 곳도 없으면 inode 와 블록을 놓아준다 */
  private release(ino: number): void {
    const node = this.inode(ino);
    if (node.links > 0 || node.opens > 0) return;
    for (const no of node.blocks) this.blocks[no - FIRST_BLOCK] = null;
    this.inodes[ino - FIRST_INO] = null;
  }

  /** lstat: 마지막 링크를 따라가지 않는다 */
  lookup(name: string): number {
    const i = this.slot(name);
    if (i < 0) throw new FsError("ENOENT");
    return this.names[i]!.ino;
  }

  /** stat, open: 링크에 적힌 이름을 이름표에서 다시 찾는다. 지나온 이름을 함께 돌려준다 */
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

  /** open. create 는 O_CREAT: 링크 끝에 파일이 없으면 그 이름으로 만든다 */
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
    if (node.opens === 0) throw new Error(`열지 않은 inode ${ino}`);
    node.opens--;
    this.release(ino);
  }

  /** 파일 끝에 붙여 쓴다. 마지막 블록에 자리가 없으면 새 블록을 받는다 */
  append(ino: number, text: string, bytes = text.length + 1): void {
    const node = this.inode(ino);
    const last = node.blocks.at(-1);
    const tail = last === undefined ? null : this.blocks[last - FIRST_BLOCK]!;
    if (tail && tail.bytes + bytes <= BLOCK) {
      tail.text = `${tail.text} ${text}`;
      tail.bytes += bytes;
    } else {
      const i = MiniFs.firstFree(this.blocks);
      this.blocks[i] = { no: FIRST_BLOCK + i, text, bytes };
      node.blocks.push(FIRST_BLOCK + i);
    }
    node.size += bytes;
  }

  read(ino: number): string {
    return this.inode(ino)
      .blocks.map((no) => this.blocks[no - FIRST_BLOCK]!.text)
      .join(" ");
  }

  /** 셸의 "echo 글 >> 이름": 열고, 쓰고, 닫는다 */
  echo(text: string, name: string): number {
    const ino = this.open(name, true);
    this.append(ino, text);
    this.close(ino);
    return ino;
  }

  /** link(2): 리눅스는 원래 이름이 심볼릭 링크여도 따라가지 않는다 */
  link(from: string, to: string): void {
    const ino = this.lookup(from);
    if (this.slot(to) >= 0) throw new FsError("EEXIST");
    this.enter(to, ino);
  }

  /** symlink(2): 적힌 경로가 있는지 보지 않는다 */
  symlink(target: string, name: string): void {
    if (this.slot(name) >= 0) throw new FsError("EEXIST");
    this.enter(name, this.allocate("symlink", target));
  }

  /** unlink(2): 이름 하나를 지운다. 심볼릭 링크면 링크 자체를 지운다 */
  unlink(name: string): void {
    const i = this.slot(name);
    if (i < 0) throw new FsError("ENOENT");
    const { ino } = this.names[i]!;
    this.names[i] = null;
    this.inode(ino).links--;
    this.release(ino);
  }

  /** rename(2): 이름표만 바꾼다. 새 이름이 이미 있으면 그 이름이 가리키던 inode 를 놓는다 */
  rename(from: string, to: string): void {
    const i = this.slot(from);
    if (i < 0) throw new FsError("ENOENT");
    const { ino } = this.names[i]!;
    const j = this.slot(to);
    if (j >= 0) {
      if (this.names[j]!.ino === ino) return; // 같은 파일의 두 이름이면 아무 일도 하지 않는다
      const old = this.names[j]!.ino;
      this.names[j] = { name: to, ino };
      this.names[i] = null;
      this.inode(old).links--;
      this.release(old);
    } else this.names[i] = { name: to, ino };
  }
}

/** df: 쓰고 있는 블록 수. 이름이 없어도 센다 */
export const usedBlocks = (s: Snapshot) => s.blocks.filter((b) => b !== null).length;

/** du: 이름을 따라가 만난 inode 의 블록 수. 같은 inode 는 한 번만 센다 */
export function namedBlocks(s: Snapshot): number {
  const seen = new Set(s.names.flatMap((n) => (n ? [n.ino] : [])));
  return s.inodes.reduce((a, n) => a + (n && seen.has(n.ino) ? n.blocks.length : 0), 0);
}
