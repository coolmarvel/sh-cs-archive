// 페이지 교체 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_REPLACEMENT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "참조열 1 2 3 4 1 2 5 1 2 3 4 5 를 FIFO 로 처리한다. 프레임이 3칸일 때와 4칸일 때 부재는 각각 몇 번인가?",
      en: "The reference string 1 2 3 4 1 2 5 1 2 3 4 5 is processed with FIFO. How many faults are there with 3 frames and with 4 frames?",
    },
    choices: [
      { ko: "3칸 10번, 4칸 8번", en: "10 with 3 frames, 8 with 4 frames" },
      { ko: "3칸 9번, 4칸 10번", en: "9 with 3 frames, 10 with 4 frames" },
      { ko: "3칸 9번, 4칸 9번", en: "9 with 3 frames, 9 with 4 frames" },
      { ko: "3칸 7번, 4칸 6번", en: "7 with 3 frames, 6 with 4 frames" },
    ],
    answer: 1,
    explanation: {
      ko: "FIFO 는 3칸에서 9번, 4칸에서 10번 부재를 낸다. 프레임을 늘렸는데 부재가 느는 이 일이 Belady 의 이상 현상이다. 10번과 8번은 LRU, 7번과 6번은 OPT 의 결과다. LRU 와 OPT 는 스택 성질이 있어 칸을 늘려도 부재가 늘지 않는다.",
      en: "FIFO makes 9 faults with 3 frames and 10 with 4. More frames causing more faults is Belady's anomaly. 10 and 8 are LRU's results, 7 and 6 are OPT's. LRU and OPT have the stack property, so more frames never cause more faults.",
    },
  },
  {
    prompt: {
      ko: "3칸 프레임에 페이지 1, 2, 3 이 있고 다음 참조 4 에서 부재가 났다. 그 뒤 참조열은 1 2 5 1 2 3 4 5 다. OPT 는 어느 페이지를 내보내는가?",
      en: "Three frames hold pages 1, 2 and 3, and the next reference, page 4, faults. The rest of the string is 1 2 5 1 2 3 4 5. Which page does OPT evict?",
    },
    choices: [
      {
        ko: "페이지 1. 가장 먼저 들어왔고 가장 오래 쓰이지 않았다",
        en: "Page 1. It came in first and has gone unused the longest",
      },
      {
        ko: "페이지 2. 다음에 쓰일 때가 1 보다 늦다",
        en: "Page 2. Its next use comes later than page 1's",
      },
      {
        ko: "페이지 3. 다음에 쓰일 때가 가장 늦다",
        en: "Page 3. Its next use is the furthest away",
      },
      { ko: "어느 것을 내보내도 부재 수는 같다", en: "Any choice gives the same number of faults" },
    ],
    answer: 2,
    explanation: {
      ko: "남은 참조열에서 1 은 바로 다음, 2 는 그다음, 3 은 여섯 번째에야 쓰인다. OPT 는 가장 늦게 쓰일 3 을 내보내고, 끝까지 하면 부재가 7번이다. 페이지 1 은 FIFO 와 LRU 가 고를 페이지다. 미래를 알아야 하므로 운영체제가 쓸 수는 없고 다른 정책을 재는 잣대로 쓴다.",
      en: "In the rest of the string, 1 is used next, 2 right after, and 3 only sixth. OPT evicts 3, the one used furthest in the future, and ends with 7 faults. Page 1 is what FIFO and LRU would pick. It needs to know the future, so an operating system cannot use it; it serves as a yardstick for other policies.",
    },
  },
  {
    prompt: {
      ko: "시계 알고리즘에서 바늘이 프레임 0 을 가리키고, 프레임 0, 1, 2 의 페이지 P, Q, R 의 A 비트가 1, 0, 1 이다. 부재가 나 하나를 내보내야 할 때 일어나는 일은?",
      en: "In the clock algorithm the hand points at frame 0, and pages P, Q and R in frames 0, 1 and 2 have A bits 1, 0 and 1. A fault needs one page evicted. What happens?",
    },
    choices: [
      {
        ko: "P 의 A 를 0 으로 지우고 넘어가 Q 를 내보낸다. R 의 A 는 1 그대로다",
        en: "P's A bit is cleared to 0, the hand moves on, and Q is evicted. R's A bit stays 1",
      },
      {
        ko: "가장 먼저 들어온 P 를 바로 내보낸다",
        en: "P, the first to come in, is evicted right away",
      },
      { ko: "A 가 1 인 R 을 내보낸다", en: "R, whose A bit is 1, is evicted" },
      {
        ko: "세 페이지의 A 를 모두 지운 뒤 P 를 내보낸다",
        en: "All three A bits are cleared, then P is evicted",
      },
    ],
    answer: 0,
    explanation: {
      ko: "바늘이 가리킨 P 는 A 가 1 이라 최근에 쓰인 페이지로 보고 A 를 지운 채 넘어간다. 다음 Q 는 A 가 0 이라 내보낸다. 바늘은 R 까지 가지 않으므로 R 의 A 는 남는다. 모든 A 가 1 이면 한 바퀴를 돌며 모두 지운 뒤 처음 페이지를 내보내고, 늘 그렇다면 FIFO 와 같아진다.",
      en: "P, under the hand, has A set, so it counts as recently used; its bit is cleared and the hand moves on. Q has A at 0, so it is evicted. The hand never reaches R, so R keeps its bit. If every A bit is 1, the hand clears them all in one lap and evicts the first page, and if that is always the case clock behaves exactly like FIFO.",
    },
  },
  {
    prompt: {
      ko: "메모리가 모자라 리눅스가 페이지 하나를 회수한다. 디스크에 아무것도 쓰지 않고 바로 프레임을 다시 쓸 수 있는 것은?",
      en: "Memory is short and Linux reclaims one page. Which one can have its frame reused right away without writing anything to disk?",
    },
    choices: [
      { ko: "프로그램이 값을 쓴 힙 페이지", en: "A heap page the program has written to" },
      {
        ko: "write 로 고친 뒤 아직 장치에 쓰지 않은 파일 페이지",
        en: "A file page changed with write and not yet written to the device",
      },
      {
        ko: "스왑에서 읽어 온 뒤 다시 값을 바꾼 익명 페이지",
        en: "An anonymous page read back from swap and then modified again",
      },
      {
        ko: "실행 파일에서 읽어 와 고친 적 없는 코드 페이지",
        en: "A code page read from an executable and never modified",
      },
    ],
    answer: 3,
    explanation: {
      ko: "고친 적 없는 파일 페이지는 깨끗해서 파일에서 다시 읽으면 되므로 그냥 버린다. 고친 파일 페이지는 파일에 먼저 써야 하고, 값을 쓴 익명 페이지는 뒤에 파일이 없어 스왑에 먼저 써야 한다. 그래서 더티 페이지를 내보내는 일은 비싸고, D 비트가 이 구분에 쓰인다.",
      en: "A file page that was never modified is clean and can be read from the file again, so it is just dropped. A modified file page must be written to the file first, and a written anonymous page has no file behind it, so it must go to swap first. That is why evicting dirty pages is expensive, and the D bit is what tells them apart.",
    },
  },
  {
    prompt: {
      ko: "Docker 컨테이너의 자바 서버가 로그에 예외 없이 종료 상태 137 로 끝났고, 컨테이너의 memory.events 에서 oom_kill 이 1 이다. 무슨 일이 일어났는가?",
      en: "A Java server in a Docker container ended with exit status 137 and no exception in its log, and oom_kill in the container's memory.events is 1. What happened?",
    },
    choices: [
      {
        ko: "JVM 이 OutOfMemoryError 를 던지고 스스로 끝났다",
        en: "The JVM threw OutOfMemoryError and exited on its own",
      },
      {
        ko: "memory.high 를 넘자 커널이 바로 프로세스를 죽였다",
        en: "The kernel killed the process as soon as it went over memory.high",
      },
      {
        ko: "cgroup 사용량이 memory.max 에 닿아 줄일 수 없자 OOM killer 가 SIGKILL 로 끝냈다",
        en: "The cgroup's usage reached memory.max and could not be reduced, so the OOM killer ended it with SIGKILL",
      },
      {
        ko: "스왑이 꽉 차서 JVM 이 SIGTERM 을 받고 정리한 뒤 끝났다",
        en: "Swap filled up, so the JVM got SIGTERM, cleaned up and exited",
      },
    ],
    answer: 2,
    explanation: {
      ko: "137 은 128 + 9, 곧 SIGKILL 이라 JVM 은 예외를 남길 틈이 없다. cgroup v2 문서대로 memory.max 에 닿아 줄일 수 없으면 OOM killer 가 불리고 memory.events 의 oom_kill 이 는다. OutOfMemoryError 는 JVM 이 자기 힙 한도에서 던지는 예외라 실험에서는 종료 상태 1 이었고, memory.high 는 넘어도 OOM killer 를 부르지 않는다.",
      en: "137 is 128 + 9, SIGKILL, so the JVM had no chance to log an exception. Per the cgroup v2 documentation, reaching memory.max without being able to reduce usage invokes the OOM killer and increments oom_kill in memory.events. OutOfMemoryError is thrown by the JVM at its own heap limit, which gave exit status 1 in the experiment, and going over memory.high never invokes the OOM killer.",
    },
  },
  {
    prompt: {
      ko: "메모리 한도 1 GiB 인 컨테이너에서 -Xmx 없이 OpenJDK 21 을 띄웠다. 기본 최대 힙은 얼마이고 왜 그런가?",
      en: "OpenJDK 21 starts without -Xmx in a container with a 1 GiB memory limit. What is the default maximum heap, and why?",
    },
    choices: [
      {
        ko: "256 MiB. 컨테이너 한도가 MaxRAM 이 되고 MaxRAMPercentage 기본값이 25 % 다",
        en: "256 MiB. The container limit becomes MaxRAM, and MaxRAMPercentage defaults to 25 %",
      },
      {
        ko: "1 GiB. 컨테이너 한도 전체를 힙으로 쓴다",
        en: "1 GiB. The whole container limit is used for the heap",
      },
      {
        ko: "기계 물리 메모리의 25 %. JVM 은 컨테이너 한도를 보지 않는다",
        en: "25 % of the machine's physical memory. The JVM ignores the container limit",
      },
      {
        ko: "512 MiB. MinRAMPercentage 기본값 50 % 가 적용된다",
        en: "512 MiB. The MinRAMPercentage default of 50 % applies",
      },
    ],
    answer: 0,
    explanation: {
      ko: "java 설명서대로 MaxRAM 은 물리 메모리와 컨테이너 같은 환경 제약 가운데 작은 값이고 컨테이너 감지는 기본으로 켜져 있다. 최대 힙은 그 25 % 라 실험에서 268435456 바이트였다. MinRAMPercentage 50 % 는 약 125 MB 정도의 작은 힙에 쓰여, 256 MiB 컨테이너에서는 126 MiB 가 나왔다.",
      en: "Per the java manual, MaxRAM is the smaller of physical memory and environment constraints such as a container, and container support is on by default. The maximum heap is 25 % of it, 268435456 bytes in the experiment. MinRAMPercentage, 50 %, is for small heaps of around 125 MB; a 256 MiB container gave 126 MiB.",
    },
  },
];
