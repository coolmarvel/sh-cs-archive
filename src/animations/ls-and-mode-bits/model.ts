// 리눅스 파일 권한, 경로 검사, chmod, umask, 특수 비트 공용 시뮬레이션 모형 (OS-004).
// path_resolution(7), open(2), mkdir(2), umask(2), chmod(1), chmod(2), inode(7) 규칙을 따른다.

export type FileKind = "file" | "dir" | "symlink";
export type PermBit = "r" | "w" | "x";
export type PermClass = "owner" | "group" | "other" | "root";

export interface ProcessCred {
  uid: string;
  gid: string;
  groups: readonly string[];
  /** root(UID 0) 또는 CAP_DAC_OVERRIDE / CAP_FOWNER 보유 여부 */
  privileged?: boolean;
}

export interface FsEntry {
  path: string;
  kind: FileKind;
  owner: string;
  group: string;
  /** 12비트 POSIX 모드 (특수 3비트 + rwx 9비트) */
  mode: number;
}

export interface AccessDecision {
  ok: boolean;
  chosenClass: PermClass;
  need: PermBit;
  errno: "EACCES" | null;
}

export interface WalkStep {
  entry: FsEntry;
  decision: AccessDecision | null; // 앞 단계에서 막히면 null (검사 안 함)
}

export const S_ISUID = 0o4000;
export const S_ISGID = 0o2000;
export const S_ISVTX = 0o1000;

const KIND_CHAR: Record<FileKind, string> = {
  file: "-",
  dir: "d",
  symlink: "l",
};

/** 12비트 모드와 파일 종류를 ls -l 앞 10글자로 변환한다 (s/S, t/T 규칙 포함) */
export function formatMode(mode: number, kind: FileKind = "file"): string {
  const m = kind === "symlink" ? 0o777 : mode & 0o7777;
  const bit = (mask: number, ch: string) => ((m & mask) !== 0 ? ch : "-");
  const uX = (m & 0o100) !== 0;
  const gX = (m & 0o010) !== 0;
  const oX = (m & 0o001) !== 0;
  const suid = (m & S_ISUID) !== 0;
  const sgid = (m & S_ISGID) !== 0;
  const sticky = (m & S_ISVTX) !== 0;

  const c3 = suid ? (uX ? "s" : "S") : uX ? "x" : "-";
  const c6 = sgid ? (gX ? "s" : "S") : gX ? "x" : "-";
  const c9 = sticky ? (oX ? "t" : "T") : oX ? "x" : "-";

  return (
    KIND_CHAR[kind] +
    bit(0o400, "r") +
    bit(0o200, "w") +
    c3 +
    bit(0o040, "r") +
    bit(0o020, "w") +
    c6 +
    bit(0o004, "r") +
    bit(0o002, "w") +
    c9
  );
}

export function formatOctal(mode: number, pad = 3): string {
  return (mode & 0o7777).toString(8).padStart(pad, "0");
}

export function decodeNineBits(mode: number): {
  digits: [number, number, number];
  bits: readonly (0 | 1)[];
  triples: [string, string, string];
} {
  const m = mode & 0o777;
  const digits: [number, number, number] = [(m >> 6) & 7, (m >> 3) & 7, m & 7];
  const bits: (0 | 1)[] = [];
  for (let shift = 8; shift >= 0; shift--) {
    bits.push(((m >> shift) & 1) as 0 | 1);
  }
  const str = formatMode(m, "file").slice(1);
  return {
    digits,
    bits,
    triples: [str.slice(0, 3), str.slice(3, 6), str.slice(6, 9)],
  };
}

/**
 * 한 항목에 대한 커널의 단일 부류 권한 검사 (path_resolution(7)).
 * root(CAP_DAC_OVERRIDE) 는 읽기/쓰기 검사를 건너뛰되, 파일 실행은 x 비트 중 하나 이상이 켜져 있어야 한다.
 */
export function checkAccess(proc: ProcessCred, entry: FsEntry, need: PermBit): AccessDecision {
  const m = entry.mode & 0o777;
  if (proc.privileged) {
    if (need === "x" && entry.kind === "file" && (m & 0o111) === 0) {
      return { ok: false, chosenClass: "root", need, errno: "EACCES" };
    }
    return { ok: true, chosenClass: "root", need, errno: null };
  }

  const bitMask = need === "r" ? 4 : need === "w" ? 2 : 1;
  if (proc.uid === entry.owner) {
    const ok = ((m >> 6) & 7 & bitMask) !== 0;
    return { ok, chosenClass: "owner", need, errno: ok ? null : "EACCES" };
  }
  if (proc.gid === entry.group || proc.groups.includes(entry.group)) {
    const ok = ((m >> 3) & 7 & bitMask) !== 0;
    return { ok, chosenClass: "group", need, errno: ok ? null : "EACCES" };
  }
  const ok = (m & 7 & bitMask) !== 0;
  return { ok, chosenClass: "other", need, errno: ok ? null : "EACCES" };
}

