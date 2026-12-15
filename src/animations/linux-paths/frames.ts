// 리눅스 경로 해석과 마운트 장면의 프레임 생성기.
// 작은 예시 시스템(디렉터리 나무 + 마운트 표)을 메모리에 두고, path_resolution(7) 의 절차대로
// 경로를 이름 하나씩 실제로 따라가며 단계마다 스냅샷을 push 한다.
// 자바로 치면 마운트 표는 Map<경로, 파일 시스템> 이고, 해석기는 경로 조각마다 그 Map 을 확인하는 반복문이다.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

type Localized = Record<Locale, string>;

/** 예시 시스템의 파일 시스템들 */
export type FsId = "root" | "dev" | "proc" | "sys" | "usb";

export interface FsMount {
  fs: FsId;
  /** 붙은 위치(마운트 지점) */
  target: string;
  /** 장치나 이름 */
  source: string;
  /** 파일 시스템 종류 */
  type: string;
}

export const MOUNTS: Record<FsId, FsMount> = {
  root: { fs: "root", target: "/", source: "/dev/sda2", type: "ext4" },
  dev: { fs: "dev", target: "/dev", source: "devtmpfs", type: "devtmpfs" },
  proc: { fs: "proc", target: "/proc", source: "proc", type: "proc" },
  sys: { fs: "sys", target: "/sys", source: "sysfs", type: "sysfs" },
  usb: { fs: "usb", target: "/mnt/usb", source: "/dev/sdb1", type: "vfat" },
};

const FS_NOTE: Record<FsId, Localized> = {
  root: { ko: "디스크 파티션", en: "a disk partition" },
  dev: {
    ko: "커널이 장치 파일을 만들어 두는 메모리 파일 시스템",
    en: "an in-memory filesystem where the kernel keeps device files",
  },
  proc: {
    ko: "디스크가 아니라 커널이 프로세스와 시스템 정보를 그때그때 만들어 보여 주는 가상 파일 시스템",
    en: "not a disk but a virtual filesystem where the kernel generates process and system information on demand",
  },
  sys: {
    ko: "커널의 장치, 드라이버 정보를 보여 주는 가상 파일 시스템",
    en: "a virtual filesystem exposing the kernel's devices and drivers",
  },
  usb: { ko: "USB 메모리의 파티션", en: "a partition on the USB stick" },
};

/** 장면 오른쪽 칸에 쓰는 짧은 설명 (한 줄에 들어가게) */
export const FS_SHORT: Record<FsId, Localized> = {
  root: { ko: "디스크 파티션", en: "a disk partition" },
  dev: { ko: "커널이 관리하는 장치 파일 (메모리)", en: "device files kept by the kernel (memory)" },
  proc: { ko: "읽을 때 커널이 만드는 가상 파일", en: "virtual files the kernel writes on read" },
  sys: { ko: "커널의 장치, 드라이버 정보 (가상)", en: "kernel devices and drivers (virtual)" },
  usb: { ko: "USB 메모리의 파티션", en: "a partition on the USB stick" },
};

export type EntryKind = "dir" | "file" | "link" | "device";

/** 무대에 그릴 나무의 한 줄 */
export interface FsRow {
  path: string;
  name: string;
  depth: number;
  /** 이 항목이 들어 있는 파일 시스템 (마운트 지점은 붙은 쪽 파일 시스템) */
  fs: FsId;
  kind: EntryKind;
  /** 심볼릭 링크가 가리키는 곳 (링크가 있는 디렉터리 기준 상대 경로) */
  target?: string;
  /** 마운트에 가려 지금은 보이지 않는 항목 */
  hidden?: boolean;
}

export interface FsState {
  rows: FsRow[];
  /** 지금 보고 있는 항목 */
  current: string | null;
  /** 이미 지나온 항목 */
  visited: string[];
  /** 지금 붙어 있는 파일 시스템 (마운트 표 순서) */
  mounts: FsId[];
  /** 지금 항목이 들어 있는 파일 시스템 */
  activeFs: FsId | null;
  /** 지금 찾는 곳(현재 탐색 디렉터리) */
  lookup: string | null;
  /** 아직 따라가지 않은 경로 */
  remaining: string | null;
  /** 오류로 끝났으면 오류 이름 */
  error: string | null;
  /** 경로 조각 사슬: 시작점("/" 또는 "cwd /home/sh"), 처리한 조각, 지금 조각, 남은 조각 */
  chain: {
    start: string;
    done: string[];
    /** 지금 보는 조각. 시작 단계에서는 null (시작점이 지금 조각) */
    name: string | null;
    queue: string[];
  } | null;
  /** 마운트 장면에서 이번 단계에 친 명령 (없으면 null) */
  command: string | null;
}

