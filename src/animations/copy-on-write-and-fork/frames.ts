// 쓰기 시 복사, 0 페이지, 그리고 fork (레슨 copy-on-write-and-fork).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { MmapKernel } from "../read-vs-mmap/model";

export interface CowForkState {
  mode: "child-first" | "parent-first";
  step: number;
  parentSub: string;
  parentTone: "ghost" | "active" | "done" | "focus" | "violet" | "dark";
  childExists: boolean;
  childSub: string;
  childTone: "ghost" | "active" | "done" | "focus" | "violet" | "dark";
  parentWire: -1 | 0 | 1 | 2;
  childWire: -1 | 0 | 1 | 2;
  zLabel: string;
  zSub: string;
  zTone: "ghost" | "active" | "done" | "focus" | "violet" | "dark";
  f0Label: string;
  f0Sub: string;
  f0Tone: "ghost" | "active" | "done" | "focus" | "violet" | "dark";
  f1Label: string;
  f1Sub: string;
  f1Tone: "ghost" | "active" | "done" | "focus" | "violet" | "dark";
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "violet";
}

function buildChildFirst(ko: boolean): Frame<CowForkState>[] {
  const k = new MmapKernel([], 3, true);
  const pa = k.addProc(100);
  k.mmap(pa, "anon");

  const frames: Frame<CowForkState>[] = [
    {
      state: {
        mode: "child-first",
        step: 0,
        parentSub: "P=0 (-)",
        parentTone: "ghost",
        childExists: false,
        childSub: ko ? "fork 전" : "before fork",
        childTone: "ghost",
        parentWire: -1,
        childWire: -1,
        zLabel: "Z: 0",
        zSub: ko ? "0 페이지 (공유)" : "zero page",
        zTone: "dark",
        f0Label: "F0",
        f0Sub: ko ? "빈 프레임" : "free",
        f0Tone: "ghost",
        f1Label: "F1",
        f1Sub: ko ? "빈 프레임" : "free",
        f1Tone: "ghost",
        verdict: ko
          ? "익명 MAP_PRIVATE 직후: 물리 페이지 0장"
          : "After anon MAP_PRIVATE: 0 frames allocated",
        verdictTone: "idle",
      },
      caption: ko
        ? "익명 매핑 직후에는 표 칸이 비어 있고 물리 프레임도 없다."
        : "Right after anonymous mmap, PTE 0 is empty and no physical frame is allocated.",
    },
  ];

  k.access(pa, 0, false);
  frames.push({
    state: {
      mode: "child-first",
      step: 1,
      parentSub: "-> Z (r--)",
      parentTone: "active",
      childExists: false,
      childSub: ko ? "fork 전" : "before fork",
      childTone: "ghost",
      parentWire: 0,
      childWire: -1,
      zLabel: "Z: 0",
      zSub: "excl=0",
      zTone: "active",
      f0Label: "F0",
      f0Sub: ko ? "빈 프레임" : "free",
      f0Tone: "ghost",
      f1Label: "F1",
      f1Sub: ko ? "빈 프레임" : "free",
      f1Tone: "ghost",
      verdict: ko
        ? "읽기만 하면 공유 0 페이지 Z 만 연결 (새 프레임 0)"
        : "Read maps shared zero page Z (0 new frames)",
      verdictTone: "active",
    },
    caption: ko
      ? "읽기만 하면 새 프레임 없이 읽기 전용 0 페이지 Z 를 가리킨다."
      : "Reading maps the shared read-only zero page Z (excl=0) without allocating a frame.",
  });

  k.access(pa, 0, true, "P");
  frames.push({
    state: {
      mode: "child-first",
      step: 2,
      parentSub: "-> F0 (rw-)",
      parentTone: "done",
      childExists: false,
      childSub: ko ? "fork 전" : "before fork",
      childTone: "ghost",
      parentWire: 1,
      childWire: -1,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'P'",
      f0Sub: "anon e=1",
      f0Tone: "done",
      f1Label: "F1",
      f1Sub: ko ? "빈 프레임" : "free",
      f1Tone: "ghost",
      verdict: ko
        ? "첫 쓰기('P'): 0 채운 새 프레임 F0 할당"
        : "First write ('P'): allocate fresh frame F0",
      verdictTone: "done",
    },
    caption: ko
      ? "p[0]='P' 를 쓸 때 비로소 0 채운 익명 프레임 F0(excl=1) 을 받는다."
      : "Writing 'P' triggers demand zeroing and allocates exclusive anonymous frame F0 (excl=1).",
  });

  const ch = k.fork(pa, 101);
  frames.push({
    state: {
      mode: "child-first",
      step: 3,
      parentSub: "-> F0 (r--)",
      parentTone: "focus",
      childExists: true,
      childSub: "-> F0 (r--)",
      childTone: "focus",
      parentWire: 1,
      childWire: 1,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'P'",
      f0Sub: "map=2 e=0",
      f0Tone: "focus",
      f1Label: "F1",
      f1Sub: ko ? "빈 프레임" : "free",
      f1Tone: "ghost",
      verdict: ko
        ? "fork: 복사 없이 둘 다 F0 을 r-- 로 공유"
        : "fork: both share F0 read-only (0 copies)",
      verdictTone: "focus",
    },
    caption: ko
      ? "fork 는 데이터를 복사하지 않고 양쪽 PTE 를 r-- 로 F0 에 건다."
      : "fork copies no data pages; it marks both PTEs read-only pointing at F0 (map=2, excl=0).",
  });

  k.access(ch, 0, false);
  k.access(ch, 0, true, "C");
  frames.push({
    state: {
      mode: "child-first",
      step: 4,
      parentSub: "-> F0 (r--)",
      parentTone: "dark",
      childExists: true,
      childSub: "-> F1 (rw-)",
      childTone: "violet",
      parentWire: 1,
      childWire: 2,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'P'",
      f0Sub: "map=1 e=1",
      f0Tone: "active",
      f1Label: "F1: 'C'",
      f1Sub: "COW e=1",
      f1Tone: "violet",
      verdict: ko
        ? "자식 'C' 쓰기: F1 로 복사(COW), F0 은 map=1"
        : "Child writes 'C': COW copy to F1, F0 map=1",
      verdictTone: "violet",
    },
    caption: ko
      ? "자식이 'C' 를 쓰면 F1 로 복사해 떠나고 F0 은 부모 혼자 남는다."
      : "When the child writes 'C', COW copies to F1; F0 now drops to map=1 (excl=1).",
  });

  const reuse = k.access(pa, 0, true, "Q");
  if (reuse.event !== "reuse") throw new Error("expected wp_page_reuse");
  frames.push({
    state: {
      mode: "child-first",
      step: 5,
      parentSub: "-> F0 (rw-)",
      parentTone: "done",
      childExists: true,
      childSub: "-> F1 (rw-)",
      childTone: "violet",
      parentWire: 1,
      childWire: 2,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'Q'",
      f0Sub: "reuse e=1",
      f0Tone: "done",
      f1Label: "F1: 'C'",
      f1Sub: "anon e=1",
      f1Tone: "violet",
      verdict: ko
        ? "부모 'Q' 쓰기: 단독 매핑이라 복사 없이 재사용!"
        : "Parent writes 'Q': sole owner reuses F0!",
      verdictTone: "done",
    },
    caption: ko
      ? "부모 쓰기는 부재는 나지만 map=1(excl=1) 이라 복사 없이 F0 을 쓴다."
      : "Parent faults on r--, sees map=1 (excl=1), and reuses F0 via wp_page_reuse without copying.",
  });

  return frames;
}

