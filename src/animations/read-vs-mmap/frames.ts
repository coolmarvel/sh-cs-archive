// read 와 mmap 비교, 그리고 파일 끝과 시그널 (레슨 read-vs-mmap).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { MmapKernel } from "./model";

export interface ReadVsMmapState {
  mode: "copy-vs-map" | "eof-signals";
  step: number;
  fdOpen: boolean;
  userBuf: string;
  pteTarget: string;
  cacheData: string;
  diskData: string;
  copyCount: number;
  // eof-signals fields
  leftLabel: string;
  leftSub: string;
  leftTone: "done" | "active" | "focus" | "danger" | "dark";
  rightLabel: string;
  rightSub: string;
  rightTone: "done" | "active" | "focus" | "danger" | "dark" | "ghost";
  signal: "none" | "sigbus" | "sigsegv";
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger";
}

function buildCopyVsMap(ko: boolean): Frame<ReadVsMmapState>[] {
  const k = new MmapKernel(["A", "B"], 2);
  const p = k.addProc(100);
  k.loadCache(0);
  const base = (): Omit<ReadVsMmapState, "step" | "verdict" | "verdictTone"> => ({
    mode: "copy-vs-map",
    fdOpen: true,
    userBuf: "-",
    pteTarget: "-",
    cacheData: k.frame("F0").data,
    diskData: k.disk[0],
    copyCount: 0,
    leftLabel: "",
    leftSub: "",
    leftTone: "dark",
    rightLabel: "",
    rightSub: "",
    rightTone: "dark",
    signal: "none",
  });

  const frames: Frame<ReadVsMmapState>[] = [
    {
      state: {
        ...base(),
        step: 0,
        verdict: ko ? "파일 페이지 F0 이 캐시에 올라와 있음" : "File page F0 is in the page cache",
        verdictTone: "idle",
      },
      caption: ko
        ? "read 와 mmap 모두 커널 페이지 캐시(F0)를 거친다."
        : "Both read and mmap go through the kernel page cache (F0).",
    },
    {
      state: {
        ...base(),
        step: 1,
        userBuf: "'A' (copy)",
        copyCount: 1,
        verdict: ko ? "read: 캐시 -> 사용자 버퍼 복사" : "read: copies cache -> user buffer",
        verdictTone: "focus",
      },
      caption: ko
        ? "read 는 매 호출마다 커널 캐시에서 사용자 버퍼로 복사한다."
        : "read copies bytes from the kernel page cache into the user buffer on every call.",
    },
  ];

  k.mmap(p, "shared");
  k.access(p, 0, false);
  frames.push({
    state: {
      ...base(),
      step: 2,
      pteTarget: "F0 (r--)",
      copyCount: 0,
      verdict: ko ? "mmap: 복사 없이 F0 을 직접 매핑" : "mmap: maps F0 directly with 0 copies",
      verdictTone: "active",
    },
    caption: ko
      ? "mmap 은 복사 없이 F0 을 프로세스 페이지 표에 직접 건다."
      : "mmap points the process page table directly at F0 without copying bytes.",
  });

  frames.push({
    state: {
      ...base(),
      step: 3,
      fdOpen: false,
      pteTarget: "F0 (r--)",
      verdict: ko ? "close(fd) 뒤에도 매핑과 VMA 유지" : "Mapping & VMA survive close(fd)",
      verdictTone: "done",
    },
    caption: ko
      ? "fd 를 닫아도 VMA 가 파일을 붙잡아 p[0] 접근이 그대로 된다."
      : "Closing fd does not invalidate the mapping; the VMA keeps the reference alive.",
  });

  frames.push({
    state: {
      ...base(),
      step: 4,
      fdOpen: false,
      pteTarget: "F0 (r--)",
      verdict: ko
        ? "작은 1회는 pread, 큰 무작위는 mmap"
        : "Small one-shot: pread, big random: mmap",
      verdictTone: "done",
    },
    caption: ko
      ? "큰 무작위 읽기는 mmap 이 30배 넘게, 작은 1회는 pread 가 빨랐다."
      : "In our lab, mmap beat pread by 30x+ on large random reads, while pread won small one-shots.",
  });

  return frames;
}

