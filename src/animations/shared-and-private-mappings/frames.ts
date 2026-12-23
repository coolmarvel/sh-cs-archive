// MAP_SHARED 와 MAP_PRIVATE: 공유와 개인 (레슨 shared-and-private-mappings).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { MmapKernel } from "../read-vs-mmap/model";

export interface SharedPrivateState {
  mode: "shared" | "private";
  step: number;
  topLeftTitle: string;
  topLeftSub: string;
  topLeftTone: "idle" | "active" | "done" | "focus" | "violet" | "dark";
  topRightTitle: string;
  topRightSub: string;
  topRightTone: "idle" | "active" | "done" | "focus" | "violet" | "dark";
  f0Label: string;
  f0Sub: string;
  f0Tone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  f1Label: string;
  f1Sub: string;
  f1Tone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  f2Label: string;
  f2Sub: string;
  f2Tone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  wireLeftTo: 0 | 1 | 2;
  wireRightTo: 0 | 1 | 2;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "violet";
}

function buildShared(ko: boolean): Frame<SharedPrivateState>[] {
  const k = new MmapKernel(["A", "B"], 2);
  const a = k.addProc(100);
  k.mmap(a, "shared");
  k.access(a, 0, false);
  const b = k.fork(a, 101);

  const f0 = () => k.frame("F0");
  const frames: Frame<SharedPrivateState>[] = [
    {
      state: {
        mode: "shared",
        step: 0,
        topLeftTitle: ko ? "프로세스 A" : "Process A",
        topLeftSub: "rw-s -> F0",
        topLeftTone: "active",
        topRightTitle: ko ? "프로세스 B" : "Process B",
        topRightSub: "rw-s -> F0",
        topRightTone: "active",
        f0Label: `F0: '${f0().data}'`,
        f0Sub: ko ? "캐시 map=2" : "cache map=2",
        f0Tone: "active",
        f1Label: "pread(0)",
        f1Sub: `-> '${k.pread(0)}'`,
        f1Tone: "dark",
        f2Label: ko ? "디스크 P0" : "Disk P0",
        f2Sub: `'${k.disk[0]}'`,
        f2Tone: "dark",
        wireLeftTo: 0,
        wireRightTo: 0,
        verdict: ko ? "두 프로세스가 같은 캐시 F0 을 공유" : "Both processes share cache frame F0",
        verdictTone: "idle",
      },
      caption: ko
        ? "MAP_SHARED(rw-s) 두 매핑이 같은 페이지 캐시 F0 을 가리킨다."
        : "Two MAP_SHARED (rw-s) mappings point directly at the same page cache frame F0.",
    },
  ];

  k.access(a, 0, true, "X");
  frames.push({
    state: {
      mode: "shared",
      step: 1,
      topLeftTitle: ko ? "프로세스 A" : "Process A",
      topLeftSub: "s[0] = 'X'",
      topLeftTone: "focus",
      topRightTitle: ko ? "프로세스 B" : "Process B",
      topRightSub: "rw-s -> F0",
      topRightTone: "dark",
      f0Label: `F0: '${f0().data}'`,
      f0Sub: ko ? "더티 map=2" : "dirty map=2",
      f0Tone: "focus",
      f1Label: "pread(0)",
      f1Sub: "-",
      f1Tone: "dark",
      f2Label: ko ? "디스크 P0" : "Disk P0",
      f2Sub: `'${k.disk[0]}'`,
      f2Tone: "dark",
      wireLeftTo: 0,
      wireRightTo: 0,
      verdict: ko
        ? "A 가 쓴 'X' 가 F0 에 바로 반영(더티)"
        : "A's write updates F0 directly (dirty)",
      verdictTone: "focus",
    },
    caption: ko
      ? "A 가 s[0]='X' 를 쓰면 F0 자체가 'X' 로 바뀌고 더티가 된다."
      : "When A writes s[0]='X', F0 itself becomes 'X' and is marked dirty.",
  });

  const bVal = k.access(b, 0, false).value;
  frames.push({
    state: {
      mode: "shared",
      step: 2,
      topLeftTitle: ko ? "프로세스 A" : "Process A",
      topLeftSub: "rw-s -> F0",
      topLeftTone: "dark",
      topRightTitle: ko ? "프로세스 B" : "Process B",
      topRightSub: `s[0] -> '${bVal}'`,
      topRightTone: "done",
      f0Label: `F0: '${f0().data}'`,
      f0Sub: ko ? "더티 map=2" : "dirty map=2",
      f0Tone: "done",
      f1Label: "pread(0)",
      f1Sub: "-",
      f1Tone: "dark",
      f2Label: ko ? "디스크 P0" : "Disk P0",
      f2Sub: `'${k.disk[0]}'`,
      f2Tone: "dark",
      wireLeftTo: 0,
      wireRightTo: 0,
      verdict: ko ? "프로세스 B 도 복사 없이 'X' 를 바로 봄" : "Process B immediately sees 'X'",
      verdictTone: "done",
    },
    caption: ko
      ? "프로세스 B 도 같은 F0 을 보므로 'X' 를 곧바로 읽는다."
      : "Process B reads 'X' immediately because its PTE points to the same frame F0.",
  });

  const preadVal = k.pread(0);
  frames.push({
    state: {
      mode: "shared",
      step: 3,
      topLeftTitle: ko ? "프로세스 A" : "Process A",
      topLeftSub: "rw-s -> F0",
      topLeftTone: "dark",
      topRightTitle: ko ? "프로세스 B" : "Process B",
      topRightSub: "rw-s -> F0",
      topRightTone: "dark",
      f0Label: `F0: '${f0().data}'`,
      f0Sub: ko ? "더티 (캐시)" : "dirty (cache)",
      f0Tone: "active",
      f1Label: "pread(0)",
      f1Sub: `-> '${preadVal}'`,
      f1Tone: "done",
      f2Label: ko ? "디스크 P0" : "Disk P0",
      f2Sub: `'${k.disk[0]}'`,
      f2Tone: "dark",
      wireLeftTo: 0,
      wireRightTo: 0,
      verdict: ko
        ? "msync 전에도 pread 가 캐시에서 'X' 를 읽음"
        : "pread reads 'X' from cache before msync",
      verdictTone: "done",
    },
    caption: ko
      ? "디스크는 아직 'A' 이지만 pread 도 F0 을 읽어 'X' 를 받는다."
      : "Disk still holds 'A', yet pread reads 'X' because it uses the same page cache.",
  });

  // Anonymous MAP_SHARED across fork
  const ka = new MmapKernel([], 2, true);
  const pa = ka.addProc(200);
  ka.mmap(pa, "anon-shared");
  ka.access(pa, 0, true, "A");
  const ch = ka.fork(pa, 201);
  ka.access(ch, 0, true, "M");
  const parentSees = ka.access(pa, 0, false).value;

  frames.push({
    state: {
      mode: "shared",
      step: 4,
      topLeftTitle: ko ? "부모 (fork)" : "Parent (fork)",
      topLeftSub: `sh[0] -> '${parentSees}'`,
      topLeftTone: "violet",
      topRightTitle: ko ? "자식 (fork)" : "Child (fork)",
      topRightSub: "sh[0] = 'M'",
      topRightTone: "violet",
      f0Label: `F0: '${parentSees}'`,
      f0Sub: ko ? "익명 공유" : "anon shared",
      f0Tone: "violet",
      f1Label: "MAP_ANON",
      f1Sub: "MAP_SHARED",
      f1Tone: "dark",
      f2Label: ko ? "디스크 파일" : "Backing file",
      f2Sub: ko ? "없음" : "none",
      f2Tone: "ghost",
      wireLeftTo: 0,
      wireRightTo: 0,
      verdict: ko
        ? "익명 + MAP_SHARED 는 fork 공유 메모리"
        : "Anon + MAP_SHARED = fork shared memory",
      verdictTone: "violet",
    },
    caption: ko
      ? "파일 없는 익명 MAP_SHARED 도 fork 뒤 부모와 자식이 함께 쓴다."
      : "Anonymous MAP_SHARED creates shared memory preserved across fork without any file.",
  });

  return frames;
}

