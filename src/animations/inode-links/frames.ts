// inode 와 링크 장면의 단계 (OS-020). fs.ts 의 작은 파일 시스템에 명령을 하나씩 실제로 넣고, 단계마다 이름표, inode, 블록을 찍는다.
// 시나리오 넷: 하드 링크(이름이 늘고 줄 때의 링크 수), 심볼릭 링크(이름으로 다시 찾기), 열린 채 지우기(df 와 du), 로그 교체(mv 와 다시 열기).
// 바뀐 칸(changed)은 앞 단계의 스냅숏과 견줘 계산한다. 자바로 치면 명령마다 찍은 불변 DTO 의 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  BLOCK,
  FsError,
  MiniFs,
  namedBlocks,
  usedBlocks,
  type Block,
  type Inode,
  type Name,
} from "./fs";

export const SCENARIOS = ["hard", "sym", "open", "rotate"] as const;
export type LinkScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<LinkScenario, string>> = {
  ko: { hard: "하드 링크", sym: "심볼릭 링크", open: "열린 채 지우기", rotate: "로그 교체" },
  en: {
    hard: "hard link",
    sym: "symbolic link",
    open: "delete while open",
    rotate: "log rotation",
  },
};

/** 장면 크기를 정하는 자리 수: 이름표 줄, inode 칸, 프로세스 상자가 있는가 */
export const SLOTS: Record<LinkScenario, { names: number; inodes: number; proc: boolean }> = {
  hard: { names: 2, inodes: 2, proc: false },
  sym: { names: 3, inodes: 3, proc: false },
  open: { names: 2, inodes: 2, proc: true },
  rotate: { names: 2, inodes: 2, proc: true },
};

export const PID = 4242;
export const FD = 3;

export type Event =
  | "start"
  | "create"
  | "link"
  | "symlink"
  | "write"
  | "read"
  | "follow"
  | "unlink"
  | "free"
  | "rename"
  | "open"
  | "reopen"
  | "close"
  | "copy"
  | "enoent";

export interface LinkState {
  scenario: LinkScenario;
  event: Event;
  /** 친 명령이나 서버의 호출 한 줄 */
  cmd: string;
  /** 커널에 간 호출과 반환값 */
  call: string;
  /** 터미널에 나온 글. 없으면 빈 글자 */
  out: string;
  failed: boolean;
  names: (Name | null)[];
  inodes: (Inode | null)[];
  blocks: (Block | null)[];
  /** 서버의 fd 3 이 가리키는 inode. 닫혀 있으면 null */
  fd: number | null;
  alive: boolean;
  df: number;
  du: number;
  /** 이 단계에 지나간 길: name:<이름>, ino:<번호>, target, fd */
  trail: string[];
  /** 이 단계에 바뀐 것: name:<이름>, links:<번호>, opens:<번호>, size:<번호>, ino:<번호>, block:<번호>, fd, used, df, du */
  changed: string[];
}

type Caption = Record<Locale, string>;
interface Shot {
  event: Event;
  cmd: string;
  call: string;
  ko: string;
  en: string;
  out?: string;
  trail?: string[];
}

/** 두 단계의 상태를 견줘 바뀐 칸의 이름을 모은다 */
export function diff(a: LinkState | null, b: LinkState): string[] {
  if (a === null) return [];
  const out: string[] = [];
  const was = new Map(a.names.flatMap((n) => (n ? [[n.name, n.ino] as const] : [])));
  for (const n of b.names) if (n && was.get(n.name) !== n.ino) out.push(`name:${n.name}`);
  for (const n of b.inodes) {
    if (!n) continue;
    const o = a.inodes.find((x) => x?.ino === n.ino) ?? null;
    if (o === null) out.push(`ino:${n.ino}`);
    if (o?.links !== n.links) out.push(`links:${n.ino}`);
    if (o ? o.opens !== n.opens : n.opens > 0) out.push(`opens:${n.ino}`);
    if (o?.size !== n.size) out.push(`size:${n.ino}`);
  }
  for (const k of b.blocks)
    if (k && a.blocks.find((x) => x?.no === k.no)?.text !== k.text) out.push(`block:${k.no}`);
  if (a.fd !== b.fd) out.push("fd");
  const used = (s: LinkState) => s.inodes.filter((n) => n !== null).length;
  if (used(a) !== used(b)) out.push("used");
  if (a.df !== b.df) out.push("df");
  if (a.du !== b.du) out.push("du");
  return out;
}

