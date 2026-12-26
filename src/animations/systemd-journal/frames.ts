// 저널 (OS-010): 서비스와 systemd 가 쓴 줄이 한곳에 모이고, journalctl 이 그 가운데서 골라 보인다.
// 중요도는 systemd 262 의 규칙을 따른다: 서비스가 화면에 쓴 줄은 info, 줄머리 <4> 는 warning,
// systemd 의 "Failed with result" 는 warning.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** syslog 의 중요도. 작을수록 중요하다 */
export const PRIORITY = { err: 3, warning: 4, notice: 5, info: 6 } as const;
export type Priority = keyof typeof PRIORITY;

export interface Line {
  id: number;
  /** 0 이 이번 부팅, -1 이 그 전 부팅 */
  boot: number;
  /** 줄이 딸린 유닛 */
  unit: string;
  /** 쓴 쪽 */
  from: string;
  priority: Priority;
  text: string;
}

export const LINES: readonly Line[] = [
  { id: 1, boot: -1, unit: "app", from: "server", priority: "info", text: "ready" },
  { id: 2, boot: 0, unit: "app", from: "systemd", priority: "info", text: "Started app" },
  { id: 3, boot: 0, unit: "app", from: "server", priority: "info", text: "db: no answer" },
  { id: 4, boot: 0, unit: "db", from: "db", priority: "warning", text: "disk 91% full" },
  { id: 5, boot: 0, unit: "app", from: "systemd", priority: "warning", text: "app failed" },
];

export interface Filter {
  unit?: string;
  boot?: number;
  priority?: Priority;
}

/** journalctl 이 고르는 줄. -p 는 적은 것과 그보다 중요한 것까지 */
export function match(line: Line, f: Filter): boolean {
  return (
    (f.unit === undefined || line.unit === f.unit) &&
    (f.boot === undefined || line.boot === f.boot) &&
    (f.priority === undefined || PRIORITY[line.priority] <= PRIORITY[f.priority])
  );
}

/** 서비스가 화면에 쓴 줄을 저널에 담는다. 줄머리 <N> 은 중요도로 읽고 뗀다 */
export function fromOutput(raw: string): Pick<Line, "priority" | "text"> {
  const head = /^<([0-7])>/.exec(raw);
  const level = head ? Number(head[1]) : PRIORITY.info;
  const priority = (Object.keys(PRIORITY) as Priority[]).find((p) => PRIORITY[p] === level);
  return { priority: priority ?? "info", text: raw.replace(/^<[0-7]>/, "") };
}

export function command(f: Filter): string {
  return [
    "journalctl",
    ...(f.unit ? [`-u ${f.unit}`] : []),
    ...(f.boot === 0 ? ["-b"] : []),
    ...(f.priority ? [`-p ${f.priority}`] : []),
  ].join(" ");
}

export interface JournalState {
  /** 저널에 든 줄 */
  lines: readonly Line[];
  /** 방금 들어온 줄 */
  fresh: number | null;
  /** 지금 친 명령의 조건. null 이면 아직 읽지 않는다 */
  filter: Filter | null;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: JournalState): string {
  const shown = s.filter ? s.lines.filter((l) => match(l, s.filter!)) : s.lines;
  const list = shown.map((l) => `${l.from} ${l.priority} "${l.text}"`).join(", ");
  const head = s.filter ? command(s.filter) : s.fresh ? `new line ${s.fresh}` : "journal";
  return `${head} | ${list || "empty"}`;
}

export function scenarios(locale: Locale): Scenario<JournalState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const collect = (n: number, ko: string, en: string): Frame<JournalState> => ({
    state: { lines: LINES.slice(0, n), fresh: n > 1 ? n : null, filter: null },
    caption: say(ko, en),
  });
  const read = (
    filter: Filter,
    ko: string,
    en: string,
    lines: readonly Line[] = LINES,
  ): Frame<JournalState> => ({
    state: { lines, fresh: null, filter },
    caption: say(ko, en),
  });
  const prefixed = LINES.map((l) => (l.id === 3 ? { ...l, ...fromOutput(`<4>${l.text}`) } : l));
  return [
    {
      label: say("모이기", "Collecting"),
      frames: [
        collect(
          1,
          "저널은 이 기계의 로그가 모이는 곳입니다. 지난 부팅의 줄이 하나 남아 있습니다.",
          "The journal is where this machine's logs gather. One line is left from last boot.",
        ),
        collect(
          2,
          "app 을 시작하자 systemd 가 한 줄을 남깁니다. 그 줄도 app 의 것으로 적힙니다.",
          "app is started, and systemd writes a line. It is filed under app as well.",
        ),
        collect(
          3,
          "app 이 화면에 찍은 글도 저널로 옵니다. 파일을 따로 두지 않아도 됩니다.",
          "What app prints comes here too. It does not need a log file of its own.",
        ),
        collect(
          4,
          "다른 서비스의 줄도 시간 순서대로 함께 쌓입니다.",
          "Lines from other services pile up as well, in order of time.",
        ),
        collect(
          5,
          "app 이 죽자 systemd 가 그 일을 적습니다. 이제 필요한 줄만 골라 봅니다.",
          "app dies, and systemd writes that down. Next: picking the lines you need.",
        ),
      ],
    },
    {
      label: say("골라 보기", "Picking"),
      frames: [
        read(
          {},
          "조건 없이 부르면 모든 줄이 나옵니다.",
          "Without conditions, every line is shown.",
        ),
        read(
          { unit: "app" },
          "-u app 은 app 이 쓴 줄과 systemd 가 app 에 대해 쓴 줄을 보여 줍니다.",
          "-u app shows what app wrote and what systemd wrote about app.",
        ),
        read(
          { unit: "app", boot: 0 },
          "-b 를 더하면 이번 부팅의 줄만 남습니다. 지난 부팅의 줄이 빠졌습니다.",
          "Add -b, and only this boot is left. The line from last boot is gone.",
        ),
        read(
          { unit: "app", boot: 0, priority: "warning" },
          "-p warning 은 경고와 그보다 중요한 줄입니다. app 이 쓴 원인이 빠졌습니다.",
          "-p warning keeps warnings and worse. The cause that app wrote is now missing.",
        ),
        read(
          { unit: "app", boot: 0, priority: "warning" },
          "app 이 줄 앞에 <4> 를 붙여 찍으면 warning 으로 담깁니다. 이제 원인도 보입니다.",
          "If app prints <4> in front of the line, it is stored as a warning and shows up.",
          prefixed,
        ),
      ],
    },
  ];
}
