// 리눅스 VFS, 마운트 표, 경로 해석 공용 시뮬레이션 모형 (OS-002 묶음 5편 공용).
// path_resolution(7) 과 mount(8) 의 규칙대로 단일 루트 트리, 마운트 가림(shadowing), EBUSY,
// 절대/상대 경로, ..(/.. == /), 마운트 지점 건너기, 심볼릭 링크 확장과 40회 제한(ELOOP),
// ENOENT / ENOTDIR / EACCES 오류를 실제로 계산한다.

export interface MountEntry {
  target: string;
  source: string;
  fstype: string;
  auto: boolean;
}

export type NodeKind = "dir" | "file" | "symlink" | "device";

export interface VfsNode {
  kind: NodeKind;
  fs: string;
  /** symlink 대상 경로 */
  target?: string;
  /** 디렉터리 검색(x) 권한. false 면 경로 통과 시 EACCES */
  searchable?: boolean;
}

export type PathError = "ENOENT" | "ENOTDIR" | "EACCES" | "ELOOP";

export interface ResolveStep {
  component: string;
  dir: string;
  fs: string;
  note: string;
}

export interface ResolveResult {
  ok: boolean;
  finalPath: string;
  fs: string;
  error: PathError | null;
  symlinksFollowed: number;
  steps: ResolveStep[];
}

function normalizeJoin(dir: string, name: string): string {
  if (dir === "/") return `/${name}`;
  return `${dir}/${name}`;
}

function parentOf(path: string): string {
  if (path === "/") return "/";
  const idx = path.lastIndexOf("/");
  return idx <= 0 ? "/" : path.slice(0, idx);
}

export class VfsModel {
  mounts: MountEntry[] = [];
  /** fs 이름 -> (그 파일 시스템의 루트 기준 경로 -> 노드) */
  private trees = new Map<string, Map<string, VfsNode>>();
  /** 현재 어떤 마운트 지점을 사용 중인 프로세스 경로(EBUSY 판정) */
  busyTargets = new Set<string>();

