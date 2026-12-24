// 심볼릭 링크: 경로 파일, 매달린 링크, 끝 슬래시 함정 (레슨 symbolic-links-and-traps).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FIRST_INO, MiniFs, resolveRelativeSymlink } from "../inode-and-directory-table/model";

export interface SymlinkState {
  mode: "dangling" | "rel-slash";
  step: number;
  // dangling fields
  dir0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  dir1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  ino0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  ino1: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  blk0: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  wireDir0Ino0: boolean;
  wireDir1Ino1: boolean;
  wireIno0Blk0: boolean;
  symLookup: "none" | "ok" | "broken";
  // rel-slash fields
  topLeft: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  topRight: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  botLeft: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  botRight: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark" | "ghost";
  };
  relFailed: boolean;
  slashDanger: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_REL = {
  topLeft: { label: "", sub: "", tone: "ghost" as const },
  topRight: { label: "", sub: "", tone: "ghost" as const },
  botLeft: { label: "", sub: "", tone: "ghost" as const },
  botRight: { label: "", sub: "", tone: "ghost" as const },
  relFailed: false,
  slashDanger: false,
};

const EMPTY_DANG = {
  dir0: { label: "", sub: "", tone: "ghost" as const },
  dir1: { label: "", sub: "", tone: "ghost" as const },
  ino0: { label: "", sub: "", tone: "ghost" as const },
  ino1: { label: "", sub: "", tone: "ghost" as const },
  blk0: { label: "", sub: "", tone: "ghost" as const },
  wireDir0Ino0: false,
  wireDir1Ino1: false,
  wireIno0Blk0: false,
  symLookup: "none" as const,
};

