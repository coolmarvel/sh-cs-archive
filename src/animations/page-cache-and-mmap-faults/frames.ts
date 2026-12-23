// 페이지 캐시와 첫 접근 부재: 작은 부재, 큰 부재, 쓰기 알림, fault-around (레슨 page-cache-and-mmap-faults).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { MmapKernel } from "../read-vs-mmap/model";

export interface MmapFaultsState {
  mode: "write-notify" | "fault-around";
  step: number;
  pte0: string;
  pte0Tone: "ghost" | "active" | "done" | "focus" | "danger" | "dark";
  pte1: string;
  pte1Tone: "ghost" | "active" | "done" | "focus" | "danger" | "dark";
  f0: string;
  f0Sub: string;
  f0Tone: "ghost" | "active" | "done" | "focus" | "dark";
  f1: string;
  f1Sub: string;
  f1Tone: "ghost" | "active" | "done" | "focus" | "dark";
  statLeft: string;
  statRight: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger";
}

function buildWriteNotify(ko: boolean): Frame<MmapFaultsState>[] {
  const k = new MmapKernel(["A", "B"], 2);
  const p = k.addProc(100);
  k.mmap(p, "shared");

  const counts = () => ({
    statLeft: ko ? `큰 부재: ${k.procs[p].major}` : `majflt: ${k.procs[p].major}`,
    statRight: ko ? `작은 부재: ${k.procs[p].minor}` : `minflt: ${k.procs[p].minor}`,
  });

  const frames: Frame<MmapFaultsState>[] = [
    {
      state: {
        mode: "write-notify",
        step: 0,
        pte0: "P=0 (-)",
        pte0Tone: "ghost",
        pte1: "P=0 (-)",
        pte1Tone: "ghost",
        f0: ko ? "비어 있음" : "empty",
        f0Sub: ko ? "페이지 캐시" : "page cache",
        f0Tone: "ghost",
        f1: ko ? "디스크: A, B" : "Disk: A, B",
        f1Sub: "data.bin",
        f1Tone: "dark",
        ...counts(),
        verdict: ko ? "mmap 직후: VMA 만 생성, PTE 비어 있음" : "After mmap: VMA only, PTEs empty",
        verdictTone: "idle",
      },
      caption: ko
        ? "mmap 은 영역(VMA)만 만들고 페이지는 한 장도 올리지 않는다."
        : "mmap creates only the VMA; zero pages are loaded and both PTEs start empty.",
    },
  ];

  k.access(p, 0, false);
  frames.push({
    state: {
      mode: "write-notify",
      step: 1,
      pte0: "F0 (r--)",
      pte0Tone: "danger",
      pte1: "P=0 (-)",
      pte1Tone: "ghost",
      f0: "F0: 'A'",
      f0Sub: ko ? "깨끗 (캐시)" : "clean (cache)",
      f0Tone: "active",
      f1: ko ? "디스크: A, B" : "Disk: A, B",
      f1Sub: ko ? "P0 읽음" : "read P0",
      f1Tone: "active",
      ...counts(),
      verdict: ko
        ? "첫 읽기: 큰 부재 +1, 표 칸은 r-- 로 설치"
        : "First read: majflt +1, PTE installed r--",
      verdictTone: "danger",
    },
    caption: ko
      ? "첫 읽기에서 디스크를 읽는 큰 부재가 나고 표 칸은 읽기 전용(r--)이다."
      : "First read takes a major fault from disk and installs the PTE as read-only (r--).",
  });

  k.access(p, 0, false);
  frames.push({
    state: {
      mode: "write-notify",
      step: 2,
      pte0: "F0 (r--)",
      pte0Tone: "done",
      pte1: "P=0 (-)",
      pte1Tone: "ghost",
      f0: "F0: 'A'",
      f0Sub: ko ? "부재 없음" : "no fault",
      f0Tone: "done",
      f1: ko ? "디스크: A, B" : "Disk: A, B",
      f1Sub: "data.bin",
      f1Tone: "dark",
      ...counts(),
      verdict: ko ? "다시 읽기: 부재 0 (캐시와 PTE 적중)" : "Second read: 0 faults (PTE hit)",
      verdictTone: "done",
    },
    caption: ko
      ? "이미 표 칸이 채워져 있으므로 두 번째 읽기는 부재 없이 끝난다."
      : "Because the PTE is now present, the second read completes with zero faults.",
  });

  k.access(p, 0, true, "X");
  frames.push({
    state: {
      mode: "write-notify",
      step: 3,
      pte0: "F0 (rw-)",
      pte0Tone: "focus",
      pte1: "P=0 (-)",
      pte1Tone: "ghost",
      f0: "F0: 'X'",
      f0Sub: ko ? "더티 (복사 0)" : "dirty (0 copy)",
      f0Tone: "focus",
      f1: ko ? "디스크: A, B" : "Disk: A, B",
      f1Sub: ko ? "아직 'A'" : "still 'A'",
      f1Tone: "dark",
      ...counts(),
      verdict: ko
        ? "첫 쓰기: 작은 부재 +1 (더티 추적, 복사 0)"
        : "First write: minflt +1 (dirty notify, 0 copy)",
      verdictTone: "focus",
    },
    caption: ko
      ? "r-- 칸에 처음 쓰면 작은 부재가 나고 복사 없이 rw- 와 더티를 켠다."
      : "Writing to the r-- PTE triggers a minor fault: no copy, PTE becomes rw-, F0 marked dirty.",
  });

  const pr = k.pread(0);
  frames.push({
    state: {
      mode: "write-notify",
      step: 4,
      pte0: "F0 (rw-)",
      pte0Tone: "done",
      pte1: "P=0 (-)",
      pte1Tone: "ghost",
      f0: "F0: 'X'",
      f0Sub: `pread->'${pr}'`,
      f0Tone: "done",
      f1: ko ? "디스크: A, B" : "Disk: A, B",
      f1Sub: ko ? "아직 'A'" : "still 'A'",
      f1Tone: "dark",
      ...counts(),
      verdict: ko
        ? "pread 도 같은 F0 을 읽어 'X' 를 받음"
        : "pread reads 'X' from the same cache F0",
      verdictTone: "done",
    },
    caption: ko
      ? "msync 전이라 디스크는 'A' 지만 pread 는 캐시 F0 에서 'X' 를 읽는다."
      : "Before msync, disk is still 'A', yet pread returns 'X' from page cache F0.",
  });

  return frames;
}