  constructor() {
    this.trees.set("ext4", new Map());
    this.trees.set("proc", new Map());
    this.trees.set("sysfs", new Map());
    this.trees.set("devtmpfs", new Map());
    this.trees.set("tmpfs", new Map());
    this.trees.set("vfat", new Map());

    this.mounts = [
      { target: "/", source: "/dev/sdd", fstype: "ext4", auto: true },
      { target: "/dev", source: "none", fstype: "devtmpfs", auto: true },
      { target: "/proc", source: "proc", fstype: "proc", auto: true },
      { target: "/sys", source: "sysfs", fstype: "sysfs", auto: true },
      { target: "/run", source: "none", fstype: "tmpfs", auto: true },
    ];

    // ext4 기본 트리
    const ext = this.trees.get("ext4")!;
    ext.set("/", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/etc", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/etc/hostname", { kind: "file", fs: "ext4" });
    ext.set("/etc/fstab", { kind: "file", fs: "ext4" });
    ext.set("/home", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/home/sh", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/mnt", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/mnt/usb", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/mnt/usb/old.txt", { kind: "file", fs: "ext4" });
    ext.set("/dev", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/proc", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/sys", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/run", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/a", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/x", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/x/y", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/x/y/z", { kind: "dir", fs: "ext4", searchable: true });
    ext.set("/a/link", { kind: "symlink", fs: "ext4", target: "/x/y/z" });
    ext.set("/secret", { kind: "dir", fs: "ext4", searchable: false });
    ext.set("/secret/file", { kind: "file", fs: "ext4" });
    ext.set("/loop1", { kind: "symlink", fs: "ext4", target: "/loop2" });
    ext.set("/loop2", { kind: "symlink", fs: "ext4", target: "/loop1" });

    // proc 트리
    const proc = this.trees.get("proc")!;
    proc.set("/", { kind: "dir", fs: "proc", searchable: true });
    proc.set("/self", { kind: "symlink", fs: "proc", target: "4242" });
    proc.set("/4242", { kind: "dir", fs: "proc", searchable: true });
    proc.set("/4242/status", { kind: "file", fs: "proc" });

    // sysfs, devtmpfs, tmpfs 트리
    const sys = this.trees.get("sysfs")!;
    sys.set("/", { kind: "dir", fs: "sysfs", searchable: true });
    sys.set("/class", { kind: "dir", fs: "sysfs", searchable: true });
    sys.set("/class/net", { kind: "dir", fs: "sysfs", searchable: true });

    const dev = this.trees.get("devtmpfs")!;
    dev.set("/", { kind: "dir", fs: "devtmpfs", searchable: true });
    dev.set("/null", { kind: "device", fs: "devtmpfs" });
    dev.set("/sdd", { kind: "device", fs: "devtmpfs" });

    const run = this.trees.get("tmpfs")!;
    run.set("/", { kind: "dir", fs: "tmpfs", searchable: true });
    run.set("/app.pid", { kind: "file", fs: "tmpfs" });

    // USB(vfat) 트리 (mount 전에는 트리에 연결되지 않음)
    const usb = this.trees.get("vfat")!;
    usb.set("/", { kind: "dir", fs: "vfat", searchable: true });
    usb.set("/photos", { kind: "dir", fs: "vfat", searchable: true });
    usb.set("/photos/cat.jpg", { kind: "file", fs: "vfat" });
  }

  /** 가장 긴 마운트 지점 접두사를 찾는다 */
  lookupMount(absPath: string): MountEntry {
    let best = this.mounts[0];
    for (const m of this.mounts) {
      if (m.target === "/") continue;
      if (absPath === m.target || absPath.startsWith(`${m.target}/`)) {
        if (m.target.length > best.target.length) best = m;
      }
    }
    return best;
  }

  private nodeAt(absPath: string): { node: VfsNode | undefined; mount: MountEntry } {
    const mount = this.lookupMount(absPath);
    const rel = mount.target === "/" ? absPath : absPath.slice(mount.target.length) || "/";
    const tree = this.trees.get(mount.fstype);
    return { node: tree?.get(rel), mount };
  }

  mount(target: string, source: string, fstype: string, auto = false) {
    if (!this.mounts.some((m) => m.target === target)) {
      this.mounts.push({ target, source, fstype, auto });
    }
  }

  umount(target: string): "OK" | "EBUSY" {
    const busy = [...this.busyTargets].some((p) => p === target || p.startsWith(`${target}/`));
    if (busy) return "EBUSY";
    this.mounts = this.mounts.filter((m) => m.target !== target);
    return "OK";
  }

  /** 마운트 지점 아래에서 지금 보이는 항목 이름 목록 */
  listDir(absDir: string): string[] {
    const mount = this.lookupMount(absDir);
    const tree = this.trees.get(mount.fstype);
    if (!tree) return [];
    const relDir = mount.target === "/" ? absDir : absDir.slice(mount.target.length) || "/";
    const prefix = relDir === "/" ? "/" : `${relDir}/`;
    const names = new Set<string>();
    for (const k of tree.keys()) {
      if (k === relDir || !k.startsWith(prefix)) continue;
      const rest = k.slice(prefix.length);
      if (!rest.includes("/")) names.add(rest);
    }
    return [...names].sort();
  }

  /** 심볼릭 링크 사슬 깊이 테스트를 위해 동적 링크를 등록한다 */
  addSymlinkChain(prefix: string, depth: number) {
    const ext = this.trees.get("ext4")!;
    ext.set(`${prefix}/target`, { kind: "file", fs: "ext4" });
    ext.set(`${prefix}`, { kind: "dir", fs: "ext4", searchable: true });
    ext.set(`${prefix}/s1`, { kind: "symlink", fs: "ext4", target: `${prefix}/target` });
    for (let i = 2; i <= depth; i++) {
      ext.set(`${prefix}/s${i}`, { kind: "symlink", fs: "ext4", target: `${prefix}/s${i - 1}` });
    }
  }

  /** path_resolution(7) 규칙대로 경로를 한 조각씩 해석한다 */
  resolvePath(rawPath: string, cwd = "/", followFinal = true, maxLinks = 40): ResolveResult {
    const steps: ResolveStep[] = [];
    let cur = rawPath.startsWith("/") ? "/" : cwd;
    const queue = rawPath.split("/").filter(Boolean);
    let symlinksFollowed = 0;

    steps.push({
      component: rawPath.startsWith("/") ? "/" : cwd,
      dir: cur,
      fs: this.lookupMount(cur).fstype,
      note: rawPath.startsWith("/") ? "start root" : "start cwd",
    });

    while (queue.length > 0) {
      const comp = queue.shift()!;
      const isLast = queue.length === 0;
      const curInfo = this.nodeAt(cur);
      if (!curInfo.node || curInfo.node.kind !== "dir") {
        return {
          ok: false,
          finalPath: cur,
          fs: curInfo.mount.fstype,
          error: "ENOTDIR",
          symlinksFollowed,
          steps,
        };
      }
      if (curInfo.node.searchable === false) {
        steps.push({ component: comp, dir: cur, fs: curInfo.mount.fstype, note: "EACCES" });
        return {
          ok: false,
          finalPath: cur,
          fs: curInfo.mount.fstype,
          error: "EACCES",
          symlinksFollowed,
          steps,
        };
      }

      if (comp === ".") {
        steps.push({ component: ".", dir: cur, fs: curInfo.mount.fstype, note: "stay" });
        continue;
      }
      if (comp === "..") {
        cur = parentOf(cur);
        steps.push({ component: "..", dir: cur, fs: this.lookupMount(cur).fstype, note: "parent" });
        continue;
      }

      const next = normalizeJoin(cur, comp);
      const nextInfo = this.nodeAt(next);
      if (!nextInfo.node) {
        steps.push({ component: comp, dir: next, fs: nextInfo.mount.fstype, note: "ENOENT" });
        return {
          ok: false,
          finalPath: next,
          fs: nextInfo.mount.fstype,
          error: "ENOENT",
          symlinksFollowed,
          steps,
        };
      }

      if (nextInfo.node.kind === "symlink" && (!isLast || followFinal)) {
        symlinksFollowed++;
        if (symlinksFollowed > maxLinks) {
          steps.push({ component: comp, dir: next, fs: nextInfo.mount.fstype, note: "ELOOP" });
          return {
            ok: false,
            finalPath: next,
            fs: nextInfo.mount.fstype,
            error: "ELOOP",
            symlinksFollowed,
            steps,
          };
        }
        const target = nextInfo.node.target!;
        const targetParts = target.split("/").filter(Boolean);
        if (target.startsWith("/")) {
          cur = "/";
        }
        queue.unshift(...targetParts);
        steps.push({
          component: comp,
          dir: cur,
          fs: this.lookupMount(cur).fstype,
          note: `symlink -> ${target}`,
        });
        continue;
      }

      if (!isLast && nextInfo.node.kind !== "dir") {
        steps.push({ component: comp, dir: next, fs: nextInfo.mount.fstype, note: "ENOTDIR" });
        return {
          ok: false,
          finalPath: next,
          fs: nextInfo.mount.fstype,
          error: "ENOTDIR",
          symlinksFollowed,
          steps,
        };
      }

      cur = next;
      steps.push({
        component: comp,
        dir: cur,
        fs: nextInfo.mount.fstype,
        note:
          nextInfo.mount.target === cur ? `cross -> ${nextInfo.mount.fstype}` : nextInfo.node.kind,
      });
    }

    return {
      ok: true,
      finalPath: cur,
      fs: this.lookupMount(cur).fstype,
      error: null,
      symlinksFollowed,
      steps,
    };
  }
}
