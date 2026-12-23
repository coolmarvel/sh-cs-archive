// 경로 해석: 커널이 이름을 한 조각씩 따라가는 법 (레슨 linux-path-resolution).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { VfsModel } from "../mount-and-mount-points/model";

export interface PathResolutionState {
  mode: "walk-cross" | "rel-errors";
  step: number;
  // walk-cross: 4 tokens on top
  tokens: readonly {
    text: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "dark";
  }[];
  curDir: string;
  curFs: string;
  actionText: string;
  // rel-errors fields
  inputStart: string;
  inputPath: string;
  resultMain: string;
  resultSub: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildWalkCross(ko: boolean): Frame<PathResolutionState>[] {
  const vfs = new VfsModel();
  vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
  const usbRes = vfs.resolvePath("/mnt/usb/photos/cat.jpg");
  const procRes = vfs.resolvePath("/proc/self/status");
  if (!usbRes.ok || !procRes.ok) throw new Error("unexpected path failure");

  const emptyRel = { inputStart: "", inputPath: "", resultMain: "", resultSub: "" };

  return [
    {
      state: {
        mode: "walk-cross",
        step: 0,
        tokens: [
          { text: "/", tone: "active" },
          { text: "mnt", tone: "dark" },
          { text: "usb", tone: "dark" },
          { text: "photos", tone: "dark" },
          { text: "cat.jpg", tone: "dark" },
        ],
        curDir: "/",
        curFs: "ext4",
        actionText: ko ? "절대 경로: / 시작" : "abs path: start /",
        ...emptyRel,
        verdict: ko
          ? "/ 로 시작해 루트(ext4)에서 한 조각씩 찾음"
          : "Leading / starts at root (ext4) step by step",
        verdictTone: "active",
      },
      caption: ko
        ? "절대 경로는 / 에서 시작해 조각 이름을 차례로 디렉터리에서 찾는다."
        : "An absolute path starts at / (ext4) and looks up one component name at a time.",
    },
    {
      state: {
        mode: "walk-cross",
        step: 1,
        tokens: [
          { text: "/", tone: "done" },
          { text: "mnt", tone: "done" },
          { text: "usb", tone: "focus" },
          { text: "photos", tone: "dark" },
          { text: "cat.jpg", tone: "dark" },
        ],
        curDir: "/mnt/usb",
        curFs: "ext4 -> vfat",
        actionText: ko ? "마운트 지점 건넘" : "cross mount point",
        ...emptyRel,
        verdict: ko
          ? "/mnt/usb 에서 파일 시스템이 ext4 -> vfat 으로 전환!"
          : "At /mnt/usb, filesystem switches ext4 -> vfat!",
        verdictTone: "focus",
      },
      caption: ko
        ? "/mnt/usb 가 마운트 지점이므로 커널이 vfat(USB) 뿌리로 건너간다."
        : "Because /mnt/usb is a mount point, the kernel crosses into the vfat USB root.",
    },
    {
      state: {
        mode: "walk-cross",
        step: 2,
        tokens: [
          { text: "/", tone: "done" },
          { text: "mnt", tone: "done" },
          { text: "usb", tone: "done" },
          { text: "photos", tone: "done" },
          { text: "cat.jpg", tone: "done" },
        ],
        curDir: usbRes.finalPath,
        curFs: usbRes.fs,
        actionText: ko ? "USB 에서 읽기" : "read from USB",
        ...emptyRel,
        verdict: ko
          ? "같은 경로로 이어져 USB(vfat) 의 cat.jpg 도착"
          : "Reaches cat.jpg on USB (vfat) seamlessly",
        verdictTone: "done",
      },
      caption: ko
        ? "나머지 photos/cat.jpg 는 vfat 안에서 찾아 USB 장치에서 읽는다."
        : "The remaining photos/cat.jpg lookup runs inside vfat on the USB stick.",
    },
    {
      state: {
        mode: "walk-cross",
        step: 3,
        tokens: [
          { text: "/", tone: "done" },
          { text: "proc", tone: "active" },
          { text: "self", tone: "dark" },
          { text: "status", tone: "dark" },
        ],
        curDir: "/proc",
        curFs: "ext4 -> proc",
        actionText: ko ? "proc 마운트 건넘" : "cross into proc",
        ...emptyRel,
        verdict: ko
          ? "/proc/self/status: /proc 에서 procfs 로 전환"
          : "/proc/self/status crosses into procfs at /proc",
        verdictTone: "active",
      },
      caption: ko
        ? "이번에는 /proc/self/status 다. /proc 에서 파일 시스템이 proc 으로 바뀐다."
        : "Now trace /proc/self/status: crossing /proc switches the filesystem to proc.",
    },
    {
      state: {
        mode: "walk-cross",
        step: 4,
        tokens: [
          { text: "proc", tone: "done" },
          { text: "self", tone: "violet" },
          { text: "4242", tone: "violet" },
          { text: "status", tone: "dark" },
        ],
        curDir: "/proc",
        curFs: "proc",
        actionText: "self -> 4242",
        ...emptyRel,
        verdict: ko
          ? "심볼릭 링크 self: 남은 경로 앞에 4242 끼워 넣기"
          : "Symlink self: splices 4242 before status",
        verdictTone: "violet",
      },
      caption: ko
        ? "self 가 심볼릭 링크이므로 대상 4242 를 status 앞에 끼워 넣는다."
        : "Because self is a symlink, its target 4242 is spliced in front of status.",
    },
    {
      state: {
        mode: "walk-cross",
        step: 5,
        tokens: [
          { text: "proc", tone: "done" },
          { text: "4242", tone: "done" },
          { text: "status", tone: "done" },
          { text: "OK", tone: "done" },
        ],
        curDir: procRes.finalPath,
        curFs: procRes.fs,
        actionText: ko ? "PID 4242 상태" : "PID 4242 status",
        ...emptyRel,
        verdict: ko
          ? "최종 해석: /proc/4242/status (링크 1회 따라감)"
          : "Resolved to /proc/4242/status (1 symlink)",
        verdictTone: "done",
      },
      caption: ko
        ? "끼워진 4242 와 status 를 /proc 안에서 찾아 해석을 마친다."
        : "Looking up 4242 then status inside /proc resolves to /proc/4242/status.",
    },
  ];
}

function buildRelErrors(ko: boolean): Frame<PathResolutionState>[] {
  const vfs = new VfsModel();
  vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
  const rel = vfs.resolvePath("../../../etc/hostname", "/home/sh");
  const symDotDot = vfs.resolvePath("/a/link/..");
  const enoent = vfs.resolvePath("/mnt/usb/dog.jpg");
  const enotdir = vfs.resolvePath("/etc/hostname/x");
  const eacces = vfs.resolvePath("/secret/file");
  const eloop = vfs.resolvePath("/loop1");

  const emptyWalk = { tokens: [] as const, curDir: "", curFs: "", actionText: "" };

  return [
    {
      state: {
        mode: "rel-errors",
        step: 0,
        ...emptyWalk,
        inputStart: "cwd: /home/sh",
        inputPath: "../../../etc/hostname",
        resultMain: rel.finalPath,
        resultSub: ko ? "/.. 은 / 유지" : "/.. stays /",
        verdict: ko
          ? "상대 경로는 cwd 시작, .. 세 번에도 /.. 은 / 유지"
          : "Relative from cwd; 3rd .. hits /.. and stays /",
        verdictTone: "done",
      },
      caption: ko
        ? "cwd /home/sh 에서 .. 세 번을 써도 /.. 은 / 에 남아 etc/hostname 을 찾는다."
        : "From cwd /home/sh, three .. steps hit /.. (stays /) and then find etc/hostname.",
    },
    {
      state: {
        mode: "rel-errors",
        step: 1,
        ...emptyWalk,
        inputStart: "link -> /x/y/z",
        inputPath: "/a/link/..",
        resultMain: symDotDot.finalPath,
        resultSub: ko ? "/a 아님! (링크 기준)" : "not /a! (link target)",
        verdict: ko
          ? "심볼릭 링크 뒤 .. 은 /a 가 아니라 /x/y 로 해석!"
          : "/a/link/.. resolves to /x/y, NOT /a!",
        verdictTone: "violet",
      },
      caption: ko
        ? "글자만 지우면 /a 지만 커널은 link 를 먼저 따라가 /x/y 로 간다."
        : "Text normalization guesses /a, but the kernel follows link first and lands at /x/y.",
    },
    {
      state: {
        mode: "rel-errors",
        step: 2,
        ...emptyWalk,
        inputStart: "/mnt/usb (vfat)",
        inputPath: "/mnt/usb/dog.jpg",
        resultMain: `${enoent.error} (2)`,
        resultSub: ko ? "없는 이름 (또는 가려짐)" : "missing (or hidden)",
        verdict: ko
          ? "디렉터리에 이름이 없으면 ENOENT (2) 로 멈춤"
          : "Missing component stops with ENOENT (2)",
        verdictTone: "danger",
      },
      caption: ko
        ? "디렉터리에 찾는 이름이 없거나 마운트에 가려져 있으면 ENOENT(2) 다."
        : "If a name does not exist (or is hidden by a mount), lookup stops with ENOENT (2).",
    },
    {
      state: {
        mode: "rel-errors",
        step: 3,
        ...emptyWalk,
        inputStart: "hostname (file)",
        inputPath: "/etc/hostname/x",
        resultMain: `${enotdir.error} (20)`,
        resultSub: ko ? "파일 뒤에 이름 이어짐" : "name after file",
        verdict: ko
          ? "일반 파일 뒤에 이름이 더 있으면 ENOTDIR (20)"
          : "Continuing past a regular file -> ENOTDIR (20)",
        verdictTone: "danger",
      },
      caption: ko
        ? "중간 조각이 디렉터리가 아니라 일반 파일이면 ENOTDIR(20) 로 멈춘다."
        : "When a non-final component is a regular file instead of a directory, lookup returns ENOTDIR (20).",
    },
    {
      state: {
        mode: "rel-errors",
        step: 4,
        ...emptyWalk,
        inputStart: "/secret (0600)",
        inputPath: "/secret/file",
        resultMain: `${eacces.error} (13)`,
        resultSub: ko ? "디렉터리 x 권한 없음" : "no dir x bit",
        verdict: ko
          ? "지나가는 디렉터리에 검색(x) 권한 없으면 EACCES"
          : "No search (x) bit on directory -> EACCES (13)",
        verdictTone: "danger",
      },
      caption: ko
        ? "중간 디렉터리에 검색(x) 권한이 없으면 EACCES(13) 로 거절된다."
        : "Lacking search (x) permission on a lookup directory stops with EACCES (13).",
    },
    {
      state: {
        mode: "rel-errors",
        step: 5,
        ...emptyWalk,
        inputStart: "loop1 <-> loop2",
        inputPath: "/loop1",
        resultMain: `${eloop.error} (40)`,
        resultSub: ko ? "링크 40회 초과" : ">40 symlink hops",
        verdict: ko
          ? "심볼릭 링크 40회 초과(41번째) -> ELOOP (40)"
          : "More than 40 symlink hops -> ELOOP (40)",
        verdictTone: "danger",
      },
      caption: ko
        ? "리눅스는 심볼릭 링크를 40번까지만 따라가고 41번째에 ELOOP(40) 을 낸다."
        : "Linux follows at most 40 symlinks per lookup and returns ELOOP (40) on the 41st.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<PathResolutionState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "마운트와 /proc/self" : "Mount & /proc/self", frames: buildWalkCross(ko) },
    { label: ko ? "상대 경로와 오류" : "Relative & errors", frames: buildRelErrors(ko) },
  ];
}

export function describe(s: PathResolutionState): string {
  if (s.mode === "walk-cross") {
    return `walk-cross step=${s.step} dir=${s.curDir} fs=${s.curFs} act=${s.actionText}`;
  }
  return `rel-errors step=${s.step} in=${s.inputPath} res=${s.resultMain}`;
}
