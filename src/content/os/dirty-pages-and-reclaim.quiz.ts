// 더티 페이지, 워터마크, 회수와 swappiness 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DIRTY_PAGES_AND_RECLAIM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스 메모리 회수에서 kswapd 백그라운드 회수와 직접 회수(direct reclaim)가 각각 일어나는 워터마크 조건은?",
      en: "Which watermark levels trigger background kswapd reclaim vs synchronous direct reclaim on Linux?",
    },
    choices: [
      {
        ko: "high 에서 직접 회수, low 에서 kswapd",
        en: "Direct reclaim at high, kswapd at low",
      },
      {
        ko: "low 에서 kswapd 깨움, min 에서 할당 스레드가 멈추는 직접 회수",
        en: "kswapd wakes at low; allocating threads stall in direct reclaim at min",
      },
      {
        ko: "min 에서 kswapd 깨움, low 에서 OOM killer 호출",
        en: "kswapd wakes at min; OOM killer runs at low",
      },
      {
        ko: "high 와 min 사이에서는 어떤 회수도 일어나지 않는다",
        en: "No reclaim runs between high and min",
      },
    ],
    answer: 1,
    explanation: {
      ko: "빈 메모리가 low 워터마크에 닿으면 kswapd 데몬이 비동기 회수를 시작한다. 할당이 너무 빨라 min 워터마크까지 떨어지면 할당하던 스레드가 직접 회수에 들어가 멈춘다.",
      en: "Reaching the low watermark wakes kswapd for background reclaim. If free memory still drops to the min watermark, the allocating thread stalls synchronously in direct reclaim.",
    },
  },
  {
    prompt: {
      ko: "vm.swappiness 를 0 으로 설정했을 때 리눅스 커널의 정확한 동작은?",
      en: "What is the exact behavior of Linux when vm.swappiness is set to 0?",
    },
    choices: [
      {
        ko: "스왑 장치가 연결되어 있어도 익명 페이지를 절대 스왑으로 보내지 않는다",
        en: "Anonymous pages are never swapped out even if swap space exists",
      },
      {
        ko: "파일 캐시와 익명 페이지에 똑같은 회수 압력을 준다",
        en: "File cache and anonymous pages receive identical reclaim pressure",
      },
      {
        ko: "빈 페이지와 파일 페이지가 high 워터마크 아래로 내려가기 전까지 스왑을 시작하지 않는다",
        en: "Swapping is delayed until free and file-backed pages drop below the high watermark",
      },
      {
        ko: "더티 파일 페이지의 디스크 되쓰기를 끈다",
        en: "Dirty file page writeback is disabled",
      },
    ],
    answer: 2,
    explanation: {
      ko: "swappiness=0 은 스왑 비활성화가 아니다. 커널 sysctl 문서대로 빈 페이지와 파일 페이지가 high 워터마크 아래로 떨어지면 스왑을 사용한다. 스왑을 완전히 끄려면 스왑 장치를 끄거나 memory.swap.max 를 0 으로 설정한다.",
      en: "swappiness=0 does not turn off swap; per kernel sysctl docs, Linux still swaps once free and file pages fall below the high watermark. Disabling swap requires disabling swap devices or setting memory.swap.max to 0.",
    },
  },
  {
    prompt: {
      ko: "/proc/vmstat 에서 allocstall_normal 카운터가 빠르게 증가하고 있다. 이것이 뜻하는 상황은?",
      en: "In /proc/vmstat, allocstall_normal is rising rapidly. What does this indicate?",
    },
    choices: [
      {
        ko: "빈 메모리가 충분해 kswapd 가 전혀 깨어나지 않고 있다",
        en: "Free memory is abundant so kswapd never wakes",
      },
      {
        ko: "kswapd 의 비동기 회수가 할당 속도를 못 따라가 스레드가 직접 회수에 걸려 멈추고 있다",
        en: "Background kswapd reclaim cannot keep up, so threads are stalling in direct reclaim",
      },
      {
        ko: "하드웨어 D 비트가 꺼져 모든 페이지가 깨끗하다",
        en: "Hardware D bits are off and every page is clean",
      },
      {
        ko: "page-cluster 가 0 으로 설정되어 스왑 읽기가 실패했다",
        en: "page-cluster is 0 and swap reads are failing",
      },
    ],
    answer: 1,
    explanation: {
      ko: "allocstall 은 할당 요청을 낸 스레드가 min 워터마크에 닿아 직접 회수에 들어간 횟수다. 급증하면 watermark_scale_factor 등으로 kswapd 를 더 일찍 깨우거나 메모리 여유를 늘려야 한다.",
      en: "allocstall counts direct reclaim stalls when allocations hit the min watermark. Rising stalls mean kswapd is falling behind allocation bursts.",
    },
  },
  {
    prompt: {
      ko: "깨끗한 파일 페이지와 더티(D=1) 페이지에 POSIX_FADV_DONTNEED 를 적용한 실험에서 드러난 핵심 차이는?",
      en: "What key difference appeared in the clean vs dirty (D=1) POSIX_FADV_DONTNEED experiment?",
    },
    choices: [
      {
        ko: "더티 페이지가 깨끗한 페이지보다 먼저 버려진다",
        en: "Dirty pages are discarded faster than clean pages",
      },
      {
        ko: "깨끗한 페이지는 즉시 버려지지만 더티 페이지는 fsync 로 되쓰기 전까지 버려지지 않고 되쓰기 시간이 추가된다",
        en: "Clean pages drop immediately, whereas dirty pages stay resident until flushed via fsync, adding writeback latency",
      },
      {
        ko: "깨끗한 페이지도 버리기 전에 반드시 스왑에 복사한다",
        en: "Clean pages must also be copied to swap before being dropped",
      },
      {
        ko: "둘 다 걸리는 시간과 디스크 I/O 가 동일하다",
        en: "Both take the same time and disk I/O",
      },
    ],
    answer: 1,
    explanation: {
      ko: "수정된 내용을 잃을 수 없으므로 커널은 D=1 페이지를 먼저 디스크에 써야만 프레임을 비울 수 있다. 64 MiB 실측에서도 깨끗한 해제는 1 ~ 2 ms, fsync 포함 더티 해제는 39 ~ 44 ms 가 걸렸다.",
      en: "To avoid losing modifications, the kernel cannot discard D=1 pages until they are written back. On 64 MiB, clean drop took 1 to 2 ms vs 39 to 44 ms with fsync.",
    },
  },
];
