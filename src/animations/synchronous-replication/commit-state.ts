// 확정과 그 답을 그릴 때 쓰는 상태. 모형(cluster.ts)의 지금 모습에서 만든다 (DB-008).
import type { Answer, Cluster, Kept } from "./cluster";

export interface TapeCommit {
  id: number;
  who: string;
  text: string;
  kept: Kept;
  answer: Answer;
}
export interface StandbyView {
  on: boolean;
  /** 이 대기 서버의 로그에 있는 확정의 수 */
  has: number;
  /** 읽으면 나오는 값. 보이지 않을 때는 null */
  reads: string | null;
  /** 답한 값을 잃었다 */
  lost: boolean;
}
export interface CommitState {
  kind: "commit";
  commits: readonly TapeCommit[];
  primary: { on: boolean; reads: string };
  standbys: readonly StandbyView[];
  /** 지금 건너가는 확정과 받는 대기 서버 */
  crossing: readonly { commit: number; to: number }[];
  /** 지금 내렸다고 알려 오는 대기 서버와 그 확정 */
  reports: readonly { commit: number; from: number }[];
}

const pages = (values: Readonly<Record<string, number>>, names: readonly string[]) =>
  names.map((n) => `${n}=${values[n]}`).join(" ");

/** 모형의 지금 모습을 장면의 상태로 옮긴다 */
export function snapshot(
  c: Cluster,
  names: readonly string[],
  look: Partial<Pick<CommitState, "crossing" | "reports">> & {
    /** 대기 서버에서 읽는 값을 보일까 */
    standbyReads?: boolean;
    lost?: boolean;
  } = {},
): CommitState {
  return {
    kind: "commit",
    commits: c.log.map((r) => ({
      id: r.id,
      who: r.who,
      text: `${r.page}=${r.value}`,
      kept: c.kept(r.id),
      answer: c.answer(r.id),
    })),
    primary: { on: c.primaryOn, reads: pages(c.primaryReads(), names) },
    standbys: c.standbys.map((s, i) => ({
      on: s.on,
      has: s.received,
      reads: look.standbyReads ? pages(c.standbyReads(i), names) : null,
      lost: Boolean(look.lost),
    })),
    crossing: look.crossing ?? [],
    reports: look.reports ?? [],
  };
}

export function describeCommits(s: CommitState): string {
  const answers = { wait: "기다림", told: "확정했다는 답", warned: "취소되어 경고" } as const;
  const kept = {
    here: "주 서버에만",
    received: "대기 서버가 받음",
    kept: "대기 서버의 디스크에도",
  };
  return [
    `주 서버${s.primary.on ? "" : "(꺼짐)"} 읽으면 ${s.primary.reads}`,
    `로그 ${s.commits.map((c) => `${c.who} ${c.text} ${kept[c.kept]}, ${answers[c.answer]}`).join(" | ")}`,
    ...s.standbys.map(
      (b, i) =>
        `대기 서버${s.standbys.length > 1 ? ` ${i + 1}` : ""}${b.on ? "" : "(꺼짐)"} 확정 ${b.has}개${b.reads ? `, 읽으면 ${b.reads}${b.lost ? " (답한 값을 잃음)" : ""}` : ""}`,
    ),
    s.crossing.length ? "로그가 건너감" : null,
    s.reports.length ? "내렸다는 답이 돌아옴" : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
