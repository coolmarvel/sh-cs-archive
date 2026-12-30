// 페이지 부재, 요구 페이징과 SIGSEGV (레슨 page-faults-and-demand-paging).
// 시나리오 0: 힙 0x4304 첫 쓰기 -> P=0 오류 코드 6 -> VMA rw-p 확인 -> 0 프레임 0x52 연결 -> 명령 재실행 성공 (minor fault).
// 시나리오 1: 코드 0x1008 쓰기 -> P=1, R/W=0 오류 코드 7 -> VMA r-xp 거부 -> SIGSEGV 종료.
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface PageFaultState {
  mode: "minor" | "sigsegv";
  opText: string;
  pteLabel: string;
  pteSub: string;
  pteTone: Tone;
  vmaLabel: string;
  vmaSub: string;
  vmaTone: Tone;
  kernelLabel: string;
  kernelSub: string;
  kernelTone: Tone;
  errorCode: string;
  errorTone: Tone;
  rssPages: number;
  minflt: number;
  showCross: boolean;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<PageFaultState>[] {
  const ko = locale === "ko";

  const minor: Frame<PageFaultState>[] = [
    {
      state: {
        mode: "minor",
        opText: "write 0x4304",
        pteLabel: "PTE[43]",
        pteSub: "P=0 (-)",
        pteTone: "ghost",
        vmaLabel: "4000-8000",
        vmaSub: "rw-p [heap]",
        vmaTone: "dark",
        kernelLabel: ko ? "커널 처리기" : "Fault handler",
        kernelSub: ko ? "대기" : "idle",
        kernelTone: "dark",
        errorCode: "-",
        errorTone: "dark",
        rssPages: 5,
        minflt: 0,
        showCross: false,
        verdict: ko
          ? "힙 0x4304 에 처음 쓰기 시도 (프레임 아직 없음)"
          : "First write to heap 0x4304 (no frame yet)",
        verdictTone: "idle",
      },
      caption: ko
        ? "mmap 으로 예약한 힙 페이지 0x43 은 아직 P=0 빈 칸이다."
        : "Heap page 0x43 was mapped lazily, so its PTE still has P=0.",
    },
    {
      state: {
        mode: "minor",
        opText: "write 0x4304",
        pteLabel: "PTE[43]",
        pteSub: "P=0 !",
        pteTone: "danger",
        vmaLabel: "4000-8000",
        vmaSub: "rw-p [heap]",
        vmaTone: "dark",
        kernelLabel: ko ? "페이지 부재 예외" : "Page fault trap",
        kernelSub: ko ? "CPU -> 커널" : "CPU -> kernel",
        kernelTone: "danger",
        errorCode: ko ? "코드 6 (없음,쓰기,유저)" : "code 6 (NP,W,U)",
        errorTone: "danger",
        rssPages: 5,
        minflt: 0,
        showCross: false,
        verdict: ko
          ? "P=0 으로 페이지 부재 발생 -> 오류 코드 6 남김"
          : "P=0 triggers page fault -> error code 6",
        verdictTone: "danger",
      },
      caption: ko
        ? "CPU 가 P=0 을 만나 예외를 일으키고 오류 코드 6 을 커널에 넘긴다."
        : "Seeing P=0, the CPU traps to the kernel with error code 6.",
    },
    {
      state: {
        mode: "minor",
        opText: "write 0x4304",
        pteLabel: "PTE[43]",
        pteSub: "P=0",
        pteTone: "focus",
        vmaLabel: "4000-8000",
        vmaSub: "rw-p OK!",
        vmaTone: "active",
        kernelLabel: ko ? "VMA 영역 검사" : "Check VMA",
        kernelSub: ko ? "쓰기 허용됨" : "write allowed",
        kernelTone: "active",
        errorCode: ko ? "코드 6 (없음,쓰기,유저)" : "code 6 (NP,W,U)",
        errorTone: "focus",
        rssPages: 5,
        minflt: 0,
        showCross: false,
        verdict: ko
          ? "커널이 VMA(rw-p [heap]) 확인 -> 정상 요구 페이징"
          : "Kernel finds valid rw-p VMA -> demand paging",
        verdictTone: "active",
      },
      caption: ko
        ? "커널이 /proc/PID/maps 의 rw-p 영역 안임을 확인해 정상 부재로 본다."
        : "The kernel verifies 0x4304 lies inside a writable VMA.",
    },
    {
      state: {
        mode: "minor",
        opText: "write 0x4304",
        pteLabel: "PTE[43] -> 52",
        pteSub: "P=1 W U A D",
        pteTone: "focus",
        vmaLabel: "4000-8000",
        vmaSub: "rw-p [heap]",
        vmaTone: "done",
        kernelLabel: ko ? "0 프레임 할당" : "Alloc frame",
        kernelSub: ko ? "프레임 0x52 연결" : "attach 0x52",
        kernelTone: "focus",
        errorCode: ko ? "minor fault (디스크 0)" : "minor (0 disk I/O)",
        errorTone: "focus",
        rssPages: 6,
        minflt: 1,
        showCross: false,
        verdict: ko
          ? "디스크 없이 0 프레임 0x52 연결 -> RSS +1"
          : "Attach zeroed frame 0x52 (no disk) -> RSS +1",
        verdictTone: "focus",
      },
      caption: ko
        ? "익명 메모리라 디스크 없이 0 으로 채운 프레임 0x52 를 칸에 채운다."
        : "No disk read needed: kernel maps zeroed frame 0x52 and bumps RSS.",
    },
    {
      state: {
        mode: "minor",
        opText: "retry -> 0x5204",
        pteLabel: "PTE[43] -> 52",
        pteSub: "P=1 W U A D",
        pteTone: "done",
        vmaLabel: "4000-8000",
        vmaSub: "rw-p [heap]",
        vmaTone: "done",
        kernelLabel: ko ? "명령 재실행 성공" : "Retry ok",
        kernelSub: "PA 0x5204",
        kernelTone: "done",
        errorCode: ko ? "minor fault 완료" : "minor fault done",
        errorTone: "done",
        rssPages: 6,
        minflt: 1,
        showCross: false,
        verdict: ko
          ? "예외에서 돌아와 같은 쓰기 명령을 다시 실행해 성공"
          : "CPU retries the exact same write and succeeds",
        verdictTone: "done",
      },
      caption: ko
        ? "커널이 돌아오면 CPU 가 같은 명령을 다시 실행해 0x5204 에 쓴다."
        : "Returning from the trap, the CPU retries the write to 0x5204.",
    },
  ];

  const sigsegv: Frame<PageFaultState>[] = [
    {
      state: {
        mode: "sigsegv",
        opText: "write 0x1008",
        pteLabel: "PTE[10] -> 08",
        pteSub: "P=1 W=0 U=1",
        pteTone: "active",
        vmaLabel: "1000-2000",
        vmaSub: "r-xp [code]",
        vmaTone: "dark",
        kernelLabel: ko ? "커널 처리기" : "Fault handler",
        kernelSub: ko ? "대기" : "idle",
        kernelTone: "dark",
        errorCode: "-",
        errorTone: "dark",
        rssPages: 6,
        minflt: 1,
        showCross: false,
        verdict: ko
          ? "읽기 전용 코드 페이지 0x1008 에 쓰기 시도"
          : "Program tries to write read-only code 0x1008",
        verdictTone: "idle",
      },
      caption: ko
        ? "코드 영역 0x1008 은 P=1 이지만 쓰기 권한 R/W=0 이다."
        : "Code page 0x1008 is present (P=1) but read-only (R/W=0).",
    },
    {
      state: {
        mode: "sigsegv",
        opText: "write 0x1008",
        pteLabel: "PTE[10] -> 08",
        pteSub: ko ? "W=0 위반!" : "W=0 violated",
        pteTone: "danger",
        vmaLabel: "1000-2000",
        vmaSub: "r-xp [code]",
        vmaTone: "dark",
        kernelLabel: ko ? "보호 위반 예외" : "Prot. fault",
        kernelSub: ko ? "CPU -> 커널" : "CPU -> kernel",
        kernelTone: "danger",
        errorCode: ko ? "코드 7 (보호,쓰기,유저)" : "code 7 (P,W,U)",
        errorTone: "danger",
        rssPages: 6,
        minflt: 1,
        showCross: false,
        verdict: ko
          ? "R/W=0 쓰기로 보호 위반 -> 오류 코드 7 (bit0=1)"
          : "Write to R/W=0 -> protection fault code 7",
        verdictTone: "danger",
      },
      caption: ko
        ? "하드웨어가 쓰기 권한 위반을 잡아 오류 코드 7 로 예외를 일으킨다."
        : "Hardware catches the read-only write and traps with error code 7.",
    },
    {
      state: {
        mode: "sigsegv",
        opText: "write 0x1008",
        pteLabel: "PTE[10] -> 08",
        pteSub: ko ? "W=0 거부" : "W=0 denied",
        pteTone: "danger",
        vmaLabel: "1000-2000",
        vmaSub: ko ? "r-xp 쓰기 불가" : "r-xp, no write",
        vmaTone: "danger",
        kernelLabel: ko ? "VMA 권한 확인" : "VMA check fails",
        kernelSub: ko ? "w 없음 -> 거부" : "no w -> deny",
        kernelTone: "danger",
        errorCode: ko ? "코드 7 (보호,쓰기,유저)" : "code 7 (P,W,U)",
        errorTone: "danger",
        rssPages: 6,
        minflt: 1,
        showCross: true,
        verdict: ko
          ? "VMA 도 r-xp(쓰기 불가) -> 정당한 쓰기가 아님"
          : "VMA is r-xp (no write) -> illegal access",
        verdictTone: "danger",
      },
      caption: ko
        ? "커널이 VMA 권한을 확인해도 쓰기 비트가 없어 허용할 수 없다."
        : "The kernel checks the VMA, finds no write bit, and rejects it.",
    },
    {
      state: {
        mode: "sigsegv",
        opText: "SIGSEGV (11)",
        pteLabel: "PTE[10] -> 08",
        pteSub: ko ? "변경 없음" : "unchanged",
        pteTone: "danger",
        vmaLabel: "1000-2000",
        vmaSub: "r-xp [code]",
        vmaTone: "danger",
        kernelLabel: "SIGSEGV",
        kernelSub: ko ? "프로세스 종료" : "process killed",
        kernelTone: "danger",
        errorCode: "SIGSEGV (11)",
        errorTone: "danger",
        rssPages: 6,
        minflt: 1,
        showCross: true,
        verdict: ko
          ? "커널이 SIGSEGV 를 보내고 RSS 도 늘지 않는다"
          : "Kernel sends SIGSEGV; process terminates",
        verdictTone: "danger",
      },
      caption: ko
        ? "커널이 스레드에 SIGSEGV(11) 를 보내 프로세스를 종료시킨다."
        : "The kernel delivers SIGSEGV (11) to terminate the process.",
    },
  ];

  return [
    { label: ko ? "요구 페이징 (minor)" : "Demand paging", frames: minor },
    { label: ko ? "권한 위반 (SIGSEGV)" : "SIGSEGV fault", frames: sigsegv },
  ];
}

export function describe(s: PageFaultState): string {
  return `${s.mode} ${s.opText} err=${s.errorCode} rss=${s.rssPages} minflt=${s.minflt}`;
}