/** 지금 읽는 프로세스의 PID (예시 값) */
export const SELF_PID = 4242;

const FILE_NOTE: Record<string, Localized> = {
  "/etc/hostname": {
    ko: "이 컴퓨터의 이름이 적힌 설정 파일",
    en: "the configuration file holding this computer's name",
  },
  "/proc/4242/status": {
    ko: "읽는 순간 커널이 프로세스 4242 의 상태(Name, State, Pid ...)를 글자로 만들어 준다",
    en: "the moment it is read, the kernel writes out process 4242's state (Name, State, Pid ...) as text",
  },
  "/mnt/usb/photos/cat.jpg": {
    ko: "내용은 vfat 드라이버가 USB 장치 /dev/sdb1 에서 읽는다",
    en: "its bytes are read from the USB device /dev/sdb1 by the vfat driver",
  },
};

const LINK_NOTE: Record<string, Localized> = {
  "/proc/self": {
    ko: `지금 경로를 읽는 프로세스 자신(PID ${SELF_PID})`,
    en: `the process reading the path right now (PID ${SELF_PID})`,
  },
};

export interface TreeOptions {
  /** USB 를 꽂아 /dev/sdb1 이 생겼는가 */
  plugged: boolean;
  /** /dev/sdb1 을 /mnt/usb 에 붙였는가 */
  mounted: boolean;
  /** 마운트에 가려진 항목도 흐리게 보여 줄까 */
  showHidden: boolean;
}

/** 예시 시스템의 디렉터리 나무 (위에서 아래로 그릴 순서) */
export function exampleTree(opts: TreeOptions): FsRow[] {
  const rows: FsRow[] = [
    { path: "/", name: "/", depth: 0, fs: "root", kind: "dir" },
    { path: "/dev", name: "dev/", depth: 1, fs: "dev", kind: "dir" },
  ];
  if (opts.plugged)
    rows.push({ path: "/dev/sdb1", name: "sdb1", depth: 2, fs: "dev", kind: "device" });
  rows.push(
    { path: "/etc", name: "etc/", depth: 1, fs: "root", kind: "dir" },
    { path: "/etc/hostname", name: "hostname", depth: 2, fs: "root", kind: "file" },
    { path: "/home", name: "home/", depth: 1, fs: "root", kind: "dir" },
    { path: "/home/sh", name: "sh/", depth: 2, fs: "root", kind: "dir" },
    { path: "/mnt", name: "mnt/", depth: 1, fs: "root", kind: "dir" },
    { path: "/mnt/usb", name: "usb/", depth: 2, fs: opts.mounted ? "usb" : "root", kind: "dir" },
  );
  const old: FsRow = {
    path: "/mnt/usb/old.txt",
    name: "old.txt",
    depth: 3,
    fs: "root",
    kind: "file",
  };
  if (opts.mounted) {
    if (opts.showHidden) rows.push({ ...old, hidden: true });
    rows.push(
      { path: "/mnt/usb/photos", name: "photos/", depth: 3, fs: "usb", kind: "dir" },
      { path: "/mnt/usb/photos/cat.jpg", name: "cat.jpg", depth: 4, fs: "usb", kind: "file" },
    );
  } else {
    rows.push(old);
  }
  rows.push(
    { path: "/proc", name: "proc/", depth: 1, fs: "proc", kind: "dir" },
    {
      path: "/proc/self",
      name: "self",
      depth: 2,
      fs: "proc",
      kind: "link",
      target: String(SELF_PID),
    },
    { path: `/proc/${SELF_PID}`, name: `${SELF_PID}/`, depth: 2, fs: "proc", kind: "dir" },
    { path: `/proc/${SELF_PID}/status`, name: "status", depth: 3, fs: "proc", kind: "file" },
    { path: "/sys", name: "sys/", depth: 1, fs: "sys", kind: "dir" },
  );
  return rows;
}

function mountsFor(opts: TreeOptions): FsId[] {
  return opts.mounted ? ["root", "dev", "proc", "sys", "usb"] : ["root", "dev", "proc", "sys"];
}

function join(dir: string, name: string): string {
  return dir === "/" ? `/${name}` : `${dir}/${name}`;
}

function parent(path: string): string {
  if (path === "/") return "/";
  const i = path.lastIndexOf("/");
  return i <= 0 ? "/" : path.slice(0, i);
}

export type ResolveId = "usb" | "proc" | "relative" | "missing";

export interface ResolveScenario {
  id: ResolveId;
  path: string;
  /** 현재 작업 디렉터리 (상대 경로일 때) */
  cwd: string;
}

