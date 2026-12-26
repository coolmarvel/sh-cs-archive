// cron 작업의 출력이 가는 곳 (OS-012). 데비안 cron 3.0pl1 의 do_command.c 가 하는 일을 줄였다: 작업이 끝날 때까지
// 출력을 모으고, 보낼 사람과 메일 프로그램이 있으면 메일로 보내고, 없으면 버린다. 종료 값은 기록하지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Stream = "out" | "err";
/** 출력 한 줄이 지금 있는 자리 */
export type Spot = "job" | "cron" | "mail" | "gone" | "file";

export interface Setup {
  /** 출력을 이어 적을 파일이 있나 (>> 파일) */
  toFile: boolean;
  /** 표준 오류도 함께 보내나 (2>&1) */
  errToo: boolean;
  /** 메일을 보내는 프로그램이 깔려 있나 */
  mailer: boolean;
}

/** 한 줄이 마지막에 닿는 곳 */
export function destination(stream: Stream, setup: Setup): Spot {
  if (setup.toFile && (stream === "out" || setup.errToo)) return "file";
  return setup.mailer ? "mail" : "gone";
}

export interface OutputState extends Setup {
  spots: Record<Stream, Spot>;
  /** 저널에 남은 줄: 띄웠다는 것뿐인가, 버렸다는 말도 있나 */
  journal: "started" | "discarded";
}

export const commandOf = (s: Setup) =>
  `report.sh${s.toFile ? " >> report.log" : ""}${s.errToo ? " 2>&1" : ""}`;

export const journalOf = (s: OutputState) =>
  s.journal === "started" ? `(app) CMD (${commandOf(s)})` : "No MTA installed, discarding output";

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: OutputState): string {
  return `${commandOf(s)} | mail program: ${s.mailer ? "yes" : "no"} | stdout: ${s.spots.out} | stderr: ${s.spots.err} | journal: ${journalOf(s)}`;
}

export function scenarios(locale: Locale): Scenario<OutputState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: OutputState, ko: string, en: string): Frame<OutputState> => ({
    state,
    caption: say(ko, en),
  });
  const plain: Setup = { toFile: false, errToo: false, mailer: true };
  const none: Setup = { ...plain, mailer: false };
  const half: Setup = { toFile: true, errToo: false, mailer: false };
  const both: Setup = { ...half, errToo: true };
  const at = (setup: Setup, spot: Spot): OutputState => ({
    ...setup,
    spots: { out: spot, err: spot },
    journal: "started",
  });
  const end = (setup: Setup): OutputState => {
    const spots = { out: destination("out", setup), err: destination("err", setup) };
    const gone = spots.out === "gone" || spots.err === "gone";
    return { ...setup, spots, journal: gone ? "discarded" : "started" };
  };

  return [
    {
      label: say("적지 않으면", "With no redirection"),
      frames: [
        step(
          at(plain, "job"),
          "작업이 두 줄을 찍었습니다. 하나는 표준 출력, 하나는 표준 오류입니다. 화면은 없습니다.",
          "The job printed two lines: one to standard output, one to standard error. No screen.",
        ),
        step(
          at(plain, "cron"),
          "cron 은 둘을 가리지 않고 모아 두고 작업이 끝나기를 기다립니다.",
          "cron collects both alike and waits until the job has ended.",
        ),
        step(
          end(plain),
          "메일을 보내는 프로그램이 있으면, 모은 출력을 표의 주인에게 메일로 보냅니다.",
          "If a mail program is installed, the collected output is mailed to the table's owner.",
        ),
        step(
          end(none),
          "그런 프로그램이 없으면 출력을 버리고, 버렸다는 사실만 기록합니다.",
          "Without such a program the output is thrown away, and only that fact is logged.",
        ),
      ],
    },
    {
      label: say("파일로 남기기", "Into a file"),
      frames: [
        step(
          at(half, "job"),
          "그래서 출력을 파일에 이어 적게 합니다. >> 는 표준 출력만 옮깁니다.",
          "So we append the output to a file. >> redirects standard output only.",
        ),
        step(
          end(half),
          "보통 줄은 파일에 남았는데, 정작 필요한 오류 줄은 cron 에게 가서 버려졌습니다.",
          "The normal line is in the file, but the one that matters, the error, was thrown away.",
        ),
        step(
          at(both, "job"),
          "뒤에 2>&1 을 붙입니다. 표준 오류도 표준 출력이 가는 곳으로 보내라는 뜻입니다.",
          "Now add 2>&1: send standard error to wherever standard output goes.",
        ),
        step(
          end(both),
          "두 줄이 모두 파일에 남습니다. cron 에게는 아무것도 오지 않아 메일도 없습니다.",
          "Both lines are in the file. Nothing reaches cron, so there is no mail either.",
        ),
      ],
    },
  ];
}