class Recorder {
  readonly fs = new MiniFs();
  readonly states: LinkState[] = [];
  readonly captions: Caption[] = [];
  fd: number | null = null;
  alive = true;

  constructor(private readonly scenario: LinkScenario) {}

  shot(s: Shot): void {
    const snap = this.fs.snapshot();
    const { names, inodes } = SLOTS[this.scenario];
    const pad = <T>(list: (T | null)[], n: number) =>
      Array.from({ length: Math.max(n, list.length) }, (_, i) => list[i] ?? null);
    const state: LinkState = {
      scenario: this.scenario,
      event: s.event,
      cmd: s.cmd,
      call: s.call,
      out: s.out ?? "",
      failed: s.event === "enoent",
      names: pad(snap.names, names),
      inodes: pad(snap.inodes, inodes),
      blocks: snap.blocks,
      fd: this.fd,
      alive: this.alive,
      df: usedBlocks(snap),
      du: namedBlocks(snap),
      trail: s.trail ?? [],
      changed: [],
    };
    state.changed = diff(this.states.at(-1) ?? null, state);
    this.states.push(state);
    this.captions.push({ ko: s.ko, en: s.en });
  }

  /** cat: 링크를 따라가 읽고, 지나간 길을 돌려준다 */
  cat(name: string): { out: string; trail: string[]; ok: boolean } {
    const r = this.fs.resolve(name);
    const trail = r.trail.flatMap((n) => {
      const ino = this.fs.lookup(n);
      return [`name:${n}`, `ino:${ino}`, ...(this.fs.inode(ino).target ? ["target"] : [])];
    });
    try {
      const ino = this.fs.open(name);
      const out = this.fs.read(ino);
      this.fs.close(ino);
      return { out, trail, ok: true };
    } catch (e) {
      if (!(e instanceof FsError)) throw e;
      return { out: `cat: ${name}: No such file or directory`, trail, ok: false };
    }
  }
}

function hard(r: Recorder): void {
  const { fs } = r;
  r.shot({
    event: "start",
    cmd: "$ ls -i",
    call: "",
    ko: "빈 디렉터리 /work 입니다. 왼쪽은 이름과 inode 번호를 적은 디렉터리의 표, 가운데는 파일의 정보를 담는 inode, 오른쪽은 내용이 든 데이터 블록입니다.",
    en: "The directory /work is empty. On the left is the directory's table of names and inode numbers, in the middle the inodes that hold file metadata, on the right the data blocks with the contents.",
  });
  const ino = fs.echo("draft", "a.txt");
  r.shot({
    event: "create",
    cmd: "$ echo draft > a.txt",
    call: 'openat("a.txt", O_CREAT) = 3',
    trail: ["name:a.txt"],
    ko: `새 파일을 만들자 inode ${ino} 이 쓰이고, 표에 a.txt 와 ${ino} 을 적은 한 줄이 생깁니다. inode 안에는 이름이 없고 링크 수는 1 입니다.`,
    en: `Creating the file takes inode ${ino} and adds one row, a.txt and ${ino}, to the table. The inode has no name in it, and its link count is 1.`,
  });
  fs.link("a.txt", "b.txt");
  r.shot({
    event: "link",
    cmd: "$ ln a.txt b.txt",
    call: 'linkat("a.txt", "b.txt") = 0',
    trail: ["name:b.txt"],
    ko: `하드 링크는 표에 한 줄을 더할 뿐입니다. b.txt 도 ${ino} 을 가리켜 링크 수가 2 가 되고, 새 inode 도 새 블록도 쓰지 않습니다.`,
    en: `A hard link only adds a row to the table. b.txt points at ${ino} too, so the link count becomes 2, and no new inode or block is used.`,
  });
  fs.echo("final", "b.txt");
  r.shot({
    event: "write",
    cmd: "$ echo final >> b.txt",
    call: 'write(3, "final\\n", 6) = 6',
    trail: ["name:b.txt", `ino:${ino}`],
    ko: "b.txt 라는 이름으로 덧붙여 씁니다. 바뀌는 것은 하나뿐인 블록이고 크기는 12바이트가 됩니다.",
    en: "Append through the name b.txt. The one and only block changes, and the size becomes 12 bytes.",
  });
  const a = r.cat("a.txt");
  r.shot({
    event: "read",
    cmd: "$ cat a.txt",
    call: 'openat("a.txt", O_RDONLY) = 3',
    out: a.out,
    trail: a.trail,
    ko: "a.txt 로 읽어도 덧붙인 글이 보입니다. 두 이름 가운데 어느 쪽이 먼저였는지는 어디에도 적혀 있지 않습니다.",
    en: "Reading through a.txt shows the appended text. Nothing records which of the two names came first.",
  });
  fs.unlink("a.txt");
  r.shot({
    event: "unlink",
    cmd: "$ rm a.txt",
    call: 'unlinkat("a.txt") = 0',
    ko: "rm 은 이름 한 줄을 지우고 링크 수를 1 로 줄입니다. 아직 이름이 하나 남아 inode 와 블록은 그대로입니다.",
    en: "rm removes one row and lowers the link count to 1. One name is left, so the inode and the block stay.",
  });
  const b = r.cat("b.txt");
  r.shot({
    event: "read",
    cmd: "$ cat b.txt",
    call: 'openat("b.txt", O_RDONLY) = 3',
    out: b.out,
    trail: b.trail,
    ko: "처음에 쓴 이름이 사라졌어도 b.txt 로 내용을 모두 읽습니다.",
    en: "The first name is gone, yet b.txt still reads the whole contents.",
  });
  fs.unlink("b.txt");
  r.shot({
    event: "free",
    cmd: "$ rm b.txt",
    call: 'unlinkat("b.txt") = 0',
    ko: `마지막 이름을 지우자 링크 수가 0 이 되고, 연 프로세스도 없어 inode ${ino} 과 블록이 함께 풀려납니다.`,
    en: `Removing the last name brings the link count to 0, and no process has the file open, so inode ${ino} and its block are freed together.`,
  });
  const again = fs.echo("new", "c.txt");
  r.shot({
    event: "create",
    cmd: "$ echo new > c.txt",
    call: 'openat("c.txt", O_CREAT) = 3',
    trail: ["name:c.txt"],
    ko: `새 파일 c.txt 가 풀려난 번호 ${again} 을 다시 받습니다. 번호가 같아도 앞의 파일과는 아무 상관이 없습니다.`,
    en: `The new file c.txt gets the freed number ${again} again. The same number does not make it the same file.`,
  });
}

