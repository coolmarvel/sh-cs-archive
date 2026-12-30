// 이름 바꾸기와 바꿔치기: rename, current 배포, 로그 교체 (레슨 rename-atomic-replace-and-logrotate).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FIRST_INO, MiniFs } from "../inode-and-directory-table/model";

export interface RenameReplaceState {
  mode: "logrotate" | "atomic-deploy";
  step: number;
  // logrotate fields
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
  fdTarget: 13 | 14;
  dir0Target: 13 | 14 | null;
  dir1Target: 13 | 14 | null;
  // atomic-deploy fields
  slotsTop: readonly {
    id: string;
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  }[];
  slotsBot: readonly {
    id: string;
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  }[];
  links: readonly {
    fromIdx: number;
    toIdx: number;
    tone: "active" | "focus" | "done" | "danger" | "violet";
    broken?: boolean;
  }[];
  trapCross: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_ATOMIC = {
  slotsTop: [] as const,
  slotsBot: [] as const,
  links: [] as const,
  trapCross: false,
};

const EMPTY_LOG = {
  dir0: { label: "", sub: "", tone: "ghost" as const },
  dir1: { label: "", sub: "", tone: "ghost" as const },
  procFd: { label: "", sub: "", tone: "ghost" as const },
  ino13: { label: "", sub: "", tone: "ghost" as const },
  ino14: { label: "", sub: "", tone: "ghost" as const },
  fdTarget: 13 as const,
  dir0Target: null,
  dir1Target: null,
};

function buildLogrotate(ko: boolean): Frame<RenameReplaceState>[] {
  const fs = new MiniFs();
  const fd13 = fs.open("app.log", true);
  fs.append(fd13, "req1");
  const t0 = fs.read(fd13);

  fs.rename("app.log", "app.log.1");
  const ino14 = fs.touch("app.log");
  fs.append(fd13, "req2");
  const t3Old = fs.read(fd13);
  const t3New = fs.read(ino14);

  fs.close(fd13);
  const fd14 = fs.open("app.log");
  fs.append(fd14, "req3");
  const t4New = fs.read(fd14);
  fs.close(fd14);

  if (
    fd13 !== FIRST_INO ||
    ino14 !== FIRST_INO + 1 ||
    t0 !== "req1" ||
    t3Old !== "req1 req2" ||
    t3New !== "" ||
    t4New !== "req3"
  ) {
    throw new Error();
  }

  const free = ko ? "비어 있음" : "free";

  return [
    {
      state: {
        mode: "logrotate",
        step: 0,
        dir0: { label: "app.log", sub: "-> #13", tone: "active" },
        dir1: { label: "-", sub: free, tone: "ghost" },
        procFd: { label: "server fd 3", sub: "-> #13", tone: "active" },
        ino13: { label: "#13", sub: `"${t0}"`, tone: "active" },
        ino14: { label: "#14", sub: free, tone: "ghost" },
        fdTarget: 13,
        dir0Target: 13,
        dir1Target: null,
        ...EMPTY_ATOMIC,
        verdict: ko
          ? "평소 상태: app.log 와 fd 3 이 모두 #13 을 가리킴"
          : "Normal: app.log and fd 3 both point to #13",
        verdictTone: "idle",
      },
      caption: ko
        ? "서버가 app.log(#13) 를 fd 3 으로 열어 req1 을 기록한 상태다."
        : "The server writes req1 to app.log (#13) through its open fd 3.",
    },
    {
      state: {
        mode: "logrotate",
        step: 1,
        dir0: { label: "app.log.1", sub: "-> #13", tone: "focus" },
        dir1: { label: "-", sub: free, tone: "ghost" },
        procFd: { label: "server fd 3", sub: "-> #13", tone: "dark" },
        ino13: { label: "#13", sub: `"${t0}"`, tone: "focus" },
        ino14: { label: "#14", sub: free, tone: "ghost" },
        fdTarget: 13,
        dir0Target: 13,
        dir1Target: null,
        ...EMPTY_ATOMIC,
        verdict: ko
          ? "mv: 이름표만 app.log.1, fd 3 은 #13 유지"
          : "mv: renamed to app.log.1, fd 3 keeps #13",
        verdictTone: "focus",
      },
      caption: ko
        ? "같은 파일 시스템의 mv 는 이름표만 고치므로 fd 3 은 계속 #13 을 쥔다."
        : "Same-FS mv updates only the directory entry; fd 3 still points to inode #13.",
    },
    {
      state: {
        mode: "logrotate",
        step: 2,
        dir0: { label: "app.log.1", sub: "-> #13", tone: "dark" },
        dir1: { label: "app.log", sub: "-> #14", tone: "active" },
        procFd: { label: "server fd 3", sub: "-> #13", tone: "dark" },
        ino13: { label: "#13", sub: `"${t0}"`, tone: "dark" },
        ino14: { label: "#14 (0B)", sub: ko ? "새 빈 파일" : "new empty", tone: "active" },
        fdTarget: 13,
        dir0Target: 13,
        dir1Target: 14,
        ...EMPTY_ATOMIC,
        verdict: ko
          ? "touch app.log: 새 #14, fd 3 은 여전히 #13"
          : "touch app.log: new #14, fd 3 still on #13",
        verdictTone: "active",
      },
      caption: ko
        ? "새 app.log(#14) 를 만들어도 서버의 fd 3 은 여전히 옛 #13 에 묶여 있다."
        : "Creating a new app.log (#14) leaves the server's fd 3 attached to old #13.",
    },
    {
      state: {
        mode: "logrotate",
        step: 3,
        dir0: { label: "app.log.1", sub: "-> #13", tone: "danger" },
        dir1: { label: "app.log", sub: "-> #14 (0B)", tone: "dark" },
        procFd: { label: "server fd 3", sub: "write req2", tone: "danger" },
        ino13: { label: "#13", sub: `"${t3Old}"`, tone: "danger" },
        ino14: { label: "#14 (0B)", sub: '""', tone: "dark" },
        fdTarget: 13,
        dir0Target: 13,
        dir1Target: 14,
        ...EMPTY_ATOMIC,
        verdict: ko
          ? "req2 는 app.log.1 에, 새 app.log 는 0B!"
          : "req2 lands in app.log.1; new log is 0B!",
        verdictTone: "danger",
      },
      caption: ko
        ? "서버는 매번 이름을 찾지 않고 fd 3 으로 써서 req2 가 app.log.1 에 쌓인다."
        : "The server writes via fd 3 without re-looking up the name, so req2 goes to app.log.1.",
    },
    {
      state: {
        mode: "logrotate",
        step: 4,
        dir0: { label: "app.log.1", sub: "-> #13", tone: "dark" },
        dir1: { label: "app.log", sub: "-> #14", tone: "done" },
        procFd: { label: "server fd 3", sub: "HUP -> #14", tone: "done" },
        ino13: { label: "#13", sub: `"${t3Old}"`, tone: "dark" },
        ino14: { label: "#14", sub: `"${t4New}"`, tone: "done" },
        fdTarget: 14,
        dir0Target: 13,
        dir1Target: 14,
        ...EMPTY_ATOMIC,
        verdict: ko
          ? "SIGHUP 뒤 재오픈 -> fd 3 이 #14 에 기록"
          : "Reopen on SIGHUP -> fd 3 writes #14",
        verdictTone: "done",
      },
      caption: ko
        ? "postrotate 신호를 받아 app.log 를 다시 열어야 비로소 #14 로 기록된다."
        : "Only after reopening app.log (e.g., on SIGHUP) does fd 3 move to #14 and write req3.",
    },
  ];
}

function buildAtomicDeploy(ko: boolean): Frame<RenameReplaceState>[] {
  const fs = new MiniFs();
  const c1 = fs.echo("port=80", "app.conf");
  fs.link("app.conf", "backup.conf");
  const c2 = fs.echo("port=90", ".tmp");
  fs.rename(".tmp", "app.conf");
  const appAfter = fs.lookup("app.conf");
  const bakAfter = fs.lookup("backup.conf");
  const bakLinks = fs.inode(bakAfter).links;
  if (
    c1 !== FIRST_INO ||
    c2 !== FIRST_INO + 1 ||
    appAfter !== c2 ||
    bakAfter !== c1 ||
    bakLinks !== 1
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "atomic-deploy",
        step: 0,
        ...EMPTY_LOG,
        slotsTop: [
          { id: "t0", label: "app.conf", sub: "-> #13", tone: "active" },
          { id: "t1", label: "backup.conf", sub: "-> #13", tone: "dark" },
          { id: "t2", label: "-", sub: ko ? "없음" : "none", tone: "ghost" },
        ],
        slotsBot: [
          { id: "b0", label: "#13 (links=2)", sub: '"port=80"', tone: "active" },
          { id: "b1", label: "#14", sub: ko ? "비어 있음" : "free", tone: "ghost" },
        ],
        links: [
          { fromIdx: 0, toIdx: 0, tone: "active" },
          { fromIdx: 1, toIdx: 0, tone: "active" },
        ],
        trapCross: false,
        verdict: ko
          ? "원래 상태: app.conf 와 backup.conf 가 #13 공유"
          : "Start: app.conf and backup.conf both point to #13",
        verdictTone: "idle",
      },
      caption: ko
        ? "app.conf 와 하드 링크 backup.conf 가 함께 #13(port=80) 을 가리킨다."
        : "app.conf and hard link backup.conf both point to inode #13 (port=80).",
    },
    {
      state: {
        mode: "atomic-deploy",
        step: 1,
        ...EMPTY_LOG,
        slotsTop: [
          { id: "t0", label: "app.conf", sub: "-> #13", tone: "dark" },
          { id: "t1", label: "backup.conf", sub: "-> #13", tone: "dark" },
          { id: "t2", label: ".tmp", sub: "-> #14", tone: "focus" },
        ],
        slotsBot: [
          { id: "b0", label: "#13 (links=2)", sub: '"port=80"', tone: "dark" },
          { id: "b1", label: "#14 (links=1)", sub: '"port=90"', tone: "focus" },
        ],
        links: [
          { fromIdx: 0, toIdx: 0, tone: "active" },
          { fromIdx: 1, toIdx: 0, tone: "active" },
          { fromIdx: 2, toIdx: 1, tone: "focus" },
        ],
        trapCross: false,
        verdict: ko
          ? "같은 디렉터리에 .tmp(#14) 전체 기록"
          : "Write .tmp (#14) in same dir (conf safe)",
        verdictTone: "focus",
      },
      caption: ko
        ? "같은 디렉터리에 임시 파일 .tmp(#14) 를 다 쓸 때까지 app.conf 는 안전하다."
        : "Writing the new content into .tmp (#14) in the same directory leaves app.conf intact.",
    },
    {
      state: {
        mode: "atomic-deploy",
        step: 2,
        ...EMPTY_LOG,
        slotsTop: [
          { id: "t0", label: "app.conf", sub: "-> #14", tone: "done" },
          { id: "t1", label: "backup.conf", sub: "-> #13", tone: "dark" },
          { id: "t2", label: "-", sub: ko ? "이름 옮김" : "renamed", tone: "ghost" },
        ],
        slotsBot: [
          { id: "b0", label: "#13 (links=1)", sub: '"port=80"', tone: "dark" },
          { id: "b1", label: "#14 (links=1)", sub: '"port=90"', tone: "done" },
        ],
        links: [
          { fromIdx: 0, toIdx: 1, tone: "done" },
          { fromIdx: 1, toIdx: 0, tone: "active" },
        ],
        trapCross: false,
        verdict: ko
          ? "rename: app.conf -> #14, backup 은 #13"
          : "rename: app.conf -> #14, backup -> #13",
        verdictTone: "done",
      },
      caption: ko
        ? "rename 한 번으로 app.conf 가 #14 로 바뀌고 backup.conf 는 #13 에 남는다."
        : "One rename() switches app.conf to #14 atomically while backup.conf stays on #13.",
    },
    {
      state: {
        mode: "atomic-deploy",
        step: 3,
        ...EMPTY_LOG,
        slotsTop: [
          { id: "t0", label: "current", sub: "-> rel/1", tone: "danger" },
          { id: "t1", label: "ln -s rel/2", sub: ko ? "-n 빠뜨림!" : "no -n!", tone: "danger" },
          { id: "t2", label: "-", sub: ko ? "미전환" : "unchanged", tone: "ghost" },
        ],
        slotsBot: [
          {
            id: "b0",
            label: ko ? "rel/1/ (2 추가!)" : "rel/1/ (+ 2!)",
            sub: "v=one, 2->rel/2",
            tone: "danger",
          },
          { id: "b1", label: "rel/2/", sub: "v=two", tone: "dark" },
        ],
        links: [
          { fromIdx: 0, toIdx: 0, tone: "danger" },
          { fromIdx: 1, toIdx: 0, tone: "danger" },
        ],
        trapCross: true,
        verdict: ko
          ? "-n 없는 ln -s -> rel/1 안에 2 생성!"
          : "ln -s without -n -> creates rel/1/2!",
        verdictTone: "danger",
      },
      caption: ko
        ? "배포 시 -n 없이 ln -s rel/2 current 를 치면 rel/1 안에 링크 2 가 생긴다."
        : "Without -n, ln -s rel/2 current follows current and puts a link named 2 inside rel/1.",
    },
    {
      state: {
        mode: "atomic-deploy",
        step: 4,
        ...EMPTY_LOG,
        slotsTop: [
          { id: "t0", label: "current", sub: "-> rel/2", tone: "done" },
          { id: "t1", label: "mv -T", sub: ko ? "원자 교체" : "rename -T", tone: "violet" },
          { id: "t2", label: "current.tmp", sub: ko ? "교체 완료" : "replaced", tone: "ghost" },
        ],
        slotsBot: [
          { id: "b0", label: "rel/1/", sub: "v=one", tone: "dark" },
          { id: "b1", label: "rel/2/", sub: "v=two", tone: "done" },
        ],
        links: [{ fromIdx: 0, toIdx: 1, tone: "done" }],
        trapCross: false,
        verdict: ko
          ? "current.tmp + mv -T -> rel/2 원자 전환!"
          : "current.tmp + mv -T -> atomic rel/2!",
        verdictTone: "done",
      },
      caption: ko
        ? "임시 링크 current.tmp 를 만든 뒤 mv -T 로 rename 해야 빈틈없이 바뀐다."
        : "Create current.tmp and swap it with mv -T to switch current atomically with no gap.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<RenameReplaceState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "로그 교체와 열린 fd" : "Log rotation & open fd", frames: buildLogrotate(ko) },
    {
      label: ko ? "바꿔치기와 current 배포" : "Atomic replace & deploy",
      frames: buildAtomicDeploy(ko),
    },
  ];
}

export function describe(s: RenameReplaceState): string {
  if (s.mode === "logrotate") {
    return `logrotate step=${s.step} fd=${s.fdTarget} i13=${s.ino13.sub} i14=${s.ino14.sub}`;
  }
  return `atomic step=${s.step} trap=${s.trapCross} verdict=${s.verdict}`;
}
