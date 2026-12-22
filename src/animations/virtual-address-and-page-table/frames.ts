// 가상 주소와 페이지 표: 왜 한 단계를 거치나 (레슨 virtual-address-and-page-table).
// 격리(같은 가상 주소 0x2A7C 가 다른 물리 프레임으로)와 공유(두 프로세스가 같은 라이브러리 프레임 0x12 공유) 두 시나리오.
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface VirtualAddrState {
  mode: "isolation" | "sharing";
  procA: { va: string; vpn: string; pfn: string; tone: Tone; lift: boolean };
  procB: { va: string; vpn: string; pfn: string; tone: Tone; lift: boolean };
  frames: Array<{
    id: string;
    label: string;
    sub: string;
    tone: Tone;
    lift: boolean;
  }>;
  arrows: Array<{
    from: "A" | "B";
    toFrame: number;
    tone: Exclude<Tone, "ghost" | "dark">;
  }>;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<VirtualAddrState>[] {
  const ko = locale === "ko";

  const isolation: Frame<VirtualAddrState>[] = [
    {
      state: {
        mode: "isolation",
        procA: { va: "0x2A7C", vpn: "2A -> 3F", pfn: "0x3F", tone: "idle", lift: false },
        procB: { va: "0x2A7C", vpn: "2A -> 61", pfn: "0x61", tone: "idle", lift: false },
        frames: [
          { id: "f0", label: "0x3F", sub: ko ? "A 전용" : "A only", tone: "dark", lift: false },
          { id: "f1", label: "0x61", sub: ko ? "B 전용" : "B only", tone: "dark", lift: false },
        ],
        arrows: [],
        verdict: ko
          ? "프로세스 A, B 는 각자 페이지 표를 가진다"
          : "Processes A and B each have a page table",
        verdictTone: "idle",
      },
      caption: ko
        ? "A 와 B 가 똑같은 가상 주소 0x2A7C 를 쓰지만 표는 따로다."
        : "Both A and B use virtual address 0x2A7C, but their tables differ.",
    },
    {
      state: {
        mode: "isolation",
        procA: { va: "0x2A7C", vpn: "2A -> 3F", pfn: "0x3F", tone: "active", lift: true },
        procB: { va: "0x2A7C", vpn: "2A -> 61", pfn: "0x61", tone: "idle", lift: false },
        frames: [
          {
            id: "f0",
            label: "0x3F",
            sub: ko ? "A 값 = 10" : "A val = 10",
            tone: "active",
            lift: true,
          },
          { id: "f1", label: "0x61", sub: ko ? "B 전용" : "B only", tone: "dark", lift: false },
        ],
        arrows: [{ from: "A", toFrame: 0, tone: "active" }],
        verdict: ko
          ? "A 의 표: 0x2A -> 물리 프레임 0x3F"
          : "A's table: 0x2A -> physical frame 0x3F",
        verdictTone: "active",
      },
      caption: ko
        ? "A 가 0x2A7C 에 10 을 쓰면 A 의 표가 프레임 0x3F 로 보낸다."
        : "When A writes 10 to 0x2A7C, its table maps it to frame 0x3F.",
    },
    {
      state: {
        mode: "isolation",
        procA: { va: "0x2A7C", vpn: "2A -> 3F", pfn: "0x3F", tone: "active", lift: false },
        procB: { va: "0x2A7C", vpn: "2A -> 61", pfn: "0x61", tone: "teal", lift: true },
        frames: [
          {
            id: "f0",
            label: "0x3F",
            sub: ko ? "A 값 = 10" : "A val = 10",
            tone: "active",
            lift: false,
          },
          {
            id: "f1",
            label: "0x61",
            sub: ko ? "B 값 = 99" : "B val = 99",
            tone: "teal",
            lift: true,
          },
        ],
        arrows: [
          { from: "A", toFrame: 0, tone: "active" },
          { from: "B", toFrame: 1, tone: "teal" },
        ],
        verdict: ko
          ? "B 의 표: 같은 0x2A -> 다른 프레임 0x61"
          : "B's table: same 0x2A -> frame 0x61",
        verdictTone: "teal",
      },
      caption: ko
        ? "B 가 같은 주소에 99 를 써도 프레임 0x61 이라 A 는 안 바뀐다."
        : "B writes 99 to the same VA, landing in frame 0x61 without touching A.",
    },
    {
      state: {
        mode: "isolation",
        procA: { va: "0x2A7C", vpn: "2A -> 3F", pfn: "0x3F", tone: "done", lift: false },
        procB: { va: "0x2A7C", vpn: "2A -> 61", pfn: "0x61", tone: "done", lift: false },
        frames: [
          { id: "f0", label: "0x3F", sub: "10 (0x3F7C)", tone: "done", lift: false },
          { id: "f1", label: "0x61", sub: "99 (0x617C)", tone: "done", lift: false },
        ],
        arrows: [
          { from: "A", toFrame: 0, tone: "done" },
          { from: "B", toFrame: 1, tone: "done" },
        ],
        verdict: ko
          ? "표 분리 덕에 메모리 격리와 보호가 성립한다"
          : "Separate tables give memory isolation",
        verdictTone: "done",
      },
      caption: ko
        ? "각자 표에 없는 남의 프레임은 주소조차 만들 수 없어 격리된다."
        : "Neither process can even name the other's frame: isolation holds.",
    },
  ];

  const sharing: Frame<VirtualAddrState>[] = [
    {
      state: {
        mode: "sharing",
        procA: { va: "0x1040", vpn: "10 -> 12 (r-x)", pfn: "0x12", tone: "idle", lift: false },
        procB: { va: "0x8040", vpn: "80 -> 12 (r-x)", pfn: "0x12", tone: "idle", lift: false },
        frames: [
          {
            id: "f0",
            label: "0x12",
            sub: ko ? "libc 코드 (r-x)" : "libc code (r-x)",
            tone: "violet",
            lift: false,
          },
          {
            id: "f1",
            label: ko ? "빈 칸" : "free",
            sub: ko ? "RAM 절약" : "RAM saved",
            tone: "ghost",
            lift: false,
          },
        ],
        arrows: [],
        verdict: ko
          ? "공유 라이브러리 코드는 프레임 하나만 올린다"
          : "Shared library code uses one physical frame",
        verdictTone: "idle",
      },
      caption: ko
        ? "공유 라이브러리(libc) 코드는 물리 프레임 0x12 하나에만 둔다."
        : "Shared library code (libc) sits in a single physical frame 0x12.",
    },
    {
      state: {
        mode: "sharing",
        procA: { va: "0x1040", vpn: "10 -> 12 (r-x)", pfn: "0x12", tone: "active", lift: true },
        procB: { va: "0x8040", vpn: "80 -> 12 (r-x)", pfn: "0x12", tone: "idle", lift: false },
        frames: [
          {
            id: "f0",
            label: "0x12",
            sub: ko ? "libc 코드 (r-x)" : "libc code (r-x)",
            tone: "active",
            lift: true,
          },
          {
            id: "f1",
            label: ko ? "빈 칸" : "free",
            sub: ko ? "복사 안 함" : "not copied",
            tone: "ghost",
            lift: false,
          },
        ],
        arrows: [{ from: "A", toFrame: 0, tone: "active" }],
        verdict: ko
          ? "A 는 가상 페이지 0x10 에서 0x12 를 읽는다"
          : "A maps virtual page 0x10 to frame 0x12",
        verdictTone: "active",
      },
      caption: ko
        ? "A 의 표가 가상 페이지 0x10 을 읽기와 실행 전용 프레임 0x12 에 건다."
        : "A's table maps virtual page 0x10 to read-execute frame 0x12.",
    },
    {
      state: {
        mode: "sharing",
        procA: { va: "0x1040", vpn: "10 -> 12 (r-x)", pfn: "0x12", tone: "active", lift: false },
        procB: { va: "0x8040", vpn: "80 -> 12 (r-x)", pfn: "0x12", tone: "teal", lift: true },
        frames: [
          {
            id: "f0",
            label: "0x12",
            sub: ko ? "A, B 함께 사용" : "shared by A, B",
            tone: "violet",
            lift: true,
          },
          {
            id: "f1",
            label: ko ? "빈 칸" : "free",
            sub: ko ? "1칸 아낌" : "1 frame saved",
            tone: "ghost",
            lift: false,
          },
        ],
        arrows: [
          { from: "A", toFrame: 0, tone: "active" },
          { from: "B", toFrame: 0, tone: "teal" },
        ],
        verdict: ko
          ? "B 는 다른 가상 주소 0x80 에서 같은 0x12 를 본다"
          : "B maps a different VA 0x80 to the same 0x12",
        verdictTone: "violet",
      },
      caption: ko
        ? "B 도 다른 가상 페이지 0x80 을 같은 프레임 0x12 에 걸어 함께 쓴다."
        : "B maps a different page 0x80 to the exact same frame 0x12.",
    },
    {
      state: {
        mode: "sharing",
        procA: { va: "0x1040", vpn: "10 -> 12 (r-x)", pfn: "0x12", tone: "done", lift: false },
        procB: { va: "0x8040", vpn: "80 -> 12 (r-x)", pfn: "0x12", tone: "done", lift: false },
        frames: [
          {
            id: "f0",
            label: "0x12",
            sub: ko ? "공유 1칸" : "1 shared frame",
            tone: "done",
            lift: false,
          },
          {
            id: "f1",
            label: ko ? "빈 칸" : "free",
            sub: ko ? "복사 0" : "0 copies",
            tone: "ghost",
            lift: false,
          },
        ],
        arrows: [
          { from: "A", toFrame: 0, tone: "done" },
          { from: "B", toFrame: 0, tone: "done" },
        ],
        verdict: ko
          ? "간접 표 하나로 격리와 공유를 모두 얻는다"
          : "One indirection enables isolation and sharing",
        verdictTone: "done",
      },
      caption: ko
        ? "읽기 전용 페이지는 복사 없이 공유해 물리 메모리를 아낀다."
        : "Read-only pages are shared without copying, saving physical RAM.",
    },
  ];

  return [
    { label: ko ? "격리: 같은 주소" : "Isolation", frames: isolation },
    { label: ko ? "공유: 같은 프레임" : "Shared frame", frames: sharing },
  ];
}

export function describe(s: VirtualAddrState): string {
  return `${s.mode} A(${s.procA.vpn}) B(${s.procB.vpn}) ${s.verdict}`;
}