function sym(r: Recorder): void {
  const { fs } = r;
  const first = fs.echo("v1", "notes.txt");
  r.shot({
    event: "start",
    cmd: "$ ls -i",
    call: "",
    out: `${first} notes.txt`,
    ko: `notes.txt 가 inode ${first} 을 가리키고 내용은 v1 입니다.`,
    en: `notes.txt points at inode ${first}, and its contents are v1.`,
  });
  fs.symlink("notes.txt", "link");
  const l = fs.lookup("link");
  r.shot({
    event: "symlink",
    cmd: "$ ln -s notes.txt link",
    call: 'symlinkat("notes.txt", "link") = 0',
    trail: ["name:link", "target"],
    ko: `심볼릭 링크는 새 inode ${l} 를 쓰는 다른 파일입니다. 담긴 것은 notes.txt 라는 글자 9바이트뿐이고, inode ${first} 의 링크 수는 1 그대로입니다.`,
    en: `A symbolic link is a separate file with its own inode, ${l}. All it holds is the 9 bytes notes.txt, and the link count of inode ${first} stays at 1.`,
  });
  r.shot({
    event: "follow",
    cmd: "$ cat link",
    call: 'openat("link", O_RDONLY) ...',
    trail: ["name:link", `ino:${l}`],
    ko: `link 를 열면 커널이 먼저 inode ${l} 를 찾습니다. 심볼릭 링크이므로 안에 적힌 글자 notes.txt 를 꺼냅니다.`,
    en: `To open link, the kernel first finds inode ${l}. It is a symbolic link, so the kernel takes out the text inside, notes.txt.`,
  });
  const c1 = r.cat("link");
  r.shot({
    event: "read",
    cmd: "$ cat link",
    call: 'openat("link", O_RDONLY) = 3',
    out: c1.out,
    trail: c1.trail,
    ko: `그 이름을 표에서 다시 찾아 inode ${first} 에 닿고 v1 을 읽습니다. 하드 링크와 달리 번호가 아니라 이름을 거칩니다.`,
    en: `It looks that name up in the table again, reaches inode ${first} and reads v1. Unlike a hard link, it goes through a name, not a number.`,
  });
  fs.unlink("notes.txt");
  r.shot({
    event: "free",
    cmd: "$ rm notes.txt",
    call: 'unlinkat("notes.txt") = 0',
    ko: `원본의 이름이 하나뿐이었으므로 inode ${first} 과 블록이 풀려납니다. 심볼릭 링크는 링크 수에 들지 않아 원본을 지켜 주지 못합니다.`,
    en: `The original had only one name, so inode ${first} and its block are freed. A symbolic link is not in the link count, so it cannot keep the original alive.`,
  });
  const c2 = r.cat("link");
  r.shot({
    event: "enoent",
    cmd: "$ cat link",
    call: 'openat("link", O_RDONLY) = -1 ENOENT',
    out: c2.out,
    trail: c2.trail,
    ko: "link 는 멀쩡히 남아 있지만 적힌 이름 notes.txt 가 표에 없습니다. 이런 링크를 매달린 링크라고 하고, 오류에는 link 라는 이름이 찍힙니다.",
    en: "link itself is fine, but the name inside it, notes.txt, is not in the table. This is a dangling link, and the error message names link.",
  });
  const memo = fs.echo("memo", "memo.txt");
  r.shot({
    event: "create",
    cmd: "$ echo memo > memo.txt",
    call: 'openat("memo.txt", O_CREAT) = 3',
    trail: ["name:memo.txt"],
    ko: `새 파일 memo.txt 가 비어 있던 번호 ${memo} 을 받습니다. link 는 번호를 기억하지 않으므로 이 파일로 이어지지 않습니다.`,
    en: `The new file memo.txt gets the free number ${memo}. link does not remember numbers, so it does not lead here.`,
  });
  const second = fs.echo("v2", "notes.txt");
  r.shot({
    event: "create",
    cmd: "$ echo v2 > notes.txt",
    call: 'openat("notes.txt", O_CREAT) = 3',
    trail: ["name:notes.txt"],
    ko: `같은 이름 notes.txt 를 다시 만듭니다. 번호는 ${second} 로 앞과 다르지만, 점선은 이름을 보고 다시 이어집니다.`,
    en: `Create a file named notes.txt again. Its number is ${second}, not the old one, but the dashed line connects again because the name matches.`,
  });
  const c3 = r.cat("link");
  r.shot({
    event: "read",
    cmd: "$ cat link",
    call: 'openat("link", O_RDONLY) = 3',
    out: c3.out,
    trail: c3.trail,
    ko: "link 가 새 파일의 v2 를 읽습니다. 심볼릭 링크는 그 이름에 지금 있는 파일로 이어집니다.",
    en: "link now reads v2 from the new file. A symbolic link leads to whatever file has that name right now.",
  });
  fs.unlink("link");
  r.shot({
    event: "free",
    cmd: "$ rm link",
    call: 'unlinkat("link") = 0',
    ko: `rm 은 링크를 따라가지 않습니다. 링크의 이름과 inode ${l} 만 사라지고 notes.txt 는 그대로입니다.`,
    en: `rm does not follow the link. Only the link's name and inode ${l} go away; notes.txt stays.`,
  });
}

