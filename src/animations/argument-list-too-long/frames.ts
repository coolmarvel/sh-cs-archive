// 인자가 너무 길 때 (OS-021, CASE-736). 새 프로그램에 건네는 인자와 환경은 크기가 정해진 자리 하나를 나눠 쓴다.
// 이름 하나가 차지하는 바이트를 실제로 셈해, 들어가는지와 몇 번에 나누는지를 구한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 스택 한도 8 MiB 의 4분의 1 */
export const LIMIT = 2_097_152;
/** 끝 표시 1 과 주소 8. 이름의 글자 수에 더한다 */
const EXTRA = 1 + 8;
/** 셸이 별을 편 이름 log-000001.txt 는 14글자, find 가 넘기는 ./log-000001.txt 는 16글자다 */
const STAR = 14;
const FOUND = 16;
export const PER_NAME = STAR + EXTRA;
export const PER_FOUND = FOUND + EXTRA;
export const FILES = 200_000;
/** xargs 가 한 번에 모으는 글자. 주소는 세지 않는다 */
export const BUFFER = 131_072;

/** 띄우는 프로그램 자신: /usr/bin/rm 과 끝 표시 12, rm 과 끝 표시 3, 주소 8 */
export const PROGRAM = 12 + 3 + 8;

export const size = (names: number, per = PER_NAME) => names * per;
export const fits = (names: number, env = 0) => size(names) + env + PROGRAM <= LIMIT;

/** xargs 가 rm 을 한 번 띄울 때 건네는 이름의 수. 명령의 이름 "rm" 과 끝 표시도 자리를 쓴다 */
export const BATCH = Math.floor((BUFFER - 3) / (FOUND + 1));
export const RUNS = Math.ceil(FILES / BATCH);

export interface ArgsState {
  command: string;
  /** 자리에 담으려는 것 */
  names: number;
  /** 이름 하나가 쓰는 바이트 */
  per: number;
  env: number;
  /** 결과 한 줄 */
  end: { text: string; ok: boolean } | null;
  /** xargs 로 나누어 건넬 때: 지금까지 띄운 횟수와 지운 파일 */
  batches: { runs: number; removed: number } | null;
  /** 자리를 쓰지 않는다: 새 프로그램을 띄우지 않는다 */
  noProgram: boolean;
  /** 이 시나리오에서 가장 넓은 것의 바이트. 그림의 폭을 이것에 맞춘다 */
  widest: number;
}