export const RESOLVE_SCENARIOS: readonly ResolveScenario[] = [
  { id: "usb", path: "/mnt/usb/photos/cat.jpg", cwd: "/home/sh" },
  { id: "proc", path: "/proc/self/status", cwd: "/home/sh" },
  { id: "relative", path: "../../etc/hostname", cwd: "/home/sh" },
  { id: "missing", path: "/mnt/usb/dog.jpg", cwd: "/home/sh" },
];

/** 경로 해석 프레임. path_resolution(7) 의 1~3단계를 이름 하나씩 따라간다 */
export function resolveFrames(scenario: ResolveScenario, locale: Locale = "ko"): Frame<FsState>[] {
  const opts: TreeOptions = { plugged: true, mounted: true, showHidden: false };
  const rows = exampleTree(opts);
  const byPath = new Map(rows.map((r) => [r.path, r]));
  const mounts = mountsFor(opts);
  const mountAt = new Map(mounts.map((id) => [MOUNTS[id].target, MOUNTS[id]]));
  const ko = locale === "ko";
  const frames: Frame<FsState>[] = [];
  const visited: string[] = [];

  const absolute = scenario.path.startsWith("/");
  // 처리할 조각 목록. 링크를 만나면 링크 내용의 조각을 앞에 끼워 넣는다
  const queue = scenario.path.split("/").filter((c) => c.length > 0);
  let dir = absolute ? "/" : scenario.cwd;

  const start = absolute ? "/" : `cwd ${scenario.cwd}`;
  const done: string[] = [];
  let name: string | null = null;

  const push = (current: string, caption: string, error: string | null = null) => {
    const row = byPath.get(current);
    frames.push({
      state: {
        rows,
        current,
        visited: [...visited],
        mounts,
        activeFs: row ? row.fs : null,
        lookup: dir,
        remaining: queue.length > 0 ? queue.join("/") : null,
        error,
        chain: { start, done: [...done], name, queue: [...queue] },
        command: null,
      },
      caption,
    });
    if (!visited.includes(current)) visited.push(current);
    if (name !== null) done.push(name);
  };

  const rootFs = MOUNTS[byPath.get("/")!.fs];
  push(
    dir,
    absolute
      ? ko
        ? `절대 경로라 프로세스의 뿌리 / 에서 시작한다. / 는 ${rootFs.source} 의 ${rootFs.type} 파일 시스템(${FS_NOTE.root.ko})이다`
        : `An absolute path, so the walk starts at the process's root /. Here / is the ${rootFs.type} filesystem on ${rootFs.source} (${FS_NOTE.root.en})`
      : ko
        ? `/ 로 시작하지 않으니 상대 경로다. 현재 작업 디렉터리 ${scenario.cwd} 에서 시작한다`
        : `It does not start with /, so it is a relative path. The walk starts at the current working directory ${scenario.cwd}`,
  );

  while (queue.length > 0) {
    name = queue.shift()!;
    const final = queue.length === 0;
    if (name === ".") {
      done.push(name);
      continue;
    }
    if (name === "..") {
      const from = dir;
      dir = parent(dir);
      push(
        dir,
        from === "/"
          ? ko
            ? `..: / 의 부모는 / 자신이다. 뿌리 위로는 올라갈 수 없다`
            : `..: the parent of / is / itself. You cannot walk above the root`
          : ko
            ? `..: 부모 디렉터리. 찾는 곳 ${from} -> ${dir}`
            : `..: the parent directory. Lookup moves ${from} -> ${dir}`,
      );
      continue;
    }

    const path = join(dir, name);
    const row = byPath.get(path);
    if (!row) {
      push(
        dir,
        ko
          ? `${name}: ${dir} 안에 없다. 오류 ENOENT (No such file or directory)`
          : `${name}: not found in ${dir}. Error ENOENT (No such file or directory)`,
        "ENOENT",
      );
      return frames;
    }

    if (row.kind === "link") {
      // 링크 내용은 링크가 있는 디렉터리(dir) 기준으로 해석한다. 내용의 조각을 남은 경로 앞에 끼운다
      const target = row.target!;
      if (target.startsWith("/")) dir = "/";
      queue.unshift(...target.split("/").filter((c) => c.length > 0));
      const note = LINK_NOTE[path];
      push(
        path,
        ko
          ? `${name}: 심볼릭 링크, 가리키는 곳 ${target}.${note ? ` ${note.ko}.` : ""} 링크 내용을 ${dir} 기준으로 이어서 찾는다`
          : `${name}: a symbolic link pointing to ${target}.${note ? ` It means ${note.en}.` : ""} The lookup continues with the link's content, relative to ${dir}`,
      );
      continue;
    }

    if (row.kind === "dir") {
      dir = path;
      const mount = mountAt.get(path);
      if (mount && path !== "/") {
        push(
          path,
          ko
            ? `${name}: 마운트 지점. ${path} 는 이제 ${mount.source} 의 ${mount.type} 파일 시스템 뿌리를 가리킨다. ${FS_NOTE[mount.fs].ko}`
            : `${name}: a mount point. ${path} now refers to the root of the ${mount.type} filesystem on ${mount.source}: ${FS_NOTE[mount.fs].en}`,
        );
      } else {
        push(
          path,
          final
            ? ko
              ? `${name}: 마지막 이름, 디렉터리. 찾았다 ${path}`
              : `${name}: the last name, a directory. Found ${path}`
            : ko
              ? `${name}: ${parent(path)} 안의 디렉터리. 찾는 곳을 ${path} 로 옮긴다`
              : `${name}: a directory inside ${parent(path)}. The lookup moves to ${path}`,
        );
      }
      continue;
    }

    // 파일이나 장치
    if (!final) {
      push(
        path,
        ko
          ? `${name}: 디렉터리가 아닌데 뒤에 이름이 더 있다. 오류 ENOTDIR (Not a directory)`
          : `${name}: not a directory, but more names follow. Error ENOTDIR (Not a directory)`,
        "ENOTDIR",
      );
      return frames;
    }
    const note = FILE_NOTE[path];
    push(
      path,
      ko
        ? `${name}: 마지막 이름, 파일. 찾았다 ${path}.${note ? ` ${note.ko}` : ""}`
        : `${name}: the last name, a file. Found ${path}.${note ? ` ${note.en[0].toUpperCase()}${note.en.slice(1)}` : ""}`,
    );
  }
  return frames;
}