const FD_PATH = `/proc/${PID}/fd/${FD}`;

function open(r: Recorder): void {
  const { fs } = r;
  r.shot({
    event: "start",
    cmd: `server (PID ${PID})`,
    call: "",
    ko: `서버 프로세스 ${PID} 가 막 떴습니다. 맨 아래의 df 는 파일 시스템이 쓰고 있는 블록 수, du 는 이름을 따라가며 센 블록 수입니다.`,
    en: `The server process ${PID} has just started. At the bottom, df is the number of blocks in use on the file system, and du is the number of blocks found by following names.`,
  });
  const ino = fs.open("app.log", true);
  r.fd = ino;
  r.shot({
    event: "open",
    cmd: 'server: open("app.log")',
    call: 'openat("app.log", O_CREAT|O_APPEND) = 3',
    trail: ["name:app.log", "fd"],
    ko: `서버가 app.log 를 만들어 엽니다. 이제 inode ${ino} 을 붙잡은 것이 둘입니다. 이름 하나와 서버의 fd 3 하나입니다.`,
    en: `The server creates and opens app.log. Two things now hold inode ${ino}: one name and the server's fd 3.`,
  });
  fs.append(ino, "log1", BLOCK);
  fs.append(ino, "log2", BLOCK);
  r.shot({
    event: "write",
    cmd: "server: write(3, ...) x 2",
    call: `write(3, ..., ${BLOCK}) = ${BLOCK}`,
    trail: ["fd", `ino:${ino}`],
    ko: "로그를 두 블록 썼습니다. df 와 du 가 똑같이 2 를 셉니다.",
    en: "It has written two blocks of log. df and du both count 2.",
  });
  fs.unlink("app.log");
  r.shot({
    event: "unlink",
    cmd: "$ rm app.log",
    call: 'unlinkat("app.log") = 0',
    trail: ["fd"],
    ko: "이름을 지워 링크 수는 0 이지만 서버가 아직 열고 있어 inode 와 블록이 남습니다. 이름을 따라가는 du 는 0, 블록을 세는 df 는 2 입니다.",
    en: "The name is gone and the link count is 0, but the server still has the file open, so the inode and its blocks stay. du follows names and counts 0; df counts blocks and still says 2.",
  });
  r.shot({
    event: "read",
    cmd: `$ ls -l ${FD_PATH}`,
    call: `readlink("${FD_PATH}")`,
    out: `${FD_PATH} -> /work/app.log (deleted)`,
    trail: ["fd", `ino:${ino}`],
    ko: "지운 파일은 프로세스의 서술자에서 찾습니다. 커널이 옛 경로에 (deleted) 표시를 붙여 보여 줍니다.",
    en: "Look for the removed file in the process's descriptors. The kernel shows the old path with (deleted) after it.",
  });
  fs.append(ino, "log3", BLOCK);
  r.shot({
    event: "write",
    cmd: "server: write(3, ...)",
    call: `write(3, ..., ${BLOCK}) = ${BLOCK}`,
    trail: ["fd", `ino:${ino}`],
    ko: "서버는 아무것도 모르고 계속 씁니다. 보이지 않는 파일이 자라 df 는 3, du 는 0 입니다.",
    en: "The server knows nothing and keeps writing. The invisible file grows: df says 3, du says 0.",
  });
  const saved = fs.open("saved.log", true);
  for (const t of ["log1", "log2", "log3"]) fs.append(saved, t, BLOCK);
  fs.close(saved);
  r.shot({
    event: "copy",
    cmd: `$ cat ${FD_PATH} > saved.log`,
    call: `openat("${FD_PATH}", O_RDONLY) = 3`,
    trail: ["fd", `ino:${ino}`, "name:saved.log"],
    ko: `${FD_PATH} 을 열면 이름이 없어도 같은 inode 에 닿습니다. 내용을 새 파일 saved.log 로 살려 냈습니다.`,
    en: `Opening ${FD_PATH} reaches the same inode even without a name. The contents are rescued into a new file, saved.log.`,
  });
  fs.close(ino);
  r.fd = null;
  r.alive = false;
  r.shot({
    event: "free",
    cmd: `$ kill ${PID}`,
    call: "exit: close(3)",
    ko: `서버가 끝나며 fd 3 이 닫힙니다. 이름도 연 곳도 없는 inode ${ino} 과 블록 셋이 이제야 풀려나 df 와 du 가 다시 같습니다.`,
    en: `The server exits and fd 3 is closed. With no name and no opener left, inode ${ino} and its three blocks are freed at last, and df and du agree again.`,
  });
}

