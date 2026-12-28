// 갱신 손실을 막는 세 방법: 한 문장, 읽으면서 붙들기, 버전 맞춰 보기 (DB-004). 순서를 돌리는 모형은 fix.ts.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { MOVES, describeFix, run, type FixState, type Way } from "./fix";

export function scenarios(locale: Locale): Scenario<FixState>[] {
  const ko = locale === "ko";
  const make = (label: string, way: Way, captions: string[]): Scenario<FixState> => ({
    label,
    frames: run(way, MOVES[way]).map((state, i): Frame<FixState> => ({
      state,
      caption: captions[i],
    })),
  });
  return [
    make(ko ? "한 문장으로 맡기면" : "Let one statement add", "one", [
      ko
        ? "A 에 100 이 있습니다. T1 은 50 을, T2 는 30 을 더해 달라고 문장 하나씩 보냅니다."
        : "A holds 100. T1 asks the database to add 50 and T2 asks it to add 30, one statement each.",
      ko
        ? "T1 의 문장이 A 의 줄을 붙들고 그 자리에서 셈합니다. 100 + 50 = 150 입니다."
        : "T1's statement takes hold of the row and does the sum right there: 100 + 50 = 150.",
      ko
        ? "T2 의 문장도 A 를 고치려 하지만, T1 이 끝날 때까지 기다립니다."
        : "T2's statement wants the same row, so it waits until T1 is finished.",
      ko
        ? "T1 이 확정합니다. A 는 150 이고 줄이 풀립니다."
        : "T1 commits. A is 150, and the row is free again.",
      ko
        ? "T2 의 문장이 이어집니다. 새로 확정된 150 을 보고 셈해 150 + 30 = 180 입니다."
        : "T2's statement goes on. It works from the newly committed 150, so 150 + 30 = 180.",
      ko
        ? "T2 가 확정합니다. 둘 다 들어가 A 는 180 입니다."
        : "T2 commits. Both deposits are in, and A is 180.",
    ]),
    make(ko ? "읽으면서 붙들면" : "Hold the row while reading", "hold", [
      ko
        ? "셈을 프로그램이 해야 할 때입니다. 둘 다 FOR UPDATE 를 붙여 읽기로 합니다."
        : "This time the program has to do the sum. Both of them read with FOR UPDATE.",
      ko
        ? "T1 이 읽어 100 을 받고 150 을 셈합니다. 읽기만 했는데 벌써 줄을 붙들었습니다."
        : "T1 reads 100 and works out 150. It has only read, and it already holds the row.",
      ko
        ? "T2 도 FOR UPDATE 로 읽으려 하지만 기다립니다. 아직 아무 값도 받지 못했습니다."
        : "T2 wants to read with FOR UPDATE too, but has to wait. It has no value yet.",
      ko
        ? "T1 이 150 을 씁니다. 줄은 여전히 T1 이 붙들고 있습니다."
        : "T1 writes 150. It is still holding the row.",
      ko
        ? "T1 이 확정합니다. A 는 150 이고 줄이 풀립니다."
        : "T1 commits. A is 150, and the row is free again.",
      ko
        ? "이제야 T2 의 읽기가 답을 받습니다. 150 이니 180 을 쓰기로 합니다."
        : "Only now does T2's read get its answer. It is 150, so T2 decides to write 180.",
      ko
        ? "T2 가 180 을 씁니다. T2 가 읽은 뒤로 A 를 고친 쪽은 없습니다."
        : "T2 writes 180. Nobody has changed A since T2 read it.",
      ko
        ? "T2 가 확정합니다. 둘 다 들어가 A 는 180 입니다."
        : "T2 commits. Both deposits are in, and A is 180.",
    ]),
    make(ko ? "버전을 맞춰 보면" : "Check the version", "version", [
      ko
        ? "줄에 버전 열을 두고, 고칠 때마다 1 을 올립니다. 읽을 때는 붙들지 않습니다."
        : "The row gets a version column that goes up by 1 at every change. Reading holds nothing.",
      ko
        ? "T1 이 읽습니다. A 는 100, 버전은 1 입니다. 150 을 쓰기로 합니다."
        : "T1 reads A 100 with version 1, and decides to write 150.",
      ko
        ? "T2 도 읽습니다. 똑같이 100 과 버전 1 입니다. 130 을 쓰기로 합니다."
        : "T2 reads the same 100 and version 1, and decides to write 130.",
      ko
        ? "T1 이 '버전이 1 이면 고치라'고 보냅니다. 맞으니 한 줄이 고쳐집니다."
        : 'T1 sends "change it if the version is 1". It is, so one row is changed.',
      ko
        ? "T1 이 확정합니다. A 는 150 이고, 버전도 2 로 올랐습니다."
        : "T1 commits. A is 150, and the version has gone up to 2.",
      ko
        ? "T2 도 '버전이 1 이면 고치라'고 보냅니다. 버전이 2 라 한 줄도 고치지 못합니다."
        : 'T2 also sends "change it if the version is 1". The version is 2, so no row is changed.',
      ko
        ? "0줄이면 그사이 누가 고쳤다는 뜻입니다. T2 는 다시 읽고 180 을 쓰기로 합니다."
        : "No rows means somebody got there first. T2 reads again and decides to write 180.",
      ko
        ? "T2 가 이번에는 '버전이 2 이면 고치라'고 보냅니다. 맞으니 한 줄이 고쳐집니다."
        : 'This time T2 sends "change it if the version is 2". It is, so one row is changed.',
      ko
        ? "T2 가 확정합니다. 둘 다 들어가 A 는 180, 버전은 3 입니다."
        : "T2 commits. Both deposits are in: A is 180, and the version is 3.",
    ]),
  ];
}

export const describe = (s: FixState): string => describeFix(s);
