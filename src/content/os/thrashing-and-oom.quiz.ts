// 작업 집합, 스래싱, 그리고 OOM killer 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const THRASHING_AND_OOM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "50페이지를 차례로 되풀이해 읽는 순차 반복문을 49칸 프레임에서 LRU 정책으로 돌릴 때 적중률은 얼마인가?",
      en: "When looping sequentially over 50 pages in 49 frames under LRU, what is the hit rate?",
    },
    choices: [
      { ko: "98%", en: "98%" },
      { ko: "50%", en: "50%" },
      { ko: "0%", en: "0%" },
      { ko: "약 78%", en: "About 78%" },
    ],
    answer: 2,
    explanation: {
      ko: "LRU 는 매번 가장 오래 전에 쓴 페이지를 내보내는데, 순차 반복문에서는 그 페이지가 바로 다음에 다시 읽힌다. 따라서 49칸이어도 매 접근이 부재로 적중률은 0% 다.",
      en: "LRU always evicts the oldest page, which is the exact next page accessed in a sequential loop. Even with 49 frames, every access faults (0% hit rate).",
    },
  },
  {
    prompt: {
      ko: "cgroup v2 컨테이너의 프로세스가 오류 로그 없이 종료 상태 137 로 끝났고 memory.events 에서 oom_kill 이 1 이다. 무슨 일이 일어났는가?",
      en: "A process in a cgroup v2 container exits with status 137 and no error log, and memory.events shows oom_kill 1. What happened?",
    },
    choices: [
      {
        ko: "memory.high 를 넘자 커널이 즉시 SIGKILL 을 보냈다",
        en: "The kernel sent SIGKILL as soon as usage crossed memory.high",
      },
      {
        ko: "mmap 이 ENOMEM 을 돌려주자 프로세스가 종료 코드 137 로 정상 종료했다",
        en: "mmap returned ENOMEM and the process exited cleanly with status 137",
      },
      {
        ko: "사용량이 memory.max 에 닿아 더 회수할 수 없자 OOM killer 가 SIGKILL 로 종료시켰다",
        en: "Usage reached memory.max with nothing reclaimable, so the OOM killer terminated it with SIGKILL",
      },
      {
        ko: "swappiness 가 60 이라 스왑이 가득 차 SIGTERM 을 받았다",
        en: "Swap filled up because swappiness was 60 and sent SIGTERM",
      },
    ],
    answer: 2,
    explanation: {
      ko: "종료 상태 137 은 128 + 9(SIGKILL)다. cgroup v2 에서 memory.max 에 닿아 회수가 불가능하면 OOM killer 가 SIGKILL 로 즉시 끝내고 memory.events 의 oom_kill 을 올린다. memory.high 는 OOM killer 를 부르지 않는다.",
      en: "Exit status 137 is 128 + 9 (SIGKILL). Under cgroup v2, hitting memory.max when memory cannot be reclaimed invokes the OOM killer and increments oom_kill. Crossing memory.high never invokes the OOM killer.",
    },
  },
  {
    prompt: {
      ko: "할당 실패(ENOMEM)와 커널 OOM killer(SIGKILL)의 가장 중요한 차이는 무엇인가?",
      en: "What is the key difference between an allocation failure (ENOMEM) and a kernel OOM killer termination (SIGKILL)?",
    },
    choices: [
      {
        ko: "ENOMEM 은 프로세스가 살아남아 오류를 처리할 수 있지만, OOM killer 는 SIGKILL 로 즉시 종료시킨다",
        en: "ENOMEM leaves the process alive to handle the error, whereas the OOM killer kills it immediately with SIGKILL",
      },
      {
        ko: "OOM killer 는 예외 핸들러로 막을 수 있지만 ENOMEM 은 막을 수 없다",
        en: "OOM killer can be caught by a handler, whereas ENOMEM cannot",
      },
      {
        ko: "ENOMEM 은 파일 매핑에서만, OOM killer 는 익명 매핑에서만 일어난다",
        en: "ENOMEM only happens on file mappings and OOM killer only on anonymous mappings",
      },
      {
        ko: "둘 다 종료 상태 137 을 남긴다",
        en: "Both always leave exit status 137",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RLIMIT_AS 초과 등으로 mmap 이 ENOMEM 을 돌려주면 호출한 프로세스는 살아 있어 오류 로그를 남기거나 작업을 줄일 수 있다. 반면 OOM killer 의 SIGKILL 은 잡을 수 없어 즉시 끝난다.",
      en: "When mmap fails with ENOMEM (for example due to RLIMIT_AS), the process stays alive and can log or back off. SIGKILL from the OOM killer cannot be caught and terminates immediately.",
    },
  },
  {
    prompt: {
      ko: "운영 중인 리눅스 서버에서 vmstat 의 si, so 와 /proc/vmstat 의 pgmajfault, workingset_refault_anon 이 계속 급증하고 있다. 가장 타당한 진단은?",
      en: "On a Linux server, vmstat si/so and /proc/vmstat pgmajfault and workingset_refault_anon are climbing continuously. What is the most likely diagnosis?",
    },
    choices: [
      {
        ko: "페이지 캐시가 충분해 모든 접근이 RAM 에서 적중하고 있다",
        en: "Page cache is ample and all accesses are hitting RAM",
      },
      {
        ko: "작업 집합이 물리 메모리를 넘어 페이지를 계속 내보냈다 다시 들이는 스래싱 상태다",
        en: "The active working set exceeds RAM, causing continuous eviction and refault thrashing",
      },
      {
        ko: "CPU 의 TLB 가 꺼져 주소 번역이 실패하고 있다",
        en: "The CPU TLB is disabled and address translation is failing",
      },
      {
        ko: "clean 파일 페이지가 많아 MemAvailable 이 넉넉한 상태다",
        en: "Clean file pages are abundant so MemAvailable is healthy",
      },
    ],
    answer: 1,
    explanation: {
      ko: "si/so 는 스왑 입출력, pgmajfault 는 디스크 대기 큰 부재, workingset_refault_anon 은 내보냈던 익명 페이지를 다시 들인 횟수다. 이 값들이 계속 오르면 작업 집합이 RAM 을 넘어 스래싱이 진행 중이라는 뚜렷한 신호다.",
      en: "Sustained swap in/out (si/so), major faults (pgmajfault), and anonymous refaults (workingset_refault_anon) indicate that evicted working-set pages keep coming back from disk, a textbook sign of thrashing.",
    },
  },
];
