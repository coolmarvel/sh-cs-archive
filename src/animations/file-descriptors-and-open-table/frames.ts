// 파일 서술자: 번호표와 열린 파일 설명 (레슨 file-descriptors-and-open-table).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FdKernel } from "./model";

export interface FdTableState {
  mode: "three-layers" | "lowest-emfile";
  step: number;
  // three-layers fields
  fd3Label: string;
  fd4Label: string;
  ofdALabel: string;
  ofdBLabel: string;
  ofdBVisible: boolean;
  sharedLink: boolean;
  fileBytes: string;
  // lowest-emfile fields
  slots: readonly {
    fd: string;
    target: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  }[];
  callText: string;
  returnText: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildThreeLayers(ko: boolean): Frame<FdTableState>[] {
  const k = new FdKernel();
  const a = k.open("sh", "two.txt", { trunc: true });
  const b = k.open("sh", "two.txt");
  if (!a.ok || !b.ok) throw new Error();
  k.write("sh", a.fd, "AAAA");
  k.write("sh", b.fd, "BB");
  const twoOut = k.files.get("two.txt")!;

  const k2 = new FdKernel();
  const c = k2.open("sh", "dup.txt", { trunc: true });
  if (!c.ok) throw new Error();
  const d = k2.dup("sh", c.fd);
  if (!d.ok) throw new Error();
  k2.write("sh", c.fd, "AAAA");
  k2.write("sh", d.fd, "BB");
  const dupOut = k2.files.get("dup.txt")!;

  const emptyLow = { slots: [] as const, callText: "", returnText: "" };

  return [
    {
      state: {
        mode: "three-layers",
        step: 0,
        fd3Label: "fd 3 -> OFD #1",
        fd4Label: "fd 4 -> OFD #2",
        ofdALabel: "OFD #1 (off=0)",
        ofdBLabel: "OFD #2 (off=0)",
        ofdBVisible: true,
        sharedLink: false,
        fileBytes: '"" (empty)',
        ...emptyLow,
        verdict: ko
          ? "open 두 번: 같은 파일에 열린 파일 설명이 둘"
          : "Two open() calls: two separate OFDs",
        verdictTone: "active",
      },
      caption: ko
        ? "같은 파일을 open 으로 두 번 열면 열린 파일 설명(오프셋)이 둘 생긴다."
        : "Calling open() twice on the same file creates two open file descriptions with separate offsets.",
    },
    {
      state: {
        mode: "three-layers",
        step: 1,
        fd3Label: "fd 3 -> OFD #1",
        fd4Label: "fd 4 -> OFD #2",
        ofdALabel: "OFD #1 (off=4)",
        ofdBLabel: "OFD #2 (off=0)",
        ofdBVisible: true,
        sharedLink: false,
        fileBytes: '"AAAA"',
        ...emptyLow,
        verdict: ko
          ? "fd 3 으로 AAAA 쓰기: OFD #1 만 오프셋 4, #2 는 0"
          : "fd 3 writes AAAA: OFD #1=4, #2=0",
        verdictTone: "focus",
      },
      caption: ko
        ? "fd 3 으로 AAAA 를 쓰면 OFD #1 의 오프셋만 4 로 가고 #2 는 0 이다."
        : "Writing AAAA through fd 3 advances OFD #1 to offset 4 while OFD #2 stays at 0.",
    },
    {
      state: {
        mode: "three-layers",
        step: 2,
        fd3Label: "fd 3 -> OFD #1",
        fd4Label: "fd 4 -> OFD #2",
        ofdALabel: "OFD #1 (off=4)",
        ofdBLabel: "OFD #2 (off=2)",
        ofdBVisible: true,
        sharedLink: false,
        fileBytes: `"${twoOut}"`,
        ...emptyLow,
        verdict: ko
          ? "fd 4 로 BB 쓰기: 오프셋 0 덮어써서 결과 BBAA!"
          : "Write BB on fd 4: overwrites 0 -> BBAA!",
        verdictTone: "danger",
      },
      caption: ko
        ? "fd 4 로 BB 를 쓰면 자기 오프셋 0 부터 덮어써 파일이 BBAA 가 된다."
        : "Writing BB through fd 4 overwrites from its own offset 0, leaving BBAA.",
    },
    {
      state: {
        mode: "three-layers",
        step: 3,
        fd3Label: "fd 3 -> OFD #1",
        fd4Label: "fd 4 -> OFD #1",
        ofdALabel: "OFD #1 (off=4)",
        ofdBLabel: ko ? "(없음: 공유)" : "(none: shared)",
        ofdBVisible: false,
        sharedLink: true,
        fileBytes: '"AAAA"',
        ...emptyLow,
        verdict: ko
          ? "open 한 번 + dup(3): fd 3 과 4 가 OFD #1 공유"
          : "open + dup(3): fd 3 & 4 share OFD #1",
        verdictTone: "violet",
      },
      caption: ko
        ? "dup(3) 으로 얻은 fd 4 는 fd 3 과 같은 열린 파일 설명(오프셋)을 가리킨다."
        : "With dup(3), fd 4 points to the exact same open file description (and offset) as fd 3.",
    },
    {
      state: {
        mode: "three-layers",
        step: 4,
        fd3Label: "fd 3 -> OFD #1",
        fd4Label: "fd 4 -> OFD #1",
        ofdALabel: "OFD #1 (off=6)",
        ofdBLabel: ko ? "(fork 도 공유)" : "(fork shares too)",
        ofdBVisible: false,
        sharedLink: true,
        fileBytes: `"${dupOut}"`,
        ...emptyLow,
        verdict: ko
          ? "fd 4 로 BB 쓰기: 오프셋 4 이어 써서 AAAABB!"
          : "Write BB on fd 4: appends at 4 -> AAAABB!",
        verdictTone: "done",
      },
      caption: ko
        ? "그래서 fd 4 로 BB 를 쓰면 4 뒤로 이어져 AAAABB 가 된다(fork 도 같다)."
        : "Writing BB on fd 4 continues at offset 4 to produce AAAABB (fork shares the same way).",
    },
  ];
}

function buildLowestEmfile(ko: boolean): Frame<FdTableState>[] {
  const k = new FdKernel();
  k.close("sh", 0);
  const r0 = k.open("sh", "in.txt");
  if (!r0.ok) throw new Error();
  k.procs.get("sh")!.rlimitNofile = 4;
  const r3 = k.open("sh", "log.txt");
  const rFail = k.open("sh", "more.txt");
  if (!r3.ok || rFail.ok) throw new Error();

  const empty3 = {
    fd3Label: "",
    fd4Label: "",
    ofdALabel: "",
    ofdBLabel: "",
    ofdBVisible: false,
    sharedLink: false,
    fileBytes: "",
  };

  return [
    {
      state: {
        mode: "lowest-emfile",
        step: 0,
        ...empty3,
        slots: [
          { fd: "0", target: "tty (in)", tone: "dark" },
          { fd: "1", target: "tty (out)", tone: "dark" },
          { fd: "2", target: "tty (err)", tone: "dark" },
          { fd: "3", target: "-", tone: "ghost" },
        ],
        callText: ko ? "프로세스 시작" : "process start",
        returnText: "0, 1, 2 open",
        verdict: ko
          ? "시작할 때 0(stdin), 1(stdout), 2(stderr) 열려 있음"
          : "0 (stdin), 1 (stdout), 2 (stderr) open at start",
        verdictTone: "idle",
      },
      caption: ko
        ? "프로세스가 시작할 때 0, 1, 2 세 칸이 이미 열려 있고 3 부터 비어 있다."
        : "Every process starts with 0, 1, and 2 already open and 3 as the lowest free slot.",
    },
    {
      state: {
        mode: "lowest-emfile",
        step: 1,
        ...empty3,
        slots: [
          { fd: "0", target: "-", tone: "ghost" },
          { fd: "1", target: "tty (out)", tone: "dark" },
          { fd: "2", target: "tty (err)", tone: "dark" },
          { fd: "3", target: "-", tone: "ghost" },
        ],
        callText: "close(0)",
        returnText: ko ? "0번 칸 비움" : "slot 0 freed",
        verdict: ko
          ? "close(0) 으로 0번 칸이 비어 가장 작은 빈 번호가 됨"
          : "close(0) makes 0 the lowest free fd",
        verdictTone: "focus",
      },
      caption: ko
        ? "close(0) 을 부르면 0번 칸이 비워져 가장 작은 빈 번호가 0 이 된다."
        : "Calling close(0) empties slot 0 so 0 becomes the lowest free number.",
    },
    {
      state: {
        mode: "lowest-emfile",
        step: 2,
        ...empty3,
        slots: [
          { fd: "0", target: "in.txt", tone: "active" },
          { fd: "1", target: "tty (out)", tone: "dark" },
          { fd: "2", target: "tty (err)", tone: "dark" },
          { fd: "3", target: "-", tone: "ghost" },
        ],
        callText: 'open("in.txt")',
        returnText: `-> fd ${r0.fd}`,
        verdict: ko
          ? "open 은 3 이 아니라 가장 작은 빈 번호 0 을 반환!"
          : "open() returns 0 (lowest free), NOT 3!",
        verdictTone: "active",
      },
      caption: ko
        ? "이어서 open 을 부르면 3 이 아니라 가장 작은 빈 번호인 0 을 돌려받는다."
        : "The next open() returns 0 rather than 3 because Linux always picks the lowest free slot.",
    },
    {
      state: {
        mode: "lowest-emfile",
        step: 3,
        ...empty3,
        slots: [
          { fd: "0", target: "in.txt", tone: "dark" },
          { fd: "1", target: "tty (out)", tone: "dark" },
          { fd: "2", target: "tty (err)", tone: "dark" },
          { fd: "3", target: "log.txt", tone: "dark" },
        ],
        callText: 'open("more.txt")',
        returnText: `${rFail.error} (24)`,
        verdict: ko
          ? '한도 4 가득 참 -> open("more.txt") EMFILE(24)!'
          : 'Limit 4 full -> open("more.txt") EMFILE (24)!',
        verdictTone: "danger",
      },
      caption: ko
        ? 'log.txt 로 4칸이 차면 다음 open("more.txt") 이 EMFILE(24) 로 실패한다.'
        : 'With all 4 slots full (ending at log.txt), open("more.txt") fails with EMFILE (24).',
    },
  ];
}

export function scenarios(locale: Locale): Scenario<FdTableState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "3계층과 오프셋 공유" : "3 layers & offsets", frames: buildThreeLayers(ko) },
    { label: ko ? "최소 번호와 EMFILE" : "Lowest fd & EMFILE", frames: buildLowestEmfile(ko) },
  ];
}

export function describe(s: FdTableState): string {
  if (s.mode === "three-layers") {
    return `3layers step=${s.step} shared=${s.sharedLink} file=${s.fileBytes}`;
  }
  return `lowest step=${s.step} call=${s.callText} ret=${s.returnText}`;
}
