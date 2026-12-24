// rm 이 지우는 것: unlink 와 열린 채 지운 파일 (레슨 unlink-and-deleted-open-files).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { BLOCK_SIZE, FIRST_INO, MiniFs } from "../inode-and-directory-table/model";

export interface UnlinkOpenState {
  mode: "df-vs-du" | "truncate-win";
  step: number;
  // df-vs-du fields
  dirEntry: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  procFd: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  ino13: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  ino14: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  wireDir13: boolean;
  wireFd13: boolean;
  wireDir14: boolean;
  dfBlocks: number;
  duBlocks: number;
  dfTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  duTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  // truncate-win fields
  actionLabel: string;
  actionSub: string;
  actionTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  targetLabel: string;
  targetSub: string;
  targetTone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  diskLabel: string;
  diskSub: string;
  diskTone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  blocked: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_TRUNC = {
  actionLabel: "",
  actionSub: "",
  actionTone: "dark" as const,
  targetLabel: "",
  targetSub: "",
  targetTone: "ghost" as const,
  diskLabel: "",
  diskSub: "",
  diskTone: "ghost" as const,
  blocked: false,
};

const EMPTY_DF = {
  dirEntry: { label: "", sub: "", tone: "ghost" as const },
  procFd: { label: "", sub: "", tone: "ghost" as const },
  ino13: { label: "", sub: "", tone: "ghost" as const },
  ino14: { label: "", sub: "", tone: "ghost" as const },
  wireDir13: false,
  wireFd13: false,
  wireDir14: false,
  dfBlocks: 0,
  duBlocks: 0,
  dfTone: "dark" as const,
  duTone: "dark" as const,
};

function buildDfVsDu(ko: boolean): Frame<UnlinkOpenState>[] {
  const fs = new MiniFs();
  const fd = fs.open("app.log", true);
  fs.append(fd, "b1", BLOCK_SIZE);
  fs.append(fd, "b2", BLOCK_SIZE);
  const s0Df = fs.usedBlocks();
  const s0Du = fs.namedBlocks();

  fs.unlink("app.log");
  const s1Df = fs.usedBlocks();
  const s1Du = fs.namedBlocks();

  fs.append(fd, "b3", BLOCK_SIZE);
  const s2Df = fs.usedBlocks();
  const s2Du = fs.namedBlocks();

  const saved = fs.open("saved.log", true);
  fs.append(saved, "b1", BLOCK_SIZE);
  fs.append(saved, "b2", BLOCK_SIZE);
  fs.append(saved, "b3", BLOCK_SIZE);
  fs.close(saved);
  const s3Df = fs.usedBlocks();
  const s3Du = fs.namedBlocks();

  fs.close(fd);
  const s4Df = fs.usedBlocks();
  const s4Du = fs.namedBlocks();

  if (
    fd !== FIRST_INO ||
    s0Df !== 2 ||
    s0Du !== 2 ||
    s1Df !== 2 ||
    s1Du !== 0 ||
    s2Df !== 3 ||
    s2Du !== 0 ||
    s3Df !== 6 ||
    s3Du !== 3 ||
    s4Df !== 3 ||
    s4Du !== 3
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "df-vs-du",
        step: 0,
        dirEntry: { label: "app.log", sub: "-> #13", tone: "active" },
        procFd: { label: "PID 4242 fd 3", sub: "-> #13", tone: "active" },
        ino13: { label: "#13 (links=1)", sub: "opens=1, 2 blk", tone: "active" },
        ino14: { label: "#14", sub: ko ? "비어 있음" : "free", tone: "ghost" },
        wireDir13: true,
        wireFd13: true,
        wireDir14: false,
        dfBlocks: s0Df,
        duBlocks: s0Du,
        dfTone: "dark",
        duTone: "dark",
        ...EMPTY_TRUNC,
        verdict: ko
          ? "열린 상태: links=1, opens=1, df=2, du=2 일치"
          : "Open normally: links=1, opens=1, df=2, du=2",
        verdictTone: "idle",
      },
      caption: ko
        ? "프로세스 4242 가 app.log(#13) 를 열어 2블록을 쓴 상태다(df=2, du=2)."
        : "Process 4242 has app.log (#13) open with 2 blocks written (df=2, du=2).",
    },
    {
      state: {
        mode: "df-vs-du",
        step: 1,
        dirEntry: { label: "-", sub: ko ? "이름 삭제됨" : "unlinked", tone: "ghost" },
        procFd: { label: "PID 4242 fd 3", sub: "-> #13 (deleted)", tone: "focus" },
        ino13: { label: "#13 (links=0)", sub: "opens=1, 2 blk", tone: "danger" },
        ino14: { label: "#14", sub: ko ? "비어 있음" : "free", tone: "ghost" },
        wireDir13: false,
        wireFd13: true,
        wireDir14: false,
        dfBlocks: s1Df,
        duBlocks: s1Du,
        dfTone: "danger",
        duTone: "focus",
        ...EMPTY_TRUNC,
        verdict: ko
          ? "rm app.log: 이름만 제거, opens=1 -> df=2 대 du=0!"
          : "rm app.log: name gone, opens=1 -> df=2 vs du=0!",
        verdictTone: "danger",
      },
      caption: ko
        ? "rm 은 이름만 지운다. opens=1 이라 블록이 남아 du=0, df=2 로 갈라진다."
        : "rm unlinks only the name: opens=1 keeps the blocks, so du=0 while df=2.",
    },
    {
      state: {
        mode: "df-vs-du",
        step: 2,
        dirEntry: { label: "-", sub: ko ? "이름 없음" : "no name", tone: "ghost" },
        procFd: { label: "/proc/4242/fd/3", sub: "write +1 blk", tone: "focus" },
        ino13: { label: "#13 (links=0)", sub: "opens=1, 3 blk", tone: "danger" },
        ino14: { label: "#14", sub: ko ? "비어 있음" : "free", tone: "ghost" },
        wireDir13: false,
        wireFd13: true,
        wireDir14: false,
        dfBlocks: s2Df,
        duBlocks: s2Du,
        dfTone: "danger",
        duTone: "focus",
        ...EMPTY_TRUNC,
        verdict: ko
          ? "이름 없이 써서 df=3, /proc/.../fd/3 으로 보임"
          : "Writes grow df=3; open at /proc/.../fd/3",
        verdictTone: "focus",
      },
      caption: ko
        ? "이름이 없어도 열린 fd 로 계속 쓰며 df 만 3 으로 늘어난다."
        : "The process keeps writing through fd 3 without a name, pushing df to 3.",
    },
    {
      state: {
        mode: "df-vs-du",
        step: 3,
        dirEntry: { label: "saved.log", sub: "-> #14", tone: "active" },
        procFd: { label: "/proc/4242/fd/3", sub: "cp -> saved.log", tone: "dark" },
        ino13: { label: "#13 (links=0)", sub: "opens=1, 3 blk", tone: "dark" },
        ino14: { label: "#14 (links=1)", sub: "opens=0, 3 blk", tone: "active" },
        wireDir13: false,
        wireFd13: true,
        wireDir14: true,
        dfBlocks: s3Df,
        duBlocks: s3Du,
        dfTone: "focus",
        duTone: "active",
        ...EMPTY_TRUNC,
        verdict: ko ? "cp 로 새 #14 복구 (df=6, du=3)" : "cp rescues to #14 (df=6, du=3)",
        verdictTone: "active",
      },
      caption: ko
        ? "/proc/4242/fd/3 은 열린 파일에 바로 닿아 새 파일 saved.log(#14) 로 살린다."
        : "/proc/4242/fd/3 reaches the open inode directly so cp can rescue it into saved.log (#14).",
    },
    {
      state: {
        mode: "df-vs-du",
        step: 4,
        dirEntry: { label: "saved.log", sub: "-> #14", tone: "done" },
        procFd: { label: "PID 4242", sub: ko ? "fd 3 닫힘" : "fd 3 closed", tone: "ghost" },
        ino13: { label: "#13", sub: ko ? "반환됨" : "freed", tone: "ghost" },
        ino14: { label: "#14 (links=1)", sub: "opens=0, 3 blk", tone: "done" },
        wireDir13: false,
        wireFd13: false,
        wireDir14: true,
        dfBlocks: s4Df,
        duBlocks: s4Du,
        dfTone: "done",
        duTone: "done",
        ...EMPTY_TRUNC,
        verdict: ko ? "close(3): #13 해제 (df=3, du=3)" : "close(3): #13 freed (df=3, du=3)",
        verdictTone: "done",
      },
      caption: ko
        ? "마지막 fd 3 이 닫혀야 #13 과 블록 셋이 풀리고 df 와 du 가 3 으로 맞는다."
        : "Only when fd 3 closes are #13 and its 3 blocks freed, bringing df and du back to 3.",
    },
  ];
}