export const describe = ({
  command,
  names,
  per,
  env,
  end,
  batches,
  noProgram,
}: ArgsState): string =>
  [
    command,
    noProgram ? "no new program" : `${size(names, per) + env} of ${LIMIT} bytes`,
    ...(batches ? [`${batches.runs} runs, ${batches.removed} removed`] : []),
    ...(end ? [end.text] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<ArgsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (part: Partial<ArgsState>, ko: string, en: string): Frame<ArgsState> => ({
    state: {
      command: "",
      names: 0,
      per: PER_NAME,
      env: 0,
      end: null,
      batches: null,
      noProgram: false,
      widest: LIMIT,
      ...part,
    },
    caption: say(ko, en),
  });
  const rm = "rm *.txt";
  const piped = "find . -name '*.txt' -print0 | xargs -0 rm";
  const tooLong = { text: "Argument list too long (126)", ok: false };
  const batch = (runs: number) => ({ runs, removed: Math.min(runs * BATCH, FILES) });

  const list: Scenario<ArgsState>[] = [
    {
      label: say("별이 펴지면", "When the star expands"),
      frames: [
        frame(
          { command: rm },
          "새 프로그램에 건넬 인자와 환경은 자리 하나에 담깁니다. 한도는 2,097,152바이트입니다.",
          "Arguments and environment for a new program share one space of 2,097,152 bytes.",
        ),
        frame(
          { command: rm, names: 1000 },
          "셸이 별을 파일 이름으로 폅니다. 천 개면 이름 하나에 23바이트씩, 넉넉합니다.",
          "The shell expands the star into file names. A thousand names at 23 bytes each fit easily.",
        ),
        frame(
          { command: rm, names: FILES },
          "20만 개면 4,600,000바이트입니다. 자리의 두 배가 넘습니다.",
          "With 200,000 files it is 4,600,000 bytes, more than twice the space.",
        ),
        frame(
          { command: rm, names: FILES, end: tooLong },
          "커널이 거절합니다. rm 은 뜨지도 않았고, 말은 셸이 대신 적었습니다.",
          "The kernel refuses. rm never started; it was the shell that wrote the message.",
        ),
        frame(
          {
            command: "echo *.txt",
            names: 0,
            noProgram: true,
            end: { text: say("20만 개를 모두 찍음", "prints all 200,000"), ok: true },
          },
          "echo 는 셸의 내장 명령입니다. 새 프로그램이 없으니 이 한도도 없습니다.",
          "echo is built into the shell. No new program, so this limit does not apply.",
        ),
      ],
    },
    {
      label: say("나누어 건네기", "In batches"),
      frames: [
        frame(
          { command: piped, batches: { runs: 0, removed: 0 } },
          "이번에는 이름을 인자가 아니라 파이프로 흘려보냅니다. 파이프에는 이 한도가 없습니다.",
          "Now the names travel through a pipe instead of as arguments. A pipe has no such limit.",
        ),
        frame(
          { command: piped, names: BATCH, per: PER_FOUND, batches: batch(1) },
          "xargs 는 주소를 빼고 128 KiB 어치씩 모아 rm 을 띄웁니다. 한 번에 7,709개입니다.",
          "xargs collects 128 KiB at a time, not counting addresses, and starts rm: 7,709 names per run.",
        ),
        frame(
          { command: piped, names: BATCH, per: PER_FOUND, batches: batch(RUNS - 1) },
          "모이는 대로 rm 을 새로 띄웁니다. 스물다섯 번이면 192,725개입니다.",
          "Each time enough has gathered, a new rm starts. After 25 runs, 192,725 are gone.",
        ),
        frame(
          {
            command: piped,
            names: FILES - BATCH * (RUNS - 1),
            per: PER_FOUND,
            batches: batch(RUNS),
            end: { text: say("rm 을 26번 띄움", "rm started 26 times"), ok: true },
          },
          "마지막은 남은 7,275개입니다. 모두 26번에 끝났습니다.",
          "The last run takes the remaining 7,275. It took 26 runs in all.",
        ),
        frame(
          {
            command: "find . -name '*.txt' -delete",
            noProgram: true,
            batches: { runs: 0, removed: FILES },
            end: { text: say("새 프로그램 없음", "no new program"), ok: true },
          },
          "지우는 일이라면 find 가 직접 할 수도 있습니다. 건넬 것이 아예 없습니다.",
          "For deleting, find can do it by itself. Then there is nothing to hand over at all.",
        ),
      ],
    },
    {
      label: say("환경도 함께", "The environment too"),
      frames: [
        frame(
          { command: rm, names: 91_179 },
          "환경이 비어 있을 때 이런 이름은 91,179개까지입니다. 하나 몫은 rm 자신이 씁니다.",
          "With an empty environment, up to 91,179 such names fit. rm itself takes the room of one more.",
        ),
        frame(
          { command: rm, env: 1_000_000 },
          "이번에는 환경 변수가 많습니다. 이름을 담기도 전에 1,000,000바이트를 씁니다.",
          "Now there are many environment variables. They take 1,000,000 bytes before any name.",
        ),
        frame(
          { command: rm, names: 91_179, env: 1_000_000, end: tooLong },
          "조금 전에는 들어가던 이름이 넘칩니다. 말은 똑같이 인자가 길다고 나옵니다.",
          "The names that just fit now spill over. The message still blames the argument list.",
        ),
        frame(
          {
            command: rm,
            names: 47_701,
            env: 1_000_000,
            end: { text: say("꽉 채워 들어감", "just fits"), ok: true },
          },
          "이때는 47,701개까지입니다. 환경은 띄우는 프로그램마다 따라가기 때문입니다.",
          "Now the most is 47,701 names, because the environment goes along with every program.",
        ),
      ],
    },
  ];
  return list.map((scenario) => {
    const totals = scenario.frames.map(({ state }) => size(state.names, state.per) + state.env);
    const widest = Math.max(LIMIT, ...totals);
    const frames = scenario.frames.map((f) => ({ ...f, state: { ...f.state, widest } }));
    return { ...scenario, frames };
  });
}