function buildEofSignals(ko: boolean): Frame<ReadVsMmapState>[] {
  const k = new MmapKernel(["A", "B"], 2);
  const p = k.addProc(100);
  k.mmap(p, "shared");
  k.truncateFile(1);
  const bus = k.access(p, 1, false).event;
  const p2 = k.addProc(101);
  k.mmap(p2, "private", true);
  const segv = k.access(p2, 0, true, "X").event;
  if (bus !== "sigbus" || segv !== "sigsegv") throw new Error("unexpected signal model");

  const empty = {
    mode: "eof-signals" as const,
    fdOpen: true,
    userBuf: "",
    pteTarget: "",
    cacheData: "",
    diskData: "",
    copyCount: 0,
  };

  return [
    {
      state: {
        ...empty,
        step: 0,
        leftLabel: ko ? "0..99 B ('A')" : "0..99 B ('A')",
        leftSub: ko ? "파일 내용" : "file bytes",
        leftTone: "active",
        rightLabel: "100..4095",
        rightSub: ko ? "0 채움 꼬리" : "zero tail",
        rightTone: "dark",
        signal: "none",
        verdict: ko ? "파일은 페이지(4,096B) 단위로 매핑" : "Files map in 4,096 B page units",
        verdictTone: "idle",
      },
      caption: ko
        ? "100B 파일을 매핑하면 남은 꼬리(100..4095)는 0 으로 채워진다."
        : "Mapping a 100 B file zero-fills the remaining tail (bytes 100..4095) of the page.",
    },
    {
      state: {
        ...empty,
        step: 1,
        leftLabel: "0..99 B ('A')",
        leftSub: ko ? "크기 100 B" : "size 100 B",
        leftTone: "done",
        rightLabel: "p[100]='Z'",
        rightSub: ko ? "디스크 미반영" : "not saved",
        rightTone: "focus",
        signal: "none",
        verdict: ko
          ? "꼬리에 써도 파일 크기는 100 B 그대로"
          : "Tail writes do not grow the 100 B file",
        verdictTone: "focus",
      },
      caption: ko
        ? "파일 끝 뒤 꼬리에 쓴 'Z' 는 디스크로 나가지 않고 사라진다."
        : "Writing 'Z' into the zero-filled tail past EOF never extends or writes back to the file.",
    },
    {
      state: {
        ...empty,
        step: 2,
        leftLabel: ko ? "Page 0 (유효)" : "Page 0 (valid)",
        leftSub: "0..4095 B",
        leftTone: "done",
        rightLabel: ko ? "Page 1 (EOF 밖)" : "Page 1 (past EOF)",
        rightSub: "ftruncate(4096)",
        rightTone: "ghost",
        signal: "none",
        verdict: ko
          ? "파일이 4,096 B 로 줄어 Page 1 이 비었음"
          : "Truncated to 4,096 B: Page 1 has no backing",
        verdictTone: "focus",
      },
      caption: ko
        ? "8,192B 매핑 뒤 파일이 4,096B 로 줄면 Page 1 은 파일 밖이다."
        : "After ftruncate shrinks an 8,192 B file to 4,096 B, Page 1 lies past EOF.",
    },
    {
      state: {
        ...empty,
        step: 3,
        leftLabel: ko ? "Page 0 (유효)" : "Page 0 (valid)",
        leftSub: "0..4095 B",
        leftTone: "dark",
        rightLabel: "p[4096] -> !",
        rightSub: "SIGBUS (7)",
        rightTone: "danger",
        signal: "sigbus",
        verdict: ko ? "파일 끝 너머 페이지 접근 -> SIGBUS" : "Page beyond EOF -> SIGBUS (7)",
        verdictTone: "danger",
      },
      caption: ko
        ? "파일 끝을 넘는 Page 1 을 건드리면 SIGBUS(7) 로 종료된다."
        : "Touching Page 1 beyond the truncated file's EOF delivers SIGBUS (signal 7).",
    },
    {
      state: {
        ...empty,
        step: 4,
        leftLabel: "PROT_READ",
        leftSub: "r--p",
        leftTone: "danger",
        rightLabel: "p[0]='X' -> !",
        rightSub: "SIGSEGV (11)",
        rightTone: "danger",
        signal: "sigsegv",
        verdict: ko ? "읽기 전용 매핑에 쓰기 -> SIGSEGV" : "Write to PROT_READ -> SIGSEGV (11)",
        verdictTone: "danger",
      },
      caption: ko
        ? "반면 PROT_READ 영역에 쓰면 권한 위반으로 SIGSEGV(11) 가 온다."
        : "Writing to a PROT_READ mapping is a permission fault and delivers SIGSEGV (signal 11).",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<ReadVsMmapState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "read 복사 대 mmap" : "read vs mmap",
      frames: buildCopyVsMap(ko),
    },
    {
      label: ko ? "파일 끝과 시그널" : "EOF & signals",
      frames: buildEofSignals(ko),
    },
  ];
}

export function describe(s: ReadVsMmapState): string {
  if (s.mode === "copy-vs-map") {
    return `copy-vs-map step=${s.step} fd=${s.fdOpen} buf=${s.userBuf} pte=${s.pteTarget} F0=${s.cacheData}`;
  }
  return `eof-signals step=${s.step} signal=${s.signal} left=${s.leftLabel} right=${s.rightLabel}`;
}
