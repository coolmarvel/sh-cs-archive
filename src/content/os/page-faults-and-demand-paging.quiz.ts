import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_FAULTS_AND_DEMAND_PAGING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "익명 mmap(MAP_PRIVATE | MAP_ANONYMOUS) 으로 받은 256 MiB 구간에 4,096바이트마다 처음 한 바이트씩 쓰면 어떤 일이 벌어지나?",
      en: "What happens when a program writes one byte every 4,096 bytes for the first time into a 256 MiB anonymous mmap?",
    },
    choices: [
      {
        ko: "페이지마다 minor fault 가 나 약 65,536번의 작은 부재가 생기고 디스크는 읽지 않는다",
        en: "Roughly 65,536 minor faults occur (one per page) with zero disk reads",
      },
      {
        ko: "mmap 이 돌아올 때 이미 물리 프레임 65,536개가 모두 붙어 있어 부재가 0번이다",
        en: "Zero faults occur because mmap already attached all 65,536 frames",
      },
      {
        ko: "페이지마다 major fault 가 나 스왑 영역에서 0 을 읽어 온다",
        en: "Roughly 65,536 major faults occur to read zeros from swap",
      },
      {
        ko: "첫 쓰기에서 SIGSEGV 가 나고 프로세스가 종료된다",
        en: "The first write triggers SIGSEGV and terminates the process",
      },
    ],
    answer: 0,
    explanation: {
      ko: "실험에서 256 MiB 익명 매핑 전체를 건드리자 65,544번의 minflt 와 0번의 majflt 가 측정되었다. MAP_ANONYMOUS 매핑은 0 으로 시작하므로 커널이 디스크 없이 0 프레임만 연결한다.",
      en: "In the lab, touching all 256 MiB triggered 65,544 minor faults and 0 major faults. Because MAP_ANONYMOUS starts zeroed, the kernel attaches zero-filled frames with no disk I/O.",
    },
  },
  {
    prompt: {
      ko: "x86 페이지 부재 오류 코드 6(비트 2=1, 비트 1=1, 비트 0=0)과 오류 코드 7(비트 2=1, 비트 1=1, 비트 0=1)의 차이는?",
      en: "What is the difference between x86 page-fault error code 6 (bits 2,1 set; bit 0 clear) and error code 7 (bits 2,1,0 all set)?",
    },
    choices: [
      {
        ko: "6 은 커널 모드 읽기이고, 7 은 사용자 모드 읽기다",
        en: "6 is a kernel-mode read and 7 is a user-mode read",
      },
      {
        ko: "6 은 사용자 모드에서 P=0(없는 페이지)에 쓴 부재이고, 7 은 P=1 인 페이지에 쓰기 권한 위반으로 난 부재다",
        en: "6 is a user-mode write to a non-present (P=0) page, while 7 is a user-mode write violating protection on a present (P=1) page",
      },
      {
        ko: "6 은 major fault 를 뜻하고, 7 은 minor fault 를 뜻한다",
        en: "6 means a major fault and 7 means a minor fault",
      },
      {
        ko: "6 은 항상 SIGSEGV 로 끝나고, 7 은 항상 요구 페이징으로 복구된다",
        en: "6 always ends in SIGSEGV while 7 always recovers via demand paging",
      },
    ],
    answer: 1,
    explanation: {
      ko: "x86 trap_pf.h 기준 비트 0 은 0 이 페이지 없음(P=0), 1 이 보호 위반(P=1)이다. 비트 1(쓰기=2)과 비트 2(사용자=4)가 모두 켜져 있으므로 6 은 없는 페이지 쓰기, 7 은 읽기 전용 페이지 쓰기 같은 보호 위반이다.",
      en: "Per x86 trap_pf.h, bit 0 distinguishes not-present (0) from protection violation (1). With write (2) and user (4) set, 6 is a write to a non-present page and 7 is a protection violation such as writing a read-only page.",
    },
  },
  {
    prompt: {
      ko: "요구 페이징에서 커널이 물리 프레임을 할당하고 PTE 를 채운 뒤 CPU 가 하는 다음 행동은?",
      en: "After the kernel allocates a physical frame and populates the PTE during demand paging, what does the CPU do next?",
    },
    choices: [
      {
        ko: "부재가 났던 명령을 건너뛰고 바로 다음 명령부터 실행한다",
        en: "It skips the faulting instruction and runs the next instruction",
      },
      {
        ko: "예외에서 돌아와 부재가 났던 바로 그 명령을 처음부터 다시 실행한다",
        en: "It returns from the exception and retries the exact faulting instruction from scratch",
      },
      {
        ko: "프로세스의 main 함수를 처음부터 다시 시작한다",
        en: "It restarts the process from main",
      },
      {
        ko: "해당 페이지의 쓰기 결과를 버리고 0 을 반환한다",
        en: "It discards the write and returns 0",
      },
    ],
    answer: 1,
    explanation: {
      ko: "페이지 부재는 명령이 완료되기 전에 일어나므로, 커널이 표 칸을 채우고 복귀하면 CPU 는 같은 명령을 다시 실행한다. 이번에는 P=1 이 되어 정상적으로 메모리에 닿는다.",
      en: "Because the fault fires before the instruction finishes, returning from the handler restarts that exact instruction, which now sees P=1 and succeeds.",
    },
  },
  {
    prompt: {
      ko: "익명 mmap 에 MAP_POPULATE 플래그를 붙였을 때의 트레이드오프로 옳은 것은?",
      en: "What is the trade-off of passing MAP_POPULATE to an anonymous mmap?",
    },
    choices: [
      {
        ko: "mmap 호출 시 미리 프레임을 채워 첫 쓰기 지연을 크게 줄이는 대신, mmap 자체의 시작 시간이 늘어난다",
        en: "It pre-faults frames during mmap to cut later first-touch latency, at the cost of a slower mmap call",
      },
      {
        ko: "물리 메모리를 전혀 쓰지 않고 가상 주소만 예약한다",
        en: "It reserves virtual addresses without consuming any physical RAM",
      },
      {
        ko: "권한 위반 쓰기에서도 SIGSEGV 를 막아 준다",
        en: "It suppresses SIGSEGV on illegal writes",
      },
      {
        ko: "모든 부재를 minor fault 대신 major fault 로 바꾼다",
        en: "It turns every minor fault into a major fault",
      },
    ],
    answer: 0,
    explanation: {
      ko: "실험에서 MAP_POPULATE 는 mmap 호출에 38.6 ~ 42.5 ms(65,538 부재)를 미리 쓰는 대신, 이어진 256 MiB 첫 쓰기를 66 ~ 109 ms 에서 1.3 ms 로 줄였다. 시작 시간과 실행 중 지연 사이의 선택이다.",
      en: "In the lab, MAP_POPULATE spent 38.6 to 42.5 ms (65,538 faults) up front in mmap so the first 256 MiB write dropped from 66-109 ms to 1.3 ms, trading startup time for lower runtime latency.",
    },
  },
];
