// 윈도우 레지스트리 장면의 프레임 (OS-008). 시나리오마다 작은 키 모형(관련 키만)을 두고, 열린 키 집합으로
// regedit 같은 트리 줄을 만든다. 단계마다 키 경로를 따라 열고, 찾은 키의 값 표, 오른쪽 메모(별칭, 하이브 파일,
// 리디렉션), 결과 줄을 바꾼다. SID, 사용자 이름, ExampleApp 은 모두 예시 값이다.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type RegScenario = "hkcu" | "hkcr" | "wow64";
export type RowMark = "alias" | "path" | "hit" | "miss" | "shadow" | "redirect";
export type RegEvent =
  | "start"
  | "alias"
  | "hive"
  | "open"
  | "find"
  | "expand"
  | "user"
  | "shadow"
  | "query"
  | "miss"
  | "fallback"
  | "read64"
  | "redirect"
  | "read32"
  | "flag"
  | "end";

export interface RegValue {
  /** 빈 이름은 (기본값) */
  name: string;
  type: "REG_SZ" | "REG_EXPAND_SZ" | "REG_DWORD";
  /** null 은 값 설정 안 됨 */
  data: string | null;
}

export interface TreeRow {
  /** 루트부터 백슬래시로 이은 전체 경로 */
  path: string;
  name: string;
  depth: number;
  hasChildren: boolean;
  open: boolean;
  mark: RowMark | null;
  /** 줄 오른쪽 끝의 작은 꼬리표(별칭, 찾음, 가려짐 등) */
  tag: string | null;
}

export interface RegNote {
  label: string;
  path: string;
}

export interface RegState {
  scenario: RegScenario;
  event: RegEvent;
  query: string;
  /** 읽는 프로그램의 비트 수 (32비트 리디렉션 시나리오만) */
  bits: 64 | 32 | null;
  rows: TreeRow[];
  /** 값 표의 주인 키(짧은 이름) */
  keyName: string | null;
  values: RegValue[];
  hitValue: string | null;
  notes: RegNote[];
  result: string | null;
}

interface Key {
  name: string;
  values?: RegValue[];
  children?: Key[];
}

export const SID = "S-1-5-21-1111111111-2222222222-3333333333-1001";
/** 트리와 메모에 쓰는 줄인 SID (전체는 레슨 글에) */
export const SID_SHORT = "S-1-5-21-...-1001";
const HKCR = "HKEY_CLASSES_ROOT";
const HKCU = "HKEY_CURRENT_USER";
const HKLM = "HKEY_LOCAL_MACHINE";
const HKU = "HKEY_USERS";
const HKCC = "HKEY_CURRENT_CONFIG";

const def = (data: string | null): RegValue => ({ name: "", type: "REG_SZ", data });

const ENV_VALUES: RegValue[] = [
  def(null),
  { name: "JAVA_HOME", type: "REG_SZ", data: "C:\\jdk-21" },
  { name: "Path", type: "REG_EXPAND_SZ", data: "%USERPROFILE%\\bin" },
];
const APP64: RegValue[] = [
  def(null),
  { name: "InstallDir", type: "REG_SZ", data: "C:\\Program Files\\ExampleApp" },
];
const APP32: RegValue[] = [
  def(null),
  { name: "InstallDir", type: "REG_SZ", data: "C:\\Program Files (x86)\\ExampleApp" },
];

/** 시나리오마다 보여 줄 키만 담은 모형. 다섯 루트 키는 늘 있다 */
const MODELS: Record<RegScenario, Key[]> = {
  hkcu: [
    { name: HKCR },
    { name: HKCU, children: [{ name: "Environment" }] },
    { name: HKLM, children: [{ name: "SOFTWARE" }] },
    {
      name: HKU,
      children: [
        { name: ".DEFAULT" },
        {
          name: SID_SHORT,
          children: [{ name: "Environment", values: ENV_VALUES }, { name: "Software" }],
        },
      ],
    },
    { name: HKCC },
  ],
  hkcr: [
    { name: HKCR, children: [{ name: ".txt" }] },
    {
      name: HKCU,
      children: [
        {
          name: "Software",
          children: [
            { name: "Classes", children: [{ name: ".txt", values: [def("MyEditor.txt")] }] },
          ],
        },
      ],
    },
    {
      name: HKLM,
      children: [
        {
          name: "SOFTWARE",
          children: [
            {
              name: "Classes",
              children: [
                { name: ".log", values: [def("txtfile")] },
                { name: ".txt", values: [def("txtfile")] },
              ],
            },
          ],
        },
      ],
    },
    { name: HKU, children: [{ name: SID_SHORT }] },
    { name: HKCC },
  ],
  wow64: [
    { name: HKCR, children: [{ name: ".txt" }] },
    { name: HKCU, children: [{ name: "Software" }] },
    {
      name: HKLM,
      children: [
        {
          name: "SOFTWARE",
          children: [
            { name: "ExampleApp", values: APP64 },
            { name: "WOW6432Node", children: [{ name: "ExampleApp", values: APP32 }] },
          ],
        },
      ],
    },
    { name: HKU, children: [{ name: SID_SHORT }] },
    { name: HKCC },
  ],
};