/** 경로 길목 디렉터리마다 x 를 검사하고 마지막 항목에서 need 를 검사한다 */
export function walkPath(
  proc: ProcessCred,
  entries: readonly FsEntry[],
  finalNeed: PermBit,
): { ok: boolean; steps: WalkStep[] } {
  const steps: WalkStep[] = [];
  let blocked = false;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (blocked) {
      steps.push({ entry, decision: null });
      continue;
    }
    const need: PermBit = i < entries.length - 1 ? "x" : finalNeed;
    const decision = checkAccess(proc, entry, need);
    steps.push({ entry, decision });
    if (!decision.ok) blocked = true;
  }
  return { ok: !blocked, steps };
}

/** 디렉터리 안 파일 삭제 권한 검사: 디렉터리 w+x 필수, sticky 켜짐 시 소유자/디렉터리 주인/특권만 허용 */
export function canDeleteInDir(
  proc: ProcessCred,
  dir: FsEntry,
  file: FsEntry,
): { ok: boolean; errno: "EACCES" | "EPERM" | null } {
  const canW = checkAccess(proc, dir, "w").ok;
  const canX = checkAccess(proc, dir, "x").ok;
  if (!canW || !canX) return { ok: false, errno: "EACCES" };
  const sticky = (dir.mode & S_ISVTX) !== 0;
  if (sticky && !proc.privileged && proc.uid !== file.owner && proc.uid !== dir.owner) {
    return { ok: false, errno: "EPERM" };
  }
  return { ok: true, errno: null };
}

/** umask 계산: mode & ~umask (open(2), mkdir(2)) 와 흔한 오해인 단순 빼기 비교 */
export function applyUmask(
  requested: number,
  umask: number,
): {
  requested: number;
  umask: number;
  inverted: number;
  result: number;
  wrongSub: number;
  subMatches: boolean;
} {
  const req = requested & 0o777;
  const mask = umask & 0o777;
  const inverted = ~mask & 0o777;
  const result = req & inverted;
  const wrongSub = (req - mask) & 0o777;
  return {
    requested: req,
    umask: mask,
    inverted,
    result,
    wrongSub,
    subMatches: result === wrongSub,
  };
}

/** 기호 모드([ugoa]*[+-=][rwx]*) 적용. 누구를 생략하면 umask 에 켜진 비트는 건드리지 않는다 */
export function applySymbolic(mode: number, clauses: string, umask = 0o022): number {
  let m = mode & 0o7777;
  for (const raw of clauses.split(",")) {
    const match = /^([ugoa]*)([+-=])([rwx]*)$/.exec(raw.trim());
    if (!match) throw new Error(`지원하지 않는 기호 모드: ${raw}`);
    const [, whoStr, op, perms] = match;
    const omittedWho = whoStr === "";
    const targets = omittedWho || whoStr.includes("a") ? ["u", "g", "o"] : [...new Set(whoStr)];
    let bits = 0;
    if (perms.includes("r")) bits |= 4;
    if (perms.includes("w")) bits |= 2;
    if (perms.includes("x")) bits |= 1;

    let classMask = 0;
    let valueMask = 0;
    for (const t of targets) {
      const shift = t === "u" ? 6 : t === "g" ? 3 : 0;
      classMask |= 7 << shift;
      valueMask |= bits << shift;
    }
    if (omittedWho) {
      const allowed = ~umask & 0o777;
      classMask &= allowed;
      valueMask &= allowed;
    }
    if (op === "+") m |= valueMask;
    else if (op === "-") m &= ~valueMask;
    else m = (m & ~classMask) | valueMask;
  }
  return m;
}

/**
 * GNU chmod(1) 숫자 모드 적용:
 * 디렉터리의 setuid/setgid 는 4자리 이하 숫자(예: 755, 1777)로 지워지지 않고,
 * 5자리 숫자(00755), 앞 등호 숫자(=755), 또는 기호 모드(g-s)로 해제된다.
 */
export function applyNumericChmod(currentMode: number, octalStr: string, isDir: boolean): number {
  const val = Number.parseInt(octalStr, 8) & 0o7777;
  if (isDir && octalStr.length <= 4) {
    const preserved = currentMode & (S_ISUID | S_ISGID);
    return val | preserved;
  }
  return val;
}
