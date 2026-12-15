// 윈도우 경로 정규화(GetFullPathName)와 볼륨 찾기를 단계로 만든다.
// 근거: .NET 문서 "File path formats on Windows systems"의 정규화 5단계(종류 판별, 현재 디렉터리 적용,
// 구분자 정리, . 과 .. 처리, 끝 글자 자르기)와 Win32 "Naming Files, Paths, and Namespaces"(C: 는
// \Device\HarddiskVolumeN 을 가리키는 심볼릭 링크), "Mounted Folders"(C:\Mnt\DDrive 예).
// 문자열 변환을 실제로 돌리며 단계마다 바뀐 글자 범위를 기록한다(자바로 치면 단계마다 결과와 diff 를 남기는 파이프라인).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type PathKind = "relative" | "drive" | "rooted" | "dos" | "unc" | "device";
export type WinScenarioId = "relative" | "drive" | "rooted" | "unc" | "device" | "mounted";
export type VolumeId = "c" | "d" | "mnt" | "unc";
export type CwdRow = "process" | "C" | "D";
export type StepMark = "done" | "same" | "skipped";

/** [start, end) 글자 범위 */
export interface Range {
  start: number;
  end: number;
}

export interface WinState {
  /** 0 입력, 1 종류 판별, 2 현재 디렉터리, 3 구분자, 4 . 과 .., 5 끝 글자, 6 볼륨 찾기 */
  stage: number;
  /** 이 단계 전의 문자열. 입력과 종류 판별 단계는 null (한 줄만 보인다) */
  before: string | null;
  path: string;
  /** path 안에서 이 단계가 붙이거나 바꾼 글자 */
  inserted: Range[];
  /** before 안에서 이 단계가 지운 글자 */
  removed: Range[];
  /** 종류를 정한 앞부분 (종류 판별 단계에서만) */
  decided: Range | null;
  kind: PathKind | null;
  /** 단계별 결과 한 줄 (index = stage). 아직 안 한 단계는 null */
  notes: (string | null)[];
  marks: (StepMark | null)[];
  cwdRow: CwdRow | null;
  volumeRow: VolumeId | null;
}

/** 예시 시스템: 프로세스 현재 디렉터리와 드라이브별 마지막 현재 디렉터리 */
export const PROCESS_CWD = "C:\\Users\\sh";
export const DRIVE_CWD: Record<string, string> = { C: "C:\\Users\\sh", D: "D:\\data" };

export interface CwdEnv {
  cwd: string;
  drives: Record<string, string>;
}
const EXAMPLE_ENV: CwdEnv = { cwd: PROCESS_CWD, drives: DRIVE_CWD };

export interface Volume {
  id: VolumeId;
  name: string;
  device: Record<Locale, string>;
}

/** 드라이브 문자(와 탑재된 폴더, UNC 공유)가 가리키는 곳. 장치 번호는 설명용 예 */
export const VOLUMES: Volume[] = [
  { id: "c", name: "C:", device: { ko: "HarddiskVolume3 NTFS", en: "HarddiskVolume3 NTFS" } },
  { id: "d", name: "D:", device: { ko: "HarddiskVolume4 NTFS", en: "HarddiskVolume4 NTFS" } },
  {
    id: "mnt",
    name: "C:\\Mnt\\DDrive",
    device: { ko: "HarddiskVolume4 (탑재)", en: "HarddiskVolume4 (mount)" },
  },
  { id: "unc", name: "\\\\server\\share", device: { ko: "네트워크 공유", en: "network share" } },
];

const DEVICE: Record<"C" | "D", string> = {
  C: "\\Device\\HarddiskVolume3",
  D: "\\Device\\HarddiskVolume4",
};
const MOUNTED_FOLDER = "C:\\Mnt\\DDrive";

export interface WinScenario {
  id: WinScenarioId;
  path: string;
}

export const WIN_SCENARIOS: WinScenario[] = [
  { id: "relative", path: "..\\Public//notes.txt." },
  { id: "drive", path: "D:report.txt" },
  { id: "rooted", path: "\\temp\\log.txt" },
  { id: "unc", path: "\\\\server\\share\\docs\\..\\..\\x.txt" },
  { id: "device", path: "\\\\?\\C:\\temp\\hidden." },
  { id: "mounted", path: "C:\\Mnt\\DDrive\\photos\\cat.jpg" },
];

