import type { QuizQuestion } from "@/lib/quiz";

export const READ_VS_MMAP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "파일을 mmap 으로 매핑한 직후 close(fd) 를 호출하고 매핑 주소 p[0] 을 읽고 썼다. 어떻게 되나?",
      en: "Right after mapping a file with mmap, the program calls close(fd) and then reads and writes p[0]. What happens?",
    },
    choices: [
      {
        ko: "fd 가 닫히는 순간 매핑도 풀려 SIGSEGV 가 난다",
        en: "Closing fd immediately unmaps the region and triggers SIGSEGV",
      },
      {
        ko: "매핑은 그대로 유효해 p[0] 읽기 쓰기가 정상 동작한다",
        en: "The mapping remains valid and reading/writing p[0] succeeds normally",
      },
      {
        ko: "읽기만 되고 쓰기는 EBADF 오류로 실패한다",
        en: "Reads still work, but writes fail with EBADF",
      },
      {
        ko: "읽은 값이 모두 0 으로 바뀐다",
        en: "Every byte in the mapping turns into zero",
      },
    ],
    answer: 1,
    explanation: {
      ko: "mmap(2) 명세대로 파일 서술자를 닫아도 매핑은 무효가 되지 않는다. 매핑을 쥐고 있는 쪽은 fd 가 아니라 프로세스의 VMA 목록이며, munmap 을 부르거나 프로세스가 끝날 때 풀린다.",
      en: "Per mmap(2), closing the file descriptor does not unmap the region. The process's VMA holds the file reference until munmap is called or the process exits.",
    },
  },
  {
    prompt: {
      ko: "8,192바이트 파일을 MAP_SHARED 로 매핑한 뒤 다른 프로세스가 파일을 4,096바이트로 잘랐다. 이제 p[4096] 을 읽으면 어떤 시그널이 오나?",
      en: "An 8,192-byte file is mapped with MAP_SHARED, and another process truncates it to 4,096 bytes. What signal arrives when reading p[4096]?",
    },
    choices: [
      { ko: "SIGSEGV (권한 위반)", en: "SIGSEGV (permission violation)" },
      { ko: "SIGPIPE (파이프 끊김)", en: "SIGPIPE (broken pipe)" },
      { ko: "SIGBUS (파일 끝 너머 페이지 접근)", en: "SIGBUS (accessing a page beyond EOF)" },
      { ko: "시그널 없이 0 이 읽힌다", en: "No signal; zero is returned" },
    ],
    answer: 2,
    explanation: {
      ko: "매핑 범위 안이지만 밑의 파일 끝을 넘어선 페이지(4,096 ~ 8,191)를 건드리면 SIGBUS 가 전달된다. PROT_READ 매핑에 쓰는 권한 위반은 SIGSEGV 로 구분된다.",
      en: "Touching a whole page inside the mapping that now lies beyond the file's end delivers SIGBUS. Writing to a PROT_READ mapping is a protection fault and delivers SIGSEGV instead.",
    },
  },
  {
    prompt: {
      ko: "100바이트 파일을 4,096바이트 길이로 MAP_SHARED 매핑한 뒤 p[100] 에 Z 를 쓰고 msync 와 munmap 을 불렀다. 파일 상태는?",
      en: "A 100-byte file is mapped for 4,096 bytes with MAP_SHARED. After writing Z to p[100], calling msync, and unmapping, what is the state of the file?",
    },
    choices: [
      {
        ko: "파일 크기가 101바이트로 늘고 100번 바이트에 Z 가 저장된다",
        en: "The file grows to 101 bytes with Z stored at byte 100",
      },
      {
        ko: "파일 크기가 4,096바이트로 늘어난다",
        en: "The file grows to 4,096 bytes",
      },
      {
        ko: "p[100] 쓰기 순간 SIGBUS 로 종료된다",
        en: "Writing p[100] terminates the process with SIGBUS",
      },
      {
        ko: "파일 크기는 100바이트 그대로이며 꼬리에 쓴 Z 는 파일에 반영되지 않는다",
        en: "The file stays 100 bytes long and the Z written into the tail is not written back",
      },
    ],
    answer: 3,
    explanation: {
      ko: "파일은 페이지 단위로 매핑되며 마지막 부분 페이지의 끝 뒤 꼬리(100 ~ 4,095)는 0 으로 채워진다. mmap(2) 대로 그 꼬리에 쓴 값은 파일 크기를 늘리지 않고 디스크로도 나가지 않는다.",
      en: "Files are mapped in page units and the partial last page's tail (bytes 100..4095) is zero-filled. Per mmap(2), writes into that tail do not extend the file or persist to disk.",
    },
  },
  {
    prompt: {
      ko: "따뜻한 페이지 캐시에서 이미 열어 둔 작은 16 KiB 파일을 한 번씩 읽는 일을 2만 번 반복할 때 pread 가 mmap + munmap 보다 10배 넘게 빨랐던 까닭은?",
      en: "Why was pread over 10x faster than mmap + munmap when performing 20,000 one-shot reads of an already-open 16 KiB file from a warm page cache?",
    },
    choices: [
      {
        ko: "pread 는 페이지 캐시를 거치지 않고 디스크를 바로 읽기 때문이다",
        en: "pread bypasses the page cache and reads disk directly",
      },
      {
        ko: "mmap 은 매번 VMA 생성, 페이지 부재 처리, munmap 정리라는 고정 비용을 치르기 때문이다",
        en: "mmap pays fixed setup, page-fault, and munmap teardown overhead on every cycle",
      },
      {
        ko: "mmap 은 항상 동기 디스크 쓰기를 함께 실행하기 때문이다",
        en: "mmap always executes synchronous disk writes",
      },
      {
        ko: "pread 는 파일 크기가 16 KiB 이하일 때 사용자 버퍼로 복사하지 않기 때문이다",
        en: "pread skips copying to the user buffer for files 16 KiB or smaller",
      },
    ],
    answer: 1,
    explanation: {
      ko: "둘 다 페이지 캐시를 거치지만, 짧은 1회 읽기에서는 16 KiB 복사보다 매번 VMA 를 만들고 페이지 표를 채웠다 지우는 비용이 훨씬 크다. 반대로 큰 파일을 한 번 매핑해 수십만 번 무작위로 읽으면 mmap 이 훨씬 빠르다.",
      en: "Both read from the page cache, but for a one-shot 16 KiB read, creating a VMA, faulting pages, and tearing down PTEs costs far more than a 16 KiB copy. On large random-access workloads mapped once, mmap wins easily.",
    },
  },
];