function rotate(r: Recorder): void {
  const { fs } = r;
  const ino = fs.open("app.log", true);
  fs.append(ino, "req1");
  r.fd = ino;
  r.shot({
    event: "start",
    cmd: `server (PID ${PID})`,
    call: "",
    ko: `서버가 app.log 를 열어 두고 req1 을 썼습니다. fd 3 은 이름이 아니라 inode ${ino} 을 가리킵니다.`,
    en: `The server has app.log open and has written req1. fd 3 points at inode ${ino}, not at the name.`,
  });
  fs.rename("app.log", "app.log.1");
  r.shot({
    event: "rename",
    cmd: "$ mv app.log app.log.1",
    call: 'rename("app.log", "app.log.1") = 0',
    trail: ["name:app.log.1"],
    ko: `같은 파일 시스템 안의 mv 는 표의 이름만 바꿉니다. 번호 ${ino}, 블록, 서버의 fd 3 은 모두 그대로입니다.`,
    en: `Inside one file system, mv only changes the name in the table. The number ${ino}, the block and the server's fd 3 all stay the same.`,
  });
  fs.append(ino, "req2");
  r.shot({
    event: "write",
    cmd: 'server: write(3, "req2")',
    call: "write(3, ..., 5) = 5",
    trail: ["fd", `ino:${ino}`],
    ko: "서버가 쓴 req2 는 app.log.1 에 들어갑니다. 서버는 이름을 다시 찾지 않고 열린 서술자로 쓰기 때문입니다.",
    en: "The req2 that the server writes lands in app.log.1. The server writes through its open descriptor and never looks the name up again.",
  });
  const fresh = fs.open("app.log", true);
  fs.close(fresh);
  r.shot({
    event: "create",
    cmd: "$ touch app.log",
    call: 'openat("app.log", O_CREAT) = 3',
    trail: ["name:app.log"],
    ko: `app.log 라는 새 파일을 만들었습니다. inode ${fresh} 인 다른 파일이고, 서버와는 아직 이어져 있지 않습니다.`,
    en: `A new file named app.log is created. It is a different file, inode ${fresh}, and the server is not connected to it yet.`,
  });
  fs.append(ino, "req3");
  r.shot({
    event: "write",
    cmd: 'server: write(3, "req3")',
    call: "write(3, ..., 5) = 5",
    trail: ["fd", `ino:${ino}`],
    ko: "그래서 req3 도 app.log.1 로 갑니다. 새 app.log 는 0바이트 그대로입니다.",
    en: "So req3 goes to app.log.1 as well. The new app.log is still 0 bytes.",
  });
  fs.close(ino);
  r.fd = fs.open("app.log", true);
  r.shot({
    event: "reopen",
    cmd: `$ kill -HUP ${PID}`,
    call: 'close(3), openat("app.log") = 3',
    trail: ["name:app.log", "fd"],
    ko: `이 서버는 HUP 신호를 받으면 파일을 닫고 같은 이름을 다시 열도록 짜여 있습니다. 이름을 새로 찾으므로 fd 3 이 inode ${r.fd} 로 옮겨 갑니다.`,
    en: `This server is written to close the file and open the same name again on HUP. The name is looked up afresh, so fd 3 moves to inode ${r.fd}.`,
  });
  fs.append(r.fd, "req4");
  r.shot({
    event: "write",
    cmd: 'server: write(3, "req4")',
    call: "write(3, ..., 5) = 5",
    trail: ["fd", `ino:${r.fd}`],
    ko: "req4 부터는 새 app.log 에 쌓입니다. app.log.1 은 이제 아무도 쓰지 않으니 압축하거나 지워도 됩니다.",
    en: "From req4 on, lines collect in the new app.log. Nobody writes to app.log.1 any more, so it can be compressed or removed.",
  });
}

