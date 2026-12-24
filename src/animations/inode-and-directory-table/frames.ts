// 이름은 파일 밖에: 디렉터리 표와 inode (레슨 inode-and-directory-table).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FIRST_INO, FsError, MiniFs } from "./model";

export interface DirInodeState {
  mode: "lookup-reuse" | "enospc";
  step: number;
  // lookup-reuse fields
  dir0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "ghost";
  };
  dir1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "ghost";
  };
  ino0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "ghost";
  };
  ino1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "ghost";
  };
  blk0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "ghost";
  };
  blk1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "ghost";
  };
  wireDirIno: boolean;
  wireInoBlk: boolean;
  wireTone: "active" | "focus" | "done" | "violet";
  // enospc fields
  inoSlots: readonly {
    id: string;
    owner: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  }[];
  blkSlots: readonly {
    id: string;
    owner: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  }[];
  enospcHit: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_ENOSPC = {
  inoSlots: [] as const,
  blkSlots: [] as const,
  enospcHit: false,
};

const EMPTY_LOOKUP = {
  dir0: { label: "", sub: "", tone: "ghost" as const },
  dir1: { label: "", sub: "", tone: "ghost" as const },
  ino0: { label: "", sub: "", tone: "ghost" as const },
  ino1: { label: "", sub: "", tone: "ghost" as const },
  blk0: { label: "", sub: "", tone: "ghost" as const },
  blk1: { label: "", sub: "", tone: "ghost" as const },
  wireDirIno: false,
  wireInoBlk: false,
  wireTone: "active" as const,
};

