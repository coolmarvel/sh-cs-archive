// 빈 프레임이 없을 때: 회수 경로 셋과 피할 수 없는 부재 (레슨 page-fault-counting).
// 시나리오 0: 회수 가능한 페이지 3종(깨끗한 파일, 더티 파일, 쓴 익명)의 내보내기 경로 비교.
// 시나리오 1: 3칸 프레임에서 5종 페이지 첫 접근(1, 2, 3, 4, 5)의 피할 수 없는 부재(compulsory miss).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface FaultCountState {
  mode: "reclaim" | "compulsory";
  activeIdx: number; // -1 none, 0..2 for reclaim paths; 0..3 stage for compulsory
  slots: { label: string; sub: string; tone: Tone }[];
  faults: number;
  distinct: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<FaultCountState>[] {
  const ko = locale === "ko";

  const reclaim: Frame<FaultCountState>[] = [
    {
      state: {
        mode: "reclaim",
        activeIdx: -1,
        slots: [
          {
            label: ko ? "코드 (r-xp)" : "Code (r-xp)",
            sub: ko ? "파일, D=0" : "file, D=0",
            tone: "active",
          },
          {
            label: ko ? "문서 (rw-s)" : "File (rw-s)",
            sub: ko ? "파일, D=1" : "file, D=1",
            tone: "focus",
          },
          {
            label: ko ? "힙 (익명)" : "Heap (anon)",
            sub: ko ? "익명, D=1" : "anon, D=1",
            tone: "violet",
          },
        ],
        faults: 0,
        distinct: 3,
        verdict: ko
          ? "빈 프레임 0개 -> 회수 가능한 페이지 하나를 비워야 한다"
          : "Zero free frames -> kernel must reclaim one page",
        verdictTone: "idle",
      },
      caption: ko
        ? "빈 프레임이 없으면 커널이 페이지 종류에 맞춰 회수 경로를 고른다."
        : "When free frames run out, reclaim cost depends on page type.",
    },
    {
      state: {
        mode: "reclaim",
        activeIdx: 0,
        slots: [
          {
            label: ko ? "코드 (r-xp)" : "Code (r-xp)",
            sub: ko ? "깨끗함 D=0" : "clean D=0",
            tone: "done",
          },
          {
            label: ko ? "문서 (rw-s)" : "File (rw-s)",
            sub: ko ? "파일, D=1" : "file, D=1",
            tone: "dark",
          },
          {
            label: ko ? "힙 (익명)" : "Heap (anon)",
            sub: ko ? "익명, D=1" : "anon, D=1",
            tone: "dark",
          },
        ],
        faults: 0,
        distinct: 3,
        verdict: ko
          ? "깨끗한 파일 페이지: 디스크 쓰기 0번으로 즉시 버림"
          : "Clean file page: drop immediately with zero disk writes",
        verdictTone: "done",
      },
      caption: ko
        ? "고친 적 없는 파일 페이지는 디스크에 원본이 있어 그냥 버린다."
        : "Unmodified file pages already match disk, so they drop cleanly.",
    },
    {
      state: {
        mode: "reclaim",
        activeIdx: 1,
        slots: [
          {
            label: ko ? "코드 (r-xp)" : "Code (r-xp)",
            sub: ko ? "파일, D=0" : "file, D=0",
            tone: "dark",
          },
          {
            label: ko ? "문서 (rw-s)" : "File (rw-s)",
            sub: ko ? "더티 D=1" : "dirty D=1",
            tone: "focus",
          },
          {
            label: ko ? "힙 (익명)" : "Heap (anon)",
            sub: ko ? "익명, D=1" : "anon, D=1",
            tone: "dark",
          },
        ],
        faults: 0,
        distinct: 3,
        verdict: ko
          ? "더티 파일 페이지: 파일에 먼저 되쓴 뒤 프레임 회수"
          : "Dirty file page: flush changes to file before reclaiming",
        verdictTone: "focus",
      },
      caption: ko
        ? "write 로 고친 파일 페이지는 먼저 장치에 써야 비울 수 있다."
        : "Modified file pages must be written back before freeing the frame.",
    },
    {
      state: {
        mode: "reclaim",
        activeIdx: 2,
        slots: [
          {
            label: ko ? "코드 (r-xp)" : "Code (r-xp)",
            sub: ko ? "파일, D=0" : "file, D=0",
            tone: "dark",
          },
          {
            label: ko ? "문서 (rw-s)" : "File (rw-s)",
            sub: ko ? "파일, D=1" : "file, D=1",
            tone: "dark",
          },
          {
            label: ko ? "힙 (익명)" : "Heap (anon)",
            sub: ko ? "파일 없음" : "no file",
            tone: "violet",
          },
        ],
        faults: 0,
        distinct: 3,
        verdict: ko
          ? "쓴 익명 페이지: 뒤에 파일이 없어 스왑 공간에 저장"
          : "Written anon page: no backing file -> write out to swap",
        verdictTone: "violet",
      },
      caption: ko
        ? "힙이나 스택 같은 익명 메모리는 스왑 공간에 내려 둔 뒤 비운다."
        : "Heap and stack pages have no backing file, so they go to swap.",
    },
  ];

  const compulsory: Frame<FaultCountState>[] = [
    {
      state: {
        mode: "compulsory",
        activeIdx: 0,
        slots: [
          { label: "F0", sub: ko ? "비어 있음" : "empty", tone: "ghost" },
          { label: "F1", sub: ko ? "비어 있음" : "empty", tone: "ghost" },
          { label: "F2", sub: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        faults: 0,
        distinct: 0,
        verdict: ko
          ? "처음엔 프레임 3칸 모두 비어 있다 (참조열 1 2 3 4 5)"
          : "All 3 frames start empty (references 1 2 3 4 5)",
        verdictTone: "idle",
      },
      caption: ko
        ? "정책을 견주려면 같은 참조열을 두고 부재 횟수를 센다."
        : "Policies are compared by counting faults on the same trace.",
    },
    {
      state: {
        mode: "compulsory",
        activeIdx: 1,
        slots: [
          { label: ko ? "페이지 1" : "Page 1", sub: "F0 (miss)", tone: "active" },
          { label: ko ? "페이지 2" : "Page 2", sub: "F1 (miss)", tone: "active" },
          { label: ko ? "페이지 3" : "Page 3", sub: "F2 (miss)", tone: "active" },
        ],
        faults: 3,
        distinct: 3,
        verdict: ko
          ? "1, 2, 3 첫 접근 -> 빈 칸 채우며 필수 부재 3번"
          : "First touch of 1, 2, 3 -> 3 cold-start misses",
        verdictTone: "active",
      },
      caption: ko
        ? "처음 보는 페이지 1, 2, 3 은 빈 프레임에 올리며 부재 3번이 난다."
        : "Pages 1, 2, and 3 fill empty frames with 3 compulsory misses.",
    },
    {
      state: {
        mode: "compulsory",
        activeIdx: 2,
        slots: [
          { label: ko ? "페이지 4" : "Page 4", sub: ko ? "교체됨" : "replaced", tone: "focus" },
          { label: ko ? "페이지 2" : "Page 2", sub: "F1", tone: "dark" },
          { label: ko ? "페이지 3" : "Page 3", sub: "F2", tone: "dark" },
        ],
        faults: 4,
        distinct: 4,
        verdict: ko
          ? "4 첫 접근 -> 빈 칸 없어 교체 시작 (필수 부재 4)"
          : "First touch of 4 -> frames full, eviction starts (4)",
        verdictTone: "focus",
      },
      caption: ko
        ? "네 번째 새 페이지 4 부터는 하나를 내보내고 올려야 한다."
        : "On new page 4, frames are full and eviction must pick a victim.",
    },
    {
      state: {
        mode: "compulsory",
        activeIdx: 3,
        slots: [
          { label: ko ? "페이지 4" : "Page 4", sub: "F0", tone: "dark" },
          { label: ko ? "페이지 5" : "Page 5", sub: ko ? "새 페이지" : "new page", tone: "done" },
          { label: ko ? "페이지 3" : "Page 3", sub: "F2", tone: "dark" },
        ],
        faults: 5,
        distinct: 5,
        verdict: ko
          ? "서로 다른 페이지 5종 -> 어떤 정책도 부재 5번은 못 피함"
          : "5 distinct pages -> at least 5 compulsory misses always",
        verdictTone: "done",
      },
      caption: ko
        ? "다섯 종을 처음 쓸 때 나는 부재 5번은 모든 정책의 바닥이다."
        : "Five unique pages guarantee at least 5 misses under any policy.",
    },
  ];

  return [
    { label: ko ? "회수 방법 셋" : "3 reclaim paths", frames: reclaim },
    { label: ko ? "피할 수 없는 부재" : "Compulsory misses", frames: compulsory },
  ];
}

export function describe(s: FaultCountState): string {
  return `${s.mode} idx=${s.activeIdx} faults=${s.faults} distinct=${s.distinct}`;
}
