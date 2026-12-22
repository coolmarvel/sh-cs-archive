// 자원 할당 그래프와 기다림 그래프 (레슨 wait-for-graph).
// 단일 자원 고리(교착), 고리 없는 사슬(그냥 대기), 다중 자원 고리(교착 아님) 세 시나리오.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type NodeId = "T1" | "T2" | "T3" | "R1" | "R2";

export interface GraphEdge {
  from: NodeId;
  to: NodeId;
  kind: "hold" | "want" | "waitfor";
  highlight?: "danger" | "focus" | "done";
}

export interface WaitGraphState {
  mode: "single-cycle" | "chain" | "multi-instance";
  collapsed: boolean;
  r1Count: number;
  r2Count: number;
  r1Free: number;
  r2Free: number;
  nodeTone: Record<NodeId, "idle" | "active" | "focus" | "danger" | "done" | "dark" | "ghost">;
  nodeSub: Partial<Record<NodeId, string>>;
  edges: GraphEdge[];
  verdict: string;
  verdictTone: "idle" | "focus" | "danger" | "done";
}

export function scenarios(locale: Locale): Scenario<WaitGraphState>[] {
  const ko = locale === "ko";

  const singleCycle: Frame<WaitGraphState>[] = [
    {
      state: {
        mode: "single-cycle",
        collapsed: false,
        r1Count: 1,
        r2Count: 1,
        r1Free: 1,
        r2Free: 1,
        nodeTone: { T1: "active", T2: "active", T3: "ghost", R1: "dark", R2: "dark" },
        nodeSub: { R1: ko ? "1개" : "1 inst", R2: ko ? "1개" : "1 inst" },
        edges: [],
        verdict: ko
          ? "자원 할당 그래프: 스레드와 잠금이 모두 점"
          : "RAG: threads and locks are both nodes",
        verdictTone: "idle",
      },
      caption: ko
        ? "잠금 A 와 B 는 각각 주인이 하나뿐인 단일 자원이다."
        : "Locks A and B are single-instance resources: one owner each.",
    },
    {
      state: {
        mode: "single-cycle",
        collapsed: false,
        r1Count: 1,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "active", T2: "active", T3: "ghost", R1: "active", R2: "active" },
        nodeSub: { R1: ko ? "주인 T1" : "own T1", R2: ko ? "주인 T2" : "own T2" },
        edges: [
          { from: "R1", to: "T1", kind: "hold" },
          { from: "R2", to: "T2", kind: "hold" },
        ],
        verdict: ko
          ? "자원 -> 스레드 화살표는 점유(Holds)를 뜻한다"
          : "Resource -> thread arrow means Holds",
        verdictTone: "idle",
      },
      caption: ko
        ? "A 는 T1 이, B 는 T2 가 쥔다(자원 -> 스레드 = 점유)."
        : "T1 holds A and T2 holds B (resource -> thread means holds).",
    },
    {
      state: {
        mode: "single-cycle",
        collapsed: false,
        r1Count: 1,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "danger", T2: "danger", T3: "ghost", R1: "danger", R2: "danger" },
        nodeSub: { R1: ko ? "주인 T1" : "own T1", R2: ko ? "주인 T2" : "own T2" },
        edges: [
          { from: "R1", to: "T1", kind: "hold", highlight: "danger" },
          { from: "R2", to: "T2", kind: "hold", highlight: "danger" },
          { from: "T1", to: "R2", kind: "want", highlight: "danger" },
          { from: "T2", to: "R1", kind: "want", highlight: "danger" },
        ],
        verdict: ko ? "고리 완성: T1 -> B -> T2 -> A -> T1" : "Cycle: T1 -> B -> T2 -> A -> T1",
        verdictTone: "danger",
      },
      caption: ko
        ? "요청 화살표(스레드 -> 자원)가 닫혀 네 점의 고리가 생긴다."
        : "Request arrows (thread -> resource) close a four-node cycle.",
    },
    {
      state: {
        mode: "single-cycle",
        collapsed: true,
        r1Count: 1,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "danger", T2: "danger", T3: "ghost", R1: "ghost", R2: "ghost" },
        nodeSub: { T1: ko ? "B 대기" : "wants B", T2: ko ? "A 대기" : "wants A" },
        edges: [
          { from: "T1", to: "T2", kind: "waitfor", highlight: "danger" },
          { from: "T2", to: "T1", kind: "waitfor", highlight: "danger" },
        ],
        verdict: ko ? "기다림 그래프 축약: T1 <-> T2 고리" : "Wait-for graph: cycle T1 <-> T2",
        verdictTone: "danger",
      },
      caption: ko
        ? "단일 자원을 접어 스레드끼리 이으면 기다림 그래프가 된다."
        : "Collapse single-instance locks to get the wait-for graph.",
    },
    {
      state: {
        mode: "single-cycle",
        collapsed: true,
        r1Count: 1,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "danger", T2: "danger", T3: "ghost", R1: "ghost", R2: "ghost" },
        nodeSub: { T1: ko ? "고리 안" : "in cycle", T2: ko ? "고리 안" : "in cycle" },
        edges: [
          { from: "T1", to: "T2", kind: "waitfor", highlight: "danger" },
          { from: "T2", to: "T1", kind: "waitfor", highlight: "danger" },
        ],
        verdict: ko
          ? "단일 자원: 고리 = 교착 상태 (필요충분)"
          : "Single-instance: cycle <=> deadlock",
        verdictTone: "danger",
      },
      caption: ko
        ? "주인이 하나뿐인 자원에서는 고리가 곧 교착 상태다."
        : "With one owner per lock, a cycle is equivalent to deadlock.",
    },
  ];

  const chain: Frame<WaitGraphState>[] = [
    {
      state: {
        mode: "chain",
        collapsed: true,
        r1Count: 1,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "focus", T2: "focus", T3: "active", R1: "ghost", R2: "ghost" },
        nodeSub: {
          T1: ko ? "A 대기" : "wants A",
          T2: ko ? "A 쥠, B 대기" : "has A, +B",
          T3: ko ? "B 실행" : "runs B",
        },
        edges: [
          { from: "T1", to: "T2", kind: "waitfor", highlight: "focus" },
          { from: "T2", to: "T3", kind: "waitfor", highlight: "focus" },
        ],
        verdict: ko
          ? "화살표 둘(T1 -> T2 -> T3)이 있지만 고리는 없다"
          : "Two arrows (T1 -> T2 -> T3), but no cycle",
        verdictTone: "focus",
      },
      caption: ko
        ? "T1 은 T2 를, T2 는 T3 를 기다리지만 T3 는 실행 중이다."
        : "T1 waits on T2, T2 waits on T3, and T3 is still running.",
    },
    {
      state: {
        mode: "chain",
        collapsed: true,
        r1Count: 1,
        r2Count: 1,
        r1Free: 0,
        r2Free: 1,
        nodeTone: { T1: "focus", T2: "active", T3: "done", R1: "ghost", R2: "ghost" },
        nodeSub: {
          T1: ko ? "A 대기" : "wants A",
          T2: ko ? "B 얻음" : "gets B",
          T3: ko ? "완료" : "done",
        },
        edges: [{ from: "T1", to: "T2", kind: "waitfor", highlight: "focus" }],
        verdict: ko
          ? "끝점 T3 가 B 를 놓으면 T2 가 깨어나 실행된다"
          : "End node T3 releases B, unblocking T2",
        verdictTone: "done",
      },
      caption: ko
        ? "화살표 끝의 T3 가 B 를 놓아 T2 가 깨어난다."
        : "T3 at the end of the chain releases B and wakes T2.",
    },
    {
      state: {
        mode: "chain",
        collapsed: true,
        r1Count: 1,
        r2Count: 1,
        r1Free: 1,
        r2Free: 1,
        nodeTone: { T1: "active", T2: "done", T3: "done", R1: "ghost", R2: "ghost" },
        nodeSub: {
          T1: ko ? "A 얻음" : "gets A",
          T2: ko ? "완료" : "done",
          T3: ko ? "완료" : "done",
        },
        edges: [],
        verdict: ko
          ? "T2 도 끝나 A 를 놓으면 T1 까지 이어서 실행된다"
          : "T2 finishes and frees A, so T1 runs next",
        verdictTone: "done",
      },
      caption: ko
        ? "T2 가 A 와 B 를 놓자 T1 도 막힘이 풀린다."
        : "T2 releases A and B, unblocking T1 as well.",
    },
    {
      state: {
        mode: "chain",
        collapsed: true,
        r1Count: 1,
        r2Count: 1,
        r1Free: 1,
        r2Free: 1,
        nodeTone: { T1: "done", T2: "done", T3: "done", R1: "ghost", R2: "ghost" },
        nodeSub: { T1: ko ? "완료" : "done", T2: ko ? "완료" : "done", T3: ko ? "완료" : "done" },
        edges: [],
        verdict: ko ? "고리 없는 대기는 일시적이다" : "No cycle -> temporary wait, not deadlock",
        verdictTone: "done",
      },
      caption: ko
        ? "셋 다 끝난다. 기다림 화살표가 있어도 고리가 없으면 풀린다."
        : "All finish. Arrows without a cycle always drain.",
    },
  ];

  const multi: Frame<WaitGraphState>[] = [
    {
      state: {
        mode: "multi-instance",
        collapsed: false,
        r1Count: 2,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "active", T2: "active", T3: "active", R1: "active", R2: "active" },
        nodeSub: {
          T1: "R1[0]",
          T2: "R2",
          T3: ko ? "R1[1] 실행" : "R1[1] run",
          R1: ko ? "2개(빈 0)" : "2 (0 free)",
          R2: ko ? "1개(빈 0)" : "1 (0 free)",
        },
        edges: [
          { from: "R1", to: "T1", kind: "hold" },
          { from: "R1", to: "T3", kind: "hold" },
          { from: "R2", to: "T2", kind: "hold" },
        ],
        verdict: ko ? "R1 은 2개(T1, T3), R2 는 1개(T2)" : "R1 has 2 (T1, T3); R2 has 1 (T2)",
        verdictTone: "idle",
      },
      caption: ko
        ? "R1 은 같은 자원이 2개다. T1 과 T3 가 하나씩 쥔다."
        : "R1 has 2 identical instances, held by T1 and T3.",
    },
    {
      state: {
        mode: "multi-instance",
        collapsed: false,
        r1Count: 2,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "focus", T2: "focus", T3: "active", R1: "focus", R2: "focus" },
        nodeSub: {
          T1: ko ? "R2 대기" : "wants R2",
          T2: ko ? "R1 대기" : "wants R1",
          T3: ko ? "대기 없음" : "running",
          R1: ko ? "2개(빈 0)" : "2 (0 free)",
          R2: ko ? "1개(빈 0)" : "1 (0 free)",
        },
        edges: [
          { from: "R1", to: "T1", kind: "hold", highlight: "focus" },
          { from: "R1", to: "T3", kind: "hold" },
          { from: "R2", to: "T2", kind: "hold", highlight: "focus" },
          { from: "T1", to: "R2", kind: "want", highlight: "focus" },
          { from: "T2", to: "R1", kind: "want", highlight: "focus" },
        ],
        verdict: ko ? "고리는 있으나 T3 가 실행 중이다" : "Cycle forms, yet T3 still runs",
        verdictTone: "focus",
      },
      caption: ko
        ? "T1 과 T2 사이에 고리가 생겼지만 R1 의 다른 주인 T3 가 돕는다."
        : "A cycle forms through T1 and T2, but T3 also holds an R1.",
    },
    {
      state: {
        mode: "multi-instance",
        collapsed: false,
        r1Count: 2,
        r2Count: 1,
        r1Free: 0,
        r2Free: 0,
        nodeTone: { T1: "focus", T2: "active", T3: "done", R1: "done", R2: "active" },
        nodeSub: {
          T1: ko ? "R2 대기" : "wants R2",
          T2: ko ? "R1[1] 얻음" : "got R1[1]",
          T3: ko ? "해제" : "freed",
          R1: "T1, T2",
          R2: "T2",
        },
        edges: [
          { from: "R1", to: "T1", kind: "hold" },
          { from: "R1", to: "T2", kind: "hold", highlight: "done" },
          { from: "R2", to: "T2", kind: "hold", highlight: "done" },
          { from: "T1", to: "R2", kind: "want" },
        ],
        verdict: ko ? "40 ms 뒤 T3 가 R1 해제 -> T2 진행" : "T3 frees R1 at 40 ms -> T2 finishes",
        verdictTone: "done",
      },
      caption: ko
        ? "T3 가 R1 을 놓자 T2 가 빈 칸을 받아 일을 끝낸다."
        : "T3 releases its R1 instance; T2 takes it and breaks free.",
    },
    {
      state: {
        mode: "multi-instance",
        collapsed: false,
        r1Count: 2,
        r2Count: 1,
        r1Free: 2,
        r2Free: 1,
        nodeTone: { T1: "done", T2: "done", T3: "done", R1: "done", R2: "done" },
        nodeSub: {
          T1: ko ? "완료" : "done",
          T2: ko ? "완료" : "done",
          T3: ko ? "완료" : "done",
          R1: ko ? "빈 2" : "2 free",
          R2: ko ? "빈 1" : "1 free",
        },
        edges: [],
        verdict: ko ? "다중 자원: 고리는 충분조건이 아니다" : "Multi-instance: cycle != deadlock",
        verdictTone: "done",
      },
      caption: ko
        ? "T2 가 R2 를 놓으면 T1 도 끝난다. 다중 자원은 고리만으로 단정 못 한다."
        : "T2 frees R2 so T1 finishes too. Cycles alone do not prove deadlock.",
    },
  ];

  return [
    { label: ko ? "단일 자원: 고리" : "Single: cycle", frames: singleCycle },
    { label: ko ? "고리 없는 사슬" : "No-cycle chain", frames: chain },
    { label: ko ? "다중 자원: 풀림" : "Multi-instance", frames: multi },
  ];
}

export function describe(s: WaitGraphState): string {
  return `${s.mode} collapsed=${s.collapsed} edges=${s.edges.length} ${s.verdict}`;
}