function buildLookupReuse(ko: boolean): Frame<DirInodeState>[] {
  const fs = new MiniFs();
  const aIno = fs.echo("draft", "a.txt");
  const aSize = fs.inode(aIno).size;
  const aText = fs.read(aIno);
  fs.unlink("a.txt");
  const afterRmInodes = fs.usedInodes();
  const bIno = fs.echo("two", "b.txt");
  const bSize = fs.inode(bIno).size;
  const bText = fs.read(bIno);
  if (aIno !== FIRST_INO || bIno !== FIRST_INO || afterRmInodes !== 0) throw new Error();

  const freeTxt = ko ? "비어 있음" : "free";

  return [
    {
      state: {
        mode: "lookup-reuse",
        step: 0,
        dir0: { label: "-", sub: freeTxt, tone: "ghost" },
        dir1: { label: "-", sub: freeTxt, tone: "ghost" },
        ino0: { label: `#${FIRST_INO}`, sub: freeTxt, tone: "ghost" },
        ino1: { label: `#${FIRST_INO + 1}`, sub: freeTxt, tone: "ghost" },
        blk0: { label: "B500", sub: freeTxt, tone: "ghost" },
        blk1: { label: "B501", sub: freeTxt, tone: "ghost" },
        wireDirIno: false,
        wireInoBlk: false,
        wireTone: "active",
        ...EMPTY_ENOSPC,
        verdict: ko
          ? "디렉터리 표, inode 표, 블록이 따로 놓인다"
          : "Dir table, inode table, and blocks are separate",
        verdictTone: "idle",
      },
      caption: ko
        ? "리눅스 파일 시스템은 이름표, inode 표, 데이터 블록을 따로 둔다."
        : "Linux separates the directory name table, inode table, and data blocks.",
    },
    {
      state: {
        mode: "lookup-reuse",
        step: 1,
        dir0: { label: "a.txt", sub: `-> #${aIno}`, tone: "active" },
        dir1: { label: "-", sub: freeTxt, tone: "ghost" },
        ino0: { label: `#${aIno} (file)`, sub: `links=1, ${aSize}B`, tone: "active" },
        ino1: { label: `#${FIRST_INO + 1}`, sub: freeTxt, tone: "ghost" },
        blk0: { label: "B500", sub: `"${aText}"`, tone: "active" },
        blk1: { label: "B501", sub: freeTxt, tone: "ghost" },
        wireDirIno: true,
        wireInoBlk: true,
        wireTone: "active",
        ...EMPTY_ENOSPC,
        verdict: ko
          ? "echo draft > a.txt: 이름은 표에, 속성은 #13 에 저장"
          : "echo draft > a.txt: name in dir, metadata in #13",
        verdictTone: "active",
      },
      caption: ko
        ? "a.txt 를 만들면 디렉터리에 이름과 번호 #13 이, inode 에 속성이 담긴다."
        : "Creating a.txt writes the name and #13 in the directory, and metadata in the inode.",
    },
    {
      state: {
        mode: "lookup-reuse",
        step: 2,
        dir0: { label: "a.txt", sub: `-> #${aIno}`, tone: "focus" },
        dir1: { label: "-", sub: freeTxt, tone: "ghost" },
        ino0: { label: `#${aIno} (no name)`, sub: `links=1, ${aSize}B`, tone: "focus" },
        ino1: { label: `#${FIRST_INO + 1}`, sub: freeTxt, tone: "ghost" },
        blk0: { label: "B500", sub: `"${aText}"`, tone: "done" },
        blk1: { label: "B501", sub: freeTxt, tone: "ghost" },
        wireDirIno: true,
        wireInoBlk: true,
        wireTone: "focus",
        ...EMPTY_ENOSPC,
        verdict: ko
          ? "cat a.txt: 표에서 #13 조회 -> #13 에서 B500 읽기"
          : "cat a.txt: dir gives #13 -> #13 points to B500",
        verdictTone: "focus",
      },
      caption: ko
        ? "파일을 열 때 표에서 번호를 찾고 inode 의 블록 주소로 내용을 읽는다."
        : "Opening a.txt looks up #13 in the directory, then reads B500 through inode #13.",
    },
    {
      state: {
        mode: "lookup-reuse",
        step: 3,
        dir0: { label: "-", sub: ko ? "삭제됨" : "removed", tone: "ghost" },
        dir1: { label: "-", sub: freeTxt, tone: "ghost" },
        ino0: { label: `#${FIRST_INO}`, sub: ko ? "반환됨" : "freed", tone: "ghost" },
        ino1: { label: `#${FIRST_INO + 1}`, sub: freeTxt, tone: "ghost" },
        blk0: { label: "B500", sub: ko ? "반환됨" : "freed", tone: "ghost" },
        blk1: { label: "B501", sub: freeTxt, tone: "ghost" },
        wireDirIno: false,
        wireInoBlk: false,
        wireTone: "active",
        ...EMPTY_ENOSPC,
        verdict: ko
          ? "rm a.txt: links=0, opens=0 -> #13 과 B500 반환"
          : "rm a.txt: links=0, opens=0 -> #13 and B500 freed",
        verdictTone: "idle",
      },
      caption: ko
        ? "a.txt 를 지우면 링크 수와 열림이 모두 0 이 되어 #13 과 블록이 비워진다."
        : "Removing a.txt drops links and opens to 0, returning #13 and B500 to the free pool.",
    },
    {
      state: {
        mode: "lookup-reuse",
        step: 4,
        dir0: { label: "b.txt", sub: `-> #${bIno}`, tone: "violet" },
        dir1: { label: "-", sub: freeTxt, tone: "ghost" },
        ino0: { label: `#${bIno} (reused)`, sub: `links=1, ${bSize}B`, tone: "violet" },
        ino1: { label: `#${FIRST_INO + 1}`, sub: freeTxt, tone: "ghost" },
        blk0: { label: "B500", sub: `"${bText}"`, tone: "violet" },
        blk1: { label: "B501", sub: freeTxt, tone: "ghost" },
        wireDirIno: true,
        wireInoBlk: true,
        wireTone: "violet",
        ...EMPTY_ENOSPC,
        verdict: ko
          ? "echo two > b.txt: 새 파일이 빈 #13 을 다시 받음"
          : "echo two > b.txt: new file reuses freed #13",
        verdictTone: "violet",
      },
      caption: ko
        ? "새 파일 b.txt 가 #13 을 다시 받는다. 번호는 동시 존재할 때만 같은 파일이다."
        : "The new b.txt reuses #13: matching inode numbers mean the same file only if both exist together.",
    },
  ];
}