const join = (...parts: string[]) => parts.join("\\");

/** 열린 키 집합으로 트리 줄을 만든다 (깊이 우선, regedit 순서) */
export function treeRows(
  scenario: RegScenario,
  open: ReadonlySet<string>,
  marks: Readonly<Record<string, RowMark>>,
  tags: Readonly<Record<string, string>> = {},
): TreeRow[] {
  const rows: TreeRow[] = [];
  const walk = (keys: Key[], parent: string, depth: number) => {
    for (const k of keys) {
      const path = parent ? join(parent, k.name) : k.name;
      const isOpen = open.has(path);
      rows.push({
        path,
        name: k.name,
        depth,
        hasChildren: (k.children?.length ?? 0) > 0,
        open: isOpen,
        mark: marks[path] ?? null,
        tag: tags[path] ?? null,
      });
      if (isOpen && k.children) walk(k.children, path, depth + 1);
    }
  };
  walk(MODELS[scenario], "", 0);
  return rows;
}

/** 모형에서 키의 값 목록 */
export function keyValues(scenario: RegScenario, path: string): RegValue[] {
  let keys = MODELS[scenario];
  let found: Key | undefined;
  for (const part of path.split("\\")) {
    found = keys.find((k) => k.name === part);
    if (!found) return [];
    keys = found.children ?? [];
  }
  return found?.values ?? [];
}

