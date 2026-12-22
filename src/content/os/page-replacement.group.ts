// 운영체제 "페이지 교체" 묶음 (plans/0005, plans/0006).
// 옛 레슨 page-replacement 를 언어 없이 7편의 작은 레슨과 새 장면으로 나눈다.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const PAGE_REPLACEMENT_GROUP: GroupEntry = group(
  "replacement",
  { ko: "페이지 교체", en: "Page replacement" },
  {
    ko: "빈 프레임이 없을 때의 회수 경로와 필수 부재, OPT, FIFO 와 Belady 의 이상 현상, LRU 와 스택 성질, 시계 알고리즘과 리눅스 활성/비활성 목록, 더티 페이지와 워터마크, 스래싱과 OOM killer",
    en: "Reclaim paths and compulsory misses, OPT, FIFO and Belady's anomaly, LRU and the stack property, clock and Linux active/inactive lists, dirty writeback and watermarks, thrashing and the OOM killer",
  },
  [
    lesson({
      slug: "page-fault-counting",
      title: {
        ko: "빈 프레임이 없을 때: 참조열과 부재 세기",
        en: "When frames run out: reference strings and counting faults",
      },
      summary: {
        ko: "스왑 공간과 회수 가능한 페이지 3종(깨끗한 파일, 더티 파일, 익명), 참조열과 피할 수 없는 필수 부재(compulsory miss), MemFree 와 MemAvailable 읽기",
        en: "Swap space and three reclaimable page types (clean file, dirty file, anonymous), reference strings and compulsory misses, reading MemFree vs MemAvailable",
      },
      keywords: {
        ko: [
          "페이지 교체",
          "스왑",
          "회수",
          "참조열",
          "필수 부재",
          "MemFree",
          "MemAvailable",
          "페이지 캐시",
          "익명 메모리",
        ],
        en: [
          "page replacement",
          "swap",
          "reclaimable",
          "reference string",
          "compulsory miss",
          "MemFree",
          "MemAvailable",
          "page cache",
          "anonymous memory",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "opt-page-replacement",
      title: {
        ko: "OPT: 미래를 아는 최적의 잣대",
        en: "OPT: the future-knowing yardstick",
      },
      summary: {
        ko: "앞으로 가장 늦게 쓰일 페이지를 내보내는 Belady 의 MIN(OPT), Belady 참조열 3칸 7번과 4칸 6번 추적, 구현할 수 없어도 비교 잣대로 쓰는 까닭",
        en: "Belady's MIN (OPT) evicting the furthest next use, tracing 7 faults on 3 frames and 6 on 4 frames, and why an unrealizable policy serves as a benchmark yardstick",
      },
      keywords: {
        ko: ["OPT", "MIN", "Belady", "최적 교체", "비교 기준", "잣대"],
        en: ["OPT", "MIN", "Belady", "optimal page replacement", "yardstick"],
      },
      status: "published",
    }),
    lesson({
      slug: "fifo-and-belady-anomaly",
      title: {
        ko: "FIFO 와 Belady 의 이상 현상",
        en: "FIFO and Belady's anomaly",
      },
      summary: {
        ko: "들어온 순서대로 내보내는 FIFO, Belady 참조열에서 3칸 9번보다 4칸 10번이 나빠지는 연쇄 과정, 무작위 2만 건 시뮬레이션과 스택 성질 부재",
        en: "First-in first-out eviction, how 4 frames (10 faults) perform worse than 3 frames (9 faults) on Belady's trace, 20,000-string simulation, and lack of the stack property",
      },
      keywords: {
        ko: ["FIFO", "Belady", "벨라디", "이상 현상", "선입선출", "페이지 교체"],
        en: ["FIFO", "Belady's anomaly", "first-in first-out", "page replacement"],
      },
      status: "published",
    }),
    lesson({
      slug: "lru-and-locality",
      title: {
        ko: "LRU: 최근을 보고 미래를 짐작하기",
        en: "LRU: predicting the future from the recent past",
      },
      summary: {
        ko: "시간 지역성과 공간 지역성, LRU 의 스택 성질 C(N) ⊆ C(N+1), 소프트웨어 LRU 캐시 의사 코드 대 하드웨어 페이징에서 정확한 LRU 가 비싼 까닭",
        en: "Temporal and spatial locality, LRU's stack property C(N) subset of C(N+1), software LRU pseudocode vs why exact LRU is too expensive for hardware paging",
      },
      keywords: {
        ko: ["LRU", "지역성", "시간 지역성", "공간 지역성", "스택 성질", "최근 사용"],
        en: ["LRU", "locality", "temporal locality", "spatial locality", "stack property"],
      },
      status: "published",
    }),
    lesson({
      slug: "clock-and-two-lists",
      title: {
        ko: "시계 알고리즘과 리눅스 활성/비활성 목록",
        en: "The clock algorithm and Linux active/inactive lists",
      },
      summary: {
        ko: "하드웨어 A(Accessed) 비트와 시계 바늘의 두 번째 기회, 시계가 FIFO 와 같아지는 조건, 리눅스 커널 Active/Inactive 두 목록의 승격과 1회 스캔 방어, MGLRU",
        en: "Hardware Accessed (A) bit and clock second-chance sweep, when clock degenerates to FIFO, Linux Active/Inactive promotion and scan resistance, and Multi-Gen LRU",
      },
      keywords: {
        ko: [
          "시계 알고리즘",
          "클럭 알고리즘",
          "세컨드 찬스",
          "A 비트",
          "활성 목록",
          "비활성 목록",
          "MGLRU",
          "CONFIG_LRU_GEN",
        ],
        en: [
          "clock algorithm",
          "second chance",
          "accessed bit",
          "Active",
          "Inactive",
          "MGLRU",
          "CONFIG_LRU_GEN",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "dirty-pages-and-reclaim",
      title: {
        ko: "더티 페이지, 워터마크, 회수와 swappiness",
        en: "Dirty pages, watermarks, reclaim, and swappiness",
      },
      summary: {
        ko: "깨끗한 페이지(즉시 버림) 대 더티 페이지(D=1, 되쓰기 필수) 64 MiB 실측, high/low(kswapd)/min(직접 회수) 워터마크, swappiness 와 page-cluster 설정",
        en: "Clean drop vs dirty writeback (D=1) 64 MiB lab numbers, high/low (kswapd)/min (direct reclaim) watermarks, and tuning swappiness and page-cluster",
      },
      keywords: {
        ko: [
          "더티 페이지",
          "되쓰기",
          "D 비트",
          "워터마크",
          "kswapd",
          "직접 회수",
          "swappiness",
          "page-cluster",
          "allocstall",
        ],
        en: [
          "dirty page",
          "writeback",
          "dirty bit",
          "watermark",
          "kswapd",
          "direct reclaim",
          "swappiness",
          "page-cluster",
          "allocstall",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "thrashing-and-oom",
      title: {
        ko: "작업 집합, 스래싱, 그리고 OOM killer",
        en: "Working sets, thrashing, and the OOM killer",
      },
      summary: {
        ko: "작업 집합 초과와 순차 반복문 0% 적중률, 냉각 재부재 64 MiB 실측, admission control 대 OOM killer, cgroup v2 memory.high 와 memory.max, ENOMEM 대 SIGKILL(137)",
        en: "Working set overflow and 0% hit rate on sequential loops, 64 MiB cold refault benchmark, admission control vs OOM killer, cgroup v2 memory.high vs memory.max, ENOMEM vs SIGKILL (137)",
      },
      keywords: {
        ko: [
          "작업 집합",
          "스래싱",
          "OOM killer",
          "cgroup",
          "memory.max",
          "memory.high",
          "oom_kill",
          "ENOMEM",
          "SIGKILL",
          "137",
        ],
        en: [
          "working set",
          "thrashing",
          "OOM killer",
          "cgroup",
          "memory.max",
          "memory.high",
          "oom_kill",
          "ENOMEM",
          "SIGKILL",
          "137",
        ],
      },
      status: "published",
    }),
  ],
  "page-replacement",
);
