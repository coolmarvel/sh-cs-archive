// 디스크가 아닌 곳: /proc, /sys, /dev, tmpfs (레슨 virtual-filesystems).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface VirtualFsState {
  mode: "proc-read" | "four-stores";
  step: number;
  // proc-read fields
  procCaller: string;
  procOutput: string;
  selfTarget: string;
  kernState: string;
  // four-stores fields
  activeIdx: 0 | 1 | 2 | 3;
  fsType: string;
  fsWhere: string;
  fsBehavior: string;
  fsExample: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "violet";
}

function buildProcRead(ko: boolean): Frame<VirtualFsState>[] {
  const empty = { activeIdx: 0 as const, fsType: "", fsWhere: "", fsBehavior: "", fsExample: "" };
  return [
    {
      state: {
        mode: "proc-read",
        step: 0,
        procCaller: ko ? "stat 호출" : "stat() call",
        procOutput: "size = 0 B",
        selfTarget: "self -> PID",
        kernState: ko ? "디스크 저장 없음" : "not on disk",
        ...empty,
        verdict: ko
          ? "디스크 크기 0 B: 파일 내용이 디스크에 없음"
          : "0 B on disk: no stored text file exists",
        verdictTone: "idle",
      },
      caption: ko
        ? "stat 으로 본 /proc/self/status 크기는 0바이트다. 디스크에 없다."
        : "stat reports size 0 bytes for /proc/self/status because nothing is stored on disk.",
    },
    {
      state: {
        mode: "proc-read",
        step: 1,
        procCaller: "cat (PID 4242)",
        procOutput: ko ? "open() 요청" : "calls open()",
        selfTarget: "self -> 4242",
        kernState: ko ? "호출자 PID 해석" : "caller PID",
        ...empty,
        verdict: ko
          ? "/proc/self 는 읽는 프로세스 자신의 PID 로 해석"
          : "/proc/self resolves to the caller's own PID",
        verdictTone: "active",
      },
      caption: ko
        ? "cat(PID 4242) 이 열면 /proc/self 가 호출자 자신의 4242 로 이어진다."
        : "When cat (PID 4242) opens /proc/self, the kernel resolves self to PID 4242.",
    },
    {
      state: {
        mode: "proc-read",
        step: 2,
        procCaller: "cat (PID 4242)",
        procOutput: ko ? "read() 대기" : "reading...",
        selfTarget: "/proc/4242",
        kernState: ko ? "커널 RAM 즉석 포맷" : "format from RAM",
        ...empty,
        verdict: ko
          ? "읽는 순간 커널이 메모리 자료 구조를 글자로 생성"
          : "On read, kernel formats RAM state as text",
        verdictTone: "violet",
      },
      caption: ko
        ? "read 순간 커널이 메모리의 프로세스 구조를 글자로 만들어 돌려준다."
        : "On read, procfs formats the live task structure in kernel memory with 0 disk I/O.",
    },
    {
      state: {
        mode: "proc-read",
        step: 3,
        procCaller: "cat (PID 4242)",
        procOutput: "Name: cat",
        selfTarget: "/proc/4242",
        kernState: "State: R (run)",
        ...empty,
        verdict: ko
          ? "cat 이 읽으면 Name: cat, head 가 읽으면 Name: head"
          : "cat gets Name: cat; head gets Name: head",
        verdictTone: "done",
      },
      caption: ko
        ? "그래서 cat 으로 읽으면 Name: cat, head 로 읽으면 Name: head 가 나온다."
        : "Thus cat sees Name: cat while head sees Name: head from the exact same path.",
    },
  ];
}

function buildFourStores(ko: boolean): Frame<VirtualFsState>[] {
  const empty = { procCaller: "", procOutput: "", selfTarget: "", kernState: "" };
  return [
    {
      state: {
        mode: "four-stores",
        step: 0,
        ...empty,
        activeIdx: 0,
        fsType: "proc",
        fsWhere: ko ? "커널 메모리 (가상)" : "kernel RAM (virtual)",
        fsBehavior: ko ? "프로세스, 커널 정보 생성" : "live proc/kernel info",
        fsExample: "/proc/self/status",
        verdict: ko
          ? "/proc: 실행 중 프로세스와 커널 상태 창"
          : "/proc: live process & kernel state window",
        verdictTone: "violet",
      },
      caption: ko
        ? "/proc(procfs) 은 실행 중 프로세스와 커널 통계를 읽을 때 생성한다."
        : "/proc (procfs) generates live process and kernel information on demand.",
    },
    {
      state: {
        mode: "four-stores",
        step: 1,
        ...empty,
        activeIdx: 1,
        fsType: "sysfs",
        fsWhere: ko ? "커널 kobject 트리" : "kernel kobject tree",
        fsBehavior: ko ? "장치, 드라이버 계층 노출" : "device/driver hierarchy",
        fsExample: "/sys/class/net/lo",
        verdict: ko
          ? "/sys: 커널 장치와 드라이버 계층을 구조화해 노출"
          : "/sys: structured kernel device & driver tree",
        verdictTone: "active",
      },
      caption: ko
        ? "/sys(sysfs) 는 커널 객체(kobject) 구조로 장치와 드라이버를 보여 준다."
        : "/sys (sysfs) exposes devices and drivers following the kernel kobject hierarchy.",
    },
    {
      state: {
        mode: "four-stores",
        step: 2,
        ...empty,
        activeIdx: 2,
        fsType: "devtmpfs",
        fsWhere: ko ? "커널 장치 드라이버 문" : "kernel device drivers",
        fsBehavior: ko ? "쓰기 버림, EOF 0B" : "sink writes, 0B EOF",
        fsExample: "/dev/null (1, 3)",
        verdict: ko
          ? "/dev: 읽고 쓰기가 장치 드라이버로 전달됨"
          : "/dev: reads & writes talk to device drivers",
        verdictTone: "focus",
      },
      caption: ko
        ? "/dev(devtmpfs) 는 장치로 가는 문이다. /dev/null 은 쓰면 버리고 읽으면 0B 다."
        : "/dev (devtmpfs) exposes device nodes; /dev/null discards writes and returns 0-byte EOF.",
    },
    {
      state: {
        mode: "four-stores",
        step: 3,
        ...empty,
        activeIdx: 3,
        fsType: "tmpfs",
        fsWhere: ko ? "휘발성 RAM (+스왑)" : "volatile RAM (+swap)",
        fsBehavior: ko ? "빠른 임시 저장, 재부팅 삭제" : "fast RAM, wiped on boot",
        fsExample: "/run (PID, socket)",
        verdict: ko
          ? "/run (tmpfs): 디스크가 아닌 RAM 위의 파일 시스템"
          : "/run (tmpfs): RAM-backed volatile filesystem",
        verdictTone: "done",
      },
      caption: ko
        ? "tmpfs 는 RAM 위에 파일을 두므로 빠르지만 재부팅하면 사라진다."
        : "tmpfs stores files in RAM (and swap), making access fast and wiping cleanly on reboot.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<VirtualFsState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "/proc/self 읽기" : "/proc/self read", frames: buildProcRead(ko) },
    { label: ko ? "네 가지 비디스크 영역" : "Four non-disk areas", frames: buildFourStores(ko) },
  ];
}

export function describe(s: VirtualFsState): string {
  if (s.mode === "proc-read") {
    return `proc-read step=${s.step} caller=${s.procCaller} out=${s.procOutput} target=${s.selfTarget}`;
  }
  return `four-stores step=${s.step} idx=${s.activeIdx} fs=${s.fsType} ex=${s.fsExample}`;
}