export const TEXT = {
  ko: {
    defaultName: "(기본값)",
    notSet: "(값 설정 안 됨)",
    alias: "HKCU = 별칭",
    hive: "하이브 파일",
    found: (p: string) => `${p}: 있음`,
    missing: (p: string) => `${p}: 없음`,
    shadowed: "가려짐(사용자 쪽이 이긴다)",
    bits64: "64비트 프로그램",
    bits32: "32비트 프로그램",
    flag64: "32비트 + KEY_WOW64_64KEY",
    expanded: "펼치면",
    tags: {
      alias: "별칭",
      path: "",
      hit: "찾음",
      miss: "",
      shadow: "가려짐",
      redirect: "리디렉션",
    },
    noKey: (name: string) => `${name} 키 없음`,
    hkcu: [
      "reg query 는 키 경로와 값 이름을 받는다. 키는 폴더처럼 다른 키와 값을 담고, 값은 이름, 종류, 데이터 세 칸이다. 맨 위 키(루트 키)는 다섯 개",
      "HKCU 는 따로 있는 키가 아니다. 지금 로그온한 사용자의 키를 가리키는 별칭이다: HKEY_USERS 아래 그 사용자의 SID 이름 키",
      "그 키의 내용은 사용자 프로필의 하이브 파일 NTUSER.DAT 에서 온다. 로그온할 때 이 파일이 HKEY_USERS 아래에 올라온다(로드)",
      "Environment 키를 연다. 아래 표가 이 키의 값들이다. 키마다 이름 없는 값 (기본값) 이 하나씩 있고, 여기서는 비어 있다",
      "값 Path 를 찾았다. 종류 REG_EXPAND_SZ: %이름% 꼴의 환경 변수를 품은 문자열. reg 는 저장된 글자 그대로 보여 준다",
      "펼치는 것은 읽는 프로그램의 몫이다(ExpandEnvironmentStrings). USERPROFILE 이 C:\\Users\\user 이면 C:\\Users\\user\\bin 이 된다",
      "끝. HKCU 경로 = HKEY_USERS 의 SID 키 = NTUSER.DAT 의 내용. 사용자마다 설정이 다른 까닭이다",
    ],
    hkcr: [
      "/ve 는 (기본값) 을 읽으라는 뜻이다. HKCR 은 하이브가 따로 없는 보기다: 사용자 쪽과 기계 쪽 두 키를 합쳐 보여 준다",
      "먼저 사용자 쪽 HKCU\\Software\\Classes 를 본다. .txt 키가 있다: (기본값) = MyEditor.txt",
      "기계 쪽 HKLM\\SOFTWARE\\Classes\\.txt 에도 txtfile 이 있지만 사용자 쪽이 이긴다. 그래서 이 사용자만 .txt 를 MyEditor 로 연다",
      "이번에는 .log 의 (기본값)",
      "사용자 쪽 HKCU\\Software\\Classes 에는 .log 키가 없다",
      "없으면 기계 쪽 HKLM\\SOFTWARE\\Classes 의 키를 쓴다: (기본값) = txtfile. 이 컴퓨터의 모든 사용자에게 같은 기본 설정이다",
      "끝. HKCR 은 사용자 쪽을 먼저 보고, 없으면 기계 쪽. 사용자별 파일 연결이 기계 전체 설정을 덮는다",
    ],
    wow64: [
      "64비트 윈도우에서 같은 키 경로를 64비트 프로그램과 32비트 프로그램이 각각 읽는다",
      "64비트 reg(C:\\Windows\\System32\\reg.exe)는 적힌 경로 그대로 간다: InstallDir = C:\\Program Files\\ExampleApp",
      "32비트 reg(C:\\Windows\\SysWOW64\\reg.exe)가 같은 경로를 열면 레지스트리 리디렉터가 SOFTWARE 아래를 WOW6432Node 아래로 바꾼다",
      "그래서 32비트판의 설정은 따로 있다: InstallDir = C:\\Program Files (x86)\\ExampleApp. 같은 앱의 32비트판과 64비트판이 서로 덮어쓰지 않는다",
      "32비트 프로그램도 키를 열 때 KEY_WOW64_64KEY 를 주면 64비트 쪽을 본다. reg 명령에서는 /reg:64",
      "끝. 32비트 프로그램이 쓴 설정이 안 보이면 WOW6432Node 아래를 찾아본다",
    ],
  },
  en: {
    defaultName: "(Default)",
    notSet: "(value not set)",
    alias: "HKCU = alias",
    hive: "hive file",
    found: (p: string) => `${p}: found`,
    missing: (p: string) => `${p}: missing`,
    shadowed: "hidden (the user side wins)",
    bits64: "64-bit program",
    bits32: "32-bit program",
    flag64: "32-bit + KEY_WOW64_64KEY",
    expanded: "expanded",
    tags: {
      alias: "alias",
      path: "",
      hit: "found",
      miss: "",
      shadow: "hidden",
      redirect: "redirected",
    },
    noKey: (name: string) => `no ${name} key`,
    hkcu: [
      "reg query takes a key path and a value name. A key holds other keys and values like a folder, and a value has a name, a type and data. There are five top keys (root keys)",
      "HKCU is not a key of its own. It is an alias for the key of the user who is logged on: the key named after that user's SID under HKEY_USERS",
      "The contents of that key come from the hive file NTUSER.DAT in the user's profile. At logon the file is loaded under HKEY_USERS",
      "Open the Environment key. The table below lists its values. Every key has one unnamed value, (Default), which is empty here",
      "The value Path is found. Its type is REG_EXPAND_SZ: a string that holds environment variables written as %NAME%. reg shows the stored text as is",
      "Expanding is up to the program that reads it (ExpandEnvironmentStrings). With USERPROFILE = C:\\Users\\user it becomes C:\\Users\\user\\bin",
      "Done. The HKCU path = the SID key under HKEY_USERS = the contents of NTUSER.DAT. That is why each user has different settings",
    ],
    hkcr: [
      "/ve reads the (Default) value. HKCR has no hive of its own: it is a view that merges a user key and a machine key",
      "The user side HKCU\\Software\\Classes comes first. It has a .txt key: (Default) = MyEditor.txt",
      "The machine side HKLM\\SOFTWARE\\Classes\\.txt says txtfile, but the user side wins. So only this user opens .txt files with MyEditor",
      "Now the (Default) value of .log",
      "The user side HKCU\\Software\\Classes has no .log key",
      "Then the machine side HKLM\\SOFTWARE\\Classes is used: (Default) = txtfile, the same default for every user of this computer",
      "Done. HKCR looks at the user side first and the machine side second, so per-user file associations override machine-wide ones",
    ],
    wow64: [
      "On 64-bit Windows a 64-bit program and a 32-bit program read the same key path",
      "The 64-bit reg (C:\\Windows\\System32\\reg.exe) goes to the path as written: InstallDir = C:\\Program Files\\ExampleApp",
      "When the 32-bit reg (C:\\Windows\\SysWOW64\\reg.exe) opens the same path, the registry redirector moves it under WOW6432Node",
      "So the 32-bit build has its own settings: InstallDir = C:\\Program Files (x86)\\ExampleApp. The 32-bit and 64-bit builds of one app do not overwrite each other",
      "A 32-bit program sees the 64-bit side when it opens the key with KEY_WOW64_64KEY. The reg command spells it /reg:64",
      "Done. When settings written by a 32-bit program seem missing, look under WOW6432Node",
    ],
  },
} as const;

