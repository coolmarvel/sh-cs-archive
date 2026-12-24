// 하드 링크: 같은 inode 에 이름 하나 더 (레슨 hard-links-and-link-count).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FIRST_INO, FsError, MiniFs } from "../inode-and-directory-table/model";

export interface HardLinkState {
  mode: "hard-link" | "dir-links";
  step: number;
  // hard-link fields
  dir0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  dir1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  ino0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  ino1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  blk0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  wire0: boolean;
  wire1: boolean;
  wire0Broken: boolean;
  wireBlk: boolean;
  // dir-links fields
  refs: readonly {
    id: string;
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "dark" | "ghost";
    connected: boolean;
  }[];
  dirInoLinks: number;
  fileVisible: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_DIR = {
  refs: [] as const,
  dirInoLinks: 0,
  fileVisible: false,
};

const EMPTY_HL = {
  dir0: { label: "", sub: "", tone: "ghost" as const },
  dir1: { label: "", sub: "", tone: "ghost" as const },
  ino0: { label: "", sub: "", tone: "ghost" as const },
  ino1: { label: "", sub: "", tone: "ghost" as const },
  blk0: { label: "", sub: "", tone: "ghost" as const },
  wire0: false,
  wire1: false,
  wire0Broken: false,
  wireBlk: false,
};

function buildHardLink(ko: boolean): Frame<HardLinkState>[] {
  const fs = new MiniFs();
  const ino = fs.echo("draft", "a.txt");
  const s0Links = fs.inode(ino).links;
  const s0Size = fs.inode(ino).size;
  const s0Text = fs.read(ino);

  fs.link("a.txt", "b.txt");
  const s1Links = fs.inode(ino).links;
  const s1Du = fs.namedBlocks();

  fs.echo("final", "b.txt");
  const s2Size = fs.inode(ino).size;
  const s2Text = fs.read(fs.lookup("a.txt"));

  fs.unlink("a.txt");
  const s3Links = fs.inode(ino).links;
  const s3Text = fs.read(fs.lookup("b.txt"));

  let exdev = "";
  try {
    fs.link("b.txt", "/mnt/b", true);
  } catch (e) {
    if (e instanceof FsError) exdev = e.errno;
  }
  if (
    ino !== FIRST_INO ||
    s0Links !== 1 ||
    s1Links !== 2 ||
    s1Du !== 1 ||
    s3Links !== 1 ||
    exdev !== "EXDEV"
  ) {
    throw new Error();
  }

  const free = ko ? "비어 있음" : "free";

  return [
    {
      state: {
        mode: "hard-link",
        step: 0,
        dir0: { label: "a.txt", sub: `-> #${ino}`, tone: "active" },
        dir1: { label: "-", sub: free, tone: "ghost" },
        ino0: { label: `#${ino} (links=${s0Links})`, sub: `${s0Size}B, 1 blk`, tone: "active" },
        ino1: { label: `#${ino + 1}`, sub: free, tone: "ghost" },
        blk0: { label: "B500", sub: `"${s0Text}"`, tone: "dark" },
        wire0: true,
        wire1: false,
        wire0Broken: false,
        wireBlk: true,
        ...EMPTY_DIR,
        verdict: ko
          ? "a.txt 생성: links=1, #13 과 B500 할당"
          : "Create a.txt: links=1 on #13 and B500",
        verdictTone: "idle",
      },
      caption: ko
        ? "처음 만든 파일 이름 a.txt 도 #13 을 가리키는 하드 링크 하나다."
        : "Even the first file name a.txt is a hard link pointing to inode #13 (links=1).",
    },
    {
      state: {
        mode: "hard-link",
        step: 1,
        dir0: { label: "a.txt", sub: `-> #${ino}`, tone: "dark" },
        dir1: { label: "b.txt", sub: `-> #${ino}`, tone: "focus" },
        ino0: { label: `#${ino} (links=${s1Links})`, sub: `${s0Size}B, du=${s1Du}`, tone: "focus" },
        ino1: { label: `#${ino + 1}`, sub: ko ? "안 씀" : "unused", tone: "ghost" },
        blk0: { label: "B500", sub: `"${s0Text}"`, tone: "dark" },
        wire0: true,
        wire1: true,
        wire0Broken: false,
        wireBlk: true,
        ...EMPTY_DIR,
        verdict: ko
          ? "ln a.txt b.txt: 복사 없이 이름 추가, links=2"
          : "ln a.txt b.txt: no copy, adds name, links=2",
        verdictTone: "focus",
      },
      caption: ko
        ? "ln 은 데이터를 복사하지 않고 b.txt 줄을 더해 links 만 2 로 올린다."
        : "ln copies no data: it adds b.txt pointing to #13 and raises links to 2.",
    },
    {
      state: {
        mode: "hard-link",
        step: 2,
        dir0: { label: "a.txt", sub: `-> #${ino}`, tone: "done" },
        dir1: { label: "b.txt", sub: `-> #${ino}`, tone: "active" },
        ino0: { label: `#${ino} (links=${s1Links})`, sub: `${s2Size}B, du=${s1Du}`, tone: "done" },
        ino1: { label: `#${ino + 1}`, sub: ko ? "안 씀" : "unused", tone: "ghost" },
        blk0: { label: "B500", sub: `"${s2Text}"`, tone: "done" },
        wire0: true,
        wire1: true,
        wire0Broken: false,
        wireBlk: true,
        ...EMPTY_DIR,
        verdict: ko
          ? "b.txt 에 쓰기 -> 같은 #13, a.txt 도 함께 바뀜"
          : "Write via b.txt -> same #13, a.txt sees it too",
        verdictTone: "done",
      },
      caption: ko
        ? "어느 이름으로 쓰든 같은 inode 를 고치므로 a.txt 와 b.txt 는 동등하다."
        : "Writing through b.txt updates #13 directly, so a.txt reads the same updated data.",
    },
    {
      state: {
        mode: "hard-link",
        step: 3,
        dir0: { label: "-", sub: ko ? "a.txt 삭제" : "a.txt gone", tone: "ghost" },
        dir1: { label: "b.txt", sub: `-> #${ino}`, tone: "done" },
        ino0: { label: `#${ino} (links=${s3Links})`, sub: `${s2Size}B`, tone: "done" },
        ino1: { label: `#${ino + 1}`, sub: free, tone: "ghost" },
        blk0: { label: "B500", sub: `"${s3Text}"`, tone: "done" },
        wire0: false,
        wire1: true,
        wire0Broken: false,
        wireBlk: true,
        ...EMPTY_DIR,
        verdict: ko
          ? "rm a.txt: links=1 로 남아 b.txt 로 계속 읽음"
          : "rm a.txt: links drops to 1, b.txt stays readable",
        verdictTone: "active",
      },
      caption: ko
        ? "처음 이름 a.txt 를 지워도 links 가 1 남아 데이터는 지워지지 않는다."
        : "Removing a.txt drops links to 1; the inode and data stay intact under b.txt.",
    },
    {
      state: {
        mode: "hard-link",
        step: 4,
        dir0: { label: "/mnt/b", sub: ko ? "다른 마운트" : "other mount", tone: "danger" },
        dir1: { label: "b.txt", sub: `-> #${ino}`, tone: "dark" },
        ino0: {
          label: `#${ino} (links=${s3Links})`,
          sub: ko ? "FS 안만 유효" : "local to FS",
          tone: "dark",
        },
        ino1: { label: "dir d", sub: "EPERM", tone: "danger" },
        blk0: { label: "B500", sub: `"${s3Text}"`, tone: "dark" },
        wire0: true,
        wire1: true,
        wire0Broken: true,
        wireBlk: true,
        ...EMPTY_DIR,
        verdict: ko
          ? "다른 마운트 EXDEV, 디렉터리 EPERM 으로 거절"
          : "Cross-mount EXDEV and directory link EPERM",
        verdictTone: "danger",
      },
      caption: ko
        ? "하드 링크는 다른 마운트(EXDEV)와 디렉터리(EPERM)에는 걸 수 없다."
        : "Hard links cannot cross mounts (EXDEV) or target directories (EPERM).",
    },
  ];
}

function buildDirLinks(ko: boolean): Frame<HardLinkState>[] {
  const fs = new MiniFs();
  const d = fs.mkdir("d");
  const l0 = fs.inode(d).links;
  const f = fs.touch("d/f");
  const l1 = fs.inode(d).links;
  fs.mkdirChild("d", "d/s1");
  const l2 = fs.inode(d).links;
  fs.mkdirChild("d", "d/s2");
  const l3 = fs.inode(d).links;
  if (d !== FIRST_INO || f !== FIRST_INO + 1 || l0 !== 2 || l1 !== 2 || l2 !== 3 || l3 !== 4) {
    throw new Error();
  }

  const empty = ko ? "없음" : "none";
  const dRef = `-> #${d}`;

  return [
    {
      state: {
        mode: "dir-links",
        step: 0,
        ...EMPTY_HL,
        refs: [
          { id: "r0", label: "parent/d", sub: dRef, tone: "active", connected: true },
          { id: "r1", label: "d/.", sub: dRef, tone: "active", connected: true },
          { id: "r2", label: "-", sub: empty, tone: "ghost", connected: false },
          { id: "r3", label: "-", sub: empty, tone: "ghost", connected: false },
        ],
        dirInoLinks: l0,
        fileVisible: false,
        verdict: ko
          ? "mkdir d: 부모의 d + 안의 . = 링크 수 2"
          : "mkdir d: parent d + inner . = link count 2",
        verdictTone: "active",
      },
      caption: ko
        ? "새 디렉터리는 부모의 이름 d 와 자기 안의 . 둘이 가리켜 링크 수가 2 다."
        : "A new directory starts at links=2 from its name in the parent and its own dot entry.",
    },
    {
      state: {
        mode: "dir-links",
        step: 1,
        ...EMPTY_HL,
        refs: [
          { id: "r0", label: "parent/d", sub: dRef, tone: "dark", connected: true },
          { id: "r1", label: "d/.", sub: dRef, tone: "dark", connected: true },
          { id: "r2", label: "-", sub: empty, tone: "ghost", connected: false },
          { id: "r3", label: "-", sub: empty, tone: "ghost", connected: false },
        ],
        dirInoLinks: l1,
        fileVisible: true,
        verdict: ko
          ? "touch d/f: 일반 파일은 .. 없어 links=2 유지"
          : "touch d/f: regular file has no .. (links=2)",
        verdictTone: "focus",
      },
      caption: ko
        ? "일반 파일 d/f 를 넣어도 d 를 가리키는 항목이 없어 d 의 링크 수는 2 다."
        : "Adding a regular file d/f adds no .. pointer back to d, so d stays at links=2.",
    },
    {
      state: {
        mode: "dir-links",
        step: 2,
        ...EMPTY_HL,
        refs: [
          { id: "r0", label: "parent/d", sub: dRef, tone: "dark", connected: true },
          { id: "r1", label: "d/.", sub: dRef, tone: "dark", connected: true },
          { id: "r2", label: "d/s1/..", sub: dRef, tone: "focus", connected: true },
          { id: "r3", label: "-", sub: empty, tone: "ghost", connected: false },
        ],
        dirInoLinks: l2,
        fileVisible: true,
        verdict: ko
          ? "mkdir d/s1: s1 안의 .. 이 #13 가리켜 links=3"
          : "mkdir d/s1: .. inside s1 points to #13 -> 3",
        verdictTone: "focus",
      },
      caption: ko
        ? "하위 디렉터리 s1 을 만들면 그 안의 .. 이 d 를 가리켜 링크 수가 3 이 된다."
        : "Creating subdirectory s1 adds a .. entry pointing to d, raising d's links to 3.",
    },
    {
      state: {
        mode: "dir-links",
        step: 3,
        ...EMPTY_HL,
        refs: [
          { id: "r0", label: "parent/d", sub: dRef, tone: "dark", connected: true },
          { id: "r1", label: "d/.", sub: dRef, tone: "dark", connected: true },
          { id: "r2", label: "d/s1/..", sub: dRef, tone: "done", connected: true },
          { id: "r3", label: "d/s2/..", sub: dRef, tone: "done", connected: true },
        ],
        dirInoLinks: l3,
        fileVisible: true,
        verdict: ko
          ? "mkdir d/s2: links=4 (ext4 규칙 2 + 하위 2개)"
          : "mkdir d/s2: links=4 (ext4 rule: 2 + 2 subdirs)",
        verdictTone: "done",
      },
      caption: ko
        ? "s2 를 더하면 링크 수 4 다. ext4 에서 디렉터리 링크 수는 2 + 하위 수다."
        : "With s2 added, d has links=4: on ext4 a directory's link count equals 2 + subdirectories.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<HardLinkState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "하드 링크와 링크 수" : "Hard link & link count", frames: buildHardLink(ko) },
    { label: ko ? "디렉터리 링크 수 (2+N)" : "Dir link count (2+N)", frames: buildDirLinks(ko) },
  ];
}

export function describe(s: HardLinkState): string {
  if (s.mode === "hard-link") {
    return `hardlink step=${s.step} ino0=${s.ino0.label} blk=${s.blk0.sub}`;
  }
  return `dirlinks step=${s.step} links=${s.dirInoLinks} file=${s.fileVisible}`;
}