function buildPrivate(ko: boolean): Frame<SharedPrivateState>[] {
  const k = new MmapKernel(["X", "B"], 3);
  k.loadCache(0);
  k.loadCache(1);
  const p = k.addProc(100);
  k.mmap(p, "private");
  k.access(p, 0, false);
  k.access(p, 1, false);

  const frames: Frame<SharedPrivateState>[] = [
    {
      state: {
        mode: "private",
        step: 0,
        topLeftTitle: "PTE 0 (rw-p)",
        topLeftSub: "-> F0 (r--)",
        topLeftTone: "active",
        topRightTitle: "PTE 1 (rw-p)",
        topRightSub: "-> F1 (r--)",
        topRightTone: "active",
        f0Label: `F0: '${k.frame("F0").data}'`,
        f0Sub: ko ? "캐시 P0" : "cache P0",
        f0Tone: "active",
        f1Label: "F2",
        f1Sub: ko ? "빈 프레임" : "free frame",
        f1Tone: "ghost",
        f2Label: `F1: '${k.frame("F1").data}'`,
        f2Sub: ko ? "캐시 P1" : "cache P1",
        f2Tone: "active",
        wireLeftTo: 0,
        wireRightTo: 2,
        verdict: ko
          ? "읽기만 할 때는 두 칸 모두 캐시를 공유"
          : "Reads share the page cache read-only",
        verdictTone: "idle",
      },
      caption: ko
        ? "MAP_PRIVATE(rw-p) 도 읽기만 하면 캐시 F0, F1 을 그대로 본다."
        : "MAP_PRIVATE (rw-p) starts read-only against page cache frames F0 and F1 without copying.",
    },
  ];

  k.access(p, 0, true, "Y");
  frames.push({
    state: {
      mode: "private",
      step: 1,
      topLeftTitle: "PTE 0 (rw-p)",
      topLeftSub: "p[0]='Y' -> F2",
      topLeftTone: "violet",
      topRightTitle: "PTE 1 (rw-p)",
      topRightSub: "-> F1 (r--)",
      topRightTone: "dark",
      f0Label: `F0: '${k.frame("F0").data}'`,
      f0Sub: ko ? "캐시 P0" : "cache P0",
      f0Tone: "dark",
      f1Label: `F2: '${k.frame("F2").data}'`,
      f1Sub: ko ? "익명 사본" : "anon copy",
      f1Tone: "violet",
      f2Label: `F1: '${k.frame("F1").data}'`,
      f2Sub: ko ? "캐시 P1" : "cache P1",
      f2Tone: "dark",
      wireLeftTo: 1,
      wireRightTo: 2,
      verdict: ko
        ? "Page 0 만 익명 프레임 F2 로 복사(COW)"
        : "Only Page 0 copies to anon frame F2 (COW)",
      verdictTone: "violet",
    },
    caption: ko
      ? "p[0]='Y' 를 쓰는 순간 Page 0 만 익명 사본 F2 로 갈라진다."
      : "Writing p[0]='Y' copies only Page 0 to private anonymous frame F2.",
  });

  const file0 = k.pread(0);
  frames.push({
    state: {
      mode: "private",
      step: 2,
      topLeftTitle: "PTE 0 (rw-p)",
      topLeftSub: "p[0] -> 'Y'",
      topLeftTone: "violet",
      topRightTitle: "pread(fd, 0)",
      topRightSub: `-> '${file0}'`,
      topRightTone: "done",
      f0Label: `F0: '${k.frame("F0").data}'`,
      f0Sub: ko ? "원본 파일" : "file cache",
      f0Tone: "done",
      f1Label: `F2: '${k.frame("F2").data}'`,
      f1Sub: ko ? "사본만 Y" : "priv only",
      f1Tone: "violet",
      f2Label: `F1: '${k.frame("F1").data}'`,
      f2Sub: ko ? "캐시 P1" : "cache P1",
      f2Tone: "dark",
      wireLeftTo: 1,
      wireRightTo: 0,
      verdict: ko ? "개인 매핑의 쓰기는 파일로 나가지 않음" : "Private writes never reach the file",
      verdictTone: "done",
    },
    caption: ko
      ? "매핑은 'Y' 지만 파일의 F0 은 여전히 'X' 다. msync 도 못 바꾼다."
      : "The mapping holds 'Y', while the file stays 'X'; msync does not flush private copies.",
  });

  k.pwrite(1, "Z");
  frames.push({
    state: {
      mode: "private",
      step: 3,
      topLeftTitle: "PTE 0 (rw-p)",
      topLeftSub: "-> F2 ('Y')",
      topLeftTone: "dark",
      topRightTitle: "PTE 1 (rw-p)",
      topRightSub: "-> F1 (r--)",
      topRightTone: "focus",
      f0Label: `F0: '${k.frame("F0").data}'`,
      f0Sub: ko ? "캐시 P0" : "cache P0",
      f0Tone: "dark",
      f1Label: `F2: '${k.frame("F2").data}'`,
      f1Sub: ko ? "익명 사본" : "anon copy",
      f1Tone: "dark",
      f2Label: `F1: '${k.frame("F1").data}'`,
      f2Sub: "pwrite('Z')",
      f2Tone: "focus",
      wireLeftTo: 1,
      wireRightTo: 2,
      verdict: ko
        ? "외부 pwrite 가 캐시 F1 을 'Z' 로 바꿈"
        : "External pwrite updates cache F1 to 'Z'",
      verdictTone: "focus",
    },
    caption: ko
      ? "누군가 파일의 Page 1 에 'Z' 를 쓰면 캐시 F1 이 'Z' 로 바뀐다."
      : "Another writer calls pwrite on Page 1, changing page cache frame F1 to 'Z'.",
  });

  const seenP1 = k.access(p, 1, false).value;
  frames.push({
    state: {
      mode: "private",
      step: 4,
      topLeftTitle: "PTE 0 (rw-p)",
      topLeftSub: "p[0] -> 'Y'",
      topLeftTone: "violet",
      topRightTitle: "PTE 1 (rw-p)",
      topRightSub: `p[4096]->'${seenP1}'`,
      topRightTone: "focus",
      f0Label: `F0: '${k.frame("F0").data}'`,
      f0Sub: ko ? "캐시 P0" : "cache P0",
      f0Tone: "dark",
      f1Label: `F2: '${k.frame("F2").data}'`,
      f1Sub: ko ? "익명 사본" : "anon copy",
      f1Tone: "violet",
      f2Label: `F1: '${k.frame("F1").data}'`,
      f2Sub: ko ? "캐시 P1 변경" : "cache P1 upd",
      f2Tone: "focus",
      wireLeftTo: 1,
      wireRightTo: 2,
      verdict: ko
        ? "안 쓴 Page 1 은 'Z' 보임: 스냅숏 아님!"
        : "Untouched Page 1 sees 'Z': NOT a snapshot!",
      verdictTone: "focus",
    },
    caption: ko
      ? "복사본이 없는 Page 1 은 F1 을 그대로 읽어 'Z' 가 보인다."
      : "Untouched Page 1 still maps F1 and reads 'Z': never treat MAP_PRIVATE as a snapshot.",
  });

  return frames;
}

export function scenarios(locale: Locale): Scenario<SharedPrivateState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "MAP_SHARED (rw-s)" : "MAP_SHARED (rw-s)", frames: buildShared(ko) },
    { label: ko ? "MAP_PRIVATE (rw-p)" : "MAP_PRIVATE (rw-p)", frames: buildPrivate(ko) },
  ];
}

export function describe(s: SharedPrivateState): string {
  return `${s.mode} step=${s.step} L=${s.topLeftSub} R=${s.topRightSub} F0=${s.f0Label} F1=${s.f1Label} F2=${s.f2Label}`;
}