function buildDangling(ko: boolean): Frame<SymlinkState>[] {
  const fs = new MiniFs();
  const orig = fs.echo("v1", "notes.txt");
  const sym = fs.symlink("notes.txt", "link");
  const symSize = fs.inode(sym).size;
  const origLinks = fs.inode(orig).links;
  const resOk = fs.resolve("link");
  fs.unlink("notes.txt");
  const resMissing = fs.resolve("link");
  const memo = fs.echo("other", "memo.txt");
  const resStillMissing = fs.resolve("link");
  const reborn = fs.echo("v2", "link");
  const resReborn = fs.resolve("link");

  if (
    orig !== FIRST_INO ||
    sym !== FIRST_INO + 1 ||
    symSize !== 9 ||
    origLinks !== 1 ||
    resOk.ino !== orig ||
    resMissing.ino !== null ||
    memo !== orig ||
    resStillMissing.ino !== null ||
    reborn !== FIRST_INO + 2 ||
    resReborn.ino !== reborn
  ) {
    throw new Error();
  }

  const free = ko ? "비어 있음" : "free";

  return [
    {
      state: {
        mode: "dangling",
        step: 0,
        dir0: { label: "notes.txt", sub: "-> #13", tone: "active" },
        dir1: { label: "-", sub: free, tone: "ghost" },
        ino0: { label: "#13 (links=1)", sub: "file, 3B", tone: "active" },
        ino1: { label: "#14", sub: free, tone: "ghost" },
        blk0: { label: "B500", sub: '"v1"', tone: "dark" },
        wireDir0Ino0: true,
        wireDir1Ino1: false,
        wireIno0Blk0: true,
        symLookup: "none",
        ...EMPTY_REL,
        verdict: ko ? "notes.txt 생성: #13, links=1" : "notes.txt created: #13, links=1",
        verdictTone: "idle",
      },
      caption: ko
        ? "원본 파일 notes.txt(#13) 가 데이터 v1 을 갖고 있다(links=1)."
        : "Original file notes.txt (#13) holds v1 with link count 1.",
    },
    {
      state: {
        mode: "dangling",
        step: 1,
        dir0: { label: "notes.txt", sub: "-> #13", tone: "dark" },
        dir1: { label: "link", sub: "-> #14", tone: "violet" },
        ino0: { label: "#13 (links=1)", sub: "file, 3B", tone: "dark" },
        ino1: { label: '#14 "notes.txt"', sub: "symlink, 9B, 0blk", tone: "violet" },
        blk0: { label: "B500", sub: '"v1"', tone: "dark" },
        wireDir0Ino0: true,
        wireDir1Ino1: true,
        wireIno0Blk0: true,
        symLookup: "none",
        ...EMPTY_REL,
        verdict: ko
          ? "ln -s: 새 #14 에 경로 9B 저장, #13 links=1 그대로"
          : "ln -s: new #14 stores 9B path, #13 stays links=1",
        verdictTone: "violet",
      },
      caption: ko
        ? "ln -s 는 경로 문자열을 담은 별도 inode #14 를 만들고 원본 링크 수는 안 올린다."
        : "ln -s allocates inode #14 holding the path text (9B, 0 blocks); #13 stays at links=1.",
    },
    {
      state: {
        mode: "dangling",
        step: 2,
        dir0: { label: "notes.txt", sub: "-> #13", tone: "focus" },
        dir1: { label: "link", sub: "-> #14", tone: "violet" },
        ino0: { label: "#13 (links=1)", sub: "file, 3B", tone: "focus" },
        ino1: { label: '#14 "notes.txt"', sub: "symlink, 9B", tone: "violet" },
        blk0: { label: "B500", sub: '"v1"', tone: "done" },
        wireDir0Ino0: true,
        wireDir1Ino1: true,
        wireIno0Blk0: true,
        symLookup: "ok",
        ...EMPTY_REL,
        verdict: ko
          ? "cat link: link -> #14 -> notes.txt -> #13 -> v1"
          : "cat link: link -> #14 -> notes.txt -> #13 -> v1",
        verdictTone: "focus",
      },
      caption: ko
        ? "link 를 열면 #14 안의 notes.txt 를 이름표에서 한 번 더 찾아 #13 을 읽는다."
        : "Opening link reads notes.txt from #14 and looks up that name again to reach #13.",
    },
    {
      state: {
        mode: "dangling",
        step: 3,
        dir0: { label: "-", sub: ko ? "notes.txt 삭제" : "notes.txt gone", tone: "ghost" },
        dir1: { label: "link", sub: "-> #14", tone: "danger" },
        ino0: { label: "#13", sub: ko ? "반환됨" : "freed", tone: "ghost" },
        ino1: { label: '#14 "notes.txt"', sub: "dangling!", tone: "danger" },
        blk0: { label: "B500", sub: ko ? "반환됨" : "freed", tone: "ghost" },
        wireDir0Ino0: false,
        wireDir1Ino1: true,
        wireIno0Blk0: false,
        symLookup: "broken",
        ...EMPTY_REL,
        verdict: ko
          ? "rm notes.txt -> cat link: 매달린 링크 ENOENT!"
          : "rm notes.txt -> cat link: dangling link ENOENT!",
        verdictTone: "danger",
      },
      caption: ko
        ? "원본이 사라지면 #14 는 남지만 notes.txt 가 표에 없어 ENOENT 가 난다."
        : "Once notes.txt is removed, #14 remains but its target name is gone (dangling ENOENT).",
    },
    {
      state: {
        mode: "dangling",
        step: 4,
        dir0: { label: "memo.txt", sub: "-> #13", tone: "dark" },
        dir1: { label: "link", sub: "-> #14", tone: "danger" },
        ino0: { label: "#13 (memo)", sub: "links=1, 6B", tone: "dark" },
        ino1: {
          label: '#14 "notes.txt"',
          sub: ko ? "이름 불일치" : "name mismatch",
          tone: "danger",
        },
        blk0: { label: "B500", sub: '"other"', tone: "dark" },
        wireDir0Ino0: true,
        wireDir1Ino1: true,
        wireIno0Blk0: true,
        symLookup: "broken",
        ...EMPTY_REL,
        verdict: ko
          ? "memo.txt 가 #13 받아도 이름 달라 계속 ENOENT"
          : "memo.txt reuses #13, still ENOENT by name",
        verdictTone: "danger",
      },
      caption: ko
        ? "memo.txt 가 #13 을 받아도 링크는 번호가 아니라 이름을 찾으므로 여전히 끊긴다."
        : "Even when memo.txt reuses #13, the symlink looks up notes.txt by name so it stays broken.",
    },
    {
      state: {
        mode: "dangling",
        step: 5,
        dir0: { label: "notes.txt", sub: "-> #15", tone: "done" },
        dir1: { label: "link", sub: "-> #14", tone: "done" },
        ino0: { label: "#15 (new)", sub: "links=1, 3B", tone: "done" },
        ino1: { label: '#14 "notes.txt"', sub: ko ? "다시 이어짐" : "reconnected", tone: "done" },
        blk0: { label: "B501", sub: '"v2"', tone: "done" },
        wireDir0Ino0: true,
        wireDir1Ino1: true,
        wireIno0Blk0: true,
        symLookup: "ok",
        ...EMPTY_REL,
        verdict: ko
          ? "echo v2 > link: 새 notes.txt(#15) 로 재연결!"
          : "echo v2 > link: creates notes.txt (#15)!",
        verdictTone: "done",
      },
      caption: ko
        ? "매달린 링크에 > 로 쓰면 적힌 이름 notes.txt(#15) 가 새로 생겨 다시 이어진다."
        : "Writing with > to a dangling link creates notes.txt (#15) and reconnects the link.",
    },
  ];
}