function buildParentFirst(ko: boolean): Frame<CowForkState>[] {
  const k = new MmapKernel([], 3, true);
  const pa = k.addProc(100);
  k.mmap(pa, "anon");
  k.access(pa, 0, true, "Q");
  const ch = k.fork(pa, 102);

  const frames: Frame<CowForkState>[] = [
    {
      state: {
        mode: "parent-first",
        step: 0,
        parentSub: "-> F0 (r--)",
        parentTone: "focus",
        childExists: true,
        childSub: "-> F0 (r--)",
        childTone: "focus",
        parentWire: 1,
        childWire: 1,
        zLabel: "Z: 0",
        zSub: ko ? "0 페이지" : "zero page",
        zTone: "dark",
        f0Label: "F0: 'Q'",
        f0Sub: "map=2 e=0",
        f0Tone: "focus",
        f1Label: "F1",
        f1Sub: ko ? "빈 프레임" : "free",
        f1Tone: "ghost",
        verdict: ko
          ? "fork 직후: 부모와 자식이 F0('Q') 을 공유"
          : "After fork: parent & child share F0 ('Q')",
        verdictTone: "idle",
      },
      caption: ko
        ? "이번에는 자식이 살아 있는 동안 부모가 먼저 써 본다."
        : "This time the parent writes first while the child is still alive.",
    },
  ];

  k.access(pa, 0, true, "R");
  frames.push({
    state: {
      mode: "parent-first",
      step: 1,
      parentSub: "-> F1 (rw-)",
      parentTone: "violet",
      childExists: true,
      childSub: "-> F0 (r--)",
      childTone: "active",
      parentWire: 2,
      childWire: 1,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'Q'",
      f0Sub: "map=1 e=1",
      f0Tone: "active",
      f1Label: "F1: 'R'",
      f1Sub: "COW e=1",
      f1Tone: "violet",
      verdict: ko
        ? "부모가 먼저 쓰면 부모가 F1 로 복사, 자식이 F0 유지"
        : "Parent copies to F1; child keeps original F0",
      verdictTone: "violet",
    },
    caption: ko
      ? "먼저 쓴 부모가 F1('R') 로 옮겨 가고 자식이 원본 F0('Q') 을 지킨다."
      : "Whoever writes first pays the copy: parent moves to F1 ('R'), child keeps F0 ('Q').",
  });

  const cRead = k.access(ch, 0, false);
  frames.push({
    state: {
      mode: "parent-first",
      step: 2,
      parentSub: "-> F1 (rw-)",
      parentTone: "dark",
      childExists: true,
      childSub: `read '${cRead.value}' (0)`,
      childTone: "active",
      parentWire: 2,
      childWire: 1,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'Q'",
      f0Sub: "map=1 e=1",
      f0Tone: "active",
      f1Label: "F1: 'R'",
      f1Sub: "anon e=1",
      f1Tone: "dark",
      verdict: ko
        ? "자식은 부재 0 으로 옛 값 'Q' 를 그대로 읽음"
        : "Child reads 'Q' with 0 faults (isolated)",
      verdictTone: "active",
    },
    caption: ko
      ? "자식이 p[0] 을 읽으면 부재 없이 부모 쓰기 전 값 'Q' 가 나온다."
      : "The child reads 'Q' with zero faults, completely isolated from parent's write.",
  });

  const cWrite = k.access(ch, 0, true, "S");
  if (cWrite.event !== "reuse") throw new Error("expected child reuse");
  frames.push({
    state: {
      mode: "parent-first",
      step: 3,
      parentSub: "-> F1 (rw-)",
      parentTone: "violet",
      childExists: true,
      childSub: "-> F0 (rw-)",
      childTone: "done",
      parentWire: 2,
      childWire: 1,
      zLabel: "Z: 0",
      zSub: ko ? "0 페이지" : "zero page",
      zTone: "dark",
      f0Label: "F0: 'S'",
      f0Sub: "reuse e=1",
      f0Tone: "done",
      f1Label: "F1: 'R'",
      f1Sub: "anon e=1",
      f1Tone: "violet",
      verdict: ko
        ? "자식 'S' 쓰기: 단독 소유라 복사 없이 F0 재사용"
        : "Child writes 'S': sole owner reuses F0!",
      verdictTone: "done",
    },
    caption: ko
      ? "먼저 쓰는 쪽이 복사하고, 나중에 쓰는 쪽이 원본을 복사 없이 쓴다."
      : "First writer copies; the later writer sees excl=1 and reuses the original frame.",
  });

  return frames;
}

export function scenarios(locale: Locale): Scenario<CowForkState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "0 페이지와 자식 먼저" : "Zero page & child first", frames: buildChildFirst(ko) },
    { label: ko ? "부모 먼저 쓰기" : "Parent writes first", frames: buildParentFirst(ko) },
  ];
}

export function describe(s: CowForkState): string {
  return `${s.mode} step=${s.step} P=${s.parentSub} C=${s.childSub} F0=${s.f0Label} F1=${s.f1Label}`;
}
