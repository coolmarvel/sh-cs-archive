// 기다림 그래프로 찾기: 탐지, lockdep, 복구 (레슨 deadlock-detection-and-recovery).
// DFS 고리 탐색과 피해자 중단, 커널 fcntl(F_SETLKW) EDEADLK, lockdep 순서 경고 세 시나리오.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface DetectionNode {
  id: string;
  label: string;
  sub: string;
  tone: "idle" | "active" | "focus" | "danger" | "done" | "dark" | "ghost";
  lift?: boolean;
}

export interface DetectionEdge {
  from: string;
  to: string;
  label?: string;
  tone: "idle" | "active" | "focus" | "danger" | "done";
  dashed?: boolean;
  offsetY?: number;
}

export interface DetectionState {
  mode: "dfs" | "fcntl" | "lockdep";
  zoneTitle: string;
  nodes: DetectionNode[];
  edges: DetectionEdge[];
  verdict: string;
  verdictTone: "idle" | "focus" | "danger" | "done";
}

export function scenarios(locale: Locale): Scenario<DetectionState>[] {
  const ko = locale === "ko";

  const dfs: Frame<DetectionState>[] = [
    {
      state: {
        mode: "dfs",
        zoneTitle: ko ? "기다림 그래프 DFS 탐색" : "Wait-for graph DFS check",
        nodes: [
          { id: "T1", label: "T1", sub: ko ? "미방문" : "unvisited", tone: "idle" },
          { id: "T2", label: "T2", sub: ko ? "미방문" : "unvisited", tone: "idle" },
          { id: "T3", label: "T3", sub: ko ? "미방문" : "unvisited", tone: "idle" },
        ],
        edges: [
          { from: "T1", to: "T2", tone: "idle" },
          { from: "T2", to: "T3", tone: "idle", offsetY: -8 },
          { from: "T3", to: "T2", tone: "idle", offsetY: 8 },
        ],
        verdict: ko
          ? "탐지기가 T1 부터 DFS 로 고리를 찾는다"
          : "Detector starts DFS at T1 to find cycles",
        verdictTone: "idle",
      },
      caption: ko
        ? "기다림 그래프에서 DFS 로 방문 중인 점에 다시 닿는지 찾는다."
        : "Run DFS on the wait-for graph to see if an edge hits a visiting node.",
    },
    {
      state: {
        mode: "dfs",
        zoneTitle: ko ? "기다림 그래프 DFS 탐색" : "Wait-for graph DFS check",
        nodes: [
          { id: "T1", label: "T1", sub: ko ? "방문 중" : "visiting", tone: "active", lift: true },
          { id: "T2", label: "T2", sub: ko ? "미방문" : "unvisited", tone: "idle" },
          { id: "T3", label: "T3", sub: ko ? "미방문" : "unvisited", tone: "idle" },
        ],
        edges: [
          { from: "T1", to: "T2", tone: "active" },
          { from: "T2", to: "T3", tone: "idle", offsetY: -8 },
          { from: "T3", to: "T2", tone: "idle", offsetY: 8 },
        ],
        verdict: ko
          ? "DFS 스택: [T1] -> 간선 따라 T2 로 이동"
          : "DFS stack: [T1] -> follow edge to T2",
        verdictTone: "focus",
      },
      caption: ko
        ? "T1 을 방문 중으로 표시하고 화살표 끝 T2 로 내려간다."
        : "Mark T1 as visiting and follow its edge to T2.",
    },
    {
      state: {
        mode: "dfs",
        zoneTitle: ko ? "기다림 그래프 DFS 탐색" : "Wait-for graph DFS check",
        nodes: [
          { id: "T1", label: "T1", sub: ko ? "방문 중" : "visiting", tone: "active" },
          { id: "T2", label: "T2", sub: ko ? "방문 중" : "visiting", tone: "active" },
          { id: "T3", label: "T3", sub: ko ? "방문 중" : "visiting", tone: "active", lift: true },
        ],
        edges: [
          { from: "T1", to: "T2", tone: "active" },
          { from: "T2", to: "T3", tone: "active", offsetY: -8 },
          { from: "T3", to: "T2", tone: "idle", offsetY: 8 },
        ],
        verdict: ko
          ? "DFS 스택: [T1, T2, T3] -> T3 간선 확인"
          : "DFS stack: [T1, T2, T3] -> inspect T3",
        verdictTone: "focus",
      },
      caption: ko
        ? "T2 와 T3 도 방문 중 스택에 쌓고 T3 의 다음 화살표를 본다."
        : "Push T2 and T3 onto the visiting stack and inspect T3's edge.",
    },
    {
      state: {
        mode: "dfs",
        zoneTitle: ko ? "기다림 그래프 DFS 탐색" : "Wait-for graph DFS check",
        nodes: [
          { id: "T1", label: "T1", sub: ko ? "진입 대기" : "blocked", tone: "focus" },
          { id: "T2", label: "T2", sub: ko ? "고리!" : "in cycle", tone: "danger", lift: true },
          { id: "T3", label: "T3", sub: ko ? "고리!" : "in cycle", tone: "danger", lift: true },
        ],
        edges: [
          { from: "T1", to: "T2", tone: "focus" },
          { from: "T2", to: "T3", tone: "danger", offsetY: -8 },
          { from: "T3", to: "T2", tone: "danger", offsetY: 8 },
        ],
        verdict: ko
          ? "T3 -> T2 역간선 발견! 고리 T2 <-> T3"
          : "Back-edge T3 -> T2! Cycle T2 <-> T3",
        verdictTone: "danger",
      },
      caption: ko
        ? "T3 의 화살표가 스택 안의 T2 를 가리켜 고리를 찾았다."
        : "T3 points back to T2 on the stack: cycle T2 <-> T3 found.",
    },
    {
      state: {
        mode: "dfs",
        zoneTitle: ko ? "피해자 선택과 복구 (DB 트랜잭션)" : "Victim abort & rollback (DB)",
        nodes: [
          { id: "T1", label: "T1", sub: ko ? "대기" : "waits T2", tone: "focus" },
          { id: "T2", label: "T2", sub: ko ? "실행 재개" : "resumes", tone: "done", lift: true },
          { id: "T3", label: "T3", sub: "40P01", tone: "ghost" },
        ],
        edges: [{ from: "T1", to: "T2", tone: "focus" }],
        verdict: ko
          ? "DB 는 T3 를 롤백해 풀지만 OS 스레드는 어렵다"
          : "DB rolls back T3; OS threads cannot safely",
        verdictTone: "done",
      },
      caption: ko
        ? "DB 는 피해자 T3 를 취소하지만, OS 스레드는 메모리 훼손 탓에 어렵다."
        : "A DB rolls back victim T3, whereas killing a raw thread risks corruption.",
    },
    {
      state: {
        mode: "dfs",
        zoneTitle: ko ? "고리 해소 완료" : "Cycle broken",
        nodes: [
          { id: "T1", label: "T1", sub: ko ? "완료" : "done", tone: "done" },
          { id: "T2", label: "T2", sub: ko ? "완료" : "done", tone: "done" },
          { id: "T3", label: "T3", sub: ko ? "재시도" : "retried", tone: "done" },
        ],
        edges: [],
        verdict: ko
          ? "롤백이 있는 시스템만 자동 복구가 가능하다"
          : "Auto-recovery needs rollback support",
        verdictTone: "done",
      },
      caption: ko
        ? "T2 와 T1 이 끝난다. 자동 복구는 롤백이 가능한 시스템의 몫이다."
        : "T2 and T1 finish. Automatic recovery relies on rollback.",
    },
  ];

  const fcntl: Frame<DetectionState>[] = [
    {
      state: {
        mode: "fcntl",
        zoneTitle: ko ? "커널 파일 잠금 fcntl(F_SETLKW)" : "Kernel file lock fcntl(F_SETLKW)",
        nodes: [
          { id: "P1", label: "P1", sub: ko ? "byte 0 쥠" : "owns b0", tone: "active" },
          {
            id: "K",
            label: ko ? "커널 표" : "Kernel",
            sub: ko ? "감시 중" : "tracks",
            tone: "dark",
          },
          { id: "P2", label: "P2", sub: ko ? "byte 1 쥠" : "owns b1", tone: "active" },
        ],
        edges: [],
        verdict: ko
          ? "P1 은 byte 0, P2 는 byte 1 에 쓰기 잠금"
          : "P1 locks byte 0; P2 locks byte 1",
        verdictTone: "idle",
      },
      caption: ko
        ? "두 프로세스가 같은 파일의 0번, 1번 바이트를 각각 잠근다."
        : "Two processes take write locks on bytes 0 and 1 of one file.",
    },
    {
      state: {
        mode: "fcntl",
        zoneTitle: ko ? "커널 파일 잠금 fcntl(F_SETLKW)" : "Kernel file lock fcntl(F_SETLKW)",
        nodes: [
          { id: "P1", label: "P1", sub: ko ? "byte 0 쥠" : "owns b0", tone: "active" },
          { id: "K", label: ko ? "커널 표" : "Kernel", sub: "P2 -> P1", tone: "focus" },
          { id: "P2", label: "P2", sub: ko ? "b0 대기" : "waits b0", tone: "focus", lift: true },
        ],
        edges: [{ from: "P2", to: "P1", tone: "focus", label: "b0", offsetY: 12 }],
        verdict: ko
          ? "P2 가 byte 0 을 요청해 커널 안에서 잠듦"
          : "P2 calls F_SETLKW on byte 0 and sleeps",
        verdictTone: "focus",
      },
      caption: ko
        ? "P2 가 byte 0 잠금을 요청해 P1 이 놓기를 기다리며 잠든다."
        : "P2 blocks in F_SETLKW waiting for P1 to release byte 0.",
    },
    {
      state: {
        mode: "fcntl",
        zoneTitle: ko ? "커널 파일 잠금 fcntl(F_SETLKW)" : "Kernel file lock fcntl(F_SETLKW)",
        nodes: [
          { id: "P1", label: "P1", sub: "EDEADLK!", tone: "danger", lift: true },
          {
            id: "K",
            label: ko ? "커널 표" : "Kernel",
            sub: ko ? "고리 감지" : "cycle!",
            tone: "danger",
          },
          { id: "P2", label: "P2", sub: ko ? "b0 대기" : "waits b0", tone: "focus" },
        ],
        edges: [
          { from: "P1", to: "P2", tone: "danger", label: "b1?", offsetY: -12, dashed: true },
          { from: "P2", to: "P1", tone: "danger", label: "b0", offsetY: 12 },
        ],
        verdict: ko
          ? "P1 이 byte 1 요청 -> 커널이 EDEADLK 반환"
          : "P1 asks byte 1 -> kernel returns EDEADLK",
        verdictTone: "danger",
      },
      caption: ko
        ? "P1 이 byte 1 을 요청하자 커널이 고리를 보고 EDEADLK 를 돌려준다."
        : "When P1 asks for byte 1, the kernel sees the cycle and returns EDEADLK.",
    },
    {
      state: {
        mode: "fcntl",
        zoneTitle: ko ? "커널 파일 잠금 fcntl(F_SETLKW)" : "Kernel file lock fcntl(F_SETLKW)",
        nodes: [
          { id: "P1", label: "P1", sub: ko ? "b0 해제" : "freed b0", tone: "done" },
          {
            id: "K",
            label: ko ? "커널 표" : "Kernel",
            sub: ko ? "고리 없음" : "clear",
            tone: "done",
          },
          { id: "P2", label: "P2", sub: ko ? "b0 얻음" : "rc = 0", tone: "done", lift: true },
        ],
        edges: [],
        verdict: ko
          ? "P1 이 byte 0 을 놓자 P2 도 rc=0 으로 끝남"
          : "P1 frees byte 0 on EDEADLK; P2 gets rc=0",
        verdictTone: "done",
      },
      caption: ko
        ? "P1 이 EDEADLK 를 받아 byte 0 을 풀면 P2 가 깨어나 성공한다."
        : "P1 handles EDEADLK by unlocking byte 0, letting P2 proceed.",
    },
  ];

  const lockdep: Frame<DetectionState>[] = [
    {
      state: {
        mode: "lockdep",
        zoneTitle: ko ? "lockdep 잠금 순서 그래프" : "lockdep lock-order graph",
        nodes: [
          {
            id: "A",
            label: ko ? "잠금 A" : "Lock A",
            sub: ko ? "순서 기록" : "class A",
            tone: "dark",
          },
          { id: "LD", label: "lockdep", sub: ko ? "간선 0" : "0 edges", tone: "idle" },
          {
            id: "B",
            label: ko ? "잠금 B" : "Lock B",
            sub: ko ? "순서 기록" : "class B",
            tone: "dark",
          },
        ],
        edges: [],
        verdict: ko
          ? "lockdep 은 멈춤이 아니라 잠금 순서를 기록한다"
          : "lockdep tracks lock order, not live hangs",
        verdictTone: "idle",
      },
      caption: ko
        ? "리눅스 커널 lockdep 은 잠금을 쥔 차례 자체를 그래프로 쌓는다."
        : "Linux lockdep records observed lock acquisition orders in a graph.",
    },
    {
      state: {
        mode: "lockdep",
        zoneTitle: ko ? "lockdep 잠금 순서 그래프" : "lockdep lock-order graph",
        nodes: [
          {
            id: "A",
            label: ko ? "잠금 A" : "Lock A",
            sub: ko ? "경로 1" : "path 1",
            tone: "active",
            lift: true,
          },
          { id: "LD", label: "lockdep", sub: "A -> B", tone: "active" },
          {
            id: "B",
            label: ko ? "잠금 B" : "Lock B",
            sub: ko ? "경로 1" : "path 1",
            tone: "active",
          },
        ],
        edges: [{ from: "A", to: "B", tone: "active", label: "A -> B", offsetY: -12 }],
        verdict: ko
          ? "경로 1 이 A -> B 잠금 -> 간선 A -> B 기록"
          : "Path 1 locks A then B -> edge A -> B saved",
        verdictTone: "focus",
      },
      caption: ko
        ? "경로 1 이 혼자 A 다음 B 를 잠그고 놓아도 A -> B 간선이 남는다."
        : "Path 1 runs alone, locks A then B, and lockdep saves A -> B.",
    },
    {
      state: {
        mode: "lockdep",
        zoneTitle: ko ? "lockdep 잠금 순서 그래프" : "lockdep lock-order graph",
        nodes: [
          {
            id: "A",
            label: ko ? "잠금 A" : "Lock A",
            sub: ko ? "경로 2" : "path 2",
            tone: "danger",
            lift: true,
          },
          { id: "LD", label: "lockdep", sub: ko ? "역순 경고!" : "AB-BA!", tone: "danger" },
          {
            id: "B",
            label: ko ? "잠금 B" : "Lock B",
            sub: ko ? "경로 2" : "path 2",
            tone: "danger",
            lift: true,
          },
        ],
        edges: [
          { from: "A", to: "B", tone: "danger", label: "A -> B", offsetY: -12 },
          { from: "B", to: "A", tone: "danger", label: "B -> A!", offsetY: 12, dashed: true },
        ],
        verdict: ko
          ? "경로 2 가 B -> A 잠금 -> 즉시 순환 경고!"
          : "Path 2 locks B -> A -> instant warn!",
        verdictTone: "danger",
      },
      caption: ko
        ? "다른 때 경로 2 가 B 다음 A 를 잠그면 멈추기 전에 경고를 낸다."
        : "Later path 2 locks B then A; lockdep warns before any real hang.",
    },
    {
      state: {
        mode: "lockdep",
        zoneTitle: ko ? "lockdep 잠금 순서 그래프" : "lockdep lock-order graph",
        nodes: [
          { id: "A", label: ko ? "잠금 A" : "Lock A", sub: ko ? "1순위" : "rank 1", tone: "done" },
          { id: "LD", label: "lockdep", sub: ko ? "고리 0" : "acyclic", tone: "done" },
          { id: "B", label: ko ? "잠금 B" : "Lock B", sub: ko ? "2순위" : "rank 2", tone: "done" },
        ],
        edges: [{ from: "A", to: "B", tone: "done", label: "A -> B", offsetY: -12 }],
        verdict: ko
          ? "잠재적 AB-BA 버그를 운영 전에 잡아 고친다"
          : "Catches latent AB-BA bugs before production",
        verdictTone: "done",
      },
      caption: ko
        ? "실제로 겹쳐 실행되지 않아도 순서 역전을 테스트 단계에서 잡는다."
        : "Inversions are caught in testing without needing a lucky race.",
    },
  ];

  return [
    { label: ko ? "DFS 복구" : "DFS & recovery", frames: dfs },
    { label: ko ? "fcntl EDEADLK" : "Kernel EDEADLK", frames: fcntl },
    { label: ko ? "lockdep 경고" : "lockdep warning", frames: lockdep },
  ];
}

export function describe(s: DetectionState): string {
  return `${s.mode} ${s.verdict}`;
}