function buildTruncateWin(ko: boolean): Frame<UnlinkOpenState>[] {
  const fs = new MiniFs();
  const fd = fs.open("app.log", true);
  fs.append(fd, "b1", BLOCK_SIZE);
  fs.append(fd, "b2", BLOCK_SIZE);
  fs.append(fd, "b3", BLOCK_SIZE);
  fs.unlink("app.log");
  const beforeBlk = fs.usedBlocks();
  fs.truncate(fd);
  const afterTruncBlk = fs.usedBlocks();
  const afterTruncOpens = fs.inode(fd).opens;
  fs.close(fd);
  const afterCloseIno = fs.usedInodes();
  if (beforeBlk !== 3 || afterTruncBlk !== 0 || afterTruncOpens !== 1 || afterCloseIno !== 0) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "truncate-win",
        step: 0,
        ...EMPTY_DF,
        actionLabel: "PID 4242 fd 3",
        actionSub: ko ? "재시작 불가" : "cannot restart",
        actionTone: "dark",
        targetLabel: "#13 (links=0)",
        targetSub: "opens=1, 3 blk",
        targetTone: "danger",
        diskLabel: "df=3, du=0",
        diskSub: ko ? "공간 점유 중" : "space held",
        diskTone: "danger",
        blocked: false,
        verdict: ko ? "이름 없는 열린 파일이 3블록 점유 중" : "Unlinked open file holds 3 blocks",
        verdictTone: "danger",
      },
      caption: ko
        ? "서버를 끌 수 없는데 이름 없는 열린 파일 #13 이 3블록을 잡고 있다."
        : "The server cannot be restarted while unlinked open inode #13 holds 3 blocks.",
    },
    {
      state: {
        mode: "truncate-win",
        step: 1,
        ...EMPTY_DF,
        actionLabel: ": > /proc/.../fd/3",
        actionSub: ko ? "길이 0 자르기" : "truncate to 0",
        actionTone: "focus",
        targetLabel: "#13 (links=0)",
        targetSub: "opens=1, 0 blk",
        targetTone: "done",
        diskLabel: "df=0, du=0",
        diskSub: ko ? "3블록 즉시 회수" : "3 blocks freed",
        diskTone: "done",
        blocked: false,
        verdict: ko ? "0바이트 자르기 -> df=0 즉시 회수!" : "Truncated live -> df=0 freed now!",
        verdictTone: "done",
      },
      caption: ko
        ? ": > /proc/4242/fd/3 으로 길이를 0 으로 자르면 블록이 곧바로 반환된다."
        : "Truncating via : > /proc/4242/fd/3 releases all 3 data blocks immediately.",
    },
    {
      state: {
        mode: "truncate-win",
        step: 2,
        ...EMPTY_DF,
        actionLabel: "close(3) / reload",
        actionSub: ko ? "서술자 닫기" : "close fd",
        actionTone: "active",
        targetLabel: "#13",
        targetSub: ko ? "inode 반환됨" : "inode freed",
        targetTone: "ghost",
        diskLabel: "df=0, du=0",
        diskSub: ko ? "완전 정리" : "fully reclaimed",
        diskTone: "done",
        blocked: false,
        verdict: ko
          ? "fd 닫기 또는 재시작으로 #13 inode 까지 완전 회수"
          : "Closing fd or restarting frees inode #13 too",
        verdictTone: "active",
      },
      caption: ko
        ? "나중에 서버가 fd 를 닫거나 다시 열면 #13 inode 자체도 회수된다."
        : "When the server later closes or reopens the log, inode #13 itself is freed.",
    },
    {
      state: {
        mode: "truncate-win",
        step: 3,
        ...EMPTY_DF,
        actionLabel: "Windows DeleteFile",
        actionSub: "no SHARE_DELETE",
        actionTone: "danger",
        targetLabel: "app.log",
        targetSub: ko ? "삭제 거절 (공유 위반)" : "blocked (sharing)",
        targetTone: "danger",
        diskLabel: ko ? "이름 그대로 남음" : "name stays",
        diskSub: ko ? "리눅스 unlink 와 대조" : "vs Linux unlink",
        diskTone: "dark",
        blocked: true,
        verdict: ko
          ? "윈도우 NTFS: SHARE_DELETE 없으면 삭제 실패"
          : "Windows: DeleteFile fails without SHARE_DELETE",
        verdictTone: "violet",
      },
      caption: ko
        ? "윈도우는 FILE_SHARE_DELETE 없이 열린 파일의 삭제 자체를 막는다."
        : "On Windows, DeleteFile fails if another handle is open without FILE_SHARE_DELETE.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<UnlinkOpenState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "열린 채 지우기 (df 대 du)" : "Delete while open (df vs du)",
      frames: buildDfVsDu(ko),
    },
    { label: ko ? "비우기와 윈도우 비교" : "Truncate & Windows", frames: buildTruncateWin(ko) },
  ];
}

export function describe(s: UnlinkOpenState): string {
  if (s.mode === "df-vs-du") {
    return `unlink step=${s.step} ino13=${s.ino13.sub} df=${s.dfBlocks} du=${s.duBlocks}`;
  }
  return `truncwin step=${s.step} blocked=${s.blocked} target=${s.targetSub}`;
}
