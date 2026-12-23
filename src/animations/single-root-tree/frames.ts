// 나무 하나: 왜 리눅스에는 C: 드라이브가 없나 (레슨 single-root-tree).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { VfsModel } from "../mount-and-mount-points/model";

export interface SingleRootState {
  mode: "one-tree" | "same-open";
  step: number;
  // one-tree fields
  topLeft: string;
  topLeftSub: string;
  topLeftTone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  topRight: string;
  topRightSub: string;
  topRightTone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  b0: string;
  b0Sub: string;
  b0Tone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  b1: string;
  b1Sub: string;
  b1Tone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  b2: string;
  b2Sub: string;
  b2Tone: "idle" | "active" | "done" | "focus" | "violet" | "dark" | "ghost";
  activeTarget: -1 | 0 | 1 | 2;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "violet";
}

function buildOneTree(ko: boolean): Frame<SingleRootState>[] {
  const vfs = new VfsModel();
  vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
  const rootFs = vfs.lookupMount("/etc/hostname").fstype;
  const usbFs = vfs.lookupMount("/mnt/usb/photos/cat.jpg").fstype;
  const procFs = vfs.lookupMount("/proc/self/status").fstype;

  return [
    {
      state: {
        mode: "one-tree",
        step: 0,
        topLeft: "C:\\ (Win)",
        topLeftSub: ko ? "디스크 0 뿌리" : "Disk 0 root",
        topLeftTone: "focus",
        topRight: "D:\\ (Win)",
        topRightSub: ko ? "USB 별도 뿌리" : "USB own root",
        topRightTone: "focus",
        b0: "Disk 0",
        b0Sub: "NTFS",
        b0Tone: "dark",
        b1: "USB",
        b1Sub: "FAT32",
        b1Tone: "dark",
        b2: ko ? "별도 트리" : "2 trees",
        b2Sub: ko ? "문자=장치" : "letter=disk",
        b2Tone: "ghost",
        activeTarget: -1,
        verdict: ko
          ? "윈도우는 드라이브마다 뿌리가 따로 있음"
          : "Windows gives each drive its own root",
        verdictTone: "focus",
      },
      caption: ko
        ? "윈도우는 디스크와 파티션마다 C:\\, D:\\ 처럼 뿌리가 따로 있다."
        : "Windows assigns a separate root (C:\\, D:\\) to each disk or partition.",
    },
    {
      state: {
        mode: "one-tree",
        step: 1,
        topLeft: "/ (Linux)",
        topLeftSub: ko ? "나무 뿌리 하나" : "single root",
        topLeftTone: "active",
        topRight: "/etc, /home",
        topRightSub: `fs: ${rootFs}`,
        topRightTone: "active",
        b0: "/dev/sdd",
        b0Sub: rootFs,
        b0Tone: "active",
        b1: "/dev/sdb1",
        b1Sub: ko ? "미연결" : "unmounted",
        b1Tone: "ghost",
        b2: "proc",
        b2Sub: ko ? "커널 가상" : "virtual",
        b2Tone: "dark",
        activeTarget: 0,
        verdict: ko
          ? "리눅스는 / 뿌리 하나에 디스크를 붙임"
          : "Linux attaches disks under one / root",
        verdictTone: "active",
      },
      caption: ko
        ? "리눅스는 전체가 나무 하나이고 뿌리 / 에 주 디스크(ext4)가 붙는다."
        : "Linux has a single directory tree whose root / is backed by the main disk (ext4).",
    },
    {
      state: {
        mode: "one-tree",
        step: 2,
        topLeft: "/ (Linux)",
        topLeftSub: ko ? "같은 나무 안" : "same tree",
        topLeftTone: "dark",
        topRight: "/mnt/usb",
        topRightSub: `fs: ${usbFs}`,
        topRightTone: "done",
        b0: "/dev/sdd",
        b0Sub: rootFs,
        b0Tone: "dark",
        b1: "/dev/sdb1",
        b1Sub: `${usbFs} (USB)`,
        b1Tone: "done",
        b2: "proc",
        b2Sub: ko ? "커널 가상" : "virtual",
        b2Tone: "dark",
        activeTarget: 1,
        verdict: ko
          ? "USB 도 드라이브 문자 없이 /mnt/usb 에 마운트"
          : "USB mounts at /mnt/usb with no D: drive",
        verdictTone: "done",
      },
      caption: ko
        ? "USB 를 꽂아도 D: 가 아니라 나무 안 /mnt/usb 가지에 마운트한다."
        : "A USB stick attaches to /mnt/usb inside the same tree instead of getting D:.",
    },
    {
      state: {
        mode: "one-tree",
        step: 3,
        topLeft: "/ (Linux)",
        topLeftSub: ko ? "마운트 표 조회" : "mount table",
        topLeftTone: "violet",
        topRight: "/proc",
        topRightSub: `fs: ${procFs}`,
        topRightTone: "violet",
        b0: "/dev/sdd",
        b0Sub: rootFs,
        b0Tone: "active",
        b1: "/dev/sdb1",
        b1Sub: usbFs,
        b1Tone: "done",
        b2: "proc",
        b2Sub: ko ? "커널 메모리" : "kernel RAM",
        b2Tone: "violet",
        activeTarget: 2,
        verdict: ko
          ? "어느 저장소인지는 경로 앞글자가 아니라 마운트 표가 결정"
          : "The mount table, not a drive letter, picks storage",
        verdictTone: "violet",
      },
      caption: ko
        ? "디스크도 가상 파일 시스템도 모두 마운트 표가 나무의 가지에 잇는다."
        : "Both disks and virtual filesystems plug into branches via the mount table.",
    },
  ];
}