function buildFaultAround(ko: boolean): Frame<MmapFaultsState>[] {
  const k = new MmapKernel(["A", "B"], 2);
  const p = k.addProc(100);
  k.mmap(p, "shared");

  const frames: Frame<MmapFaultsState>[] = [
    {
      state: {
        mode: "fault-around",
        step: 0,
        pte0: "P=0 (-)",
        pte0Tone: "ghost",
        pte1: "P=0 (-)",
        pte1Tone: "ghost",
        f0: ko ? "P0 없음" : "P0 cold",
        f0Sub: "mincore=0",
        f0Tone: "ghost",
        f1: ko ? "P1 없음" : "P1 cold",
        f1Sub: "mincore=0",
        f1Tone: "ghost",
        statLeft: "mincore: [0, 0]",
        statRight: "smaps Rss: 0 kB",
        verdict: ko ? "캐시를 비운 8 KiB 파일 매핑 직후" : "Cold 8 KiB file right after mmap",
        verdictTone: "idle",
      },
      caption: ko
        ? "DONTNEED 로 캐시를 비운 직후라 mincore [0,0], Rss 0 kB 다."
        : "After POSIX_FADV_DONTNEED clears cache, mincore is [0,0] and smaps Rss is 0 kB.",
    },
    {
      state: {
        mode: "fault-around",
        step: 1,
        pte0: "F0 (r--)",
        pte0Tone: "active",
        pte1: "P=0 (-)",
        pte1Tone: "ghost",
        f0: "F0: 'A'",
        f0Sub: ko ? "P0 적재" : "P0 loaded",
        f0Tone: "active",
        f1: ko ? "P1 대기" : "P1 pending",
        f1Sub: "readahead",
        f1Tone: "ghost",
        statLeft: ko ? "큰 부재: +1" : "majflt: +1",
        statRight: "s[0] -> 'A'",
        verdict: ko
          ? "s[0] 한 바이트만 읽어도 디스크 I/O 시작"
          : "Reading only s[0] starts disk I/O",
        verdictTone: "active",
      },
      caption: ko
        ? "프로그램은 0번 바이트(s[0]) 딱 하나만 읽으려 했다."
        : "The program touched only a single byte: s[0] in page 0.",
    },
    {
      state: {
        mode: "fault-around",
        step: 2,
        pte0: "F0 (r--)",
        pte0Tone: "active",
        pte1: "P=0 (-)",
        pte1Tone: "ghost",
        f0: "F0: 'A'",
        f0Sub: "mincore=1",
        f0Tone: "active",
        f1: "F1: 'B'",
        f1Sub: "readahead!",
        f1Tone: "focus",
        statLeft: "mincore: [1, 1]",
        statRight: ko ? "P1 미리 읽힘" : "P1 prefetched",
        verdict: ko
          ? "readahead 가 이웃 P1 도 캐시에 미리 올림"
          : "Readahead prefetches neighbor P1 into cache",
        verdictTone: "focus",
      },
      caption: ko
        ? "커널 readahead 가 뒤쪽 P1 까지 미리 읽어 mincore 가 [1,1] 이 된다."
        : "Kernel readahead prefetches page 1 into F1, turning mincore into [1,1].",
    },
  ];

  k.access(p, 0, false, undefined, true);
  const sm = k.smaps(p);
  frames.push({
    state: {
      mode: "fault-around",
      step: 3,
      pte0: "F0 (r--)",
      pte0Tone: "done",
      pte1: "F1 (r--)",
      pte1Tone: "focus",
      f0: "F0: 'A'",
      f0Sub: "mincore=1",
      f0Tone: "done",
      f1: "F1: 'B'",
      f1Sub: "fault-around",
      f1Tone: "focus",
      statLeft: "mincore: [1, 1]",
      statRight: `smaps Rss: ${sm.rssKb} kB`,
      verdict: ko
        ? "fault-around 가 PTE 1 까지 걸어 Rss 8 kB"
        : "fault-around maps PTE 1 too: Rss = 8 kB",
      verdictTone: "focus",
    },
    caption: ko
      ? "do_fault_around 가 이웃 P1 의 PTE 까지 채워 Rss 가 8 kB 가 된다."
      : "do_fault_around maps cached neighbor P1 into PTE 1 as well, so smaps Rss is 8 kB.",
  });

  const hit2 = k.access(p, 1, false);
  frames.push({
    state: {
      mode: "fault-around",
      step: 4,
      pte0: "F0 (r--)",
      pte0Tone: "done",
      pte1: "F1 (r--)",
      pte1Tone: "done",
      f0: "F0: 'A'",
      f0Sub: "mincore=1",
      f0Tone: "done",
      f1: `F1: '${hit2.value}'`,
      f1Sub: ko ? "부재 0 적중" : "0-fault hit",
      f1Tone: "done",
      statLeft: ko ? "s[4096]: 부재 0" : "s[4096]: 0 faults",
      statRight: `smaps Rss: ${sm.rssKb} kB`,
      verdict: ko
        ? "뒤이은 s[4096] 읽기는 부재 0 (실험 3/3 일치)"
        : "Next read s[4096] takes 0 faults (3/3 runs)",
      verdictTone: "done",
    },
    caption: ko
      ? "미리 매핑된 덕에 s[4096] 첫 읽기가 부재 0 으로 끝났다."
      : "Because PTE 1 was already populated, reading s[4096] completes with 0 faults.",
  });

  return frames;
}

export function scenarios(locale: Locale): Scenario<MmapFaultsState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "쓰기 알림 부재" : "Write-notify",
      frames: buildWriteNotify(ko),
    },
    {
      label: ko ? "readahead, fault" : "Readahead",
      frames: buildFaultAround(ko),
    },
  ];
}

export function describe(s: MmapFaultsState): string {
  return `${s.mode} step=${s.step} pte0=${s.pte0} pte1=${s.pte1} f0=${s.f0} f1=${s.f1} ${s.statLeft} ${s.statRight}`;
}