/** 시나리오 고르기 버튼 글자 */
export const SCENARIO_LABELS: Record<Locale, Record<WinScenarioId, string>> = {
  ko: {
    relative: "상대 경로",
    drive: "D:파일",
    rooted: "\\ 로 시작",
    unc: "UNC",
    device: "\\\\?\\",
    mounted: "탑재된 폴더",
  },
  en: {
    relative: "Relative",
    drive: "D:file",
    rooted: "Rooted",
    unc: "UNC",
    device: "\\\\?\\",
    mounted: "Mounted folder",
  },
};

/** 장면 안의 고정 글자 (배치 검사 테스트가 폭을 잰다) */
export const SCENE_TEXT = {
  ko: {
    input: "입력",
    before: "전",
    after: "후",
    group: "정규화 (GetFullPathName)",
    cwd: "현재 디렉터리 (프로세스)",
    drives: "드라이브별 현재 디렉터리",
    volumes: "드라이브 문자와 볼륨",
    name: "이름",
    device: "장치 (\\Device\\ 아래)",
  },
  en: {
    input: "input",
    before: "before",
    after: "after",
    group: "Normalization (GetFullPathName)",
    cwd: "Current directory (process)",
    drives: "Current directory per drive",
    volumes: "Drive letters and volumes",
    name: "Name",
    device: "Device (under \\Device\\)",
  },
} as const;

export const STAGE_NAMES: Record<Locale, string[]> = {
  ko: [
    "입력",
    "종류 판별",
    "현재 디렉터리 붙이기",
    "구분자 정리",
    ". 과 .. 처리",
    "끝 글자 자르기",
    "볼륨 찾기",
  ],
  en: [
    "Input",
    "Identify the type",
    "Apply the current directory",
    "Canonicalize separators",
    "Evaluate . and ..",
    "Trim characters",
    "Find the volume",
  ],
};

const isSep = (c: string | undefined) => c === "\\" || c === "/";

// -- 정규화 단계 (순수 함수, 테스트가 직접 부른다) -------------------------

/** 1단계: 경로 종류와 그 종류를 정한 앞부분 */
export function identify(path: string): { kind: PathKind; decided: Range } {
  if (path.startsWith("\\\\?\\")) return { kind: "device", decided: { start: 0, end: 4 } };
  if (isSep(path[0]) && isSep(path[1])) {
    // UNC: \\server\share 까지가 루트(볼륨)
    const server = path.indexOf("\\", 2);
    const share = server < 0 ? -1 : path.indexOf("\\", server + 1);
    return { kind: "unc", decided: { start: 0, end: share < 0 ? path.length : share } };
  }
  if (/^[A-Za-z]:/.test(path)) {
    return isSep(path[2])
      ? { kind: "dos", decided: { start: 0, end: 3 } }
      : { kind: "drive", decided: { start: 0, end: 2 } };
  }
  if (isSep(path[0])) return { kind: "rooted", decided: { start: 0, end: 1 } };
  return { kind: "relative", decided: { start: 0, end: 0 } };
}

/** 정규화 뒤 경로의 루트 길이: C:\ 는 3, \\server\share 는 그 길이 */
export function rootLength(path: string, kind: PathKind): number {
  if (kind === "unc") return identify(path).decided.end;
  if (kind === "device") return 4;
  return 3;
}

export interface StepResult {
  path: string;
  inserted: Range[];
  removed: Range[];
}

/** 2단계: 상대 경로에 현재 디렉터리를 붙인다 */
export function applyCwd(
  path: string,
  kind: PathKind,
  env: CwdEnv = EXAMPLE_ENV,
): StepResult & { row: CwdRow | null } {
  if (kind === "relative") {
    const base = env.cwd.endsWith("\\") ? env.cwd : `${env.cwd}\\`;
    return {
      path: base + path,
      inserted: [{ start: 0, end: base.length }],
      removed: [],
      row: "process",
    };
  }
  if (kind === "rooted") {
    // 현재 디렉터리의 드라이브만 붙인다
    const drive = env.cwd.slice(0, 2);
    return { path: drive + path, inserted: [{ start: 0, end: 2 }], removed: [], row: "process" };
  }
  if (kind === "drive") {
    // 그 드라이브의 마지막 현재 디렉터리. 없으면 드라이브만 (문서: "the drive alone is applied")
    const letter = path[0].toUpperCase();
    const last = env.drives[letter] ?? `${letter}:\\`;
    const base = last.endsWith("\\") ? last : `${last}\\`;
    const rest = path.slice(2);
    const joined = base + rest;
    return {
      path: joined,
      inserted: [{ start: 2, end: joined.length - rest.length }],
      removed: [],
      row: letter === "C" || letter === "D" ? letter : null,
    };
  }
  return { path, inserted: [], removed: [], row: null };
}

