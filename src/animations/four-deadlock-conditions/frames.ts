// 교착 상태의 네 조건 (레슨 four-deadlock-conditions).
// 네 조건 모두 성립, 점유와 대기 깨기(굵은 잠금), 상호 배제 깨기(잠금 없는 CAS) 세 시나리오.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type CondKey = "mutex" | "hold" | "nopreempt" | "circular";
export type CondStatus = "idle" | "active" | "deadlock" | "broken";

export interface FourCondState {
  mode: "all4" | "coarse" | "cas";
  cond: Record<CondKey, CondStatus>;
  t1Note: string;
  t2Note: string;
  t3Note: string | null;
  centerLabel: string;
  centerSub: string;
  centerTone: "idle" | "active" | "focus" | "danger" | "done";
  showCross: boolean;
  crossTarget: "steal" | "cas" | null;
  verdict: string;
  verdictTone: "idle" | "focus" | "danger" | "done";
}

export function scenarios(locale: Locale): Scenario<FourCondState>[] {
  const ko = locale === "ko";

  const all4: Frame<FourCondState>[] = [
    {
      state: {
        mode: "all4",
        cond: { mutex: "idle", hold: "idle", nopreempt: "idle", circular: "idle" },
        t1Note: "A -> B",
        t2Note: "B -> A",
        t3Note: null,
        centerLabel: "A, B",
        centerSub: ko ? "비어 있음" : "free",
        centerTone: "idle",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "네 조건이 모두 켜져야 교착 상태가 된다"
          : "Deadlock needs all four conditions at once",
        verdictTone: "idle",
      },
      caption: ko
        ? "교착 상태의 네 조건을 하나씩 켜 보자."
        : "Turn on the four conditions for deadlock one by one.",
    },
    {
      state: {
        mode: "all4",
        cond: { mutex: "active", hold: "idle", nopreempt: "idle", circular: "idle" },
        t1Note: ko ? "A 독점" : "owns A",
        t2Note: ko ? "B 독점" : "owns B",
        t3Note: null,
        centerLabel: "A(T1) B(T2)",
        centerSub: ko ? "주인 1명" : "1 owner",
        centerTone: "active",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "1. 상호 배제: 잠금마다 주인은 하나뿐"
          : "1. Mutual exclusion: one owner per lock",
        verdictTone: "focus",
      },
      caption: ko
        ? "상호 배제: 잠금 A 와 B 는 한 번에 한 스레드만 쥔다."
        : "Mutual exclusion: only one thread can own lock A or B at a time.",
    },
    {
      state: {
        mode: "all4",
        cond: { mutex: "active", hold: "active", nopreempt: "idle", circular: "idle" },
        t1Note: ko ? "A 쥠, B 요청" : "holds A, +B",
        t2Note: ko ? "B 쥠, A 요청" : "holds B, +A",
        t3Note: null,
        centerLabel: "A(T1) B(T2)",
        centerSub: ko ? "놓지 않음" : "kept held",
        centerTone: "focus",
        showCross: false,
        crossTarget: null,
        verdict: ko ? "2. 점유와 대기: A 쥔 채 B 를 기다림" : "2. Hold & wait: hold A, ask for B",
        verdictTone: "focus",
      },
      caption: ko
        ? "점유와 대기: T1 은 A 를 놓지 않은 채 B 를 요청한다."
        : "Hold and wait: T1 keeps A while requesting B, and T2 keeps B.",
    },
    {
      state: {
        mode: "all4",
        cond: { mutex: "active", hold: "active", nopreempt: "active", circular: "idle" },
        t1Note: ko ? "회수 불가" : "no steal",
        t2Note: ko ? "회수 불가" : "no steal",
        t3Note: null,
        centerLabel: "A(T1) B(T2)",
        centerSub: ko ? "빼앗기 거부" : "no steal",
        centerTone: "focus",
        showCross: true,
        crossTarget: "steal",
        verdict: ko ? "3. 비선점: 쥔 잠금을 빼앗지 못한다" : "3. No preemption: cannot steal lock",
        verdictTone: "focus",
      },
      caption: ko
        ? "비선점: 운영체제도 다른 스레드의 잠금을 강제로 빼앗지 못한다."
        : "No preemption: nobody can forcibly strip a lock from its owner.",
    },
    {
      state: {
        mode: "all4",
        cond: { mutex: "deadlock", hold: "deadlock", nopreempt: "deadlock", circular: "deadlock" },
        t1Note: ko ? "T2 대기" : "waits T2",
        t2Note: ko ? "T1 대기" : "waits T1",
        t3Note: null,
        centerLabel: "T1 <-> T2",
        centerSub: ko ? "교착 완성" : "deadlock",
        centerTone: "danger",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "4. 순환 대기: 네 조건 모두 성립 -> 교착 상태"
          : "4. Circular wait: all four hold -> deadlock",
        verdictTone: "danger",
      },
      caption: ko
        ? "순환 대기까지 닫히면 네 조건이 모두 맞아 영원히 멈춘다."
        : "Once circular wait closes, all four hold and both hang forever.",
    },
  ];

  const coarse: Frame<FourCondState>[] = [
    {
      state: {
        mode: "coarse",
        cond: { mutex: "active", hold: "broken", nopreempt: "active", circular: "idle" },
        t1Note: "A, B",
        t2Note: "B, A",
        t3Note: "C, D",
        centerLabel: "Lock G",
        centerSub: ko ? "전역 하나" : "single lock",
        centerTone: "done",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "굵은 잠금 G 하나로 점유와 대기를 깬다"
          : "One coarse lock G breaks hold-and-wait",
        verdictTone: "done",
      },
      caption: ko
        ? "모든 계좌를 굵은 잠금 G 하나로 지키면 점유와 대기가 깨진다."
        : "Guarding all accounts with one coarse lock G breaks hold-and-wait.",
    },
    {
      state: {
        mode: "coarse",
        cond: { mutex: "active", hold: "broken", nopreempt: "active", circular: "idle" },
        t1Note: ko ? "G 점유" : "holds G",
        t2Note: ko ? "대기(0개)" : "waits (0)",
        t3Note: ko ? "준비(C,D)" : "ready C,D",
        centerLabel: "Lock G",
        centerSub: ko ? "주인 T1" : "own T1",
        centerTone: "active",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "T2 는 아무 잠금도 쥐지 않은 채 G 를 기다린다"
          : "T2 waits for G while holding zero locks",
        verdictTone: "done",
      },
      caption: ko
        ? "T1 이 G 를 쥐는 동안 T2 는 빈손으로 기다려 고리가 안 생긴다."
        : "While T1 holds G, T2 waits empty-handed, so no cycle can form.",
    },
    {
      state: {
        mode: "coarse",
        cond: { mutex: "active", hold: "broken", nopreempt: "active", circular: "idle" },
        t1Note: ko ? "G (A,B)" : "G (A,B)",
        t2Note: ko ? "G 대기" : "waits G",
        t3Note: ko ? "C,D 막힘" : "C,D wait",
        centerLabel: "Lock G",
        centerSub: ko ? "3개 한 줄" : "serialized",
        centerTone: "focus",
        showCross: false,
        crossTarget: null,
        verdict: ko ? "대가: 무관한 C, D(T3)도 G 에서 막힘" : "Price: T3 (C, D) also blocks on G",
        verdictTone: "focus",
      },
      caption: ko
        ? "하지만 겹치지 않는 C, D 를 쓰는 T3 까지 G 앞에서 멈춘다."
        : "The price: even T3 touching unrelated C, D must wait for G.",
    },
    {
      state: {
        mode: "coarse",
        cond: { mutex: "active", hold: "broken", nopreempt: "active", circular: "idle" },
        t1Note: ko ? "완료" : "done",
        t2Note: ko ? "완료" : "done",
        t3Note: ko ? "완료" : "done",
        centerLabel: "Lock G",
        centerSub: ko ? "교착 0" : "0 deadlocks",
        centerTone: "done",
        showCross: false,
        crossTarget: null,
        verdict: ko ? "교착 없지만 3쌍이 한 줄로 직렬화됨" : "No deadlock, but 3 pairs serialize",
        verdictTone: "done",
      },
      caption: ko
        ? "셋 다 교착 없이 끝나지만 병렬 실행이 막혀 시간이 늘어난다."
        : "All finish safely, but serializing independent pairs hurts speed.",
    },
  ];

  const cas: Frame<FourCondState>[] = [
    {
      state: {
        mode: "cas",
        cond: { mutex: "broken", hold: "idle", nopreempt: "idle", circular: "idle" },
        t1Note: ko ? "잠금 없음" : "no lock",
        t2Note: ko ? "잠금 없음" : "no lock",
        t3Note: null,
        centerLabel: "count = 10",
        centerSub: "CAS",
        centerTone: "done",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "잠금 없는 원자 연산(CAS)으로 상호 배제를 깬다"
          : "Lock-free CAS breaks mutual exclusion",
        verdictTone: "done",
      },
      caption: ko
        ? "단일 값 갱신에 잠금 대신 CAS 를 쓰면 상호 배제가 사라진다."
        : "Using atomic CAS instead of a lock breaks mutual exclusion.",
    },
    {
      state: {
        mode: "cas",
        cond: { mutex: "broken", hold: "idle", nopreempt: "idle", circular: "idle" },
        t1Note: ko ? "10 읽음" : "reads 10",
        t2Note: ko ? "10 읽음" : "reads 10",
        t3Note: null,
        centerLabel: "count = 10",
        centerSub: ko ? "동시 읽기" : "both read",
        centerTone: "active",
        showCross: false,
        crossTarget: null,
        verdict: ko
          ? "둘 다 막히지 않고 현재 값 10 을 함께 읽는다"
          : "Both read 10 concurrently without blocking",
        verdictTone: "done",
      },
      caption: ko
        ? "잠금이 없으므로 T1 과 T2 모두 막히지 않고 10 을 읽는다."
        : "With no lock, both T1 and T2 read 10 without waiting.",
    },
    {
      state: {
        mode: "cas",
        cond: { mutex: "broken", hold: "idle", nopreempt: "idle", circular: "idle" },
        t1Note: "CAS 10->11",
        t2Note: "CAS fail",
        t3Note: null,
        centerLabel: "count = 11",
        centerSub: ko ? "T1 성공" : "T1 wins",
        centerTone: "focus",
        showCross: true,
        crossTarget: "cas",
        verdict: ko ? "T1 성공, T2 는 막히지 않고 재시도" : "T1 wins; T2 retries without blocking",
        verdictTone: "focus",
      },
      caption: ko
        ? "T1 의 CAS 가 성공하고 T2 는 실패해 새 값 11 을 다시 읽는다."
        : "T1's CAS succeeds; T2's fails without blocking, so T2 retries.",
    },
    {
      state: {
        mode: "cas",
        cond: { mutex: "broken", hold: "idle", nopreempt: "idle", circular: "idle" },
        t1Note: ko ? "완료" : "done",
        t2Note: "CAS 11->12",
        t3Note: null,
        centerLabel: "count = 12",
        centerSub: ko ? "교착 0" : "0 deadlocks",
        centerTone: "done",
        showCross: false,
        crossTarget: null,
        verdict: ko ? "잠금 없어 교착 불가 (단일 값 기준)" : "No lock -> no deadlock (single word)",
        verdictTone: "done",
      },
      caption: ko
        ? "둘 다 끝난다. 단, 두 계좌 동시 이체에는 단일 CAS 만으론 부족하다."
        : "Both finish cleanly; multi-object updates still need care.",
    },
  ];

  return [
    { label: ko ? "네 조건 모두 성립" : "All four hold", frames: all4 },
    { label: ko ? "점유와 대기 깨기" : "Break hold-and-wait", frames: coarse },
    { label: ko ? "상호 배제 깨기" : "Break mutual exclusion", frames: cas },
  ];
}

export function describe(s: FourCondState): string {
  return `${s.mode} ${s.centerLabel} ${s.verdict}`;
}