type Text = (typeof TEXT)[Locale];

class Recorder {
  frames: Frame<RegState>[] = [];
  open = new Set<string>();
  state: Omit<RegState, "rows">;
  marks: Record<string, RowMark> = {};

  constructor(
    scenario: RegScenario,
    query: string,
    private t: Text,
  ) {
    this.state = {
      scenario,
      event: "start",
      query,
      bits: null,
      keyName: null,
      values: [],
      hitValue: null,
      notes: [],
      result: null,
    };
  }

  /** 경로의 조상 키를 모두 연다 (키 자신은 열지 않는다) */
  reveal(path: string) {
    const parts = path.split("\\");
    for (let i = 1; i < parts.length; i++) this.open.add(parts.slice(0, i).join("\\"));
  }

  push(
    patch: Partial<Omit<RegState, "rows">> & {
      marks?: Record<string, RowMark>;
      tags?: Record<string, string>;
    },
    caption: string,
  ) {
    const { marks, tags, ...rest } = patch;
    // 표시(mark)와 찾은 값은 단계마다 새로 정한다. 꼬리표는 표시 종류의 기본 글자, tags 가 덮는다
    this.marks = marks ?? {};
    const tagText: Record<string, string> = {};
    for (const [path, mark] of Object.entries(this.marks))
      if (this.t.tags[mark]) tagText[path] = this.t.tags[mark];
    Object.assign(tagText, tags);
    this.state = { ...this.state, hitValue: null, ...rest };
    const rows = treeRows(this.state.scenario, this.open, this.marks, tagText);
    this.frames.push({ state: { ...this.state, rows }, caption });
  }
}

const show = (scenario: RegScenario, path: string) => ({
  keyName: path.split("\\").pop() ?? path,
  values: keyValues(scenario, path),
});

function hkcuFrames(t: Text): Frame<RegState>[] {
  const r = new Recorder("hkcu", "reg query HKCU\\Environment /v Path", t);
  const sidKey = join(HKU, SID_SHORT);
  const env = join(sidKey, "Environment");
  r.push({}, t.hkcu[0]);
  r.reveal(env);
  r.push(
    {
      event: "alias",
      marks: { [HKCU]: "alias", [sidKey]: "path" },
      notes: [{ label: t.alias, path: `HKEY_USERS\\${SID_SHORT}` }],
    },
    t.hkcu[1],
  );
  r.push(
    {
      event: "hive",
      marks: { [HKCU]: "alias", [sidKey]: "path" },
      notes: [...r.state.notes, { label: t.hive, path: "C:\\Users\\user\\NTUSER.DAT" }],
    },
    t.hkcu[2],
  );
  r.push(
    { event: "open", marks: { [HKCU]: "alias", [env]: "hit" }, ...show("hkcu", env) },
    t.hkcu[3],
  );
  r.push(
    {
      event: "find",
      marks: { [HKCU]: "alias", [env]: "hit" },
      hitValue: "Path",
      result: "Path REG_EXPAND_SZ %USERPROFILE%\\bin",
    },
    t.hkcu[4],
  );
  r.push(
    {
      event: "expand",
      marks: { [HKCU]: "alias", [env]: "hit" },
      hitValue: "Path",
      result: `${t.expanded}: C:\\Users\\user\\bin`,
    },
    t.hkcu[5],
  );
  r.push({ event: "end" }, t.hkcu[6]);
  return r.frames;
}

