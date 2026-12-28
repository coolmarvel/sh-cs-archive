// REPEATABLE READ: 첫 문장에서 찍은 스냅숏 한 장을 끝까지 쓴다 (DB-004). 앞 레슨과 같은 순서를 다시 돌린다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ONE, TWO } from "../read-committed/frames";
import { describePhoto, run, type Kind, type Move, type PhotoState } from "../read-committed/photo";

const ONE_AND_AGAIN: readonly Move[] = [
  ...ONE,
  { who: "T1", do: "end" },
  { who: "T1", do: "read" },
];

/** 사진을 언제 찍나: 시작한 뒤, 첫 문장 앞에서 한 번, 뒤에서 한 번 고친다 */
export const WHEN: readonly Move[] = [
  { who: "T1", do: "begin" },
  { who: "T2", do: "draft", change: { A: 111 } },
  { who: "T2", do: "commit" },
  { who: "T1", do: "read" },
  { who: "T2", do: "draft", change: { A: 122 } },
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
    frames: run(kind, "first", moves).map((state, i): Frame<PhotoState> => ({
      state,
      caption: captions[i],
    })),
  });
  return [
    make(ko ? "같은 줄을 세 번" : "One row, three times", "one", ONE_AND_AGAIN, [
      ko
        ? "앞 레슨과 같은 순서입니다. T1 이 A 를 세 번 읽고, 그사이 T2 가 A 를 고칩니다."
        : "The same order as last time. T1 reads A three times, and T2 changes it meanwhile.",
      ko
        ? "첫 문장이 스냅숏 1 을 찍고 100 을 읽습니다. 여기까지는 다른 것이 없습니다."
        : "The first statement takes snapshot 1 and reads 100. So far nothing is different.",
      ko
        ? "T2 가 A 를 150 으로 고칩니다. T1 은 스냅숏 1 을 버리지 않고 계속 들고 있습니다."
        : "T2 sets A to 150. T1 does not drop snapshot 1 but keeps holding on to it.",
      ko
        ? "둘째 문장도 스냅숏 1 에서 읽습니다. 100 입니다."
        : "The second statement reads from snapshot 1 as well. It gets 100.",
      ko
        ? "T2 가 확정해 A 는 150 이 되었습니다. 스냅숏 1 은 옛 모습 그대로입니다."
        : "T2 commits and A becomes 150. Snapshot 1 still shows the old picture.",
      ko
        ? "셋째 문장도 100 입니다. 세 답이 모두 같습니다."
        : "The third statement gets 100 too. All three answers agree.",
      ko
        ? "T1 이 끝납니다. 트랜잭션이 끝나야 스냅숏도 버립니다."
        : "T1 ends. Only when the transaction ends is the snapshot dropped.",
      ko
        ? "새 트랜잭션이라 답도 새로 적습니다. 첫 문장이 스냅숏 2 를 찍어 150 이 보입니다."
        : "A new transaction, so its answers start afresh. Its first statement takes snapshot 2 and sees 150.",
    ]),
    make(ko ? "두 계좌의 합" : "Adding two accounts", "two", TWO, [
      ko
        ? "T1 이 X 와 Y 를 따로 읽어 더합니다. 두 계좌의 합은 늘 100 입니다."
        : "T1 reads X and Y separately and adds them. The two accounts always total 100.",
      ko
        ? "첫 문장이 스냅숏 1 에서 X 50 을 읽습니다. 스냅숏에는 Y 50 도 함께 찍혔습니다."
        : "The first statement reads X 50 from snapshot 1. Y 50 is in the same picture.",
      ko
        ? "T2 가 X 에서 Y 로 40 을 옮깁니다. 아직 확정 전입니다."
        : "T2 moves 40 from X to Y. It is not committed yet.",
      ko
        ? "T2 가 확정합니다. 데이터베이스에는 10 과 90, 스냅숏에는 50 과 50 이 있습니다."
        : "T2 commits. The database holds 10 and 90, the snapshot 50 and 50.",
      ko
        ? "둘째 문장도 스냅숏 1 에서 Y 50 을 읽습니다. 합은 100, 같은 순간의 두 값입니다."
        : "The second statement reads Y 50 from snapshot 1. The total is 100: two values of one moment.",
    ]),
    make(ko ? "언제 찍나" : "When is it taken?", "one", WHEN, [
      ko
        ? "스냅숏은 정확히 언제 찍힐까요? BEGIN 일까요, 첫 문장일까요?"
        : "When exactly is the snapshot taken? At BEGIN, or at the first statement?",
      ko
        ? "T1 이 BEGIN 을 보냈습니다. 아직 스냅숏은 없습니다."
        : "T1 has sent BEGIN. There is no snapshot yet.",
      ko ? "T2 가 A 를 111 로 고칩니다." : "T2 changes A to 111.",
      ko
        ? "T2 가 확정합니다. T1 이 BEGIN 을 보낸 뒤의 일입니다."
        : "T2 commits. This happens after T1 sent BEGIN.",
      ko
        ? "T1 의 첫 SELECT 가 이제 스냅숏을 찍습니다. BEGIN 뒤에 바뀐 111 이 보입니다."
        : "T1's first SELECT takes the snapshot now. It sees 111, changed after BEGIN.",
      ko ? "T2 가 A 를 다시 122 로 고칩니다." : "T2 changes A once more, to 122.",
      ko
        ? "T2 가 확정합니다. 이번에는 스냅숏을 찍은 뒤입니다."
        : "T2 commits. This time the snapshot has already been taken.",
      ko
        ? "T1 의 둘째 답은 그대로 111 입니다. 스냅숏은 BEGIN 이 아니라 첫 문장에서 찍힙니다."
        : "T1's second answer is still 111. The first statement takes the snapshot, not BEGIN.",
    ]),
  ];
}

export const describe = (s: PhotoState): string => describePhoto(s);