function buildRelSlash(ko: boolean): Frame<SymlinkState>[] {
  const wrong = resolveRelativeSymlink("/srv/app", "app/conf/app.conf");
  const right = resolveRelativeSymlink("/srv/app", "conf/app.conf");
  if (wrong !== "/srv/app/app/conf/app.conf" || right !== "/srv/app/conf/app.conf") {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "rel-slash",
        step: 0,
        ...EMPTY_DANG,
        topLeft: {
          label: "app/current.conf",
          sub: ko ? "링크 위치 /srv/app" : "dir /srv/app",
          tone: "violet",
        },
        topRight: {
          label: "app/conf/app.conf",
          sub: ko ? "적힌 상대 경로" : "stored target",
          tone: "danger",
        },
        botLeft: { label: "/srv/app/app/...", sub: "ENOENT!", tone: "danger" },
        botRight: {
          label: "/srv/app/conf/...",
          sub: ko ? "실제 파일 (못 찾음)" : "real file (missed)",
          tone: "dark",
        },
        relFailed: true,
        slashDanger: false,
        verdict: ko
          ? "상대 경로는 /srv/app 기준 -> ENOENT"
          : "Relative target starts at /srv/app -> ENOENT",
        verdictTone: "danger",
      },
      caption: ko
        ? "상대 경로는 명령 친 /srv 가 아니라 링크가 놓인 /srv/app 에서 센다."
        : "A relative target starts in the link's directory (/srv/app), not your working directory.",
    },
    {
      state: {
        mode: "rel-slash",
        step: 1,
        ...EMPTY_DANG,
        topLeft: { label: "app/current.conf", sub: "ln -srf", tone: "done" },
        topRight: {
          label: "conf/app.conf",
          sub: ko ? "링크 기준 경로" : "link-relative",
          tone: "done",
        },
        botLeft: {
          label: "/srv/app/conf/...",
          sub: ko ? "일치 (port=80)" : "match (port=80)",
          tone: "done",
        },
        botRight: { label: "app.conf", sub: ko ? "정상 열림" : "opened OK", tone: "active" },
        relFailed: false,
        slashDanger: false,
        verdict: ko
          ? "ln -srf -> conf/app.conf 로 정상 해결"
          : "ln -srf stores conf/app.conf -> resolves OK",
        verdictTone: "done",
      },
      caption: ko
        ? "conf/app.conf 처럼 링크 자리 기준으로 쓰거나 ln -sr 을 쓰면 정확히 열린다."
        : "Writing conf/app.conf (or using ln -sr) resolves cleanly from /srv/app.",
    },
    {
      state: {
        mode: "rel-slash",
        step: 2,
        ...EMPTY_DANG,
        topLeft: { label: "rm dl", sub: ko ? "끝 슬래시 없음" : "no trailing /", tone: "active" },
        topRight: {
          label: "dl -> real",
          sub: ko ? "링크만 제거됨" : "link removed",
          tone: "ghost",
        },
        botLeft: { label: "real/", sub: ko ? "안전하게 유지" : "untouched", tone: "done" },
        botRight: { label: "real/f", sub: ko ? "내용 보존" : "safe", tone: "done" },
        relFailed: false,
        slashDanger: false,
        verdict: ko ? "rm dl: 링크만 삭제, real/f 보존" : "rm dl: removes link only, real/f safe",
        verdictTone: "active",
      },
      caption: ko
        ? "슬래시 없이 rm dl 을 쓰면 링크 자체만 지우고 대상 디렉터리 real 은 안전하다."
        : "Without a trailing slash, rm dl removes only the symlink and leaves real/f intact.",
    },
    {
      state: {
        mode: "rel-slash",
        step: 3,
        ...EMPTY_DANG,
        topLeft: {
          label: "rm -rf dl/",
          sub: ko ? "끝 슬래시 있음!" : "trailing slash!",
          tone: "danger",
        },
        topRight: { label: "dl -> real", sub: ko ? "링크는 남음" : "link stays!", tone: "focus" },
        botLeft: { label: "real/", sub: ko ? "안으로 따라감!" : "followed into!", tone: "danger" },
        botRight: {
          label: "real/f",
          sub: ko ? "삭제됨 (오류 0)" : "deleted (exit 0)",
          tone: "danger",
        },
        relFailed: false,
        slashDanger: true,
        verdict: ko ? "rm -rf dl/: real/f 삭제, 오류 없음!" : "rm -rf dl/: wipes real/f, exits 0!",
        verdictTone: "danger",
      },
      caption: ko
        ? "끝 슬래시 / 는 링크를 따라가 GNU rm -rf dl/ 가 오류 없이 real 안을 비운다."
        : "A trailing / follows into real: GNU rm -rf dl/ deletes real/f with exit status 0.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<SymlinkState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "심볼릭과 매달린 링크" : "Symlink & dangling", frames: buildDangling(ko) },
    { label: ko ? "상대 경로와 끝 슬래시" : "Relative path & slash", frames: buildRelSlash(ko) },
  ];
}

export function describe(s: SymlinkState): string {
  if (s.mode === "dangling") {
    return `symlink step=${s.step} dir0=${s.dir0.label} symLookup=${s.symLookup} blk=${s.blk0.sub}`;
  }
  return `relslash step=${s.step} relFailed=${s.relFailed} slashDanger=${s.slashDanger}`;
}
