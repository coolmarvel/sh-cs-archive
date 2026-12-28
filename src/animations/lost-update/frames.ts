// 갱신 손실: 둘 다 같은 값을 읽고 셈해서 쓰면 한쪽이 덮인다 (DB-004).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { OVERLAP, describeDeposit, run, type DepositState, type Move } from "./deposit";

export const LOST: readonly Move[] = [...OVERLAP, { who: "T2", do: "commit" }];
export const RETRIED: readonly Move[] = [
  ...OVERLAP,
  { who: "T2", do: "again" },
  { who: "T2", do: "write" },
  { who: "T2", do: "commit" },
];

export function scenarios(locale: Locale): Scenario<DepositState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: DepositState[],
    captions: string[],
  ): Scenario<DepositState> => ({
    label,
    frames: states.map((state, i): Frame<DepositState> => ({ state, caption: captions[i] })),
  });
  const same = ko
    ? [
        "T1 이 A 를 읽습니다. 100 이니 150 을 쓰기로 합니다. 셈은 프로그램이 합니다.",
        "T2 도 A 를 읽습니다. 똑같이 100 이니 130 을 쓰기로 합니다.",
        "T1 이 150 을 씁니다. 확정할 때까지 A 의 줄은 T1 이 붙듭니다.",
        "T2 도 130 을 쓰려 하지만, T1 이 끝날 때까지 기다립니다.",
      ]
    : [
        "T1 reads A. It is 100, so T1 decides to write 150. The program does the sum.",
        "T2 reads A as well. It is 100 too, so T2 decides to write 130.",
        "T1 writes 150. Until it commits, T1 holds on to the row of A.",
        "T2 wants to write 130, but has to wait until T1 is finished.",
      ];
  return [
    make(ko ? "읽고 셈해서 쓰면" : "Read, add, write", run(false, LOST), [
      ko
        ? "A 에 100 이 있습니다. T1 은 50 을, T2 는 30 을 넣습니다. 둘 다 들어가면 180 입니다."
        : "A holds 100. T1 puts in 50 and T2 puts in 30. With both in, it should be 180.",
      ...same,
      ko
        ? "T1 이 확정합니다. A 는 150 이고, 줄이 풀려 T2 의 차례가 됩니다."
        : "T1 commits. A is 150, the row is free, and T2 can go on.",
      ko
        ? "T2 가 130 을 씁니다. A 가 100 이던 때에 셈한 값 그대로입니다."
        : "T2 writes 130, the value it worked out back when A was 100.",
      ko
        ? "T2 가 확정해 A 는 130 입니다. T1 이 넣은 50 이 오류 하나 없이 사라졌습니다."
        : "T2 commits and A is 130. The 50 from T1 is gone, without a single error.",
    ]),
    make(ko ? "늦은 쪽이 실패하면" : "The late one fails", run(true, RETRIED), [
      ko
        ? "같은 순서를 PostgreSQL 의 REPEATABLE READ 에서 다시 합니다."
        : "The same order once more, at REPEATABLE READ in PostgreSQL.",
      ...same,
      ko
        ? "T1 이 확정합니다. 여기까지는 앞과 똑같습니다."
        : "T1 commits. Up to here, everything went as before.",
      ko
        ? "이번에는 T2 의 쓰기가 오류로 끝납니다. T2 가 읽은 뒤에 A 가 바뀌었기 때문입니다."
        : "This time T2's write ends in an error, because A has changed since T2 read it.",
      ko
        ? "T2 는 되돌리고 처음부터 다시 합니다. 이번에 읽은 A 는 150 이니 180 을 쓰기로 합니다."
        : "T2 rolls back and starts over. This time it reads 150, so it decides to write 180.",
      ko
        ? "T2 가 180 을 씁니다. 읽은 뒤에 A 를 바꾼 쪽이 없으니 그대로 써집니다."
        : "T2 writes 180. Nobody has changed A since it read, so the write goes through.",
      ko
        ? "T2 가 확정합니다. 두 입금이 모두 들어가 A 는 180 입니다."
        : "T2 commits. Both deposits are in, and A is 180.",
    ]),
  ];
}

export const describe = (s: DepositState): string => describeDeposit(s);