function buildEnospc(ko: boolean): Frame<DirInodeState>[] {
  const fs = new MiniFs({ maxInodes: 3, maxBlocks: 4 });
  fs.echo("a", "f1");
  fs.echo("b", "f2");
  const uIno1 = fs.usedInodes();
  const uBlk1 = fs.usedBlocks();
  fs.touch("f3");
  const uIno2 = fs.usedInodes();
  const uBlk2 = fs.usedBlocks();
  let errCode = "";
  try {
    fs.touch("f4");
  } catch (e) {
    if (e instanceof FsError) errCode = e.errno;
  }
  if (uIno1 !== 2 || uBlk1 !== 2 || uIno2 !== 3 || uBlk2 !== 2 || errCode !== "ENOSPC") {
    throw new Error();
  }

  const free = ko ? "비어 있음" : "free";

  return [
    {
      state: {
        mode: "enospc",
        step: 0,
        ...EMPTY_LOOKUP,
        inoSlots: [
          { id: "#13", owner: free, tone: "ghost" },
          { id: "#14", owner: free, tone: "ghost" },
          { id: "#15", owner: free, tone: "ghost" },
        ],
        blkSlots: [
          { id: "B500", owner: free, tone: "ghost" },
          { id: "B501", owner: free, tone: "ghost" },
          { id: "B502", owner: free, tone: "ghost" },
          { id: "B503", owner: free, tone: "ghost" },
        ],
        enospcHit: false,
        verdict: ko ? "예시 FS: inode 0/3, 블록 0/4 (여유)" : "Example FS: inodes 0/3, blocks 0/4",
        verdictTone: "idle",
      },
      caption: ko
        ? "ext4 는 포맷할 때 inode 수를 고정한다(예시 한도 inode 3, 블록 4)."
        : "ext4 fixes the inode count at format time (example limit: 3 inodes, 4 blocks).",
    },
    {
      state: {
        mode: "enospc",
        step: 1,
        ...EMPTY_LOOKUP,
        inoSlots: [
          { id: "#13", owner: "f1 (2B)", tone: "active" },
          { id: "#14", owner: "f2 (2B)", tone: "active" },
          { id: "#15", owner: free, tone: "ghost" },
        ],
        blkSlots: [
          { id: "B500", owner: "f1", tone: "active" },
          { id: "B501", owner: "f2", tone: "active" },
          { id: "B502", owner: free, tone: "ghost" },
          { id: "B503", owner: free, tone: "ghost" },
        ],
        enospcHit: false,
        verdict: ko
          ? "f1, f2 생성: df -i 2/3, df -h 2/4 사용"
          : "Create f1, f2: df -i 2/3, df -h 2/4 used",
        verdictTone: "active",
      },
      caption: ko
        ? "작은 파일 f1, f2 를 만들면 inode 2칸과 데이터 블록 2칸을 쓴다."
        : "Creating small files f1 and f2 uses 2 of 3 inodes and 2 of 4 data blocks.",
    },
    {
      state: {
        mode: "enospc",
        step: 2,
        ...EMPTY_LOOKUP,
        inoSlots: [
          { id: "#13", owner: "f1 (2B)", tone: "dark" },
          { id: "#14", owner: "f2 (2B)", tone: "dark" },
          { id: "#15", owner: "f3 (0B)", tone: "focus" },
        ],
        blkSlots: [
          { id: "B500", owner: "f1", tone: "dark" },
          { id: "B501", owner: "f2", tone: "dark" },
          { id: "B502", owner: free, tone: "ghost" },
          { id: "B503", owner: free, tone: "ghost" },
        ],
        enospcHit: false,
        verdict: ko
          ? "touch f3 (0B): 블록 여유 2칸인데 df -i 3/3 가득!"
          : "touch f3 (0B): 2 blocks free, df -i 3/3 full!",
        verdictTone: "focus",
      },
      caption: ko
        ? "0바이트 파일 f3 도 inode 하나를 써서 블록은 절반 남고 inode 만 가득 찬다."
        : "Even a 0-byte file f3 takes an inode, filling all 3 inodes while half the blocks stay free.",
    },
    {
      state: {
        mode: "enospc",
        step: 3,
        ...EMPTY_LOOKUP,
        inoSlots: [
          { id: "#13", owner: "f1 (2B)", tone: "danger" },
          { id: "#14", owner: "f2 (2B)", tone: "danger" },
          { id: "#15", owner: "f3 (0B)", tone: "danger" },
        ],
        blkSlots: [
          { id: "B500", owner: "f1", tone: "dark" },
          { id: "B501", owner: "f2", tone: "dark" },
          { id: "B502", owner: free, tone: "done" },
          { id: "B503", owner: free, tone: "done" },
        ],
        enospcHit: true,
        verdict: ko
          ? "touch f4 -> ENOSPC! df -h 여유여도 df -i 100%"
          : "touch f4 -> ENOSPC! df -h has room, df -i 100%",
        verdictTone: "danger",
      },
      caption: ko
        ? "touch f4 는 빈 블록이 있어도 inode 가 없어 ENOSPC 로 실패한다."
        : "touch f4 fails with ENOSPC (No space left on device) because no free inode remains.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<DirInodeState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "이름, inode, 번호 재사용" : "Name, inode & reuse",
      frames: buildLookupReuse(ko),
    },
    { label: ko ? "inode 고갈 (ENOSPC)" : "Inode exhaustion (ENOSPC)", frames: buildEnospc(ko) },
  ];
}

export function describe(s: DirInodeState): string {
  if (s.mode === "lookup-reuse") {
    return `lookup step=${s.step} dir0=${s.dir0.label} ino0=${s.ino0.label} blk0=${s.blk0.sub}`;
  }
  return `enospc step=${s.step} hit=${s.enospcHit} verdict=${s.verdict}`;
}