/** 3단계: / 를 \ 로, 겹친 \ 를 하나로 (UNC 맨 앞 두 개는 남긴다) */
export function canonicalizeSeparators(path: string, kind: PathKind) {
  let out = "";
  const inserted: Range[] = [];
  const removed: Range[] = [];
  let converted = 0;
  let collapsed = 0;
  for (let i = 0; i < path.length; i += 1) {
    const c = path[i];
    if (!isSep(c)) {
      out += c;
      continue;
    }
    const lead = kind === "unc" && out.length < 2;
    if (out.endsWith("\\") && !lead) {
      removed.push({ start: i, end: i + 1 });
      collapsed += 1;
      continue;
    }
    out += "\\";
    if (c === "/") {
      removed.push({ start: i, end: i + 1 });
      inserted.push({ start: out.length - 1, end: out.length });
      converted += 1;
    }
  }
  return { path: out, inserted, removed, converted, collapsed };
}

interface Segment {
  text: string;
  start: number;
  end: number;
}

function segments(path: string, rootLen: number): Segment[] {
  const out: Segment[] = [];
  let i = rootLen;
  while (i < path.length) {
    if (path[i] === "\\") {
      i += 1;
      continue;
    }
    let j = i;
    while (j < path.length && path[j] !== "\\") j += 1;
    out.push({ text: path.slice(i, j), start: i, end: j });
    i = j;
  }
  return out;
}

/** 조각 하나를 지울 때 함께 지울 구분자까지의 범위 (뒤 \ 가 있으면 뒤, 없으면 앞) */
function segmentRange(path: string, seg: Segment, rootLen: number): Range {
  if (path[seg.end] === "\\") return { start: seg.start, end: seg.end + 1 };
  if (seg.start - 1 >= rootLen && path[seg.start - 1] === "\\")
    return { start: seg.start - 1, end: seg.end };
  return { start: seg.start, end: seg.end };
}

/** 4단계: . 은 지우고 .. 은 앞 조각과 함께 지운다. 루트 위로는 올라가지 않는다 */
export function evaluateDots(path: string, kind: PathKind) {
  const rootLen = rootLength(path, kind);
  const root = path.slice(0, rootLen);
  const kept: Segment[] = [];
  const removed: Range[] = [];
  const pairs: string[] = [];
  let pastRoot = 0;
  for (const seg of segments(path, rootLen)) {
    if (seg.text === ".") {
      removed.push(segmentRange(path, seg, rootLen));
      pairs.push(".");
    } else if (seg.text === "..") {
      const prev = kept.pop();
      if (prev) {
        removed.push(segmentRange(path, prev, rootLen), segmentRange(path, seg, rootLen));
        pairs.push(`${prev.text}\\..`);
      } else {
        removed.push(segmentRange(path, seg, rootLen));
        pastRoot += 1;
      }
    } else {
      kept.push(seg);
    }
  }
  const body = kept.map((s) => s.text).join("\\");
  const sep = root.endsWith("\\") || body === "" ? "" : "\\";
  const trailing = path.endsWith("\\") && body !== "" ? "\\" : "";
  return { path: root + sep + body + trailing, inserted: [], removed, pairs, pastRoot };
}

