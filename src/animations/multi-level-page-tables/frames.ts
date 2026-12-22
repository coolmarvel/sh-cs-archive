// 4단계 페이지 표와 표 칸 비트 (레슨 multi-level-page-tables).
// 시나리오 0: CR3 -> PGD -> PUD -> PMD -> PTE 4단계 걷기와 A/D 비트 켜짐.
// 시나리오 1: 한 층 평면 표(512 GiB) 대 계층 표(빈 PGD 칸은 하위 표 미할당).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface MultiLevelState {
  mode: "walk" | "sparse";
  levelActive: number; // -1 none, 0..3 PGD..PTE, 4 frame
  reads: number;
  bits: { p: boolean; w: boolean; u: boolean; a: boolean; d: boolean; nx: boolean };
  sparseNote: string;
  allocatedTables: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<MultiLevelState>[] {
  const ko = locale === "ko";

  const walk: Frame<MultiLevelState>[] = [
    {
      state: {
        mode: "walk",
        levelActive: -1,
        reads: 0,
        bits: { p: true, w: true, u: true, a: false, d: false, nx: true },
        sparseNote: "",
        allocatedTables: 4,
        verdict: ko
          ? "CR3 가 맨 위 PGD 표 주소를 가리킨다"
          : "CR3 points to the top-level PGD table",
        verdictTone: "idle",
      },
      caption: ko
        ? "48비트 주소는 9비트 번호 넷(PGD, PUD, PMD, PTE)과 위치 12비트로 나뉜다."
        : "A 48-bit VA splits into four 9-bit indexes (PGD..PTE) plus a 12-bit offset.",
    },
    {
      state: {
        mode: "walk",
        levelActive: 0,
        reads: 1,
        bits: { p: true, w: true, u: true, a: false, d: false, nx: true },
        sparseNote: "",
        allocatedTables: 4,
        verdict: ko
          ? "1/4: 비트 47..39 로 PGD 칸 읽기 (512 GiB 범위)"
          : "1/4: bits 47..39 index PGD (512 GiB span)",
        verdictTone: "active",
      },
      caption: ko
        ? "1단계: CR3 의 PGD 표에서 위쪽 9비트로 PUD 표 주소를 읽는다."
        : "Read 1: index the PGD from CR3 with bits 47..39 to find the PUD.",
    },
    {
      state: {
        mode: "walk",
        levelActive: 1,
        reads: 2,
        bits: { p: true, w: true, u: true, a: false, d: false, nx: true },
        sparseNote: "",
        allocatedTables: 4,
        verdict: ko
          ? "2/4: 비트 38..30 으로 PUD 칸 읽기 (1 GiB 범위)"
          : "2/4: bits 38..30 index PUD (1 GiB span)",
        verdictTone: "active",
      },
      caption: ko
        ? "2단계: PUD 표에서 다음 9비트로 PMD 표 주소를 읽는다."
        : "Read 2: index the PUD with bits 38..30 to find the PMD.",
    },
    {
      state: {
        mode: "walk",
        levelActive: 2,
        reads: 3,
        bits: { p: true, w: true, u: true, a: false, d: false, nx: true },
        sparseNote: "",
        allocatedTables: 4,
        verdict: ko
          ? "3/4: 비트 29..21 로 PMD 칸 읽기 (2 MiB 범위)"
          : "3/4: bits 29..21 index PMD (2 MiB span)",
        verdictTone: "active",
      },
      caption: ko
        ? "3단계: PMD 표에서 다음 9비트로 마지막 PTE 표 주소를 읽는다."
        : "Read 3: index the PMD with bits 29..21 to find the PTE table.",
    },
    {
      state: {
        mode: "walk",
        levelActive: 3,
        reads: 4,
        bits: { p: true, w: true, u: true, a: true, d: false, nx: true },
        sparseNote: "",
        allocatedTables: 4,
        verdict: ko
          ? "4/4: PTE 에서 프레임 번호와 P, W, U, NX 검사 -> A=1"
          : "4/4: PTE gives PFN, checks P/W/U/NX -> sets A=1",
        verdictTone: "focus",
      },
      caption: ko
        ? "4단계: PTE 칸에서 프레임 번호와 권한을 확인하고 A 비트를 켠다."
        : "Read 4: PTE provides the frame number, checks flags, and sets A=1.",
    },
    {
      state: {
        mode: "walk",
        levelActive: 4,
        reads: 5,
        bits: { p: true, w: true, u: true, a: true, d: true, nx: true },
        sparseNote: "",
        allocatedTables: 4,
        verdict: ko
          ? "5번째 접근으로 실제 쓰기 완료 -> 하드웨어가 D=1 기록"
          : "5th memory access writes data -> hardware sets D=1",
        verdictTone: "done",
      },
      caption: ko
        ? "쓰기까지 마치면 D 비트가 켜진다. TLB 없이 총 메모리 접근 5번이다."
        : "Writing sets D=1. Without a TLB, one write costs 5 memory accesses.",
    },
  ];

  const sparse: Frame<MultiLevelState>[] = [
    {
      state: {
        mode: "sparse",
        levelActive: -1,
        reads: 0,
        bits: { p: true, w: false, u: true, a: false, d: false, nx: false },
        sparseNote: ko ? "평면 표: 2^36 x 8B = 512 GiB!" : "Flat table: 2^36 x 8B = 512 GiB!",
        allocatedTables: 0,
        verdict: ko
          ? "한 층 평면 표는 빈 공간까지 잡아 프로세스당 512 GiB"
          : "A flat table wastes 512 GiB per process",
        verdictTone: "danger",
      },
      caption: ko
        ? "48비트 공간의 모든 4 KiB 칸을 배열로 두면 프로세스마다 512 GiB 다."
        : "A flat array for all 2^36 pages needs 512 GiB per process.",
    },
    {
      state: {
        mode: "sparse",
        levelActive: 0,
        reads: 1,
        bits: { p: true, w: false, u: true, a: false, d: false, nx: false },
        sparseNote: ko ? "PGD 0번(코드)만 하위 표 연결" : "PGD[0] (code) links sub-tables",
        allocatedTables: 4,
        verdict: ko
          ? "계층 표: 쓰는 구간(PGD[0] 코드)만 하위 4 KiB 표 생성"
          : "Tree: allocate 4 KiB sub-tables only for used PGD[0]",
        verdictTone: "active",
      },
      caption: ko
        ? "계층 표는 실제 쓰는 코드 영역(PGD[0]) 아래로만 4 KiB 표를 만든다."
        : "A tree allocates 4 KiB sub-tables only under active PGD[0] (code).",
    },
    {
      state: {
        mode: "sparse",
        levelActive: 2,
        reads: 2,
        bits: { p: false, w: false, u: false, a: false, d: false, nx: false },
        sparseNote: ko ? "PGD 1..254번: P=0 (하위 표 0개)" : "PGD[1..254]: P=0 (0 sub-tables)",
        allocatedTables: 4,
        verdict: ko
          ? "거대한 빈 구멍은 PGD 한 칸 P=0 으로 끝 (하위 표 0)"
          : "Huge empty gap stays P=0 at PGD (zero sub-tables)",
        verdictTone: "focus",
      },
      caption: ko
        ? "쓰지 않는 가운데 PGD 칸들은 P=0 으로 비워 하위 표를 아예 안 만든다."
        : "Unused middle PGD entries stay P=0 with zero sub-tables below.",
    },
    {
      state: {
        mode: "sparse",
        levelActive: 4,
        reads: 2,
        bits: { p: true, w: true, u: true, a: true, d: true, nx: true },
        sparseNote: ko ? "코드 + 스택 = 표 7장 (28 KiB)" : "Code + stack = 7 tables (28 KiB)",
        allocatedTables: 7,
        verdict: ko
          ? "512 GiB 대신 28 KiB(표 7장)만으로 같은 공간을 덮는다"
          : "Only 7 tables (28 KiB) instead of 512 GiB",
        verdictTone: "done",
      },
      caption: ko
        ? "코드와 스택 두 곳만 쓰면 512 GiB 대신 표 7장(28 KiB)이면 충분하다."
        : "For code + stack, 7 tables (28 KiB) replace a 512 GiB flat array.",
    },
  ];

  return [
    { label: ko ? "4단계 표 걷기" : "4-level walk", frames: walk },
    { label: ko ? "빈 구멍 아끼기" : "Skipping holes", frames: sparse },
  ];
}

export function describe(s: MultiLevelState): string {
  return `${s.mode} lvl=${s.levelActive} reads=${s.reads} ${s.verdict}`;
}
