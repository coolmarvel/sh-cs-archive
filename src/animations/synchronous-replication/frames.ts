// 확정했다는 답을 언제 하나: 대기 서버를 기다리지 않을 때, 기다릴 때, 어디까지 기다릴지의 다섯 가지 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Cluster } from "./cluster";
import { describeCommits, snapshot, type CommitState } from "./commit-state";

/** synchronous_commit 의 값과, 확정 기록이 어디에 닿으면 답하는지. 앞에서 뒤로 차례로 닿는다 */
export const LEVELS = ["off", "local", "remote_write", "on", "remote_apply"] as const;
/** 한쪽에 5밀리초 걸리는 길에서 확정 하나에 걸린 시간의 가운데 값(ms) */
export const TOOK = [0.1, 0.2, 11.3, 11.4, 11.5] as const;

export interface LevelState {
  kind: "levels";
  /** 확정 기록이 닿은 자리. 0 은 주 서버의 메모리 */
  reached: number;
  /** 잰 시간을 함께 보일까 */
  times: boolean;
}
export type SyncState = CommitState | LevelState;

export function scenarios(locale: Locale): Scenario<SyncState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: SyncState[], captions: string[]): Scenario<SyncState> => ({
    label,
    frames: captions.map((caption, i): Frame<SyncState> => ({ state: states[i], caption })),
  });
  const begin = (need: number) => new Cluster({ A: 100 }, need).commit("T1", "A", 100).follow();
  const see = (c: Cluster, look: Parameters<typeof snapshot>[2] = {}) =>
    snapshot(c, ["A"], { standbyReads: true, ...look });

  const loose = begin(0);
  const alone = [see(loose)];
  loose.commit("T2", "A", 70);
  alone.push(see(loose));
  loose.losePrimary();
  alone.push(see(loose), see(loose, { lost: true }));

  const strict = begin(1);
  const together = [see(strict)];
  strict.commit("T2", "A", 70);
  together.push(see(strict));
  strict.receive();
  together.push(see(strict, { crossing: [{ commit: 1, to: 0 }] }));
  strict.report();
  together.push(see(strict, { reports: [{ commit: 1, from: 0 }] }));
  strict.replay().losePrimary();
  together.push(see(strict));

  const levels = [
    ...LEVELS.map((_, reached): LevelState => ({ kind: "levels", reached, times: false })),
    { kind: "levels", reached: LEVELS.length - 1, times: true } as const,
  ];

  return [
    make(ko ? "기다리지 않으면" : "Not waiting", alone, [
      ko
        ? "두 서버 모두 A=100입니다. 주 서버는 대기 서버를 기다리지 않게 되어 있습니다."
        : "A is 100 on both servers. The primary is set not to wait for the standby.",
      ko
        ? "T2 가 A 를 70으로 고칩니다. 주 서버의 디스크에 내려가자 바로 확정했다고 답합니다."
        : "T2 changes A to 70. As soon as that is on the primary's disk, T2 is told it has committed.",
      ko
        ? "그 기록이 건너가기 전에 주 서버를 잃었습니다."
        : "The primary is lost before that record has crossed.",
      ko
        ? "대기 서버가 일을 이어받으면 A 는 100입니다. 확정했다고 답한 70이 사라졌습니다."
        : "If the standby takes over, A is 100. The 70 that was reported as committed is gone.",
    ]),
    make(ko ? "기다리면" : "Waiting", together, [
      ko
        ? "이번에는 대기 서버의 답을 기다리게 했습니다. 두 서버 모두 A=100입니다."
        : "This time the primary has to wait for the standby. A is 100 on both servers.",
      ko
        ? "T2 의 기록이 주 서버의 디스크에 내려갔습니다. 아직 답하지 않고, 읽으면 100입니다."
        : "T2's record is on the primary's disk. There is no answer yet, and a read still gets 100.",
      ko
        ? "로그가 대기 서버로 건너갑니다. 대기 서버도 제 디스크에 내리는 중입니다."
        : "The log crosses to the standby, which is now flushing it to its own disk as well.",
      ko
        ? "내렸다는 답이 돌아오자 그제야 T2 에 확정했다고 답합니다. 이제 읽으면 70입니다."
        : "The news of the flush comes back. Only now is T2 told, and a read gets 70.",
      ko
        ? "주 서버를 잃었습니다. 대기 서버가 디스크의 로그를 다시 하니 70이 나옵니다. 답한 그대로입니다."
        : "The primary is lost. The standby replays the log on its disk, and a read gets 70, as promised.",
    ]),
    make(ko ? "어디까지 기다릴까" : "How far to wait", levels, [
      ko
        ? "확정 기록이 주 서버의 메모리에 있습니다. off 라면 여기서 벌써 답합니다."
        : "The commit record is in the primary's memory. With off, the answer is given already here.",
      ko
        ? "주 서버의 디스크에 내려갔습니다. local 은 여기까지만 기다립니다."
        : "It is flushed to the primary's disk. That is as far as local waits.",
      ko
        ? "대기 서버가 받아 제 운영체제에 넘겼습니다. remote_write 는 여기까지 기다립니다."
        : "The standby has handed it to its operating system. remote_write waits up to here.",
      ko
        ? "대기 서버의 디스크에 내려갔습니다. 기본값인 on 은 여기까지 기다립니다."
        : "It is flushed to the standby's disk. The default, on, waits up to here.",
      ko
        ? "대기 서버가 다시 했습니다. 이제 거기서도 보입니다. remote_apply 가 기다리는 곳입니다."
        : "The standby has replayed it, so it shows there too. remote_apply waits for this.",
      ko
        ? "한쪽에 5밀리초 걸리는 길에서 잰 시간입니다. 네트워크를 건너는 데서 크게 뜁니다."
        : "Times measured with 5 ms each way in between. The big jump is crossing the network.",
    ]),
  ];
}

export function describe(s: SyncState): string {
  if (s.kind === "commit") return describeCommits(s);
  const place = [
    "주 서버 메모리",
    "주 서버 디스크",
    "대기 서버 운영체제",
    "대기 서버 디스크",
    "대기 서버가 다시 함",
  ];
  return `확정 기록이 닿은 곳 ${place[s.reached]} / 답하는 설정 ${LEVELS.slice(0, s.reached + 1).join(", ")}${s.times ? ` / 걸린 시간 ${TOOK.map((t) => `${t}ms`).join(", ")}` : ""}`;
}