/** 5단계: \ 로 끝나지 않으면 끝의 마침표와 공백, 그 밖의 조각은 끝 마침표 하나를 지운다 */
export function trimCharacters(path: string, kind: PathKind) {
  const rootLen = rootLength(path, kind);
  const removed: Range[] = [];
  const drop = new Set<number>();
  if (!path.endsWith("\\")) {
    let i = path.length;
    while (i > rootLen && (path[i - 1] === "." || path[i - 1] === " ")) i -= 1;
    // 마지막 조각이 . 이나 .. 자체면 4단계 규칙이 맡는다
    const last = path.slice(path.lastIndexOf("\\") + 1);
    if (last !== "." && last !== "..") for (let k = i; k < path.length; k += 1) drop.add(k);
  }
  for (const seg of segments(path, rootLen)) {
    const t = seg.text;
    if (t.endsWith(".") && !t.endsWith("..") && t !== ".") drop.add(seg.end - 1);
  }
  let out = "";
  for (let k = 0; k < path.length; k += 1) {
    if (drop.has(k)) removed.push({ start: k, end: k + 1 });
    else out += path[k];
  }
  return { path: out, inserted: [] as Range[], removed: mergeRanges(removed) };
}

/** 겹치거나 맞닿은 범위를 합친다 (그릴 때 칸 하나로) */
export function mergeRanges(ranges: readonly Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else out.push({ ...r });
  }
  return out;
}

// -- 단계 문구 ------------------------------------------------------------

const KIND_NOTE: Record<Locale, Record<PathKind, (p: string) => string>> = {
  ko: {
    relative: () => "상대 경로 (현재 디렉터리 기준)",
    drive: (p) => `드라이브 상대 경로 (${p.slice(0, 2)} 기준)`,
    rooted: () => "현재 드라이브의 루트 기준",
    dos: () => "완전한 DOS 경로",
    unc: () => "UNC 경로 (네트워크 공유)",
    device: () => "장치 경로 (정규화 건너뜀)",
  },
  en: {
    relative: () => "relative (to the current directory)",
    drive: (p) => `drive relative (to ${p.slice(0, 2)})`,
    rooted: () => "relative to the current drive's root",
    dos: () => "fully qualified DOS path",
    unc: () => "UNC path (network share)",
    device: () => "device path (skips normalization)",
  },
};

const KIND_CAPTION: Record<Locale, Record<PathKind, (p: string) => string>> = {
  ko: {
    relative: () =>
      "1. 종류 판별: \\ 나 드라이브 문자로 시작하지 않는다. 현재 디렉터리 기준 상대 경로다",
    drive: (p) =>
      `1. 종류 판별: ${p.slice(0, 2)} 뒤에 \\ 가 없다. 절대 경로가 아니라 ${p.slice(0, 2)} 드라이브의 현재 디렉터리 기준 상대 경로다`,
    rooted: () =>
      "1. 종류 판별: \\ 하나로 시작한다. 드라이브가 없으니 현재 드라이브의 루트 기준이다",
    dos: (p) =>
      `1. 종류 판별: ${p.slice(0, 3)} 로 시작하는 완전한 DOS 경로. 루트는 ${p.slice(0, 3)}`,
    unc: (p) =>
      `1. 종류 판별: \\\\ 로 시작하는 UNC 경로. 루트(볼륨)는 ${p.slice(0, identify(p).decided.end)}`,
    device: () =>
      "1. 종류 판별: 정확히 \\\\?\\ 로 시작하는 장치 경로. 문자열 해석을 끄고 그대로 넘긴다",
  },
  en: {
    relative: () =>
      "1. Identify: it starts with neither \\ nor a drive letter, so it is relative to the current directory",
    drive: (p) =>
      `1. Identify: no \\ after ${p.slice(0, 2)}. Not absolute: it is relative to the current directory of drive ${p.slice(0, 2)}`,
    rooted: () =>
      "1. Identify: it starts with a single \\ and no drive, so it is relative to the root of the current drive",
    dos: (p) =>
      `1. Identify: a fully qualified DOS path starting with ${p.slice(0, 3)}. The root is ${p.slice(0, 3)}`,
    unc: (p) =>
      `1. Identify: a UNC path starting with \\\\. The root (volume) is ${p.slice(0, identify(p).decided.end)}`,
    device: () =>
      "1. Identify: a device path starting exactly with \\\\?\\. String parsing is turned off and the path is passed on as is",
  },
};

