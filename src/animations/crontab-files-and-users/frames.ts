// crontab 이 사는 세 곳과 누구로 도나 (OS-012). 파일을 받아들이는 규칙은 데비안 cron 3.0pl1 의
// database.c(이름, 바뀐 때)와 entry.c(사용자 칸), user.c(한 줄이 틀리면 파일째 버림)를 줄인 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { parseLine } from "../crontab-five-fields/model";

/** 이 기계에 있는 계정 */
const ACCOUNTS = ["root", "app", "www"];

export interface CronTable {
  id: "own" | "etc" | "drop";
  /** 화면에 보이는 자리 */
  place: string;
  line: string;
}

export type Verdict =
  | { kind: "ok"; user: string; command: string }
  /** 이름에 점 같은 글자가 있어 읽지 않는다. 기록도 없다 */
  | { kind: "skipped" }
  /** 사용자 칸의 말이 계정이 아니라 파일째 버린다. 기록은 남는다 */
  | { kind: "rejected"; user: string };

/** cron 이 파일 하나를 받아들이나 */
export function accept(table: CronTable): Verdict {
  const parts = table.line.split(" ");
  parseLine(table.line);
  if (table.id === "own") return { kind: "ok", user: "app", command: parts.slice(5).join(" ") };
  const name = table.place.split("/").at(-1)!;
  if (table.id === "drop" && !/^[A-Za-z0-9_-]+$/.test(name)) return { kind: "skipped" };
  const user = parts[5];
  if (!ACCOUNTS.includes(user)) return { kind: "rejected", user };
  return { kind: "ok", user, command: parts.slice(6).join(" ") };
}

const OWN: CronTable = { id: "own", place: "app", line: "0 2 * * * backup.sh" };
const ETC: CronTable = { id: "etc", place: "/etc/crontab", line: "17 * * * * root hourly.sh" };
const DROP: CronTable = {
  id: "drop",
  place: "/etc/cron.d/report",
  line: "5 4 * * * www report.sh --all",
};

export interface PlacesState {
  kind: "places";
  tables: CronTable[];
  /** 지금 보는 표 */
  look: CronTable["id"] | null;
  /** 결과가 보이는 표들 */
  shown: CronTable["id"][];
}

export interface ReloadState {
  kind: "reload";
  clock: string;
  disk: string;
  /** 디스크의 표가 바뀐 시각 */
  changed: string;
  memory: string;
  /** cron 이 지금 하는 일 */
  act: "sleep" | "reread" | "compare";
  runs: boolean;
}

export type FilesState = PlacesState | ReloadState;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: FilesState): string {
  if (s.kind === "reload")
    return `${s.clock} | on disk: ${s.disk} (changed ${s.changed}) | in memory: ${s.memory} | ${s.act}${s.runs ? " | runs" : ""}`;
  return s.tables
    .map((t) => {
      const v = accept(t);
      const result = !s.shown.includes(t.id)
        ? ""
        : v.kind === "ok"
          ? ` -> ${v.command} as ${v.user}`
          : ` -> ${v.kind}`;
      return `${s.look === t.id ? "[look] " : ""}${t.place}: ${t.line}${result}`;
    })
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<FilesState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: FilesState, ko: string, en: string): Frame<FilesState> => ({
    state,
    caption: say(ko, en),
  });
  const places = (
    look: PlacesState["look"],
    shown: PlacesState["shown"],
    drop = DROP,
  ): PlacesState => ({ kind: "places", tables: [OWN, ETC, drop], look, shown });

  const OLD = "0 2 * * * backup.sh";
  const NEW = "1 10 * * * backup.sh";
  const reload = (part: Omit<ReloadState, "kind">): ReloadState => ({ kind: "reload", ...part });

  return [
    {
      label: say("세 곳의 표", "Three places"),
      frames: [
        step(
          places(null, []),
          "cron 이 읽는 표는 세 곳에 있습니다. 맨 위가 개인 표, 아래 둘이 시스템 표입니다.",
          "cron reads tables from three places: a personal one on top, two system ones below.",
        ),
        step(
          places("own", ["own"]),
          "개인 표에는 사용자 칸이 없습니다. 명령은 표의 주인인 app 으로 돕니다.",
          "A personal table has no user column. The command runs as the table's owner, app.",
        ),
        step(
          places("etc", ["own", "etc"]),
          "시스템 표는 시각 다음에 사용자 칸이 하나 더 있습니다. 이 줄은 root 로 돕니다.",
          "A system table has one more column after the time: the user. This line runs as root.",
        ),
        step(
          places("drop", ["own", "etc", "drop"]),
          "/etc/cron.d 에는 프로그램마다 파일을 하나씩 둡니다. 모양은 /etc/crontab 과 같습니다.",
          "/etc/cron.d holds one file per program, in the same form as /etc/crontab.",
        ),
        step(
          places("drop", ["own", "etc", "drop"], { ...DROP, line: "5 4 * * * report.sh --all" }),
          "사용자 칸을 빠뜨렸습니다. report.sh 라는 사용자가 없어 파일째 무시됩니다.",
          "The user column is missing. There is no user named report.sh: the file is ignored.",
        ),
        step(
          places("drop", ["own", "etc", "drop"], { ...DROP, place: "/etc/cron.d/report.cron" }),
          "이름에 점이 든 파일은 읽지 않습니다. 이때는 기록도 남지 않습니다.",
          "A file with a dot in its name is not read at all, and nothing is logged.",
        ),
        step(
          places(null, ["own", "etc", "drop"]),
          "이름과 줄을 바로잡으면 셋 다 읽힙니다. 누구로 도는지는 표마다 다르게 정해집니다.",
          "With the name and the line fixed, all three work, each with its own way to pick the user.",
        ),
      ],
    },
    {
      label: say("고친 뒤", "After an edit"),
      frames: [
        step(
          reload({
            clock: "10:00:00",
            disk: OLD,
            changed: "09:12",
            memory: OLD,
            act: "compare",
            runs: false,
          }),
          "cron 은 표를 메모리에 쥐고 매분 견줍니다. 이 줄은 새벽 2시 것이라 지금은 돌지 않습니다.",
          "cron keeps the table in memory and compares each minute. This line is for 2 a.m.",
        ),
        step(
          reload({
            clock: "10:00:20",
            disk: NEW,
            changed: "10:00",
            memory: OLD,
            act: "sleep",
            runs: false,
          }),
          "10:01 에 돌게 고쳐 저장했습니다. 디스크의 표만 바뀌었고 cron 은 자고 있습니다.",
          "You change it to 10:01 and save. Only the table on disk changes; cron is asleep.",
        ),
        step(
          reload({
            clock: "10:01:00",
            disk: NEW,
            changed: "10:00",
            memory: NEW,
            act: "reread",
            runs: false,
          }),
          "깨어난 cron 은 먼저 표가 바뀐 때를 봅니다. 달라졌으니 이 표를 다시 읽습니다.",
          "On waking, cron first checks when tables changed. This one did, so it is read again.",
        ),
        step(
          reload({
            clock: "10:01:00",
            disk: NEW,
            changed: "10:00",
            memory: NEW,
            act: "compare",
            runs: true,
          }),
          "그다음에 견줍니다. 10:01 이 맞아 바로 돕니다. cron 을 다시 시작할 필요가 없습니다.",
          "Then it compares. 10:01 matches, so it runs. There was no need to restart cron.",
        ),
      ],
    },
  ];
}
