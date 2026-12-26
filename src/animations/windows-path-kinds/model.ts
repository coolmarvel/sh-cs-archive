// 윈도우가 경로를 읽는 모형 (OS-003): 앞부분으로 종류를 정하고, 기준을 붙이고, 다듬는다.
// .NET 문서 "File path formats on Windows systems" 의 다섯 단계와 Win32 GetFullPathName 을 따른다.
// 결과는 윈도우 10(19045)의 GetFullPathNameW 에 물어본 답과 맞춰 본다(model.test.ts).

export type PathKind = "absolute" | "relative" | "rooted" | "drive" | "unc" | "device";

/** 기준이 되는 자리: 지금 있는 폴더와, 드라이브마다 셸이 기억하는 폴더 */
export interface Places {
  cwd: string;
  drives: Readonly<Partial<Record<string, string>>>;
}

const isSep = (c: string | undefined) => c === "\\" || c === "/";

/** 앞부분만 보고 종류를 정한다 */
export function kindOf(path: string): PathKind {
  if (isSep(path[0]) && isSep(path[1]))
    return (path[2] === "?" || path[2] === ".") && isSep(path[3]) ? "device" : "unc";
  if (/^[A-Za-z]:/.test(path)) return isSep(path[2]) ? "absolute" : "drive";
  return isSep(path[0]) ? "rooted" : "relative";
}

const slash = (dir: string) => (dir.endsWith("\\") ? dir : `${dir}\\`);

/** 경로 앞에 붙는 기준. 붙일 것이 없으면 빈 글자 */
export function baseOf(path: string, places: Places): string {
  switch (kindOf(path)) {
    case "relative":
      return slash(places.cwd);
    case "rooted":
      return places.cwd.slice(0, 2);
    case "drive": {
      const letter = path.slice(0, 2).toUpperCase();
      if (places.cwd.slice(0, 2).toUpperCase() === letter) return slash(places.cwd);
      return slash(places.drives[letter] ?? `${letter}\\`);
    }
    default:
      return "";
  }
}

/** 기준을 붙인 뒤의 글자. 드라이브 상대 경로는 D: 를 기준으로 바꿔 놓는다 */
export function attach(path: string, places: Places): string {
  const rest = kindOf(path) === "drive" ? path.slice(2) : path;
  return baseOf(path, places) + rest;
}

/** 뿌리의 길이: C:\ 는 3, \\server\share 는 거기까지, 장치 경로는 앞의 넷 */
export function rootLength(full: string): number {
  const kind = kindOf(full);
  if (kind === "device") return 4;
  if (kind !== "unc") return 3;
  const share = full.indexOf("\\", full.indexOf("\\", 2) + 1);
  return share < 0 ? full.length : share;
}

export const separators = (full: string) => {
  const s = full.replaceAll("/", "\\");
  const head = s.startsWith("\\\\") ? "\\\\" : "";
  return head + s.slice(head.length).replace(/\\+/g, "\\");
};

/** . 은 지우고, .. 은 앞 조각과 함께 지운다. 뿌리 위로는 올라가지 않는다 */
export function dots(full: string): string {
  const root = full.slice(0, rootLength(full));
  const kept: string[] = [];
  const parts = full.slice(root.length).split("\\");
  const open = parts.at(-1) === "" && parts.length > 1;
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") kept.pop();
    else kept.push(part);
  }
  const join = root.endsWith("\\") || kept.length === 0 ? "" : "\\";
  return root + join + kept.join("\\") + (open && kept.length > 0 ? "\\" : "");
}

/** 조각 끝의 마침표 하나, 경로 맨 끝의 마침표와 공백을 지운다 */
export function trimEnds(full: string): string {
  const root = full.slice(0, rootLength(full));
  const parts = full.slice(root.length).split("\\");
  const last = parts.length - 1;
  return (
    root +
    parts
      .map((p, i) =>
        i === last ? p.replace(/[. ]+$/, "") : /(^|[^.])\.$/.test(p) ? p.slice(0, -1) : p,
      )
      .join("\\")
  );
}

/** 다섯 단계를 모두 거친 경로 */
export const fullPath = (path: string, places: Places) =>
  trimEnds(dots(separators(attach(path, places))));