const T = {
  ko: {
    input: (p: string) =>
      `입력 ${p}. 현재 디렉터리는 ${PROCESS_CWD}. 윈도우 API 에 넘긴 경로는 거의 모두 먼저 정규화된다`,
    same: "그대로",
    skipped: "건너뜀",
    notNeeded: "필요 없음",
    cwdNote: (k: PathKind, added: string, p: string) =>
      k === "rooted"
        ? `현재 드라이브 ${added} 붙임`
        : k === "drive"
          ? `${p.slice(0, 2)} 의 위치 ${p.slice(0, 2)}${added.replace(/\\$/, "")} 붙임`
          : `${added} 붙임`,
    cwdCaption: (k: PathKind, added: string, p: string) =>
      k === "relative"
        ? `2. 현재 디렉터리 ${PROCESS_CWD} 를 앞에 붙인다: ${p}`
        : k === "rooted"
          ? `2. 현재 디렉터리(${PROCESS_CWD})의 드라이브 ${added} 만 붙인다: ${p}`
          : `2. ${p.slice(0, 2)} 드라이브의 마지막 현재 디렉터리 ${p.slice(0, 2)}${added.replace(/\\$/, "")} 를 쓴다. 프로세스 현재 디렉터리(C:)와 다르다: ${p}`,
    cwdNone: (k: PathKind) =>
      k === "unc"
        ? "2. UNC 경로에는 현재 디렉터리를 붙이지 않는다"
        : "2. 완전한 경로라 현재 디렉터리를 붙이지 않는다",
    sepNote: (a: number, b: number) =>
      [a ? `/ -> \\ ${a}곳` : "", b ? `겹친 \\ ${b}곳 지움` : ""].filter(Boolean).join(", "),
    sepCaption: (a: number, b: number) =>
      a || b
        ? `3. 구분자 정리: / 는 모두 \\ 로 바꾸고(${a}곳), 이어진 \\ 는 하나만 남긴다(${b}곳 지움)`
        : "3. 구분자 정리: / 도 겹친 \\ 도 없다",
    dotsNote: (pairs: string[], past: number) => {
      const items = [...pairs, ...(past ? [`.. ${past}개(루트 위)`] : [])];
      return items.length ? `${items.join(", ")} 지움` : "";
    },
    dotsCaption: (pairs: string[], past: number, root: string) =>
      pairs.length || past
        ? `4. .. 는 바로 앞 조각과 함께 지운다(${pairs.join(", ") || "-"})${past ? `. 루트 ${root} 위로는 못 올라가 남는 .. 는 그냥 지운다` : ""}`
        : "4. . 도 .. 도 없다",
    trimNote: (n: number) => (n ? `끝 글자 ${n}개 지움` : ""),
    trimCaption: (n: number) =>
      n
        ? "5. 경로가 \\ 로 끝나지 않으니 끝의 마침표와 공백을 지운다"
        : "5. 끝에 지울 마침표나 공백이 없다",
    skipCaption:
      "2-5. \\\\?\\ 경로는 정규화를 건너뛴다. 그래서 / 정리도 .. 처리도 없고, 끝의 마침표도 남는다(다른 방법으로는 열 수 없는 이름 hidden. 을 열 수 있다)",
    volNote: (name: string) =>
      `${name} -> ${name === "C:" ? "HarddiskVolume3" : "HarddiskVolume4"}`,
    volCaption: (name: string, device: string, rest: string) =>
      `볼륨 찾기: ${name} 는 ${device} 를 가리키는 심볼릭 링크다. 그 볼륨의 NTFS 가 ${rest} 를 찾는다`,
    mntNote: "탑재된 폴더 -> D: 볼륨",
    mntCaption: (rest: string) =>
      `C:\\Mnt\\DDrive 는 탑재된 폴더(D: 볼륨을 붙인 폴더)다. 그 아래 ${rest} 는 C: 가 아니라 D: 볼륨(HarddiskVolume4)에서 찾는다`,
    uncNote: "다른 컴퓨터의 공유 폴더",
    uncCaption: (root: string) =>
      `볼륨 찾기: UNC 는 ${root} 가 볼륨이다. 이 컴퓨터의 디스크가 아니라 다른 컴퓨터 server 의 공유 폴더 share 에 요청한다`,
  },
  en: {
    input: (p: string) =>
      `Input ${p}. The current directory is ${PROCESS_CWD}. Almost every path passed to the Windows APIs is normalized first`,
    same: "unchanged",
    skipped: "skipped",
    notNeeded: "not needed",
    cwdNote: (k: PathKind, added: string, p: string) =>
      k === "rooted"
        ? `current drive ${added} added`
        : k === "drive"
          ? `${p.slice(0, 2)}'s directory ${p.slice(0, 2)}${added.replace(/\\$/, "")} added`
          : `${added} added`,
    cwdCaption: (k: PathKind, added: string, p: string) =>
      k === "relative"
        ? `2. The current directory ${PROCESS_CWD} is put in front: ${p}`
        : k === "rooted"
          ? `2. Only the drive ${added} of the current directory (${PROCESS_CWD}) is added: ${p}`
          : `2. The last current directory of drive ${p.slice(0, 2)}, ${p.slice(0, 2)}${added.replace(/\\$/, "")}, is used. It differs from the process's current directory (on C:): ${p}`,
    cwdNone: (k: PathKind) =>
      k === "unc"
        ? "2. A UNC path never gets the current directory"
        : "2. The path is fully qualified, so no current directory is applied",
    sepNote: (a: number, b: number) =>
      [a ? `/ -> \\ x${a}` : "", b ? `repeated \\ x${b} removed` : ""].filter(Boolean).join(", "),
    sepCaption: (a: number, b: number) =>
      a || b
        ? `3. Separators: every / becomes \\ (${a}), and a run of \\ keeps only one (${b} removed)`
        : "3. Separators: no / and no repeated \\",
    dotsNote: (pairs: string[], past: number) => {
      const items = [...pairs, ...(past ? [`.. at root x${past}`] : [])];
      return items.length ? `${items.join(", ")} removed` : "";
    },
    dotsCaption: (pairs: string[], past: number, root: string) =>
      pairs.length || past
        ? `4. A .. is removed together with the segment before it (${pairs.join(", ") || "-"})${past ? `. Nothing goes above the root ${root}, so the remaining .. is simply dropped` : ""}`
        : "4. No . and no ..",
    trimNote: (n: number) => (n ? `${n} trailing char removed` : ""),
    trimCaption: (n: number) =>
      n
        ? "5. The path does not end in \\, so trailing periods and spaces are removed"
        : "5. No trailing period or space to remove",
    skipCaption:
      "2-5. A \\\\?\\ path skips normalization: no separator cleanup, no .. handling, and the trailing period stays (the only way to open a name like hidden.)",
    volNote: (name: string) =>
      `${name} -> ${name === "C:" ? "HarddiskVolume3" : "HarddiskVolume4"}`,
    volCaption: (name: string, device: string, rest: string) =>
      `Find the volume: ${name} is a symbolic link to ${device}. NTFS on that volume looks up ${rest}`,
    mntNote: "mounted folder -> D: volume",
    mntCaption: (rest: string) =>
      `C:\\Mnt\\DDrive is a mounted folder (the D: volume attached to a folder). Below it, ${rest} is looked up on the D: volume (HarddiskVolume4), not on C:`,
    uncNote: "a share on another computer",
    uncCaption: (root: string) =>
      `Find the volume: for UNC, ${root} is the volume. The request goes to the shared folder share on another computer, server, not to a local disk`,
  },
} as const;