function buildSameOpen(ko: boolean): Frame<SingleRootState>[] {
  const vfs = new VfsModel();
  const fsEtc = vfs.lookupMount("/etc/hostname").fstype;
  const fsProc = vfs.lookupMount("/proc/self/status").fstype;
  const fsRun = vfs.lookupMount("/run/app.pid").fstype;

  return [
    {
      state: {
        mode: "same-open",
        step: 0,
        topLeft: "open()",
        topLeftSub: "/etc/hostname",
        topLeftTone: "active",
        topRight: "VFS",
        topRightSub: `/ -> ${fsEtc}`,
        topRightTone: "active",
        b0: `${fsEtc}`,
        b0Sub: ko ? "디스크 읽기" : "disk read",
        b0Tone: "active",
        b1: fsProc,
        b1Sub: ko ? "커널 생성" : "kernel gen",
        b1Tone: "dark",
        b2: fsRun,
        b2Sub: ko ? "RAM 저장" : "RAM store",
        b2Tone: "dark",
        activeTarget: 0,
        verdict: ko
          ? "/etc/hostname -> 마운트 표 / 매칭 -> ext4"
          : "/etc/hostname -> matches / -> ext4",
        verdictTone: "active",
      },
      caption: ko
        ? 'open("/etc/hostname") 은 VFS 가 / 마운트(ext4)로 넘겨 디스크에서 읽는다.'
        : 'open("/etc/hostname") matches / in the mount table and dispatches to ext4 on disk.',
    },
    {
      state: {
        mode: "same-open",
        step: 1,
        topLeft: "open()",
        topLeftSub: "/proc/self/status",
        topLeftTone: "violet",
        topRight: "VFS",
        topRightSub: `/proc -> ${fsProc}`,
        topRightTone: "violet",
        b0: fsEtc,
        b0Sub: ko ? "디스크" : "disk",
        b0Tone: "dark",
        b1: fsProc,
        b1Sub: ko ? "즉석 생성" : "generated",
        b1Tone: "violet",
        b2: fsRun,
        b2Sub: ko ? "RAM" : "RAM",
        b2Tone: "dark",
        activeTarget: 1,
        verdict: ko
          ? "/proc/self/status -> /proc 매칭 -> 커널 생성"
          : "/proc/self/status -> matches /proc -> kernel",
        verdictTone: "violet",
      },
      caption: ko
        ? "같은 open() 이지만 /proc 은 커널이 읽는 순간 정보를 만든다."
        : "The exact same open() on /proc invokes the proc driver to generate text in kernel RAM.",
    },
    {
      state: {
        mode: "same-open",
        step: 2,
        topLeft: "open()",
        topLeftSub: "/run/app.pid",
        topLeftTone: "focus",
        topRight: "VFS",
        topRightSub: `/run -> ${fsRun}`,
        topRightTone: "focus",
        b0: fsEtc,
        b0Sub: ko ? "디스크" : "disk",
        b0Tone: "dark",
        b1: fsProc,
        b1Sub: ko ? "커널" : "kernel",
        b1Tone: "dark",
        b2: fsRun,
        b2Sub: ko ? "RAM 읽기" : "RAM read",
        b2Tone: "focus",
        activeTarget: 2,
        verdict: ko
          ? "/run/app.pid -> /run 매칭 -> tmpfs(RAM)"
          : "/run/app.pid -> matches /run -> tmpfs (RAM)",
        verdictTone: "focus",
      },
      caption: ko
        ? "/run/app.pid 는 /run 에 붙은 tmpfs 로 넘어가 메모리에서 읽는다."
        : "/run/app.pid matches the /run mount and reads directly from tmpfs in RAM.",
    },
    {
      state: {
        mode: "same-open",
        step: 3,
        topLeft: "open / read",
        topLeftSub: ko ? "공통 호출" : "one syscall",
        topLeftTone: "done",
        topRight: "VFS",
        topRightSub: ko ? "드라이버 분기" : "dispatches",
        topRightTone: "done",
        b0: fsEtc,
        b0Sub: ko ? "디스크" : "disk",
        b0Tone: "done",
        b1: fsProc,
        b1Sub: ko ? "커널 가상" : "virtual",
        b1Tone: "done",
        b2: fsRun,
        b2Sub: ko ? "메모리" : "memory",
        b2Tone: "done",
        activeTarget: -1,
        verdict: ko
          ? "호출은 하나, 파일 시스템 드라이버만 다름"
          : "One syscall API, different FS drivers underneath",
        verdictTone: "done",
      },
      caption: ko
        ? "프로그램은 저장소 종류를 몰라도 같은 open, read 로 모두 다룬다."
        : "Programs use the same open and read calls while VFS switches filesystem drivers behind the scenes.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<SingleRootState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "드라이브 대 나무 하나" : "Drives vs one tree", frames: buildOneTree(ko) },
    { label: ko ? "같은 open, 다른 FS" : "Same open, varied FS", frames: buildSameOpen(ko) },
  ];
}

export function describe(s: SingleRootState): string {
  return `${s.mode} step=${s.step} L=${s.topLeft}/${s.topLeftSub} R=${s.topRight}/${s.topRightSub} active=${s.activeTarget}`;
}
