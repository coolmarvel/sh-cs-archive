// 동기 대기 서버가 멈췄을 때의 확정: 기다리기, 기다림을 취소하기, 둘 가운데 하나의 답이면 되게 하기 (DB-008).
import { Cluster } from "@/animations/synchronous-replication/cluster";
import {
  describeCommits,
  snapshot,
  type CommitState,
} from "@/animations/synchronous-replication/commit-state";
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type StopState = CommitState;

export function scenarios(locale: Locale): Scenario<StopState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: StopState[], captions: string[]): Scenario<StopState> => ({
    label,
    frames: captions.map((caption, i): Frame<StopState> => ({ state: states[i], caption })),
  });
  const see = (c: Cluster, look: Parameters<typeof snapshot>[2] = {}) =>
    snapshot(c, ["A"], { standbyReads: true, ...look });

  const one = new Cluster({ A: 100, B: 100 }, 1).commit("T1", "A", 70).follow();
  const stuck = [see(one)];
  one.power(0, false);
  stuck.push(see(one));
  one.commit("T2", "A", 50);
  stuck.push(see(one));
  one.commit("T3", "B", 90);
  stuck.push(see(one));
  one.power(0, true).receive();
  stuck.push(see(one, { crossing: [1, 2].map((commit) => ({ commit, to: 0 })) }));
  one.report().replay();
  stuck.push(see(one, { reports: [{ commit: 2, from: 0 }] }));

  const gone = new Cluster({ A: 100 }, 1).commit("T1", "A", 70).follow();
  gone.power(0, false).commit("T2", "A", 50);
  const canceled = [see(gone)];
  gone.cancel("T2");
  canceled.push(see(gone));
  gone.losePrimary().power(0, true);
  canceled.push(see(gone), see(gone, { lost: true }));

  const pair = new Cluster({ A: 100 }, 1, 2).commit("T1", "A", 70);
  const both = (look: Parameters<typeof snapshot>[2] = {}) =>
    see(pair, { standbyReads: false, ...look });
  const any = [both()];
  pair.receive(0).report(0);
  any.push(both({ reports: [{ commit: 0, from: 0 }] }));
  pair.receive(1).report(1);
  any.push(both({ crossing: [{ commit: 0, to: 1 }] }));
  pair.power(0, false).commit("T2", "A", 50).receive(1).report(1);
  any.push(both({ reports: [{ commit: 1, from: 1 }] }));
  pair.power(1, false).commit("T3", "A", 30);
  any.push(both());
  pair.power(0, true).receive(0).report(0);
  any.push(both({ reports: [{ commit: 2, from: 0 }] }));

  return [
    make(ko ? "하나뿐이면" : "Only one", stuck, [
      ko
        ? "동기 대기 서버가 하나 있습니다. T1 은 그 답을 받아 확정을 마쳤습니다."
        : "There is one synchronous standby. T1 got its answer and has committed.",
      ko
        ? "대기 서버가 꺼졌습니다. 주 서버는 멀쩡하고, 읽기도 그대로 됩니다."
        : "The standby goes down. The primary is fine, and reads go on as before.",
      ko
        ? "T2 가 A 를 50으로 고칩니다. 주 서버의 디스크에는 있지만, 답할 서버가 없어 기다립니다."
        : "T2 changes A to 50. It is on the primary's disk, but there is nobody to answer, so it waits.",
      ko
        ? "T3 은 다른 줄인 B 를 고칩니다. 고치기까지는 되고, 확정에서 똑같이 멈춥니다."
        : "T3 changes another row, B. The change itself works, but the commit gets stuck just the same.",
      ko
        ? "대기 서버가 돌아와 밀린 로그를 받습니다. 둘은 아직 기다립니다."
        : "The standby is back and receives the log it missed. The two are still waiting.",
      ko
        ? "내렸다는 답이 오자 둘 다 확정했다는 답을 받습니다. 읽으면 50입니다."
        : "The news of the flush arrives, and both are told that they have committed. A read gets 50.",
    ]),
    make(ko ? "기다림을 취소하면" : "Canceling the wait", canceled, [
      ko
        ? "대기 서버가 꺼져 있고, T2 가 확정에서 기다립니다. 남이 읽으면 70입니다."
        : "The standby is off, and T2 is waiting in its commit. Others still read 70.",
      ko
        ? "기다림을 취소하니 오류가 아니라 경고가 나옵니다. 확정은 이미 됐고, 이제 남도 50을 읽습니다."
        : "The wait is canceled. That gives a warning, not an error: it has committed, and others read 50.",
      ko
        ? "대기 서버가 돌아왔지만, 로그를 받기 전에 주 서버를 잃었습니다."
        : "The standby comes back, but the primary is lost before the log has crossed.",
      ko
        ? "대기 서버가 이어받으면 A 는 70입니다. 남이 이미 읽은 50이 사라졌습니다."
        : "If the standby takes over, A is 70. The 50 that others have already read is gone.",
    ]),
    make(ko ? "둘 가운데 하나면 되면" : "Any one of two", any, [
      ko
        ? "대기 서버를 둘 두고, 아무나 하나만 답하면 되게 했습니다. T1 이 답을 기다립니다."
        : "There are two standbys, and an answer from either will do. T1 is waiting for one.",
      ko
        ? "가까운 1이 먼저 받아 답합니다. 2를 기다리지 않고 확정이 끝납니다."
        : "Number 1 is closer and answers first. The commit is complete without number 2.",
      ko
        ? "2도 조금 늦게 받습니다. 이제 둘 다 같은 로그를 가졌습니다."
        : "Number 2 receives it a little later. Now both have the same log.",
      ko
        ? "1이 꺼졌습니다. T2 의 확정에는 2가 답하니, 쓰기가 멈추지 않습니다."
        : "Number 1 goes down. Number 2 answers for T2, so writing does not stop.",
      ko
        ? "2까지 꺼지면 답할 서버가 없습니다. T3 은 기다립니다."
        : "When number 2 goes down as well, nobody is left to answer. T3 waits.",
      ko
        ? "하나만 돌아와도 됩니다. 1이 밀린 로그를 받아 답하자 T3 도 확정됩니다."
        : "One of them is enough. Number 1 comes back, receives what it missed, and T3 is done.",
    ]),
  ];
}

export const describe = (s: StopState): string => describeCommits(s);
