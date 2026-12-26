// 유닛 파일의 세 칸 (OS-010). 파일 글을 실제로 읽어 칸과 값으로 나누고, 명령마다 어느 칸을 보는지 단계로 남긴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 레슨 본문의 유닛 파일에서 장면에 필요한 줄만 */
export const UNIT_TEXT = `[Unit]
After=db.service

[Service]
ExecStart=/opt/app/server
Restart=on-failure

[Install]
WantedBy=multi-user.target
`;

export const SECTIONS = ["Unit", "Service", "Install"] as const;
export type Section = (typeof SECTIONS)[number];
export type UnitFile = Record<Section, Record<string, string>>;

/** 유닛 파일 읽기: [칸] 아래의 이름=값. 빈 줄과 주석(#, ;)은 건너뛴다 */
export function parseUnit(text: string): UnitFile {
  const file: UnitFile = { Unit: {}, Service: {}, Install: {} };
  let at: Section | null = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith(";")) continue;
    const head = SECTIONS.find((s) => line === `[${s}]`);
    if (head) at = head;
    else if (at) file[at][line.slice(0, line.indexOf("="))] = line.slice(line.indexOf("=") + 1);
  }
  return file;
}

export interface UnitFileState {
  /** 관리자가 친 명령 */
  command: "start" | "enable" | null;
  /** 이번 단계에 읽는 칸과 거기서 꺼낸 한 줄 */
  reading: Section | null;
  line: string | null;
  /** 도는 프로세스. alive 가 false 면 방금 죽은 것 */
  process: { pid: number; alive: boolean } | null;
  /** 부팅 때 띄울 목록에 링크가 있나 */
  linked: boolean;
  /** 이번 단계에 눈여겨볼 곳 */
  look: "install" | "list" | null;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: UnitFileState): string {
  const p = s.process ? `${s.process.pid} ${s.process.alive ? "running" : "dead"}` : "none";
  return `${s.command ?? "no command"} | reads ${s.reading ? `[${s.reading}] ${s.line}` : "nothing"} | process ${p} | boot list ${s.linked ? "app.service" : "empty"}`;
}

export function scenarios(locale: Locale): Scenario<UnitFileState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const file = parseUnit(UNIT_TEXT);
  const frames: Frame<UnitFileState>[] = [];
  let s: UnitFileState = {
    command: null,
    reading: null,
    line: null,
    process: null,
    linked: false,
    look: null,
  };
  const push = (next: Partial<UnitFileState>, ko: string, en: string) => {
    s = { ...s, reading: null, line: null, look: null, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  /** 한 칸에서 한 줄을 꺼낸다 */
  const read = (section: Section, key: string) => ({
    reading: section,
    line: `${key}=${file[section][key]}`,
  });

  push(
    {},
    "app.service 파일 한 장입니다. 칸 셋은 쓰이는 때가 저마다 다릅니다.",
    "One file, app.service. Its three sections are used at different times.",
  );
  push(
    { command: "start", ...read("Unit", "After") },
    "start 를 받으면 [Unit] 을 봅니다. db.service 다음에 시작하라고 적혀 있습니다.",
    "On start, systemd looks at [Unit]: this service starts after db.service.",
  );
  push(
    { ...read("Service", "ExecStart"), process: { pid: 4321, alive: true } },
    "[Service] 에 적힌 명령을 그대로 띄웁니다. PID 는 예시 값입니다.",
    "[Service] says what to run, and systemd starts it as is. The PID is an example.",
  );
  push(
    { process: { pid: 4321, alive: false } },
    "프로세스가 오류로 죽었습니다. systemd 는 부모라서 바로 압니다.",
    "The process dies with an error. systemd is its parent, so it knows at once.",
  );
  push(
    { ...read("Service", "Restart"), process: { pid: 4350, alive: true } },
    "[Service] 에 on-failure 라고 적혀 있어 새로 띄웁니다. PID 가 바뀝니다.",
    "[Service] also says to restart on failure, so a new process starts, with a new PID.",
  );
  push(
    { look: "install" },
    "여기까지 [Install] 은 한 번도 읽지 않았습니다. 지금 도는 일과 상관없습니다.",
    "So far [Install] has not been read once. It has nothing to do with running now.",
  );
  push(
    { command: "enable", ...read("Install", "WantedBy"), linked: true },
    "enable 만 [Install] 을 봅니다. 부팅 목록에 이 파일로 가는 링크가 생깁니다.",
    "Only enable reads [Install]. It puts a link to this file in the boot list.",
  );
  push(
    { look: "list" },
    "다음 부팅에는 이 목록을 보고 띄웁니다. 띄우고 지켜보는 일은 systemd 의 몫입니다.",
    "The next boot starts what this list names. Starting and watching is systemd's job.",
  );
  return [{ label: say("세 칸의 쓰임", "Three sections"), frames }];
}