const RUN: Record<LinkScenario, (r: Recorder) => void> = { hard, sym, open, rotate };

export function linkFrames(scenario: LinkScenario, locale: Locale): Frame<LinkState>[] {
  const r = new Recorder(scenario);
  RUN[scenario](r);
  return r.states.map((state, i) => ({ state, caption: r.captions[i][locale] }));
}

/** 언어와 상관없는 한 줄 상태 (aria-label, e2e) */
export function stateLine(s: LinkState): string {
  const names = s.names.flatMap((n) => (n ? [`${n.name}>${n.ino}`] : [])).join(" ");
  const inodes = s.inodes
    .flatMap((n) =>
      n
        ? [
            `${n.ino} ${n.kind} links ${n.links} open ${n.opens} size ${n.size}` +
              (n.target === null ? "" : ` to ${n.target}`),
          ]
        : [],
    )
    .join(", ");
  const blocks = s.blocks.flatMap((b) => (b ? [`${b.no} ${b.text}`] : [])).join(", ");
  const fd = s.scenario === "open" || s.scenario === "rotate" ? `; fd ${s.fd ?? "closed"}` : "";
  const out = s.out ? `; prints ${s.out}` : "";
  return (
    `${s.scenario} ${s.event}; ${s.cmd}; names ${names || "none"}; inodes ${inodes || "none"}; ` +
    `blocks ${blocks || "none"}${fd}; df ${s.df} du ${s.du}${out}`
  );
}