function hkcrFrames(t: Text): Frame<RegState>[] {
  const r = new Recorder("hkcr", "reg query HKCR\\.txt /ve", t);
  const userClasses = join(HKCU, "Software", "Classes");
  const machineClasses = join(HKLM, "SOFTWARE", "Classes");
  const userTxt = join(userClasses, ".txt");
  const machineTxt = join(machineClasses, ".txt");
  const machineLog = join(machineClasses, ".log");
  r.push({}, t.hkcr[0]);
  r.reveal(userTxt);
  r.push(
    {
      event: "user",
      marks: { [HKCR]: "alias", [userTxt]: "hit" },
      ...show("hkcr", userTxt),
      notes: [{ label: t.found("1. HKCU"), path: "Software\\Classes\\.txt" }],
      result: `${t.defaultName} = MyEditor.txt`,
    },
    t.hkcr[1],
  );
  r.reveal(machineTxt);
  r.push(
    {
      event: "shadow",
      marks: { [HKCR]: "alias", [userTxt]: "hit", [machineTxt]: "shadow" },
      notes: [
        ...r.state.notes,
        { label: `2. HKLM: ${t.shadowed}`, path: "SOFTWARE\\Classes\\.txt" },
      ],
    },
    t.hkcr[2],
  );
  r.push(
    {
      event: "query",
      query: "reg query HKCR\\.log /ve",
      marks: { [HKCR]: "alias" },
      keyName: null,
      values: [],
      notes: [],
      result: null,
    },
    t.hkcr[3],
  );
  r.push(
    {
      event: "miss",
      marks: { [HKCR]: "alias", [userClasses]: "miss" },
      tags: { [userClasses]: t.noKey(".log") },
      notes: [{ label: t.missing("1. HKCU"), path: "Software\\Classes\\.log" }],
    },
    t.hkcr[4],
  );
  r.push(
    {
      event: "fallback",
      marks: { [HKCR]: "alias", [userClasses]: "miss", [machineLog]: "hit" },
      tags: { [userClasses]: t.noKey(".log") },
      ...show("hkcr", machineLog),
      notes: [...r.state.notes, { label: t.found("2. HKLM"), path: "SOFTWARE\\Classes\\.log" }],
      result: `${t.defaultName} = txtfile`,
    },
    t.hkcr[5],
  );
  r.push({ event: "end", marks: { [HKCR]: "alias", [machineLog]: "hit" } }, t.hkcr[6]);
  return r.frames;
}

function wow64Frames(t: Text): Frame<RegState>[] {
  const query = "reg query HKLM\\SOFTWARE\\ExampleApp /v InstallDir";
  const r = new Recorder("wow64", query, t);
  const app = join(HKLM, "SOFTWARE", "ExampleApp");
  const wowNode = join(HKLM, "SOFTWARE", "WOW6432Node");
  const app32 = join(wowNode, "ExampleApp");
  r.push({}, t.wow64[0]);
  r.reveal(app);
  r.push(
    {
      event: "read64",
      bits: 64,
      marks: { [app]: "hit" },
      ...show("wow64", app),
      hitValue: "InstallDir",
      notes: [{ label: t.bits64, path: "HKLM\\SOFTWARE\\ExampleApp" }],
      result: "C:\\Program Files\\ExampleApp",
    },
    t.wow64[1],
  );
  r.reveal(app32);
  r.push(
    {
      event: "redirect",
      bits: 32,
      marks: { [app]: "shadow", [app32]: "redirect" },
      keyName: null,
      values: [],
      notes: [{ label: t.bits32, path: "HKLM\\SOFTWARE\\WOW6432Node\\ExampleApp" }],
      result: null,
    },
    t.wow64[2],
  );
  r.push(
    {
      event: "read32",
      marks: { [app32]: "hit" },
      ...show("wow64", app32),
      hitValue: "InstallDir",
      result: "C:\\Program Files (x86)\\ExampleApp",
    },
    t.wow64[3],
  );
  r.push(
    {
      event: "flag",
      query: `${query} /reg:64`,
      marks: { [app]: "hit" },
      ...show("wow64", app),
      hitValue: "InstallDir",
      notes: [{ label: t.flag64, path: "HKLM\\SOFTWARE\\ExampleApp" }],
      result: "C:\\Program Files\\ExampleApp",
    },
    t.wow64[4],
  );
  r.push({ event: "end", marks: { [app]: "hit" }, hitValue: "InstallDir" }, t.wow64[5]);
  return r.frames;
}

export function registryFrames(scenario: RegScenario, locale: Locale): Frame<RegState>[] {
  const t = TEXT[locale];
  if (scenario === "hkcu") return hkcuFrames(t);
  if (scenario === "hkcr") return hkcrFrames(t);
  return wow64Frames(t);
}