/** 마운트와 해제 프레임: USB 꽂기 -> mount -> ls -> umount */
export function mountFrames(locale: Locale = "ko"): Frame<FsState>[] {
  const frames: Frame<FsState>[] = [];
  const step = (opts: TreeOptions, current: string, command: string | null, caption: Localized) => {
    const rows = exampleTree(opts);
    const row = rows.find((r) => r.path === current);
    frames.push({
      state: {
        rows,
        current,
        visited: [],
        mounts: mountsFor(opts),
        activeFs: row ? row.fs : null,
        lookup: null,
        remaining: null,
        error: null,
        chain: null,
        command,
      },
      caption: caption[locale],
    });
  };
  const before: TreeOptions = { plugged: false, mounted: false, showHidden: true };
  const plugged: TreeOptions = { plugged: true, mounted: false, showHidden: true };
  const mounted: TreeOptions = { plugged: true, mounted: true, showHidden: true };

  step(before, "/mnt/usb", "ls /mnt/usb", {
    ko: "USB 를 꽂기 전. ls /mnt/usb 로 보면 /mnt/usb 는 / 파일 시스템(ext4)의 평범한 디렉터리이고 안에 old.txt 가 있다",
    en: "Before the USB stick goes in. ls /mnt/usb shows an ordinary directory on the / filesystem (ext4) holding old.txt",
  });
  step(plugged, "/dev/sdb1", "lsblk", {
    ko: "USB 를 꽂으면 커널이 장치를 알아보고 /dev 에 장치 파일 sdb1 을 만든다(lsblk 에 보인다). 아직 디렉터리 나무에 붙지는 않았다",
    en: "When the stick is plugged in, the kernel detects it and creates the device file sdb1 in /dev (lsblk lists it). It is not attached to the tree yet",
  });
  step(mounted, "/mnt/usb", "mount /dev/sdb1 /mnt/usb", {
    ko: "mount /dev/sdb1 /mnt/usb: 마운트 표에 한 줄이 생기고, /mnt/usb 는 이제 USB 파일 시스템(vfat)의 뿌리를 가리킨다. old.txt 는 지워지지 않고 가려졌다",
    en: "mount /dev/sdb1 /mnt/usb: a row is added to the mount table and /mnt/usb now refers to the root of the USB filesystem (vfat). old.txt is not deleted, only hidden",
  });
  step(mounted, "/mnt/usb/photos", "ls /mnt/usb", {
    ko: "ls /mnt/usb: USB 안의 photos 가 보인다. 이 아래 파일을 읽고 쓰면 실제로는 USB 장치에서 일어난다",
    en: "ls /mnt/usb: photos from the stick appears. Reading or writing below here really happens on the USB device",
  });
  step(plugged, "/mnt/usb/old.txt", "umount /mnt/usb", {
    ko: "umount /mnt/usb: 마운트 표에서 줄이 빠지고 USB 가 나무에서 떨어진다. 가려졌던 old.txt 가 다시 보인다",
    en: "umount /mnt/usb: the row leaves the mount table and the stick is detached from the tree. The hidden old.txt is visible again",
  });
  return frames;
}
