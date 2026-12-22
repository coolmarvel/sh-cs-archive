// 잠금 순서로 순환 대기 깨기 (레슨 lock-ordering).
// 계좌 ID 순서로 정렬해 고리를 없애는 시나리오와, 부분 순서에서 콜백 한 곳이 역순으로 잠가 깨지는 시나리오.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface LockOrderState {
  mode: "id-order" | "partial-break";
  t1Title: string;
  t1Step: string;
  t1State: string;
  t1Tone: "idle" | "active" | "focus" | "danger" | "done";
  t2Title: string;
  t2Step: string;
  t2State: string;
  t2Tone: "idle" | "active" | "focus" | "danger" | "done";
  locks: Array<{
    id: string;
    rank: string;
    owner: string | null;
    tone: "idle" | "active" | "focus" | "danger" | "done" | "ghost";
    lift?: boolean;
  }>;
  edges: Array<{
    from: "left" | "right" | "A" | "B" | "C";
    to: "left" | "right" | "A" | "B" | "C";
    tone: "active" | "focus" | "danger" | "done";
    label?: string;
    dashed?: boolean;
  }>;
  verdict: string;
  verdictTone: "idle" | "focus" | "danger" | "done";
}

export function scenarios(locale: Locale): Scenario<LockOrderState>[] {
  const ko = locale === "ko";

  const idOrder: Frame<LockOrderState>[] = [
    {
      state: {
        mode: "id-order",
        t1Title: "T1: a1 -> a2",
        t1Step: "id(1) < id(2)",
        t1State: ko ? "순서: a1, a2" : "order: a1, a2",
        t1Tone: "active",
        t2Title: "T2: a2 -> a1",
        t2Step: "id(1) < id(2)",
        t2State: ko ? "순서: a1, a2" : "order: a1, a2",
        t2Tone: "active",
        locks: [
          { id: "a1", rank: "id=1", owner: null, tone: "ghost" },
          { id: "a2", rank: "id=2", owner: null, tone: "ghost" },
        ],
        edges: [],
        verdict: ko
          ? "인자 순서와 무관하게 작은 ID(a1)부터 잠근다"
          : "Both sort by ID: lock a1 (1) before a2 (2)",
        verdictTone: "idle",
      },
      caption: ko
        ? "두 이체가 반대 방향이어도 계좌 ID 로 정렬해 둘 다 a1 부터 잠근다."
        : "Opposite transfers sort by account ID so both lock a1 first.",
    },
    {
      state: {
        mode: "id-order",
        t1Title: "T1: a1 -> a2",
        t1Step: "lock(a1) ok",
        t1State: ko ? "a1 점유" : "owns a1",
        t1Tone: "active",
        t2Title: "T2: a2 -> a1",
        t2Step: "lock(a1) ...",
        t2State: ko ? "a1 대기(0개)" : "waits a1 (0)",
        t2Tone: "focus",
        locks: [
          { id: "a1", rank: "id=1", owner: "T1", tone: "active", lift: true },
          { id: "a2", rank: "id=2", owner: null, tone: "ghost" },
        ],
        edges: [{ from: "right", to: "left", tone: "focus", label: ko ? "a1 대기" : "waits a1" }],
        verdict: ko
          ? "T2 는 빈손으로 a1 을 기다린다 -> 고리 불가"
          : "T2 waits for a1 empty-handed -> no cycle",
        verdictTone: "done",
      },
      caption: ko
        ? "T2 는 a2 를 쥐지 않은 채 a1 을 기다려 한 방향 화살표만 생긴다."
        : "T2 holds nothing while waiting for a1; only one arrow exists.",
    },
    {
      state: {
        mode: "id-order",
        t1Title: "T1: a1 -> a2",
        t1Step: "lock(a2) ok",
        t1State: ko ? "a1, a2 이체" : "transfers",
        t1Tone: "active",
        t2Title: "T2: a2 -> a1",
        t2Step: "lock(a1) ...",
        t2State: ko ? "a1 대기(0개)" : "waits a1 (0)",
        t2Tone: "focus",
        locks: [
          { id: "a1", rank: "id=1", owner: "T1", tone: "active" },
          { id: "a2", rank: "id=2", owner: "T1", tone: "active", lift: true },
        ],
        edges: [{ from: "right", to: "left", tone: "focus", label: ko ? "a1 대기" : "waits a1" }],
        verdict: ko
          ? "a2 가 비어 있어 T1 이 바로 얻고 이체를 마친다"
          : "a2 is free, so T1 finishes without blocking",
        verdictTone: "done",
      },
      caption: ko
        ? "T1 이 a2 도 바로 얻어 두 잔액을 고친다."
        : "a2 is free, so T1 takes both locks and updates balances.",
    },
    {
      state: {
        mode: "id-order",
        t1Title: "T1: a1 -> a2",
        t1Step: "unlock(a2, a1)",
        t1State: ko ? "완료" : "done",
        t1Tone: "done",
        t2Title: "T2: a2 -> a1",
        t2Step: "lock(a1) ok",
        t2State: ko ? "a1 깨어남" : "gets a1",
        t2Tone: "active",
        locks: [
          { id: "a1", rank: "id=1", owner: "T2", tone: "active", lift: true },
          { id: "a2", rank: "id=2", owner: null, tone: "ghost" },
        ],
        edges: [],
        verdict: ko
          ? "T1 이 놓자 T2 가 깨어나 a1 을 넘겨받는다"
          : "T1 releases both; T2 wakes and takes a1",
        verdictTone: "done",
      },
      caption: ko
        ? "T1 이 두 잠금을 놓자 T2 가 깨어나 a1 의 주인이 된다."
        : "T1 releases a2 and a1, waking T2 to acquire a1.",
    },
    {
      state: {
        mode: "id-order",
        t1Title: "T1: a1 -> a2",
        t1Step: "done",
        t1State: ko ? "완료" : "done",
        t1Tone: "done",
        t2Title: "T2: a2 -> a1",
        t2Step: "unlock(a2, a1)",
        t2State: ko ? "완료" : "done",
        t2Tone: "done",
        locks: [
          { id: "a1", rank: "id=1", owner: null, tone: "done" },
          { id: "a2", rank: "id=2", owner: null, tone: "done" },
        ],
        edges: [],
        verdict: ko
          ? "작은 ID -> 큰 ID 순서만 허용해 순환 대기가 깨짐"
          : "Total order prevents circular wait forever",
        verdictTone: "done",
      },
      caption: ko
        ? "a2 를 쥔 스레드는 절대 a1 을 요청하지 않아 고리가 불가능하다."
        : "No thread holding a2 ever asks for a1, breaking circular wait.",
    },
  ];

  const partialBreak: Frame<LockOrderState>[] = [
    {
      state: {
        mode: "partial-break",
        t1Title: ko ? "정상 경로 T1" : "Normal T1",
        t1Step: "A -> C",
        t1State: ko ? "규칙 준수" : "obeys rule",
        t1Tone: "done",
        t2Title: ko ? "정상 경로 T2" : "Normal T2",
        t2Step: "A -> B -> C",
        t2State: ko ? "규칙 준수" : "obeys rule",
        t2Tone: "done",
        locks: [
          { id: "A", rank: "rank 1", owner: null, tone: "done" },
          { id: "B", rank: "rank 2", owner: null, tone: "done" },
          { id: "C", rank: "rank 3", owner: null, tone: "done" },
        ],
        edges: [
          { from: "A", to: "B", tone: "done" },
          { from: "B", to: "C", tone: "done" },
        ],
        verdict: ko
          ? "규칙 A(1) -> B(2) -> C(3): 모두 오른쪽 방향"
          : "Rule A(1) -> B(2) -> C(3): strictly forward",
        verdictTone: "done",
      },
      caption: ko
        ? "계층 순서 A -> B -> C 를 모두 지키면 고리가 생길 수 없다."
        : "As long as all paths follow A -> B -> C, no cycle can form.",
    },
    {
      state: {
        mode: "partial-break",
        t1Title: ko ? "정상 경로 T1" : "Normal T1",
        t1Step: "lock(A) ok",
        t1State: ko ? "A 점유" : "owns A",
        t1Tone: "active",
        t2Title: ko ? "콜백 T2 (위반)" : "Callback T2",
        t2Step: "lock(C) ok",
        t2State: ko ? "C 점유" : "owns C",
        t2Tone: "focus",
        locks: [
          { id: "A", rank: "rank 1", owner: "T1", tone: "active", lift: true },
          { id: "B", rank: "rank 2", owner: null, tone: "ghost" },
          { id: "C", rank: "rank 3", owner: "T2", tone: "focus", lift: true },
        ],
        edges: [
          { from: "A", to: "B", tone: "done" },
          { from: "B", to: "C", tone: "done" },
        ],
        verdict: ko
          ? "T1 은 A 를, 새 콜백 T2 는 C 를 먼저 쥐었다"
          : "T1 holds A; new callback T2 holds C",
        verdictTone: "focus",
      },
      caption: ko
        ? "T1 이 A 를 쥐고, 다른 쪽 콜백 T2 가 C 를 먼저 잠근다."
        : "T1 locks A while a separate callback T2 locks C first.",
    },
    {
      state: {
        mode: "partial-break",
        t1Title: ko ? "정상 경로 T1" : "Normal T1",
        t1Step: "lock(C) ...",
        t1State: ko ? "A 점유, C 요청" : "owns A, +C",
        t1Tone: "focus",
        t2Title: ko ? "콜백 T2 (위반)" : "Callback T2",
        t2Step: "lock(A) ...",
        t2State: ko ? "C 점유, A 역순" : "owns C, +A!",
        t2Tone: "danger",
        locks: [
          { id: "A", rank: "rank 1", owner: "T1", tone: "focus" },
          { id: "B", rank: "rank 2", owner: null, tone: "ghost" },
          { id: "C", rank: "rank 3", owner: "T2", tone: "danger", lift: true },
        ],
        edges: [
          { from: "A", to: "C", tone: "focus" },
          { from: "C", to: "A", tone: "danger", dashed: true },
        ],
        verdict: ko
          ? "콜백 한 곳이 C -> A 역순 잠금 -> 고리 발생!"
          : "One callback locks C -> A -> cycle forms!",
        verdictTone: "danger",
      },
      caption: ko
        ? "콜백 T2 가 C 를 쥔 채 A 를 부르면 역방향 간선이 닫힌다."
        : "Callback T2 holds C and calls back into A, closing a cycle.",
    },
    {
      state: {
        mode: "partial-break",
        t1Title: ko ? "정상 경로 T1" : "Normal T1",
        t1Step: "lock(C) ...",
        t1State: ko ? "잠듦(교착)" : "deadlocked",
        t1Tone: "danger",
        t2Title: ko ? "콜백 T2 (위반)" : "Callback T2",
        t2Step: "lock(A) ...",
        t2State: ko ? "잠듦(교착)" : "deadlocked",
        t2Tone: "danger",
        locks: [
          { id: "A", rank: "rank 1", owner: "T1", tone: "danger" },
          { id: "B", rank: "rank 2", owner: null, tone: "ghost" },
          { id: "C", rank: "rank 3", owner: "T2", tone: "danger" },
        ],
        edges: [
          { from: "A", to: "C", tone: "danger" },
          { from: "C", to: "A", tone: "danger", dashed: true },
        ],
        verdict: ko
          ? "잠금 순서는 약속이라 한 곳만 어겨도 교착된다"
          : "Order is a convention: one violation breaks it",
        verdictTone: "danger",
      },
      caption: ko
        ? "순서는 관례라 잠금 안에서 외부 콜백을 부르지 않아야 지킨다."
        : "Ordering is a discipline; avoid invoking foreign callbacks under locks.",
    },
  ];

  return [
    { label: ko ? "계좌 ID 순서" : "Account ID order", frames: idOrder },
    { label: ko ? "콜백 한 곳의 위반" : "One violation", frames: partialBreak },
  ];
}

export function describe(s: LockOrderState): string {
  return `${s.mode} ${s.verdict}`;
}