function emptyState(path: string): WinState {
  return {
    stage: 0,
    before: null,
    path,
    inserted: [],
    removed: [],
    decided: null,
    kind: null,
    notes: Array(7).fill(null),
    marks: Array(7).fill(null),
    cwdRow: null,
    volumeRow: null,
  };
}

export function winFrames(scenario: WinScenario, locale: Locale): Frame<WinState>[] {
  const t = T[locale];
  const frames: Frame<WinState>[] = [];
  let s = emptyState(scenario.path);
  const push = (next: Partial<WinState>, caption: string) => {
    s = { ...s, inserted: [], removed: [], decided: null, cwdRow: null, ...next };
    frames.push({ state: s, caption });
  };
  const note = (stage: number, text: string, mark: StepMark) => {
    const notes = [...s.notes];
    const marks = [...s.marks];
    notes[stage] = text;
    marks[stage] = mark;
    return { notes, marks };
  };

  push({}, t.input(scenario.path));

  const { kind, decided } = identify(scenario.path);
  push(
    { stage: 1, kind, decided, ...note(1, KIND_NOTE[locale][kind](scenario.path), "done") },
    KIND_CAPTION[locale][kind](scenario.path),
  );

  let path = scenario.path;
  if (kind === "device") {
    // 2-5단계를 한 번에 건너뛴다
    const notes = [...s.notes];
    const marks = [...s.marks];
    for (let i = 2; i <= 5; i += 1) {
      notes[i] = t.skipped;
      marks[i] = "skipped";
    }
    push({ stage: 5, before: path, notes, marks }, t.skipCaption);
  } else {
    const cwd = applyCwd(path, kind);
    const added = cwd.inserted.length
      ? cwd.path.slice(cwd.inserted[0].start, cwd.inserted[0].end)
      : "";
    push(
      {
        stage: 2,
        before: path,
        path: cwd.path,
        inserted: cwd.inserted,
        cwdRow: cwd.row,
        ...note(2, added ? t.cwdNote(kind, added, cwd.path) : t.notNeeded, added ? "done" : "same"),
      },
      added ? t.cwdCaption(kind, added, cwd.path) : t.cwdNone(kind),
    );
    path = cwd.path;
    const effKind: PathKind = kind === "unc" ? "unc" : "dos";

    const sep = canonicalizeSeparators(path, effKind);
    const sepText = t.sepNote(sep.converted, sep.collapsed);
    push(
      {
        stage: 3,
        before: path,
        path: sep.path,
        inserted: sep.inserted,
        removed: sep.removed,
        ...note(3, sepText || t.same, sepText ? "done" : "same"),
      },
      t.sepCaption(sep.converted, sep.collapsed),
    );
    path = sep.path;

    const dots = evaluateDots(path, effKind);
    const dotsText = t.dotsNote(dots.pairs, dots.pastRoot);
    push(
      {
        stage: 4,
        before: path,
        path: dots.path,
        removed: mergeRanges(dots.removed),
        ...note(4, dotsText || t.same, dotsText ? "done" : "same"),
      },
      t.dotsCaption(dots.pairs, dots.pastRoot, path.slice(0, rootLength(path, effKind))),
    );
    path = dots.path;

    const trim = trimCharacters(path, effKind);
    const trimmed = path.length - trim.path.length;
    push(
      {
        stage: 5,
        before: path,
        path: trim.path,
        removed: trim.removed,
        ...note(5, t.trimNote(trimmed) || t.same, trimmed ? "done" : "same"),
      },
      t.trimCaption(trimmed),
    );
    path = trim.path;
  }

  // 볼륨 찾기
  if (kind === "unc") {
    const root = path.slice(0, rootLength(path, "unc"));
    push(
      {
        stage: 6,
        before: path,
        volumeRow: "unc",
        decided: { start: 0, end: root.length },
        ...note(6, t.uncNote, "done"),
      },
      t.uncCaption(root),
    );
    return frames;
  }
  // \\?\C:\... 는 접두사 뒤 C: 가 드라이브
  const offset = kind === "device" ? 4 : 0;
  const letter = path[offset].toUpperCase() as "C" | "D";
  const device = DEVICE[letter];
  const name = `${letter}:`;
  const nt = device + path.slice(offset + 2);
  push(
    {
      stage: 6,
      before: path,
      path: nt,
      removed: [{ start: 0, end: offset + 2 }],
      inserted: [{ start: 0, end: device.length }],
      volumeRow: letter === "C" ? "c" : "d",
      ...note(6, t.volNote(name), "done"),
    },
    t.volCaption(name, device, path.slice(offset + 2)),
  );
  if (path.toLowerCase().startsWith(`${MOUNTED_FOLDER.toLowerCase()}\\`)) {
    // 탑재된 폴더: \Mnt\DDrive 아래는 D: 볼륨
    const mountedPart = MOUNTED_FOLDER.slice(2); // \Mnt\DDrive
    const before = nt;
    const rest = path.slice(MOUNTED_FOLDER.length);
    const after = DEVICE.D + rest;
    push(
      {
        stage: 6,
        before,
        path: after,
        removed: [{ start: 0, end: device.length + mountedPart.length }],
        inserted: [{ start: 0, end: DEVICE.D.length }],
        volumeRow: "mnt",
        ...note(6, t.mntNote, "done"),
      },
      t.mntCaption(rest),
    );
  }
  return frames;
}
