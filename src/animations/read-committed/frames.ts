// READ COMMITTED: 문장마다 스냅숏을 새로 찍는다 (DB-004).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { describePhoto, run, type Kind, type Move, type PhotoState } from "./photo";

export const ONE: readonly Move[] = [
  { who: "T1", do: "read" },
  { who: "T2", do: "draft", change: { A: 150 } },
  { who: "T1", do: "read" },
  { who: "T2", do: "commit" },
  { who: "T1", do: "read" },
];
export const TWO: readonly Move[] = [
  { who: "T1", do: "read", key: "X" },
  { who: "T2", do: "draft", change: { X: 10, Y: 90 } },
  { who: "T2", do: "commit" },
  { who: "T1", do: "read", key: "Y" },
];
export const TASKS: readonly Move[] = [
  { who: "T1", do: "read" },
  { who: "T2", do: "draft", change: { "3": 1 } },
  { who: "T2", do: "commit" },
  { who: "T1", do: "read" },
];

export function scenarios(locale: Locale): Scenario<PhotoState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    kind: Kind,
    moves: readonly Move[],
    captions: string[],
  ): Scenario<PhotoState> => ({
    label,
    frames: run(kind, "statement", moves).map((state, i): Frame<PhotoState> => ({
      state,
      caption: captions[i],
    })),
  });
  return [
    make(ko ? "같은 줄을 세 번" : "One row, three times", "one", ONE, [
      ko
        ? "T1 이 한 트랜잭션 안에서 A 를 세 번 읽습니다. 그사이 T2 가 A 를 고칩니다."
        : "T1 reads A three times in one transaction. Meanwhile T2 changes A.",
      ko
        ? "첫 문장이 스냅숏 1 을 찍고 거기서 읽습니다. 답은 100 입니다."
        : "The first statement takes snapshot 1 and reads from it. The answer is 100.",
      ko
        ? "문장이 끝나면 스냅숏은 버립니다. T2 가 A 를 150 으로 고쳤지만 확정 전입니다."
        : "When a statement ends, its snapshot is dropped. T2 sets A to 150, uncommitted.",
      ko
        ? "둘째 문장은 스냅숏 2 를 새로 찍습니다. 확정된 값이 아직 100 이라 답도 100 입니다."
        : "The second statement takes snapshot 2. The committed value is still 100, so is the answer.",
      ko
        ? "T2 가 확정합니다. 이제 확정된 A 는 150 입니다."
        : "T2 commits. The committed A is now 150.",
      ko
        ? "셋째 문장이 찍은 스냅숏 3 에는 150 이 있습니다. 같은 트랜잭션인데 답이 바뀌었습니다."
        : "Snapshot 3, taken by the third statement, holds 150. Same transaction, different answer.",
    ]),
    make(ko ? "두 계좌의 합" : "Adding two accounts", "two", TWO, [
      ko
        ? "T1 이 X 와 Y 를 따로 읽어 더합니다. 두 계좌의 합은 늘 100 입니다."
        : "T1 reads X and Y separately and adds them. The two accounts always total 100.",
      ko
        ? "스냅숏 1 에는 Y 도 찍혔지만, 첫 문장은 X 만 묻습니다. 답은 50 입니다."
        : "Snapshot 1 holds Y as well, but the first statement only asks for X. It gets 50.",
      ko
        ? "그사이 T2 가 X 에서 Y 로 40 을 옮깁니다. 두 줄을 함께 고쳤고 아직 확정 전입니다."
        : "Meanwhile T2 moves 40 from X to Y. It changes both rows together, not yet committed.",
      ko
        ? "T2 가 확정합니다. X 10, Y 90 이니 합은 여전히 100 입니다."
        : "T2 commits. X is 10 and Y is 90, so the total is still 100.",
      ko
        ? "둘째 문장은 새 스냅숏에서 Y 90 을 읽습니다. T1 의 합은 140, 어느 순간에도 없던 값입니다."
        : "The second statement reads Y 90 from a new snapshot. T1's total is 140, which never existed.",
    ]),
    make(ko ? "줄 세기" : "Counting rows", "tasks", TASKS, [
      ko
        ? "이번에는 표 전체를 두 번 셉니다. 작업은 3시간과 4시간 두 건입니다."
        : "This time T1 counts a whole table twice. There are two tasks, 3 hours and 4 hours.",
      ko
        ? "첫 문장의 답은 2건 7시간입니다. 이 두 줄은 끝까지 아무도 고치지 않습니다."
        : "The first answer is 2 rows, 7 hours. Nobody will change these two rows.",
      ko
        ? "T2 가 1시간짜리 작업을 새로 넣습니다. 아직 확정 전입니다."
        : "T2 inserts a new one-hour task. It is not committed yet.",
      ko
        ? "T2 가 확정합니다. 표는 세 줄이 되었습니다."
        : "T2 commits. The table now has three rows.",
      ko
        ? "둘째 문장의 답은 3건 8시간입니다. 없던 줄이 유령처럼 나타났습니다."
        : "The second answer is 3 rows, 8 hours. A row that was not there has appeared, like a phantom.",
    ]),
  ];
}

export const describe = (s: PhotoState): string => describePhoto(s);
