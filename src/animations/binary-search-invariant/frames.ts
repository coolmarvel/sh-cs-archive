// 불변식: 있다면 이 안에 있다 (DSA-007). lo 와 hi 가 지키는 약속과, 약속은 맞는데도 틀리는 두 가지 실수를 실제로 돌린다.
// 실수 하나는 본 칸을 빼지 않아 끝나지 않고, 다른 하나는 한 칸 남았을 때 멈춰 그 칸을 보지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const VALUES = [4, 9, 15, 22, 31, 40, 52, 67] as const;

export type Way = "right" | "stuck" | "early";

export interface Round {
  /** 몇 바퀴째인가. 0 은 시작하기 전 */
  round: number;
  /** 이 바퀴가 끝난 뒤의 양 끝 */
  lo: number;
  hi: number;
  /** 이 바퀴에 본 칸 */
  mid: number | null;
  /** 찾았으면 번호, 없다고 답했으면 -1 */
  answer: number | null;
}

/** right 는 바른 규칙, stuck 은 lo = mid 로 두는 실수, early 는 lo 와 hi 가 같아지면 멈추는 실수 */
export function run(way: Way, key: number, limit = 12): Round[] {
  let lo = 0;
  let hi = VALUES.length - 1;
  const rounds: Round[] = [{ round: 0, lo, hi, mid: null, answer: null }];
  for (let round = 1; round <= limit; round++) {
    const go = way === "early" ? lo < hi : lo <= hi;
    if (!go) {
      rounds.push({ round, lo, hi, mid: null, answer: -1 });
      return rounds;
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (VALUES[mid] === key) {
      rounds.push({ round, lo, hi, mid, answer: mid });
      return rounds;
    }
    if (VALUES[mid] < key) lo = way === "stuck" ? mid : mid + 1;
    else hi = mid - 1;
    rounds.push({ round, lo, hi, mid, answer: null });
  }
  return rounds;
}

export interface PromiseState extends Round {
  way: Way;
  key: number;
}

export function scenarios(locale: Locale): Scenario<PromiseState>[] {
  const ko = locale === "ko";
  const frame = (way: Way, key: number, r: Round, caption: string): Frame<PromiseState> => ({
    state: { ...r, way, key },
    caption,
  });
  const right = run("right", 52);
  const stuck = run("stuck", 67);
  const early = run("early", 67);
  return [
    {
      label: ko ? "약속 지키기" : "Keeping the promise",
      frames: [
        frame(
          "right",
          52,
          right[0],
          ko
            ? "52 를 찾습니다. 있다면 lo 와 hi 사이에 있습니다. 처음에는 배열 전체라 당연한 말입니다."
            : "We look for 52. If it exists, it is between lo and hi. That is the whole array, so it is true.",
        ),
        frame(
          "right",
          52,
          right[1],
          ko
            ? "3번은 22 입니다. 3번까지는 모두 52 보다 작으니 lo 를 4 로 옮겨도 약속이 지켜집니다."
            : "Number 3 is 22. All up to 3 are less than 52, so lo can go to 4 and the promise still holds.",
        ),
        frame(
          "right",
          52,
          right[2],
          ko
            ? "5번은 40 입니다. lo 는 6 이 됩니다. 방금 본 5번은 답이 아니니 함께 뺍니다."
            : "Number 5 is 40, so lo becomes 6. Number 5 itself is not the answer and goes out as well.",
        ),
        frame(
          "right",
          52,
          right[3],
          ko
            ? "6번이 52 입니다. 없었다면 lo 가 hi 를 지나쳐, 볼 칸이 하나도 남지 않았을 것입니다."
            : "Number 6 is 52. Had it been missing, lo would have passed hi with no cell left between them.",
        ),
      ],
    },
    {
      label: ko ? "본 칸을 남기면" : "Keeping the middle",
      frames: [
        frame(
          "stuck",
          67,
          stuck[3],
          ko
            ? "67 을 찾습니다. lo 를 mid + 1 대신 mid 로 옮기도록 잘못 짰습니다. 세 바퀴를 돌았습니다."
            : "We look for 67. By mistake, lo goes to mid instead of mid + 1. Three rounds are done.",
        ),
        frame(
          "stuck",
          67,
          stuck[4],
          ko
            ? "6번과 7번의 가운데는 6번입니다. 52 가 작아서 lo 를 옮기는데, 옮긴 자리가 또 6 입니다."
            : "The middle of 6 and 7 is 6. Its 52 is less, so lo moves. But it moves to 6, where it was.",
        ),
        frame(
          "stuck",
          67,
          stuck[5],
          ko
            ? "다음 바퀴도 똑같습니다. 남은 칸이 하나도 줄지 않았습니다."
            : "The next round is the same. Not a single cell has gone.",
        ),
        frame(
          "stuck",
          67,
          { ...stuck[5], round: 1000 },
          ko
            ? "천 바퀴를 돌아도 그대로입니다. 프로그램은 오류 없이 영영 끝나지 않습니다."
            : "After a thousand rounds nothing has changed. There is no error, and the program never ends.",
        ),
      ],
    },
    {
      label: ko ? "한 칸 남기고 멈추면" : "Stopping one short",
      frames: [
        frame(
          "early",
          67,
          early[0],
          ko
            ? "67 을 찾습니다. 이번에는 lo 와 hi 가 같아지면 멈추도록 잘못 짰습니다."
            : "We look for 67. This time the mistake is to stop as soon as lo and hi are equal.",
        ),
        frame(
          "early",
          67,
          early[2],
          ko
            ? "두 바퀴를 돌아 6번과 7번이 남았습니다. 여기까지는 문제가 없습니다."
            : "After two rounds, numbers 6 and 7 are left. So far nothing is wrong.",
        ),
        frame(
          "early",
          67,
          early[3],
          ko
            ? "6번의 52 가 작아 lo 가 7 이 되었습니다. lo 와 hi 가 같아졌습니다."
            : "The 52 at number 6 is less, so lo becomes 7. Now lo and hi are equal.",
        ),
        frame(
          "early",
          67,
          early[4],
          ko
            ? "한 칸이 남았는데 보지 않고 없다고 답합니다. 67 은 바로 그 칸에 있습니다."
            : "One cell is left, but it stops without a look and says 67 is missing. It is in that very cell.",
        ),
      ],
    },
  ];
}

export function describe(s: PromiseState): string {
  const now = s.mid === null ? "" : `, looked at ${s.mid} (${VALUES[s.mid]})`;
  const end = s.answer === null ? "" : s.answer < 0 ? ", says not found" : `, found at ${s.answer}`;
  return `looking for ${s.key}, round ${s.round}: lo ${s.lo}, hi ${s.hi}${now}${end}`;
}
