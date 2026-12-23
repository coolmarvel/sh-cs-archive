// msync, munmap, 그리고 윈도우의 파일 매핑 (레슨 msync-munmap-and-windows).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { MmapKernel } from "../read-vs-mmap/model";

export interface MsyncWindowsState {
  mode: "msync-munmap" | "windows-two-step";
  step: number;
  vmaAlive: boolean;
  f0Label: string;
  f0Sub: string;
  f0Tone: "ghost" | "active" | "done" | "focus" | "danger" | "dark";
  f1Label: string;
  f1Sub: string;
  f1Tone: "ghost" | "active" | "done" | "focus" | "danger" | "violet" | "dark";
  diskLabel: string;
  diskSub: string;
  diskTone: "ghost" | "active" | "done" | "focus" | "violet" | "dark";
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildMsyncMunmap(ko: boolean): Frame<MsyncWindowsState>[] {
  const k = new MmapKernel(["A", "B"], 3);
  const ps = k.addProc(100);
  k.mmap(ps, "shared");
  k.access(ps, 0, true, "X");
  const pp = k.addProc(101);
  k.mmap(pp, "private");
  k.access(pp, 0, true, "Y");

  const frames: Frame<MsyncWindowsState>[] = [
    {
      state: {
        mode: "msync-munmap",
        step: 0,
        vmaAlive: true,
        f0Label: "F0: 'X'",
        f0Sub: ko ? "공유 더티" : "shared dirty",
        f0Tone: "focus",
        f1Label: "F1: 'Y'",
        f1Sub: ko ? "개인 익명" : "priv anon",
        f1Tone: "violet",
        diskLabel: "Disk: 'A'",
        diskSub: "data.bin",
        diskTone: "dark",
        verdict: ko
          ? "쓰기 직후: F0 더티, 디스크는 아직 'A'"
          : "After write: F0 dirty, disk still 'A'",
        verdictTone: "idle",
      },
      caption: ko
        ? "공유 F0('X') 은 더티 상태이고 개인 복사본 F1('Y') 도 메모리에 있다."
        : "Shared frame F0 ('X') is dirty while disk still holds 'A'; private copy F1 holds 'Y'.",
    },
  ];

  k.msync(ps, "MS_ASYNC");
  frames.push({
    state: {
      mode: "msync-munmap",
      step: 1,
      vmaAlive: true,
      f0Label: "F0: 'X'",
      f0Sub: ko ? "여전히 더티" : "still dirty",
      f0Tone: "focus",
      f1Label: "F1: 'Y'",
      f1Sub: ko ? "개인 익명" : "priv anon",
      f1Tone: "dark",
      diskLabel: `Disk: '${k.disk[0]}'`,
      diskSub: "MS_ASYNC",
      diskTone: "dark",
      verdict: ko
        ? "MS_ASYNC: 리눅스 2.6.19+ 사실상 no-op"
        : "MS_ASYNC: no-op on Linux since 2.6.19",
      verdictTone: "focus",
    },
    caption: ko
      ? "리눅스 MS_ASYNC 는 no-op(0.002~0.003 ms) 이라 디스크는 'A' 다."
      : "On Linux since 2.6.19 MS_ASYNC is effectively a no-op (0.002-0.003 ms); disk stays 'A'.",
  });

  k.msync(ps, "MS_SYNC");
  frames.push({
    state: {
      mode: "msync-munmap",
      step: 2,
      vmaAlive: true,
      f0Label: "F0: 'X'",
      f0Sub: ko ? "깨끗 (동기화)" : "clean (synced)",
      f0Tone: "done",
      f1Label: "F1: 'Y'",
      f1Sub: ko ? "파일 미반영" : "never flushed",
      f1Tone: "violet",
      diskLabel: `Disk: '${k.disk[0]}'`,
      diskSub: "MS_SYNC ok",
      diskTone: "done",
      verdict: ko
        ? "MS_SYNC: 디스크 반영 끝까지 대기 (21~30 ms)"
        : "MS_SYNC: waits for disk flush (21-30 ms)",
      verdictTone: "done",
    },
    caption: ko
      ? "MS_SYNC 는 디스크 쓰기를 마친 뒤 돌아온다. 개인 F1 은 나가지 않는다."
      : "MS_SYNC waits until disk holds 'X' and F0 turns clean; private F1 is untouched.",
  });

  k.munmap(ps);
  k.munmap(pp);
  frames.push({
    state: {
      mode: "msync-munmap",
      step: 3,
      vmaAlive: false,
      f0Label: "F0: 'X'",
      f0Sub: ko ? "캐시 map=0" : "cache map=0",
      f0Tone: "active",
      f1Label: "F1",
      f1Sub: ko ? "해제됨 (free)" : "freed!",
      f1Tone: "ghost",
      diskLabel: `Disk: '${k.disk[0]}'`,
      diskSub: "data.bin",
      diskTone: "done",
      verdict: ko
        ? "munmap: 캐시 F0 은 남고 개인 F1 은 해제"
        : "munmap: cache F0 stays, private F1 freed",
      verdictTone: "active",
    },
    caption: ko
      ? "munmap 뒤 캐시 F0 은 재사용되게 남고, 개인 사본 F1 은 즉시 풀린다."
      : "After munmap, page cache F0 remains resident for reuse, while private anon F1 is freed.",
  });

  const segv = k.access(ps, 0, false).event;
  if (segv !== "sigsegv") throw new Error("expected sigsegv after munmap");
  frames.push({
    state: {
      mode: "msync-munmap",
      step: 4,
      vmaAlive: false,
      f0Label: "F0: 'X'",
      f0Sub: ko ? "캐시 유지" : "cached",
      f0Tone: "dark",
      f1Label: "p[0] -> !",
      f1Sub: "SIGSEGV (11)",
      f1Tone: "danger",
      diskLabel: `Disk: '${k.disk[0]}'`,
      diskSub: "data.bin",
      diskTone: "dark",
      verdict: ko
        ? "munmap 뒤 옛 주소 접근 -> SIGSEGV (11)"
        : "Touching unmapped address -> SIGSEGV (11)",
      verdictTone: "danger",
    },
    caption: ko
      ? "VMA 와 PTE 가 지워졌으므로 옛 주소를 다시 건드리면 SIGSEGV 다."
      : "Because VMA and PTEs are gone, touching the old address raises SIGSEGV (11).",
  });

  return frames;
}

function buildWindowsTwoStep(ko: boolean): Frame<MsyncWindowsState>[] {
  return [
    {
      state: {
        mode: "windows-two-step",
        step: 0,
        vmaAlive: true,
        f0Label: "CreateFileW",
        f0Sub: ko ? "파일 핸들" : "file handle",
        f0Tone: "active",
        f1Label: ko ? "섹션 객체" : "Section Obj",
        f1Sub: ko ? "생성 전" : "not created",
        f1Tone: "ghost",
        diskLabel: ko ? "주소 뷰" : "Address View",
        diskSub: ko ? "매핑 전" : "not mapped",
        diskTone: "ghost",
        verdict: ko
          ? "윈도우는 파일 매핑을 두 단계로 나눔"
          : "Windows splits file mapping into 2 steps",
        verdictTone: "idle",
      },
      caption: ko
        ? "리눅스 mmap 한 번과 달리 윈도우는 섹션 객체와 뷰 두 단계다."
        : "Unlike Linux's single mmap call, Windows separates section creation from view mapping.",
    },
    {
      state: {
        mode: "windows-two-step",
        step: 1,
        vmaAlive: true,
        f0Label: "CreateFileW",
        f0Sub: ko ? "파일 핸들" : "file handle",
        f0Tone: "dark",
        f1Label: "CreateFileMappingW",
        f1Sub: ko ? "섹션 객체" : "Section Obj",
        f1Tone: "active",
        diskLabel: ko ? "주소 뷰" : "Address View",
        diskSub: ko ? "매핑 전" : "not mapped",
        diskTone: "ghost",
        verdict: ko
          ? "1단계: 파일 매핑 객체(섹션 객체) 생성"
          : "Step 1: create File Mapping (Section) Object",
        verdictTone: "active",
      },
      caption: ko
        ? "CreateFileMappingW 가 파일과 연결된 섹션 객체를 만든다."
        : "CreateFileMappingW creates or opens a file mapping (section) object, optionally named.",
    },
    {
      state: {
        mode: "windows-two-step",
        step: 2,
        vmaAlive: true,
        f0Label: "CreateFileW",
        f0Sub: ko ? "파일 핸들" : "file handle",
        f0Tone: "dark",
        f1Label: "Section Obj",
        f1Sub: "FILE_MAP_COPY",
        f1Tone: "violet",
        diskLabel: "MapViewOfFile",
        diskSub: ko ? "뷰 (COW->페이징)" : "View (COW->pagefile)",
        diskTone: "violet",
        verdict: ko
          ? "2단계: MapViewOfFile 로 주소 공간에 뷰 연결"
          : "Step 2: MapViewOfFile attaches view (COW)",
        verdictTone: "violet",
      },
      caption: ko
        ? "MapViewOfFile 이 뷰를 붙이며 FILE_MAP_COPY 는 페이징 파일로 COW 한다."
        : "MapViewOfFile maps a view; FILE_MAP_COPY gives copy-on-write backed by the paging file.",
    },
    {
      state: {
        mode: "windows-two-step",
        step: 3,
        vmaAlive: false,
        f0Label: "CloseHandle",
        f0Sub: ko ? "핸들 닫기" : "close handles",
        f0Tone: "done",
        f1Label: "Section Obj",
        f1Sub: ko ? "완전 해제" : "released",
        f1Tone: "done",
        diskLabel: "UnmapViewOfFile",
        diskSub: ko ? "순서 무관" : "either order",
        diskTone: "done",
        verdict: ko
          ? "정리: UnmapViewOfFile + CloseHandle (순서 무관)"
          : "Cleanup: UnmapViewOfFile + CloseHandle",
        verdictTone: "done",
      },
      caption: ko
        ? "모든 뷰를 UnmapViewOfFile 하고 핸들을 CloseHandle 해야 완전히 닫힌다."
        : "Full cleanup needs both UnmapViewOfFile and CloseHandle, in either order.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<MsyncWindowsState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "msync 와 munmap" : "msync & munmap", frames: buildMsyncMunmap(ko) },
    { label: ko ? "윈도우 2단계 매핑" : "Windows 2-step map", frames: buildWindowsTwoStep(ko) },
  ];
}

export function describe(s: MsyncWindowsState): string {
  return `${s.mode} step=${s.step} vma=${s.vmaAlive} f0=${s.f0Label} f1=${s.f1Label} disk=${s.diskLabel}`;
}
